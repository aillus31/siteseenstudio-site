/** @OnlyCurrentDoc */
/**
 * Site Seen Studio: quote form auto-reply + follow-ups
 * Lives in Apps Script, bound to the Google Sheet "Quote requests (auto follow-up)".
 *
 * What it does
 *  1. The quote form on siteseenstudio.com posts here (doPost). The request is logged
 *     in the "Leads" tab and an instant reply goes out from alex@siteseenstudio.com.
 *  2. Every hour (tick) each Active lead is checked in Zoho Mail:
 *       - they wrote back            -> stop ("They replied")
 *       - Alex emailed them himself  -> the follow-up clock restarts from that email
 *       - 2 days of quiet            -> follow-up 1
 *       - 5 more days of quiet       -> follow-up 2, then Done
 *     Follow-ups only go out Monday to Friday, 9 AM to 6 PM Eastern.
 *  3. Every email says "reply stop": any reply stops it. (An optional stop link,
 *     doGet ?stop=..., is off: STOP_LINK.)
 *  4. Alex can stop any lead by changing its Status cell to anything other than Active.
 *
 * Safety switch: LIVE in the Settings tab. While it is not TRUE, emails only go to
 * addresses listed in the Settings tab's "Test addresses" (everything else is logged
 * as "Waiting (not live)" and nothing is sent).
 *
 * Secrets (Zoho client id / secret / refresh token / account id) live in
 * Project Settings > Script properties, never in this file.
 */

var TZ = 'America/New_York';
var FROM = 'alex@siteseenstudio.com';
var ZOHO_ACCOUNTS = 'https://accounts.zoho.com';
var ZOHO_MAIL = 'https://mail.zoho.com';
var FIRST_GAP_DAYS = 2;   // quiet days before follow-up 1
var SECOND_GAP_DAYS = 5;  // quiet days after follow-up 1 before follow-up 2 (day 7 in total)
var SEND_FROM_HOUR = 9, SEND_TO_HOUR = 18;
var STOP_LINK = false;  // Gmail sent the version with a script.google.com stop link to spam; 'reply stop' alone landed in the inbox

var COLS = ['Received', 'Business', 'Name', 'Email', 'Phone', 'What they do', 'Needs',
            'Timeline', 'Current site', 'Message', 'Status', 'Instant reply sent',
            'Follow-up 1 sent', 'Follow-up 2 sent', 'Last checked', 'Notes', 'Stop code'];
var C = {}; COLS.forEach(function (n, i) { C[n] = i + 1; });

/* ---------------- messages (Alex approves these words before LIVE) ---------------- */

function messages_(lead) {
  var first = String(lead.name || '').trim().split(/\s+/)[0] || 'there';
  var biz = String(lead.business || '').trim() || 'your business';
  return {
    instant: {
      subject: 'Got it, ' + first + '!',
      body: [
        'Hey ' + first + ',',
        'Thanks for reaching out! We got your message about ' + biz + ", and we'll get back to you within one business day.",
        "Quick question while you wait: what's the main thing you want your website to do for you? More calls, more bookings, or something else? Just hit reply, one line is plenty.",
        'Talk soon,'
      ]
    },
    follow1: {
      subject: 'Still thinking about it?',
      body: [
        'Hey ' + first + ',',
        'Just checking in about the website for ' + biz + ". Want to hop on a quick 10-minute call this week? Send us a time that works and we'll call you."
      ]
    },
    follow2: {
      subject: "We'll leave it here",
      body: [
        'Hey ' + first + ',',
        "We don't want to crowd your inbox, so this is our last note. If now's not a good time, no worries at all. Whenever you're ready, just reply here and we'll pick it back up."
      ]
    }
  };
}

// Subjects of our own automatic emails, so Alex's personal emails can be told apart.
var OUR_SUBJECTS = /^(Got it, .*!|Still thinking about it\?|We'll leave it here)$/;

var SIGNATURE = ['Alex', 'Site Seen Studio'];

function html_(paragraphs, stopUrl) {
  var p = paragraphs.map(function (t) { return '<p style="margin:0 0 14px">' + esc_(t) + '</p>'; }).join('');
  var sig = '<p style="margin:18px 0 0">' + SIGNATURE.map(esc_).join('<br>') + '</p>';
  var foot = stopUrl
    ? '<p style="margin:26px 0 0;font-size:12px;color:#8a7a6a">Not looking anymore? Reply stop, or <a href="' + esc_(stopUrl) + '" style="color:#8a7a6a">click here</a> and we will not email again.</p>'
    : '<p style="margin:26px 0 0;font-size:12px;color:#8a7a6a">Not looking anymore? Reply stop and we will not email again.</p>';
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#2a1d15">' + p + sig + foot + '</div>';
}

/* ---------------- web app ---------------- */

function doPost(e) {
  var out = { ok: false };
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.botcheck === true || d.botcheck === 'true' || d.botcheck === 'on') return json_({ ok: true });
    var email = clean_(d.email, 200).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'email' });

    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var sh = leads_();
      // one sequence per address: ignore a repeat while one is running or within 30 days
      var rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, COLS.length).getValues() : [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (String(r[C['Email'] - 1]).toLowerCase() === email &&
            (r[C['Status'] - 1] === 'Active' || (new Date() - new Date(r[C['Received'] - 1])) < 30 * 864e5)) {
          sh.getRange(i + 2, C['Notes']).setValue(appendNote_(r[C['Notes'] - 1], 'Sent the form again ' + stamp_(new Date())));
          return json_({ ok: true, repeat: true });
        }
      }
      var now = new Date();
      var code = Utilities.getUuid().replace(/-/g, '');
      var lead = {
        business: clean_(d.business, 120), name: clean_(d.name, 80), email: email,
        phone: clean_(d.phone, 40), what: clean_(d.what_you_do, 120), needs: clean_(d.needs, 200),
        timeline: clean_(d.timeline, 60), site: clean_(d.current_site, 200), message: clean_(d.message, 2000)
      };
      sh.appendRow([now, lead.business, lead.name, email, lead.phone, lead.what, lead.needs,
        lead.timeline, lead.site, lead.message, 'Active', '', '', '', '', '', code]);
      var row = sh.getLastRow();
      var sent = send_(lead, 'instant', code);
      if (sent === true) sh.getRange(row, C['Instant reply sent']).setValue(now);
      else sh.getRange(row, C['Notes']).setValue(sent);
      out.ok = true;
    } finally { lock.releaseLock(); }
  } catch (err) {
    out.error = String(err);
    console.error(err);
  }
  return json_(out);
}

function doGet(e) {
  var code = e && e.parameter && e.parameter.stop;
  var msg = 'This link has expired.';
  if (code) {
    var sh = leads_();
    var vals = sh.getDataRange().getValues();
    for (var i = 1; i < vals.length; i++) {
      if (vals[i][C['Stop code'] - 1] === code) {
        if (vals[i][C['Status'] - 1] === 'Active') sh.getRange(i + 1, C['Status']).setValue('Opted out');
        sh.getRange(i + 1, C['Notes']).setValue(appendNote_(vals[i][C['Notes'] - 1], 'Clicked stop ' + stamp_(new Date())));
        msg = 'Done. You will not get any more emails from us.';
        break;
      }
    }
  }
  return HtmlService.createHtmlOutput(
    '<div style="font-family:Arial,sans-serif;max-width:480px;margin:80px auto;padding:0 24px;color:#2a1d15">' +
    '<h1 style="font-size:22px">Site Seen Studio</h1><p style="font-size:16px">' + esc_(msg) + '</p></div>')
    .setTitle('Site Seen Studio');
}

/* ---------------- hourly check ---------------- */

function tick() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    var sh = leads_();
    if (sh.getLastRow() < 2) return;
    var vals = sh.getRange(2, 1, sh.getLastRow() - 1, COLS.length).getValues();
    var now = new Date();
    var inHours = workHours_(now);
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i], row = i + 2;
      if (r[C['Status'] - 1] !== 'Active') continue;
      var lead = rowLead_(r);
      var instantAt = r[C['Instant reply sent'] - 1];
      if (!instantAt) {
        // not live yet when the form came in, or the send failed: try once more now
        if (!isAllowed_(lead.email)) continue;
        var s0 = send_(lead, 'instant', r[C['Stop code'] - 1]);
        if (s0 === true) sh.getRange(row, C['Instant reply sent']).setValue(now);
        else sh.getRange(row, C['Notes']).setValue(s0);
        continue;
      }
      var f1 = r[C['Follow-up 1 sent'] - 1], f2 = r[C['Follow-up 2 sent'] - 1];
      var seen = mailWith_(lead.email, new Date(r[C['Received'] - 1]));
      sh.getRange(row, C['Last checked']).setValue(now);
      if (seen.theyReplied) {
        sh.getRange(row, C['Status']).setValue('They replied');
        sh.getRange(row, C['Notes']).setValue(appendNote_(r[C['Notes'] - 1], 'Reply found ' + stamp_(seen.theyReplied)));
        continue;
      }
      if (!inHours) continue;
      var lastOut = latest_([instantAt, f1, seen.alexWrote]);
      var quietDays = (now - lastOut) / 864e5;
      if (!f1 && quietDays >= FIRST_GAP_DAYS) {
        var s1 = send_(lead, 'follow1', r[C['Stop code'] - 1]);
        if (s1 === true) sh.getRange(row, C['Follow-up 1 sent']).setValue(now);
        else sh.getRange(row, C['Notes']).setValue(s1);
      } else if (f1 && !f2 && quietDays >= SECOND_GAP_DAYS) {
        var s2 = send_(lead, 'follow2', r[C['Stop code'] - 1]);
        if (s2 === true) {
          sh.getRange(row, C['Follow-up 2 sent']).setValue(now);
          sh.getRange(row, C['Status']).setValue('Done (no reply)');
        } else sh.getRange(row, C['Notes']).setValue(s2);
      }
    }
  } finally { lock.releaseLock(); }
}

/* ---------------- Zoho Mail ---------------- */

function send_(lead, which, code) {
  if (!isAllowed_(lead.email)) return 'Waiting (not live)';
  var m = messages_(lead)[which];
  var url = STOP_LINK ? ScriptApp.getService().getUrl() + '?stop=' + encodeURIComponent(code) : '';
  var res = zoho_('post', '/api/accounts/' + prop_('ZOHO_ACCOUNT_ID') + '/messages', {
    fromAddress: FROM, toAddress: lead.email, subject: m.subject,
    content: html_(m.body, url), mailFormat: 'html'
  });
  if (res.code === 200) return true;
  console.error('send failed', which, lead.email, res.code, res.text);
  return 'Send failed (' + which + ') ' + stamp_(new Date()) + ': ' + res.code;
}

// Looks through the mailbox for mail with this address since the request came in.
function mailWith_(email, since) {
  var out = { theyReplied: null, alexWrote: null };
  var acct = prop_('ZOHO_ACCOUNT_ID');
  [['sender:' + email, 'from'], ['to:' + email, 'to']].forEach(function (q) {
    var res = zoho_('get', '/api/accounts/' + acct + '/messages/search?limit=50&includeto=true&receivedTime=' +
      Date.now() + '&searchKey=' + encodeURIComponent(q[0]));
    if (res.code !== 200) { console.error('search failed', q[0], res.code, res.text); return; }
    var list = (JSON.parse(res.text).data) || [];
    list.forEach(function (m) {
      var t = new Date(Number(m.receivedTime || m.sentDateInGMT || 0));
      if (t < since) return;
      var from = String(m.fromAddress || '').toLowerCase();
      if (q[1] === 'from' && from.indexOf(email) !== -1) {
        if (!out.theyReplied || t > out.theyReplied) out.theyReplied = t;
      }
      if (q[1] === 'to' && from.indexOf(FROM) !== -1) {
        var subj = String(m.subject || '');
        var isOurs = OUR_SUBJECTS.test(subj.trim());
        if (!isOurs && (!out.alexWrote || t > out.alexWrote)) out.alexWrote = t;
      }
    });
  });
  return out;
}

function zoho_(method, path, body) {
  var opts = {
    method: method, muteHttpExceptions: true,
    headers: { Authorization: 'Zoho-oauthtoken ' + token_(), Accept: 'application/json' }
  };
  if (body) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(body); }
  var r = UrlFetchApp.fetch(ZOHO_MAIL + path, opts);
  return { code: r.getResponseCode(), text: r.getContentText() };
}

function token_() {
  var cache = CacheService.getScriptCache();
  var t = cache.get('zoho_token');
  if (t) return t;
  var r = UrlFetchApp.fetch(ZOHO_ACCOUNTS + '/oauth/v2/token', {
    method: 'post', muteHttpExceptions: true,
    payload: {
      refresh_token: prop_('ZOHO_REFRESH_TOKEN'), client_id: prop_('ZOHO_CLIENT_ID'),
      client_secret: prop_('ZOHO_CLIENT_SECRET'), grant_type: 'refresh_token'
    }
  });
  var j = JSON.parse(r.getContentText());
  if (!j.access_token) throw new Error('Zoho token failed: ' + r.getContentText());
  cache.put('zoho_token', j.access_token, 50 * 60);
  return j.access_token;
}

/* ---------------- one-time setup helpers (run from the editor) ---------------- */

// 1. Paste Zoho's Self Client id (B5), secret (B6) and one-time code (B4) into the
//    Settings tab and run this. It moves them into Script properties and clears the cells.
function setupZohoFromCode() {
  var st = settings_();
  var props = PropertiesService.getScriptProperties();
  var id = String(st.getRange('B5').getValue()).trim(), secret = String(st.getRange('B6').getValue()).trim();
  if (id && id !== '(saved)') props.setProperty('ZOHO_CLIENT_ID', id);
  if (secret && secret !== '(saved)') props.setProperty('ZOHO_CLIENT_SECRET', secret);
  st.getRange('B5:B6').setValues([['(saved)'], ['(saved)']]);
  var code = st.getRange('B4').getValue();
  var r = UrlFetchApp.fetch(ZOHO_ACCOUNTS + '/oauth/v2/token', {
    method: 'post', muteHttpExceptions: true,
    payload: { code: code, client_id: prop_('ZOHO_CLIENT_ID'), client_secret: prop_('ZOHO_CLIENT_SECRET'), grant_type: 'authorization_code' }
  });
  var j = JSON.parse(r.getContentText());
  if (!j.refresh_token) throw new Error('No refresh token: ' + r.getContentText());
  PropertiesService.getScriptProperties().setProperty('ZOHO_REFRESH_TOKEN', j.refresh_token);
  settings_().getRange('B4').setValue('(used)');
  CacheService.getScriptCache().put('zoho_token', j.access_token, 50 * 60);
  var a = zoho_('get', '/api/accounts');
  var accts = JSON.parse(a.text).data || [];
  accts.forEach(function (x) {
    if (String(x.primaryEmailAddress || x.mailboxAddress || '').toLowerCase() === FROM)
      PropertiesService.getScriptProperties().setProperty('ZOHO_ACCOUNT_ID', String(x.accountId));
  });
  console.log('Account id: ' + prop_('ZOHO_ACCOUNT_ID'));
}

// 2. Run once: builds the tabs and the hourly check.
function setupSheetAndTrigger() {
  leads_(); settings_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tick') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('tick').timeBased().everyHours(1).create();
}

// Sends all three emails to the first test address right now, to read them in an inbox.
function sendPreviewToTestAddress() {
  var to = testAddresses_()[0];
  if (!to) throw new Error('Add a test address in Settings first');
  var lead = { name: 'Alex Test', business: 'Test Bakery', email: to };
  ['instant', 'follow1', 'follow2'].forEach(function (k) { console.log(k, send_(lead, k, 'preview')); });
}

/* ---------------- sheet helpers ---------------- */

function leads_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Leads');
  if (!sh) {
    sh = ss.insertSheet('Leads', 0);
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.hideColumns(C['Stop code']);
  }
  return sh;
}

function settings_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Settings');
  if (!sh) {
    sh = ss.insertSheet('Settings');
    sh.getRange('A1:B6').setValues([
      ['LIVE (TRUE = emails go to everyone who fills in the form)', false],
      ['Test addresses (comma separated, they always get emails)', ''],
      ['', ''],
      ['Zoho one-time code (setup only)', ''],
      ['Zoho client id (setup only)', ''],
      ['Zoho client secret (setup only)', '']
    ]);
    sh.setColumnWidth(1, 420); sh.setColumnWidth(2, 320);
  }
  return sh;
}

function isAllowed_(email) {
  var live = settings_().getRange('B1').getValue();
  if (live === true || String(live).toUpperCase() === 'TRUE') return true;
  return testAddresses_().indexOf(String(email).toLowerCase()) !== -1;
}
function testAddresses_() {
  return String(settings_().getRange('B2').getValue() || '').toLowerCase().split(/[,\s]+/).filter(String);
}
function rowLead_(r) {
  return { business: r[C['Business'] - 1], name: r[C['Name'] - 1], email: String(r[C['Email'] - 1]).toLowerCase() };
}
function workHours_(d) {
  var day = Number(Utilities.formatDate(d, TZ, 'u')); // 1 = Monday ... 7 = Sunday
  var h = Number(Utilities.formatDate(d, TZ, 'H'));
  return day <= 5 && h >= SEND_FROM_HOUR && h < SEND_TO_HOUR;
}
function latest_(arr) {
  var best = 0;
  arr.forEach(function (x) { if (x) { var t = new Date(x).getTime(); if (t > best) best = t; } });
  return new Date(best);
}
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
function clean_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function stamp_(d) { return Utilities.formatDate(d, TZ, 'MMM d h:mm a'); }
function appendNote_(old, add) { return old ? old + ' | ' + add : add; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Sends all three emails, then only the instant one is needed for a quick check.
function testInstantOnly() {
  var to = testAddresses_()[0];
  console.log(send_({ name: 'Alex Test', business: 'Test Bakery', email: to }, 'instant', 'preview'));
}

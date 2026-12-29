/* Preview only: shows what a visitor and the office would get after the form is sent. Nothing is sent. */
(function(){
  'use strict';
  var d=document;
  function esc(t){var n=d.createElement('i');n.textContent=t==null?'':String(t);return n.innerHTML}
  /* scrolls this page only, never the page around it */
  var touched=0; ['wheel','touchstart','pointerdown','keydown'].forEach(function(t){ window.addEventListener(t,function(){touched=performance.now()},{passive:true,capture:true}) });
  function go(n,off,quick){
    var t0=performance.now(); function to(b){ scrollTo({top:Math.max(0,n.getBoundingClientRect().top+scrollY-off),behavior:b}) }
    to(quick||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth');
    /* Safari drops a smooth scroll when the page gets shorter on the way, so look again */
    clearTimeout(go.t); go.t=setTimeout(function(){ if(touched<t0&&Math.abs(n.getBoundingClientRect().top-off)>6) to('auto') },quick?250:1000);
  }
  function val(f,label){
    var q=f.querySelector('[data-k="'+label+'"]'); if(q) return q.value;
    var hit=''; [].forEach.call(f.querySelectorAll('label.kb-adv-form-label'),function(l){
      if(!hit&&l.textContent.replace('*','').trim().toLowerCase()===label.toLowerCase()){var i=d.getElementById(l.htmlFor); if(i) hit=i.value}
    }); return hit;
  }
  /* his own line, from the Free Estimate page */
  var NEXT='A member of our team will reach out to schedule a day and time to speak by phone.', LINE='We got your request. '+NEXT;
  /* what they asked for, in a few words */
  function project(f){
    var pick=[].map.call(f.querySelectorAll('[data-s]:checked'),function(o){return o.value}); [].forEach.call(f.querySelectorAll('select[multiple]'),function(s){[].forEach.call(s.selectedOptions,function(o){pick.push(o.textContent.trim())})});
    if(pick.length) return pick[0].replace(/\s*[–-]\s.*$/,'').toLowerCase();
    return 'project';
  }
  var css=d.createElement('style');
  css.textContent='.pv-fill{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;background:#282828;color:#fff;border-radius:10px;padding:12px 14px;margin:0 0 22px;font:500 15px/1.45 Raleway,Arial,sans-serif}'+
  '.pv-fill button,.pv-go{min-height:44px;border:0;border-radius:6px;background:#eebf84;color:#282828;font:600 15px/1.2 Poppins,Arial,sans-serif;padding:10px 16px;cursor:pointer;box-shadow:none}.pv-fill button:hover,.pv-go:hover{background:#fff;color:#63251f}'+
  '.pv-msgs{margin:26px 0 0;padding:22px 18px;background:#282828;border-radius:14px;color:#fff;font:500 15px/1.55 Raleway,Arial,sans-serif}'+
  '.pv-msgs h4{font:600 16px/1.4 Poppins,Arial,sans-serif;color:#eebf84;margin:0 0 4px;text-transform:none;letter-spacing:0}.pv-msgs>p{margin:0 0 16px;color:#e9e2dc}'+
  '.pv-msg{background:#fff;color:#282828;border-radius:12px;padding:14px 16px;margin:0 0 12px;opacity:0;transform:translateY(14px);animation:pvin .55s cubic-bezier(.2,.7,.2,1) forwards}'+
  '.pv-msg small{display:block;font:600 13px/1.4 Poppins,Arial,sans-serif;color:#63251f;margin:0 0 6px}.pv-msg b{display:block;margin:0 0 4px}.pv-msg p{margin:0 0 8px}.pv-msg p:last-child{margin:0}'+
  '.pv-text{display:inline-block;background:#e9e9eb;border-radius:18px 18px 18px 5px;padding:11px 15px;font:500 16px/1.4 -apple-system,"Segoe UI",Arial,sans-serif;color:#111}'+
  '@keyframes pvin{to{opacity:1;transform:none}}@keyframes pvup{from{opacity:0}}.dc-thanks{animation:pvup .5s ease-out}@media (prefers-reduced-motion:reduce){.pv-msg{animation:none;opacity:1;transform:none}.dc-thanks{animation:none}}';
  d.head.appendChild(css);

  window.dccReply=function(f){
    if(f.style.display==='none') return; /* one reply per form */
    var full=(val(f,'Name')||'Jordan Sample').trim(), name=full.split(/\s+/)[0], town=val(f,'City').trim(), proj=project(f), note=(val(f,'Project Details')||val(f,'Please provide us with details about your project')).trim(), tel=(val(f,'Phone Number')||val(f,'Phone')).trim();
    var box=f.querySelector('.dc-consent input'), texts=!!(box&&box.checked);
    var out=d.createElement('div'); out.className='dc-thanks'; out.tabIndex=-1; out.setAttribute('role','status');
    out.innerHTML='<h3>Thank you, '+esc(name)+'.</h3><p>'+LINE+'</p>'+
      '<p style="margin:0"><a class="dc-btn" href="tel:+17082931700">Can’t wait? Call (708) 293-1700</a></p>'+
      '<div class="pv-msgs"><h4>What goes out a few seconds later</h4><p>Sample wording. This is a demo, so nothing was really sent.</p>'+
      '<div class="pv-msg" style="animation-delay:.5s"><small>Email to the visitor</small><b>We got your request, '+esc(name)+'</b><p>Hi '+esc(name)+',</p><p>Thanks for reaching out about your '+esc(proj)+'. '+LINE+'</p><p>Design Concepts Custom Spaces<br>(708) 293-1700</p></div>'+
      (texts?'<div class="pv-msg" style="animation-delay:1.3s"><small>Text to the visitor</small><span class="pv-text">Design Concepts Custom Spaces: Hi '+esc(name)+', we got your request. We’ll reach out to schedule a day and time to speak by phone. Msg &amp; data rates may apply. Reply HELP for help, STOP to opt out.</span></div>'
            :'<div class="pv-msg" style="animation-delay:1.3s"><small>No text this time</small><p>The text box was left empty, so only the email goes out.</p></div>')+
      '<div class="pv-msg" style="animation-delay:2.1s"><small>Alert to you</small><p>New request from '+esc(full)+(town?', '+esc(town):'')+'. '+(note?'“'+esc(note)+'” ':'')+(tel?'Call '+esc(tel)+'.':'')+'</p></div></div>';
    var tip=d.querySelector('.pv-fill'); if(tip) tip.style.display='none';
    f.parentNode.insertBefore(out,f); f.style.display='none';
    go(out,92,true); out.focus({preventScroll:true});
  };

  function fill(f,quick){
    var v={'Name':'Jordan Sample','Address':'123 Sample Street','Street':'123 Sample Street','City':'Orland Park','State':'IL','Zip Code':'60462','Email':'jordan@example.com','Phone Number':'(708) 555-0142','Phone':'(708) 555-0142','Project Details':'We’d like to update our kitchen and add an island.'}; v['Please provide us with details about your project']=v['Project Details'];
    [].forEach.call(f.querySelectorAll('label.kb-adv-form-label'),function(l){
      var k=l.textContent.replace('*','').trim(), i=d.getElementById(l.htmlFor); if(!i) return;
      if(v[k]) i.value=v[k];
      else if(i.type==='date'){var t=new Date();t.setMonth(t.getMonth()+2);i.value=t.toISOString().slice(0,10)}
      else if(k==='Project Budget'&&i.options.length>2) i.selectedIndex=i.options.length>>1;
      else if(i.tagName==='SELECT'&&!i.multiple&&!i.value&&i.options.length>1) i.selectedIndex=1;
    });
    var s=[].filter.call(f.querySelectorAll('select[multiple] option'),function(o){return /^Complete Kitchen Renovation/.test(o.textContent.trim())})[0]; if(s) s.selected=true;
    var c=f.querySelector('.dc-consent input'); if(c) c.checked=true;
    var b=f.querySelector('.dc-consent')||f; go(b,Math.max(24,(innerHeight-b.offsetHeight)/2),quick);
  }
  window.dccFill=function(f){
    var v={'Name':'Jordan Sample','Phone Number':'(708) 555-0142','Email':'jordan@example.com','Address':'123 Sample Street','City':'Orland Park','State':'IL','Zip Code':'60462','Project Budget':'$20,000-50,000','Project Details':'We’d like to update our kitchen and add an island.'};
    for(var k in v) f.querySelector('[data-k="'+k+'"]').value=v[k];
    var t=new Date(); t.setMonth(t.getMonth()+2); f.querySelector('[data-k="Approximate Start Date"]').value=t.toISOString().slice(0,10);
    f.querySelector('[name=btc][value="Call me after 5PM"]').checked=true; f.querySelector('[data-s][value="Complete Kitchen Renovation"]').checked=true;
  };
  window.dccDo=window.dccDo||{};
  window.dccDo.fill=function(){var f=d.querySelector('form.kb-advanced-form'); if(f&&f.style.display!=='none') fill(f)};
  /* the meeting page shows the messages next to the phone, so the page itself keeps quiet */
  window.dccDo.quiet=function(){var m=d.querySelector('.pv-msgs'); if(m) m.style.display='none'};
  window.dccDo.send=function(){var f=d.querySelector('form.kb-advanced-form'); if(f&&f.style.display!=='none'){fill(f,true);setTimeout(function(){window.dccReply(f)},1500)}};
  d.addEventListener('DOMContentLoaded',function(){
    [].forEach.call(d.querySelectorAll('form.kb-advanced-form'),function(f){
      var n=d.createElement('div'); n.className='pv-fill'; n.innerHTML='<button type="button">Fill it in for me</button><span>This is a demo. Nothing you type here is sent or saved.</span>';
      n.firstChild.onclick=function(){fill(f)}; f.parentNode.insertBefore(n,f);
    });
  });
})();

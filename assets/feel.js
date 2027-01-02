/* The feel of the site, the parts CSS can't do. Pairs with feel.css. Every page works the same without it.
   Load it in the head, not deferred: it has to be there when a new page first shows. */
(function(){
  var d=document,root=d.documentElement,EASE='cubic-bezier(.22,1,.36,1)';
  var calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');

  /* which way is the new page? Same order as the menu. */
  var ORDER=['index','work','how-it-works','story','services','questions','websites-for-food-trucks','websites-for-fishing-charters','websites-for-contractors','guides','checkup','quote'];
  function place(u){var p=new URL(u,location.href).pathname;if(/\/guides\//.test(p))return ORDER.indexOf('guides')+(/\/guides\/(index\.html)?$/.test(p)?0:.5);
    var i=ORDER.indexOf(p.split('/').pop().replace(/\.html$/,'')||'index');return i<0?ORDER.length:i}
  addEventListener('pagereveal',function(e){
    var from=null;try{from=navigation.activation.from}catch(x){}
    root.classList.remove('fl-came');
    if(!e.viewTransition||calm.matches||!from||!from.url)return;
    root.style.setProperty('--dx',place(location.href)<place(from.url)?'-18px':'18px');
    if(d.body)root.offsetWidth; /* coming back to a page kept in memory: play it again */
    root.classList.add('fl-came');
    /* fl-came stays on: taking it off would let the page's own entrance play a second time */
    var done=function(){setTimeout(function(){root.style.removeProperty('--dx')},500)};
    e.viewTransition.finished.then(done,done);
  });

  /* fetch the next page as soon as someone points at its link, so it opens at once */
  (function(){
    var no=['/preview/*','/work/*'];
    if(window.HTMLScriptElement&&HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')){
      var s=d.createElement('script');s.type='speculationrules';
      s.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'}].concat(no.map(function(p){return{not:{href_matches:p}}}))},eagerness:'moderate'}]});
      d.head.appendChild(s);return}
    var got={};
    function ask(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.origin!==location.origin||a.pathname===location.pathname||got[a.pathname]||/^\/(preview|work)\//.test(a.pathname)||(navigator.connection&&navigator.connection.saveData))return;
      got[a.pathname]=1;var l=d.createElement('link');l.rel='prefetch';l.href=a.pathname;d.head.appendChild(l)}
    d.addEventListener('pointerover',ask,{passive:true});d.addEventListener('touchstart',ask,{passive:true});
  })();

  /* a quick tap still shows the whole press */
  var PRESS='.pill,.mbtn,.nsm,.chip,.picks label,.seg label,.fx-ms,.ck-go,.btn,.visit,.logo,.bar nav a,.alt .mail,.frame,.door,.sheet,.w,.g,.ft,.fz,.tile,.svr a,.qs summary,.more>summary,.gd-list a,.mnav nav a';
  var held=null,t0=0;
  d.addEventListener('touchstart',function(){},{passive:true}); /* iPhones only show a press when a page listens for touches */
  d.addEventListener('pointerdown',function(e){root.classList.add('fl-go');held=e.button===0&&e.target.closest?e.target.closest(PRESS):null;t0=performance.now()},{passive:true});
  d.addEventListener('keydown',function(){root.classList.add('fl-go')},{once:true});
  d.addEventListener('pointercancel',function(){held=null},{passive:true});
  d.addEventListener('pointerup',function(){var h=held,left=120-(performance.now()-t0);held=null;if(!h||left<=0||calm.matches)return;
    h.classList.add('fl-tap');setTimeout(function(){h.classList.remove('fl-tap')},left)},{passive:true});

  /* folds that have no motion of their own: the height glides, in and out at one pace */
  d.addEventListener('click',function(e){
    var s=e.target.closest&&e.target.closest('summary'),x=s&&s.parentElement;
    if(!x||e.defaultPrevented||calm.matches||!x.matches('details.more')||!x.animate)return;
    e.preventDefault();if(x.dataset.mv)return;x.dataset.mv='1';
    var h=x.offsetHeight,opening=!x.open,h1;
    if(opening){x.open=true;h1=x.offsetHeight}else{x.open=false;h1=x.offsetHeight;x.open=true;x.classList.add('fl-shut')}
    x.style.overflow='hidden';
    var a=x.animate([{height:h+'px'},{height:h1+'px'}],{duration:Math.min(420,240+Math.abs(h1-h)*.25),easing:EASE});
    a.onfinish=a.oncancel=function(){if(!opening)x.open=false;x.classList.remove('fl-shut');x.style.overflow='';delete x.dataset.mv};
  });

  function ready(){
    /* the menu line */
    (function(){
      var nav=d.querySelector('.bar nav');if(!nav||!nav.querySelector('a span'))return;
      var line=d.createElement('i'),now=nav.querySelector('a[aria-current]');line.className='fl-line';line.setAttribute('aria-hidden','true');
      function put(a,glide){
        if(!a){line.classList.remove('on');return}
        var n=nav.getBoundingClientRect(),r=a.querySelector('span').getBoundingClientRect();if(!r.width)return;
        var was=line.classList.contains('on');
        line.classList.toggle('go',!!glide&&was&&!calm.matches);
        line.style.width=r.width+'px';line.style.transform='translate('+(r.left-n.left)+'px,'+(r.bottom-n.top+1.5)+'px)';line.classList.add('on');
        if(glide&&!was&&!calm.matches)line.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:340,easing:EASE});
      }
      nav.appendChild(line);root.classList.add('fl-nav');put(now);
      var at=now;function to(a){if(a===at&&line.classList.contains('on'))return;at=a;put(a,true)}
      nav.addEventListener('pointerover',function(e){if(!fine.matches)return;var a=e.target.closest('a');if(a)to(a)});
      nav.addEventListener('pointerleave',function(){to(now)});
      nav.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))to(e.target.closest('a'))});
      nav.addEventListener('focusout',function(){to(now)});
      function again(){put(at)}addEventListener('resize',again);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(again);
    })();

    /* the corners */
    (function(){
      if(!fine.matches||calm.matches)return;
      var CARD='.frame,.w,.g',vf=null,on=null,last=null,off=0;
      function show(c){
        clearTimeout(off);if(c===on)return;
        if(!vf){vf=d.createElement('span');vf.className='fl-vf';vf.setAttribute('aria-hidden','true');vf.innerHTML='<i></i><i></i><i></i><i></i>'}
        var im=c.querySelector('.w-im,.g-im')||c,from=on&&vf.isConnected?vf.getBoundingClientRect():null,g=12;
        on=c;c.appendChild(vf);
        var cr=c.getBoundingClientRect(),r=im.getBoundingClientRect();
        vf.style.left=(r.left-cr.left-g)+'px';vf.style.top=(r.top-cr.top-g)+'px';vf.style.width=(r.width+2*g)+'px';vf.style.height=(r.height+2*g)+'px';
        vf.offsetWidth;vf.classList.add('on');
        var n=vf.getBoundingClientRect();
        if(from&&from.width)vf.animate([{transform:'translate('+(from.left-n.left)+'px,'+(from.top-n.top)+'px)',width:from.width+'px',height:from.height+'px'},{transform:'none',width:n.width+'px',height:n.height+'px'}],{duration:420,easing:EASE});
        else vf.animate([{transform:'scale(1.06)'},{transform:'scale(.99)',offset:.6},{transform:'none'}],{duration:380,easing:'ease-out'});
      }
      function hide(){clearTimeout(off);off=setTimeout(function(){if(vf)vf.classList.remove('on');on=null},140)}
      d.addEventListener('pointerover',function(e){var c=e.target.closest&&e.target.closest(CARD);if(c)show(c);else if(on)hide()},{passive:true});
      root.addEventListener('pointerleave',hide);
      d.addEventListener('focusin',function(e){var c=e.target.closest(CARD);if(c&&e.target.matches(':focus-visible'))show(c);else if(on&&!c)hide()});
    })();
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();
})();

/* Meta pixel, so Site Seen Studio can show its ads to people who opened the studio's own pages. This file is not on the
   example sites or the owners' previews, so the pixel isn't either. It counts page visits only: no clicks, no form answers.
   It stays off on the privacy page, on the checkup (people type web addresses there), for browsers that ask not to be tracked,
   in European time zones (the law there needs a yes first) and for anyone who turned it off on the privacy page.
   Anything changed here has to match "Cookies and analytics" in privacy.html. */
(function(){
  var ID='META_PIXEL_ID',d=document,n=navigator,KEY='ss-no-pixel',off=false,zone='';
  function has(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
  function ready(f){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',f);else f()}
  ready(function(){
    var b=d.getElementById('pixel-off');if(!b)return;
    var say=d.getElementById('pixel-say');
    function paint(){off=has();b.textContent=off?'Turn the Meta pixel back on':'Turn off the Meta pixel';say.textContent=off?'The Meta pixel is off in this browser.':''}
    b.hidden=false;paint();
    b.addEventListener('click',function(){
      try{if(has())localStorage.removeItem(KEY);else{localStorage.setItem(KEY,'1');
        ['','; domain=.siteseenstudio.com'].forEach(function(x){['_fbp','_fbc'].forEach(function(c){d.cookie=c+'=; path=/; max-age=0'+x})})}paint()}
      catch(e){say.textContent='This browser blocks saved settings, so the choice could not be kept.'}
    });
  });
  try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  if(!/^\d+$/.test(ID)||!/^(www\.)?siteseenstudio\.com$/.test(location.hostname)||/\/(privacy|checkup)(\.html)?$/.test(location.pathname))return;
  if(has()||n.globalPrivacyControl||n.doNotTrack==='1'||/^(Europe\/|Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta)/.test(zone))return;
  ready(function(){[].forEach.call(d.querySelectorAll('footer a[href$="privacy.html"]'),function(a){var t=a.querySelector('.t')||a;t.textContent='Privacy and ad choices';a.href=a.getAttribute('href')+'#ads'})});
  function go(){
    if(window.fbq)return;
    var q=window.fbq=function(){q.callMethod?q.callMethod.apply(q,arguments):q.queue.push(arguments)};
    if(!window._fbq)window._fbq=q;q.push=q;q.loaded=true;q.version='2.0';q.queue=[];
    q.disablePushState=true; /* the menu adds history steps, which aren't visits */
    var s=d.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';d.head.appendChild(s);
    q('set','autoConfig',false,ID);q('init',ID);q('track','PageView');
  }
  if(d.readyState==='complete')go();else addEventListener('load',go);
})();

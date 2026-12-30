(function(w){var got={},wait={};
w.dccPack=function(n,a){got[n]=a;(wait[n]||[]).forEach(function(f){f()});delete wait[n]};
w.dccImg=function(s,cb){ if(!s||s.charAt(0)!=='@') return cb(s); var q=s.slice(1).split('.'),n=q[0]; function f(){cb(got[n][+q[1]])}
 if(got[n]) return f(); if(wait[n]) return wait[n].push(f); wait[n]=[f]; var e=document.createElement('script'); e.src='../k/'+n+'.js'; document.head.appendChild(e); };
})(window);
/* David's demo, Dec 29. Loads before after.js. */
(function(){
  'use strict';
  var d=document,w=window,framed=w.parent!==w;
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $(s,c){return (c||d).querySelector(s)} function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}

  /* ---- demo only: calls, emails and links outside show a note, and no form is ever sent ---- */
  function sheet(big,small){
    var o=$('.pv-sheet'); if(o) o.remove();
    o=d.createElement('div'); o.className='pv-sheet'; o.setAttribute('role','status'); o.innerHTML='<b></b><span></span>';
    o.firstChild.textContent=big; o.lastChild.textContent=small; d.body.appendChild(o);
    setTimeout(function(){o.classList.add('on')},20); clearTimeout(sheet.t); sheet.t=setTimeout(function(){o.classList.remove('on');setTimeout(function(){o.remove()},300)},4200);
  }
  d.addEventListener('submit',function(e){ e.preventDefault(); e.stopImmediatePropagation(); if(e.target.classList.contains('kb-advanced-form')) w.dccReply(e.target); },true);
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a||e.defaultPrevented) return;
    var h=a.getAttribute('href');
    if(a.hasAttribute('data-ig')){ sheet('Opens your Instagram','Each project gets a link to its own post once you pick them.'); return; }
    if(/^tel:/.test(h)){ e.preventDefault(); sheet('Calls (708) 293-1700','On the real site, this tap starts the call to your office.'); return; }
    if(/^mailto:/.test(h)){ e.preventDefault(); sheet('New email to Dave@DCCSpaces.com','On the real site, this opens a new email.'); return; }
    if(/^https?:/.test(h)){ e.preventDefault(); return; }
    if(framed&&/^[a-z-]+\.html/.test(h)&&!e.ctrlKey&&!e.metaKey){ e.preventDefault(); w.parent.postMessage({dcc:1,to:h.replace(/\.html.*/,'')},'*'); }
  });
  if(framed) w.addEventListener('pageshow',function(){ w.parent.postMessage({dcc:1,title:d.title},'*') });

  /* ---- 1b. smooth taps: menu, submenu, form lists ---- */
  var EASE='cubic-bezier(.22,.8,.2,1)';
  function glide(el){ var y=Math.abs(el.getBoundingClientRect().top); el.scrollIntoView({block:'start',behavior:calm||y>2600?'auto':'smooth'}) }
  /* open or close a box by height; a second tap halfway turns it around from where it is */
  function fold(box,open,done){
    var run=box._run, now=box.getBoundingClientRect().height; if(run) run.cancel(); if(box._held){ box._held.cancel(); box._held=null }
    var full=box.scrollHeight; if(open&&!run) now=0;
    var c=getComputedStyle(box),on={paddingTop:c.paddingTop,paddingBottom:c.paddingBottom,marginTop:c.marginTop,marginBottom:c.marginBottom},off={paddingTop:0,paddingBottom:0,marginTop:0,marginBottom:0};
    box.style.overflow='hidden'; box.style.boxSizing='border-box';
    run=box._run=box.animate([Object.assign({height:now+'px',opacity:open?.2:1},open?off:on),Object.assign({height:(open?full:0)+'px',opacity:open?1:0},open?on:off)],{duration:Math.round(Math.min(560,Math.max(320,240+full*.6))),easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    run.onfinish=function(){ box._run=null; if(done) done(); if(open||done){ this.cancel(); box.style.overflow=box.style.boxSizing='' } else box._held=this };
  }
  function smooth(){
    /* lets :active styles show on an iPhone */
    d.addEventListener('touchstart',function(){},{passive:true});
    /* the menu stays drawn until it has slid all the way out */
    $$('[data-toggle-target="#mobile-drawer"]').forEach(function(b){ b.dataset.toggleDuration=calm?10:420 });
    /* coming back with the back button: never land on an open menu */
    w.addEventListener('pageshow',function(e){ var m=$('#mobile-drawer.active .drawer-toggle'); if(e.persisted&&m) m.click() });
    if(calm||!d.body.animate) return;
    $$('#mobile-menu .drawer-sub-toggle').forEach(function(b){
      b.dataset.toggleDuration=600; var li=b.closest('li'),ul=$('.sub-menu',li),was;
      /* read it before the theme's own click handler runs, move it right after */
      li.addEventListener('click',function(e){ if(b.contains(e.target)) was=b.getAttribute('aria-expanded')==='true' },true);
      li.addEventListener('click',function(e){ if(b.contains(e.target)) fold(ul,!was) });
    });
    $$('.de details').forEach(function(x){
      var sum=$('summary',x),body=sum.nextElementSibling; if(!body) return;
      sum.addEventListener('click',function(e){
        e.preventDefault(); var open=!x.open||x.classList.contains('is-shutting');
        x.classList.toggle('is-shutting',!open); if(open) x.open=true;
        fold(body,open,function(){ if(!open){x.open=false;x.classList.remove('is-shutting')} });
      });
    });
  }

  /* ---- 2. home page photos ---- */
  /* the Call and Free Estimate pill slips away on the way down, and is back when you scroll up or stop */
  function pill(){
    var b=$('.dc-bar'); if(!b||calm) return;
    var last=w.scrollY,t;
    function put(x){ b.classList.toggle('is-scroll',x) }
    w.addEventListener('scroll',function(){
      var y=w.scrollY,dy=y-last,end=d.documentElement.scrollHeight-w.innerHeight;
      if(Math.abs(dy)>4){ last=y; put(dy>0&&y>60&&y<end-20&&!b.contains(d.activeElement)); }
      clearTimeout(t); t=setTimeout(function(){put(false)},650);
    },{passive:true});
  }
  function six(){
    var g=$('.dc-home6'); if(!g||calm||!matchMedia('(min-width:768px)').matches||!w.IntersectionObserver) return;
    g.classList.add('dm-six'); var im=$$('img',g); im.forEach(function(i){i.loading='eager'});
    var io=new IntersectionObserver(function(es){
      if(!es[0].isIntersecting) return; io.disconnect(); var ran;
      function go(){ if(ran) return; ran=1; g.classList.add('go'); setTimeout(function(){g.classList.add('done')},2300) }
      Promise.all(im.map(function(i){return i.decode?i.decode().catch(function(){}):1})).then(go); setTimeout(go,1500);
    },{threshold:.35}); io.observe(g);
  }

  /* ---- 5. estimate form ---- */
  function est(){
    var f=$('.de'); if(!f) return;
    var sets=$$('fieldset',f),tabs=$$('.de-steps button',f),at=0,far=0,bar=$('.dc-bar');
    function bad(b){
      var r=$('input[type=radio]',b); if(r) return !$('input:checked',b);
      var i=$('input,select,textarea',b); return !i.value.trim()||!i.checkValidity();
    }
    function check(k){
      var first; $$('[data-need]',sets[k]).forEach(function(b){ var x=!b.hidden&&bad(b); b.classList.toggle('bad',x); if(x&&!first) first=b; });
      if(first){ var i=$('input,select,textarea',first); i.focus({preventScroll:true}); first.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'}); } return !first;
    }
    function go(k,quiet){
      at=k; far=Math.max(far,k);
      sets.forEach(function(s,i){s.hidden=i!==k; s.classList.toggle('is-in',i===k&&!quiet)});
      tabs.forEach(function(t,i){ var li=t.parentNode; li.className=i===k?'is-on':i<far||i<k?'is-done':''; t.disabled=i>far; if(i===k) t.setAttribute('aria-current','step'); else t.removeAttribute('aria-current') });
      if(!quiet){ glide(f); $('h2',sets[k]).focus({preventScroll:true}); }
    }
    f.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      if(b.dataset.go==='next'){ if(check(at)) go(at+1); }
      else if(b.dataset.go==='back') go(at-1);
      else if(b.dataset.go==='send'){ if(check(at)) w.dccReply(f); }
      else if(b.dataset.step){ var k=+b.dataset.step; for(var i=at;i<k;i++) if(!check(i)) { if(i!==at){go(i);check(i)} return } go(k); }
    });
    f.addEventListener('keydown',function(e){ if(e.key==='Enter'&&/^(text|tel|email|date)$/.test(e.target.type)){ e.preventDefault(); $('.go',sets[at]).click(); } });
    f.addEventListener('input',function(e){ var b=e.target.closest('.bad'); if(b&&!bad(b)) b.classList.remove('bad'); });
    f.addEventListener('change',function(){
      var no=$('[data-k="Job Location"]',f).value.indexOf('Different')!==0; $('.de-job',f).hidden=no;
      $$('details',f).forEach(function(x){ var n=$$('input:checked',x).length; $('b',x).textContent=n?n+' picked':'' });
    });
    $('.de-demo button').onclick=function(){ w.dccFill(f); f.dispatchEvent(new Event('change')); $$('.bad',f).forEach(function(b){b.classList.remove('bad')}); far=2; go(at,true); f.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'}); };
    if(bar){ f.addEventListener('focusin',function(e){ if(/^(text|tel|email|date|textarea)$/.test(e.target.type)) bar.classList.add('is-away') }); f.addEventListener('focusout',function(){bar.classList.remove('is-away')}); }
    go(0,true);
  }

  /* ---- 6. portfolio ---- */
  function port(){
    var box=$('.dp'),P=w.DCC_PHOTOS; if(!box||!P) return;
    var list=$('.dp-list',box),side=$('.dp-side',box),pick=$('.dp-pick',box),head=$('.dp-head',box),cols=$('.dp-cols',box),end=$('.dp-end',box);
    pick.insertBefore(d.createElement('i'),pick.firstChild); var tiles=false; var at=0,shown=0,H=[],C=[],full=[],n=0;
    P.forEach(function(c,i){ var li=d.createElement('li'); li.style.setProperty('--i',i); li.innerHTML='<button type="button"></button>'; var b=li.firstChild; b.innerHTML='<i></i><span>'+c.short+'</span>'; b.onclick=function(){open(i,true)}; list.appendChild(li); });
    var seen=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var b=e.target,im=$('img',b); seen.unobserve(b); im.onload=function(){b.classList.add('in')}; w.dccImg(im.dataset.src,function(s){ im.src=s; if(im.complete&&im.naturalWidth) b.classList.add('in') }); }) },{rootMargin:'500px 0px'});
    function more(k){
      var c=P[at],to=Math.min(c.photos.length,shown+k);
      for(;shown<to;shown++)(function(i){
        var p=c.photos[i],b=d.createElement('button'),r=p[2]/p[1]; b.type='button'; b.className='dp-ph'; b.style.aspectRatio=p[1]+'/'+p[2]; b.setAttribute('aria-label',p[3]?'Open photo: '+p[3]:'Open this photo');
        var im=d.createElement('img'); im.dataset.src=p[0]; im.alt=p[3]; b.appendChild(im); b.onclick=function(){w.dcSpaces.look(full,i)};
        var m=0; H.forEach(function(h,j){if(h<H[m]-.01)m=j}); H[m]+=r; C[m].appendChild(b); seen.observe(b);
      })(shown);
      if(shown>=c.photos.length&&!end.firstChild){ var nx=P[(at+1)%P.length],b=d.createElement('button'); b.type='button'; b.className='dc-btn'; b.textContent='Next: '+nx.name; b.onclick=function(){open((at+1)%P.length,true)}; end.appendChild(b); }
    }
    function open(i,move){
      at=i; shown=0; if(tiles) box.classList.add('is-open'); var c=P[i]; n=innerWidth<700?1:3; H=[];C=[]; cols.textContent=''; end.textContent='';
      for(var k=0;k<n;k++){H.push(0);C.push(cols.appendChild(d.createElement('div')))}
      full=c.photos.map(function(p){var m=new Image();m.alt=p[3];m.setAttribute('data-large',p[0]);return m});
      pick.style.setProperty('--i',i); $('h3',head).textContent=c.name; $('p',head).textContent='Tap a photo to see it larger.';
      $$('button',list).forEach(function(b,j){ if(j===i) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current') });
      if(tiles){ var on=$('[aria-current]',list); var lr=list.getBoundingClientRect(),br=on.getBoundingClientRect(); list.scrollTo({left:list.scrollLeft+br.left-lr.left-Math.max(0,Math.min(120,(lr.width-br.width)/2-22)),behavior:'smooth'}) }
      $('span',pick).textContent=c.short; shut(); more(n*4);
      if(move){ glide(box); if(!calm&&cols.animate) cols.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380,easing:EASE}) }
    }
    function shut(){ side.classList.remove('open'); pick.setAttribute('aria-expanded','false') }
    pick.onclick=function(){ pick.setAttribute('aria-expanded',String(side.classList.toggle('open'))) };
    d.addEventListener('click',function(e){ if(!side.contains(e.target)) shut() }); d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&side.classList.contains('open')){shut();pick.focus()} });
    new IntersectionObserver(function(es){ if(es[0].isIntersecting) tick() },{rootMargin:'900px 0px'}).observe(end);
    function tick(){ if((!tiles||box.classList.contains('is-open'))&&shown<P[at].photos.length&&end.getBoundingClientRect().top<innerHeight+900){ more(n*3); requestAnimationFrame(tick) } }
    w.addEventListener('scroll',tick,{passive:true}); w.addEventListener('resize',function(){ var k=innerWidth<700?1:3; if(n&&k!==n&&(!tiles||box.classList.contains('is-open'))) open(at) });
    if(!tiles) open(0);
  }
  d.addEventListener('DOMContentLoaded',function(){ six(); est(); port(); smooth(); pill(); });
})();

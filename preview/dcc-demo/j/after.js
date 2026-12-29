/* Design Concepts Custom Spaces: the upgrades, in one small script.
   1 photos open like elevator doors   2 tap a photo to see it large   3 portfolio loads as you scroll
   4 before and after slider           5 forms, call bar and the year   */
(function(){
  'use strict';
  var d=document, root=d.documentElement;
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var phone=matchMedia('(max-width:767px)');
  root.classList.add('dc-js');

  var TEL='tel:+17082931700';
  var ICON={
    phone:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
    left:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}
  function el(html){var t=d.createElement('template');t.innerHTML=html.trim();return t.content.firstChild}

  /* ---------- 1. doors ---------- */
  var watch=('IntersectionObserver' in window)&&!calm ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ open(e.target); watch.unobserve(e.target); } });
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'}) : null;
  function open(n){
    var im=$('img',n);
    function go(){
      n.classList.add('is-open');
      setTimeout(function(){n.classList.add('is-done')},1350+(+n.style.getPropertyValue('--dc-i')||0)*90);
    }
    if(im&&im.decode){var t=setTimeout(go,1200);im.decode().then(function(){clearTimeout(t);go()},function(){clearTimeout(t);go()});}
    else go();
  }
  function door(n,i){
    if(n.classList.contains('dc-doors')) return;
    var leaf=$('.kb-gal-image-radius,.dc-leaf',n)||$('picture',n); if(!leaf) return;
    leaf.classList.add('dc-leaf'); n.classList.add('dc-doors'); n.style.setProperty('--dc-i',i||0);
    if(watch) watch.observe(n); else n.classList.add('is-open','is-done');
  }
  /* wherever the page comes to rest, a photo that only peeks in opens too, so it never sits there as an empty block */
  var rest;
  function peek(){ if(!watch) return; $$('.dc-doors:not(.is-open):not(.is-closing)').forEach(function(n){ var r=n.getBoundingClientRect(); if(r.height&&r.top<window.innerHeight-4&&r.bottom>4&&r.left<window.innerWidth&&r.right>0){ watch.unobserve(n); open(n) } }) }
  function restSoon(ms){ clearTimeout(rest); rest=setTimeout(peek,ms||450) }
  window.addEventListener('scroll',function(){restSoon()},{passive:true}); window.addEventListener('load',function(){restSoon(120)});
  function doors(sel,cols){ $$(sel).forEach(function(n,i){ door(n,i%cols); }); }
  function setDoors(){
    var c=phone.matches?1:3, g=phone.matches?2:3;
    doors('.kb-gallery-type-grid:not(.dm-six) .kadence-blocks-gallery-item-inner',c);
    doors('.wp-block-gallery figure.wp-block-image',g);
    doors('.dc-card__pic',c);
    /* on a phone the home projects sit in a swipe row: the whole row opens together */
    var row=phone.matches&&$('.dc-cards[data-projects="home"]');
    if(row&&watch&&!row.dataset.dcRow){ row.dataset.dcRow='1'; new IntersectionObserver(function(es,io){ if(es[0].isIntersecting){ io.disconnect(); $$('.dc-card__pic',row).forEach(function(n){open(n);watch.unobserve(n)}) } },{threshold:.2}).observe(row); }
    doors('.dc-grid figure',g);
    doors('.dc-about-pic',1);
  }
  /* a slow drift while you scroll past, on every photo that opens */
  function drift(){ $$('.dc-doors .dc-leaf').forEach(function(n){n.classList.add('dc-drift')}); }

  /* ---------- 2. photo viewer ---------- */
  var view,stage,count,set=[],at=0,back;
  function build(){
    view=el('<div class="dc-view" role="dialog" aria-modal="true" aria-label="Photo" hidden>'+
      '<div class="dc-view__top"><span aria-live="polite"></span><button type="button" class="dc-view__close" aria-label="Close">'+ICON.close+'</button></div>'+
      '<div class="dc-view__stage"><img alt=""><button type="button" class="dc-view__prev" aria-label="Previous photo">'+ICON.left+'</button><button type="button" class="dc-view__next" aria-label="Next photo">'+ICON.right+'</button></div>'+
      '<div class="dc-view__foot"><strong>Like what you see?</strong><span><a class="dc-btn" href="'+TEL+'">'+ICON.phone+'(708) 293-1700</a><a class="dc-btn dc-btn--line" href="free-estimate.html">Free Estimate</a></span></div></div>');
    d.body.appendChild(view);
    stage=$('.dc-view__stage',view); count=$('.dc-view__top span',view);
    $('.dc-view__close',view).onclick=shut;
    $('.dc-view__prev',view).onclick=function(){step(-1)};
    $('.dc-view__next',view).onclick=function(){step(1)};
    stage.addEventListener('click',function(e){if(e.target===stage)shut()});
    var x0=null,y0=null;
    stage.addEventListener('touchstart',function(e){if(e.touches.length===1){x0=e.touches[0].clientX;y0=e.touches[0].clientY}else x0=null},{passive:true});
    stage.addEventListener('touchend',function(e){
      if(x0===null) return; var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
      if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)) step(dx<0?1:-1); else if(dy>110) shut();
    },{passive:true});
    d.addEventListener('keydown',function(e){
      if(!view.classList.contains('is-on')) return;
      if(e.key==='Escape') shut(); else if(e.key==='ArrowRight') step(1); else if(e.key==='ArrowLeft') step(-1);
      else if(e.key==='Tab'){
        var f=$$('button,a',view).filter(function(n){return n.offsetParent}),i=f.indexOf(d.activeElement);
        e.preventDefault(); f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();
      }
    });
  }
  function show(dir){
    var im=$('img',stage),src=set[at];
    var n=im.cloneNode(false); n.className=dir>0?'is-next':dir<0?'is-prev':'';
    n.alt=/^\d{8}_\d+/.test(src.alt)?'':src.alt;
    stage.replaceChild(n,im);
    var go=function(){requestAnimationFrame(function(){requestAnimationFrame(function(){n.className=''})})};
    window.dccImg(src.getAttribute('data-large')||src.currentSrc||src.src,function(s){ n.src=s; if(n.decode) n.decode().then(go,go); else go(); });
    var named=src.closest&&src.closest('.pfg-item'); named=named?named.getAttribute('data-title'):''; if(/^\d{8}_\d+/.test(named)) named='';
    count.textContent=(set.length>1?(at+1)+' of '+set.length:'')+(named?' · '+named:'');
    $('.dc-view__prev',view).style.display=$('.dc-view__next',view).style.display=set.length>1?'':'none';
    [1,-1].forEach(function(k){var s=set[(at+k+set.length)%set.length];if(s){var p=new Image();window.dccImg(s.getAttribute('data-large')||s.currentSrc||s.src,function(u){p.src=u})}});
  }
  function step(k){at=(at+k+set.length)%set.length;show(k)}
  function look(list,i){
    if(!view) build();
    set=list;at=i;back=d.activeElement;view.hidden=false;root.classList.add('dc-noscroll');
    show(0);requestAnimationFrame(function(){view.classList.add('is-on');$('.dc-view__close',view).focus({preventScroll:true})});
  }
  function shut(){
    view.classList.remove('is-on');root.classList.remove('dc-noscroll');
    setTimeout(function(){view.hidden=true},300); if(back&&back.focus) back.focus({preventScroll:true});
  }
  function group(imgs){
    imgs.forEach(function(im){
      var h=im.closest('figure,.pfg-item-link,.dc-frame')||im;
      if(h.dataset.dcZoom) return; h.dataset.dcZoom='1';
      h.classList.add('dc-zoom'); h.tabIndex=0; h.setAttribute('role','button');
      h.setAttribute('aria-label',(/^\d{8}_\d+/.test(im.alt)||!im.alt)?'Open this photo':'Open photo: '+im.alt);
      function go(e){
        if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ') return; e.preventDefault();
        var live=imgs.filter(function(x){return x.isConnected}); look(live,live.indexOf(im));
      }
      h.addEventListener('click',go); h.addEventListener('keydown',go);
    });
  }
  /* the photos sliding by at the top of the Portfolio: same viewer, so the call buttons are there too */
  function strip(g){
    if(g.dataset.dcZoom) return; g.dataset.dcZoom='1';
    var list=[];
    $$('a.kb-gallery-item-link',g).forEach(function(a){
      var h=a.getAttribute('href'); if(!h||!/\.(png|jpe?g|webp)/i.test(h)||list.some(function(x){return x.getAttribute('data-large')===h})) return;
      var im=new Image(); im.alt=a.getAttribute('data-alt')||''; im.setAttribute('data-large',h); list.push(im);
    });
    if(!list.length) return;
    g.addEventListener('click',function(e){
      var a=e.target.closest('a.kb-gallery-item-link'); if(!a) return;
      var h=a.getAttribute('href'),i=list.findIndex(function(x){return x.getAttribute('data-large')===h}); if(i<0) return;
      e.preventDefault(); e.stopPropagation(); look(list,i);
    },true);
  }
  function setViewer(){
    $$('.kb-gallery-type-carousel').forEach(strip);
    $$('.wp-block-gallery').forEach(function(g){group($$('img',g))});
    $$('.pfg-grid').forEach(function(g){group($$('img',g))});
    $$('.dc-grid').forEach(function(g){group($$('img',g))});
  }

  function relayout(){dispatchEvent(new Event('resize'))}

  /* ---------- 4. before and after ---------- */
  function setSliders(scope){
    $$('.dc-ba',scope).forEach(function(b){
      var r=$('input',b); if(!r||b.dataset.on) return; b.dataset.on='1';
      function put(){b.style.setProperty('--x',r.value+'%')}
      r.addEventListener('input',function(){b.dataset.used='1';put()}); put();
      if(calm||!('IntersectionObserver' in window)) return;
      /* a small nudge the first time it is on screen, so people see that it moves */
      var io=new IntersectionObserver(function(es){
        if(!es[0].isIntersecting) return; io.disconnect();
        var t0=performance.now();
        (function f(t){
          if(b.dataset.used) return;
          var p=Math.min(1,(t-t0)/2200), v=40+Math.sin(p*Math.PI*2)*20*(1-p*.25);
          r.value=v;put(); if(p<1) requestAnimationFrame(f); else {r.value=40;put()}
        })(t0);
      },{threshold:.55}); io.observe(b);
    });
  }

  /* ---------- 5. forms ---------- */
  function setForms(){
    var bar=$('.dc-bar');
    if(bar) $$('form.kb-advanced-form').forEach(function(f){
      /* on a phone, the buttons step aside while someone is typing */
      f.addEventListener('focusin',function(e){if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.target.type!=='checkbox')bar.classList.add('is-away')});
      f.addEventListener('focusout',function(){bar.classList.remove('is-away')});
    });
    /* the bottom of the page has the same two buttons, so the bar steps aside there */
    var foot=$('.dc-foot');
    if(bar&&foot&&('IntersectionObserver' in window)) new IntersectionObserver(function(es){ bar.classList.toggle('is-foot',es[0].isIntersecting) },{threshold:.6}).observe(foot);
    /* the copyright year changes itself */
    $$('.dc-year').forEach(function(n){n.textContent=new Date().getFullYear()});
  }

  function start(){ setViewer(); setDoors(); drift(); setSliders(d); setForms(); restSoon(300); }
  window.dcSpaces={look:look,refresh:function(){setViewer();setDoors();drift();setSliders(d)},doors:function(){ $$('.dc-doors').forEach(function(n){ n.classList.remove('is-done'); void n.offsetWidth; n.classList.add('is-closing'); n.classList.remove('is-open'); setTimeout(function(){ n.classList.remove('is-closing'); if(watch) watch.observe(n) },750) }); restSoon(1300) }};
  if(d.readyState==='loading') d.addEventListener('DOMContentLoaded',start); else start();
})();

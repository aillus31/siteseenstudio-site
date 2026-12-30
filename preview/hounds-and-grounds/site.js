const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const top_=$('.top'),sheet=$('.sheet'),more=$('.more');
const mark=()=>top_.classList.toggle('on',scrollY>24&&!sheet.classList.contains('open'));addEventListener('scroll',mark,{passive:true});mark();
const set=o=>{sheet.classList.toggle('open',o);sheet.inert=!o;more.setAttribute('aria-expanded',o);more.setAttribute('aria-label',o?'Close pages':'Open pages');document.documentElement.style.overflow=o?'hidden':'';mark()};
sheet.inert=true;more.onclick=()=>set(!sheet.classList.contains('open'));addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('open')){set(false);more.focus()}});addEventListener('pageshow',()=>set(false));matchMedia('(min-width:900px)').onchange=()=>set(false);

/* one entrance for everything: a soft rise, once. Without this file everything is simply there. */
if(!calm&&'IntersectionObserver' in window){
  const o=new IntersectionObserver(E=>E.forEach(x=>{if(x.isIntersecting||x.boundingClientRect.bottom<0){x.target.classList.add('in-view');o.unobserve(x.target)}}),{rootMargin:'0px 0px -6% 0px'});
  $$('main h1,main h2,main .lead,.hero .tx>p,.row,.ph,.days,.kinds,.words,.board>div,.grid>article>h3,.grid>article>p,.time>article>h3,.time>article>p,.spots,.ways,.dog,.ask').filter(e=>!e.parentElement.closest('.ask')).forEach(e=>{e.classList.add('rise');o.observe(e)});
  document.documentElement.classList.add('js')}

/* drinks on a laptop: the two arrows move the row, on a phone it's just swiped */
const many=$('.many');if(many){const [bk,nx]=$$('.arr button'),w=()=>$('li',many).offsetWidth+24,on=()=>{bk.disabled=many.scrollLeft<4;nx.disabled=many.scrollLeft>many.scrollWidth-many.clientWidth-4};
  const go=d=>many.scrollBy({left:d*w()*2,behavior:calm?'auto':'smooth'});bk.onclick=()=>go(-1);nx.onclick=()=>go(1);many.addEventListener('scroll',on,{passive:true});addEventListener('resize',on);on()}

/* the lineup knows what day it is in Summerville */
const dy=$$('[data-day]');if(dy.length){const t=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date());const last=dy.at(-1).dataset.day.split(' ').at(-1);
  if(t>last)$$('[data-wk]').forEach(e=>e.textContent=e.dataset.wk);else dy.forEach(e=>{const D=e.dataset.day.split(' ');if(D.includes(t))e.classList.add('today');else if(D.at(-1)<t)e.classList.add('past')})}

const fm=$('form[data-kit]');if(fm){const n=new Date();fm.date.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);
  const S=$$('.step',fm),bk=$('.acts .back',fm),nx=$('.next',fm),sd=$('[type=submit]',fm),pg=$('.prog',fm),dn=$('.done',fm);let at=0;
  const wrong=s=>{if(s.dataset.pick){let e=$('.kit-err',s);if(!e){e=document.createElement('p');e.className='kit-err';e.setAttribute('role','alert');s.append(e)}const bad=!$('input:checked',s);e.textContent=bad?s.dataset.pick:'';return bad}const b=$$('.in',s).filter(f=>f.kitTouch?.());b[0]?.focus();return b.length>0};
  const show=(i,dir)=>{at=i;S.forEach((s,k)=>{s.hidden=k!==i;s.classList.remove('in1','in-1')});if(dir)S[i].classList.add('in'+dir);pg.hidden=false;$('.now',pg).textContent=`Step ${i+1} of ${S.length}`;pg.style.setProperty('--f',(i+1)/S.length);bk.hidden=!i;nx.hidden=i===S.length-1;sd.hidden=!nx.hidden;
    if(dir){const l=$('legend',S[i]);l.tabIndex=-1;l.style.outline='none';l.focus({preventScroll:true});const y=pg.getBoundingClientRect().top;if(y<84||y>innerHeight*.6)scrollTo({top:scrollY+y-100,behavior:calm?'auto':'smooth'})}};
  const next=()=>{if(!wrong(S[at])&&at<S.length-1)show(at+1,1)};
  nx.onclick=next;bk.onclick=()=>show(at-1,-1);show(0);
  S.forEach(s=>s.dataset.pick&&s.addEventListener('change',()=>{const e=$('.kit-err',s);if(e)e.textContent=''}));
  fm.date_open.onchange=e=>{const o=e.target.checked;fm.date.required=!o;fm.date.disabled=o;if(o)fm.date.value='';fm.date.kitTouch();if(!o){const x=$('#dt-err');if(x)x.textContent='';fm.date.removeAttribute('aria-invalid')}};
  fm.addEventListener('submit',e=>{if(at<S.length-1){e.preventDefault();e.stopImmediatePropagation();next()}},true);
  const day=d=>d?new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}):'No date yet';
  fm.addEventListener('kit:ok',e=>{const d=e.detail,u=$('ul',dn);u.replaceChildren(...[d.kind,day(d.date),d.place,d.people==='Not sure yet'?'Number of people not sure yet':d.people+' people',d.package==='Not sure yet'?'Help me pick the drinks':d.package,d.name+', '+d.phone,d.email,d.note].filter(Boolean).map(t=>{const l=document.createElement('li');l.textContent=t;return l}));
    S.forEach(s=>s.hidden=true);pg.hidden=true;$('.acts',fm).hidden=true;dn.hidden=false;dn.focus({preventScroll:true});dn.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})});
  $('.back',dn).onclick=()=>{dn.hidden=true;$('.acts',fm).hidden=false;show(0,-1)}}

/* once the first screen is in, fetch the rest quietly so nothing is blank when it scrolls up */
addEventListener('load',()=>setTimeout(()=>$$('img[loading=lazy]').forEach(i=>i.loading='eager'),200));

/* The day a guest picks: its real sunset and the daylight tide at Shem Creek (NOAA figures, see tides.js). */
(function(){var i=document.getElementById('bk-d'),c=document.getElementById('bk-s');if(!i||!c||!window.Tides)return;
var T=new Tides({hi:-2,lo:-3,hr:.99,lr:1,lat:32.79,lon:-79.88}),k=Tides.clock;
function show(){var q=(i.value||'').split('-').map(Number),ok=q.length===3&&q[0]>2000&&i.value>=i.min,D;if(ok){D=T.day(q[0],q[1],q[2]);ok=T.has(D.start)&&T.has(D.end)}
 c.hidden=!ok;if(!ok)return;var e=D.ev.filter(function(x){return x.t>D.rise&&x.t<D.set});
 c.querySelector('b').textContent='Sunset '+k(D.set);c.querySelector('span').textContent=(e.length?'Shem Creek: '+e.map(function(x){return(x.high?'high':'low')+' tide '+k(x.t)}).join(', '):'');
 c.classList.remove('go');void c.offsetWidth;c.classList.add('go')}
i.addEventListener('change',show);i.addEventListener('input',show);show()})();

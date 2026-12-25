/* The next days with a low tide in good daylight at the river launch (NOAA's Bacon Bridge figures, see tides.js). */
(function(){var b=document.getElementById('lows');if(!b||!window.Tides)return;
var T=new Tides({hi:165,lo:221,hr:.39,lr:.16,lat:32.96,lon:-80.20}),c=Tides.today(),o='',n=0;
for(var i=1;i<40&&n<4;i++){var g=new Date(Date.UTC(c[0],c[1]-1,c[2]+i)),y=g.getUTCFullYear(),m=g.getUTCMonth()+1,d=g.getUTCDate(),D=T.day(y,m,d);if(!T.has(D.end))break;
 var e=D.ev.filter(function(x){return!x.high&&x.t>D.start+600&&x.t<Math.min(D.start+960,D.set-90)})[0];if(!e)continue;n++;
 o+='<a href="https://fareharbor.com/embeds/book/charlestonkayakcompany/?full-items=yes" target="_blank" rel="noopener" aria-label="'+Tides.label(y,m,d,{weekday:'long',month:'long',day:'numeric'})+', low tide '+Tides.clock(e.t)+'. Open the booking calendar"><small>'+Tides.label(y,m,d,{weekday:'short'})+'</small><b>'+Tides.label(y,m,d,{month:'short',day:'numeric'})+'</b><span>'+Tides.clock(e.t)+'</span></a>'}
if(n){b.querySelector('div').innerHTML=o;b.hidden=false}})();

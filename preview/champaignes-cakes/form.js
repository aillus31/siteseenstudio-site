const f=document.querySelector('form[data-kit]'),now=new Date();f.date.min=new Date(now-now.getTimezoneOffset()*6e4).toISOString().slice(0,10);
f.addEventListener('kit:ok',()=>{const p=f.querySelector('.done');p.hidden=false;p.textContent='Everything’s filled in. This is a preview, so nothing was sent. On the live site this goes straight to the truck.';p.focus()});

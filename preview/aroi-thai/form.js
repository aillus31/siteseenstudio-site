(()=>{const f=document.querySelector('form'),m=f.querySelector('.msg');const t=new Date(),p=n=>String(n).padStart(2,'0');f.date.min=`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`;
f.addEventListener('kit:ok',()=>{m.textContent='This is a preview, so nothing was sent. On the finished site this goes straight to Pat\'s inbox.';m.classList.add('on')})})();

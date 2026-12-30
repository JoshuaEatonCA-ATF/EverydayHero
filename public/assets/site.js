const menu=document.querySelector('.menu'),links=document.querySelector('.links'),frame=document.querySelector('iframe'),sel=document.querySelector('select'),btns=document.querySelectorAll('.switch button');function toggle(v){links.classList.toggle('open',v);menu.setAttribute('aria-expanded',v);menu.textContent=v?'×':'☰'}menu.onclick=()=>toggle(!links.classList.contains('open'));links.onclick=()=>toggle(false);
if(frame && sel){
sel.onchange=()=>frame.contentWindow.postMessage({screen:+sel.value},'*');btns.forEach((btn,i)=>btn.onclick=()=>{btns.forEach(x=>x.setAttribute('aria-pressed',x===btn));frame.contentWindow.postMessage({theme:i?'night':'day'},'*')})
window.addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||e.data?.type!=='hero-view'||!(/^[0-8]$/).test(e.data.view))return;
 sel.value=e.data.view
})
frame.addEventListener('load',()=>frame.contentWindow.postMessage({screen:Number(sel.value),theme:btns[0].getAttribute('aria-pressed')==='true'?'day':'night'},'*'))
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}})

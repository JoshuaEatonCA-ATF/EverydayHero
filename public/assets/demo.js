
const picker=document.querySelector('#screen'),mode=document.querySelector('#mode'),groups=[...document.querySelectorAll('main')]
function draw(){document.querySelector(".tools").hidden=picker.value!=="8";
 groups.forEach((group,i)=>{
 group.hidden=i!==Number(picker.value)
 if(group.hidden)return
 group.querySelectorAll('article').forEach((a,j)=>{
 a.hidden=mode.value!=='both'&&mode.value!==(j?'night':'day')
 if(!a.hidden){const w=a.querySelector('.wrap');w.style.height=(w.clientWidth*915/412)+'px';w.firstElementChild.style.transform='scale('+w.clientWidth/412+')'}
 })
 })
}
function go(i){picker.value=String(i);draw();window.scrollTo(0,0)}
function bind(el,fn){el.tabIndex=0;el.setAttribute('role','button');el.onclick=fn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}}
document.querySelectorAll('nav').forEach(n=>[...n.children].forEach((el,k)=>bind(el,()=>go([2,3,6,7,8][k]))))
groups[2].querySelectorAll('section').forEach(s=>{
 const card=s.querySelector('.card');card.classList.add('thread');bind(card,()=>go(4))
 bind(s.querySelector('.gold'),()=>go(3))
 bind(s.querySelector('.action:not(.gold)'),()=>{s.querySelector('.scroll').scrollTop=card.offsetTop-80})
})
picker.onchange=mode.onchange=window.onresize=draw;draw()

const panes=[...groups[8].querySelectorAll('section')]
const jumps=[...document.querySelectorAll('[data-jump]')]
jumps.forEach(btn=>btn.onclick=()=>{
 jumps.forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
 panes.forEach(p=>{p.querySelector('.scroll').scrollTop=p.querySelector(btn.dataset.jump).offsetTop-48})
})
function action(b){
 const p=b.closest('section'), kind=b.dataset.act, card=b.closest('.card')
 if(kind==='history'){const open=b.nextElementSibling.hidden;b.nextElementSibling.hidden=!open;b.setAttribute('aria-expanded',String(open));return}
 if(kind==='safety')return go(6)
 if(kind==='thread')return go(4)
 if(kind==='out'||kind==='stay'||kind==='confirm'){
 p.querySelector('.shade').hidden=kind!=='out'
 if(kind==='confirm')go(1)
 return
 }
 const form=card.querySelector('.edit'),inputs=[...form.querySelectorAll('input')],values=card.querySelectorAll('[data-value]')
 if(kind==='save'){
 if(inputs.some(i=>!i.value.trim()))return
 inputs.forEach((i,k)=>values[k].textContent=i.value.trim())
 if(card.querySelector('.avatar'))card.querySelector('.avatar').textContent=inputs[0].value.trim().slice(0,1).toUpperCase()
 }
 inputs.forEach((i,k)=>i.value=values[k].textContent)
 form.hidden=kind!=='edit'
 card.querySelector('[data-act=edit]').hidden=!form.hidden
 if(card.querySelector('.contactinfo'))card.querySelector('.contactinfo').hidden=!form.hidden
 if(!form.hidden)inputs[0].focus()
}
groups[8].querySelectorAll('[data-act]').forEach(el=>{if(el.tagName==='BUTTON')el.onclick=()=>action(el);else bind(el,()=>action(el))})
let syncing=false
panes.forEach((p,i)=>{const area=p.querySelector('.scroll');area.onscroll=()=>{
 if(syncing||mode.value!=='both')return
 const other=panes[1-i].querySelector('.scroll')
 if(Math.abs(other.scrollTop-area.scrollTop)<1)return
 syncing=true;other.scrollTop=area.scrollTop;requestAnimationFrame(()=>syncing=false)
}})
;
picker.value='2';mode.value='night';draw();window.addEventListener('message',e=>{if(e.source!==parent)return;const a=e.data;if(!a)return;if(Number.isInteger(a.screen)&&a.screen>=0&&a.screen<=8)picker.value=String(a.screen);if(['day','night'].includes(a.theme))mode.value=a.theme;draw()});

document.querySelectorAll('section button:not([data-act])').forEach(el=>{el.disabled=true;el.title='Example only'})
document.querySelectorAll('button[data-act="out"]').forEach(el=>el.disabled=true)
function syncHost(){parent.postMessage({type:'hero-view',view:picker.value},'*')}
const originalGo=go;
go=function(index){originalGo(index);syncHost()}
groups[4].querySelectorAll('section .scroll > h2:first-child').forEach(el=>bind(el,()=>go(2)))

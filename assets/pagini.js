{
const $=s=>document.querySelector(s),S=window.STATIE,hd=$('header'),m=$('#menu');let y0=scrollY;
const men=v=>{hd.classList.toggle('on',v);m.setAttribute('aria-expanded',v)};m.onclick=()=>men(!hd.classList.contains('on'));addEventListener('keydown',e=>e.key==='Escape'&&men(false));
document.querySelectorAll('nav a').forEach((a,i)=>{a.style.setProperty('--k',i);a.addEventListener('click',()=>men(false))});
addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-y0)>6){hd.classList.toggle('up',y>y0&&y>200&&!hd.classList.contains('on'));y0=y}},{passive:true});
document.querySelectorAll('.b').forEach(b=>b.addEventListener('pointerenter',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--x',e.clientX-r.left+'px');b.style.setProperty('--y',e.clientY-r.top+'px')}));
if($('#lista'))$('#lista').innerHTML=S.preturi.map(([n,p])=>`<li><span>${n}</span><b class="${p?'':'tf'}">${p?p+' lei':'la telefon'}</b></li>`).join('');
if($('#sapt')){const{t,da}=S.acum(),d=S.azi.getDay(),A=7,B=21,pc=x=>(x-A)/(B-A)*100+'%';$('#stare').lastElementChild.textContent=t;$('#stare').classList.toggle('da',da);
 $('#sapt').innerHTML=[1,2,3,4,5,6,0].map(i=>{const q=S.ore[i],z=S.zile[i];return`<li class="${i===d?'azi':''} ${q?'':'no'}"><span>${z[0].toUpperCase()+z.slice(1)}</span><u>${q?`<s style="--a:${pc(q[0])};--w:${(q[1]-q[0])/(B-A)*100}%"></s>`:''}${i===d&&S.h>A&&S.h<B?`<q style="--n:${pc(S.h)}"></q>`:''}</u><em>${q?S.f(q[0])+'–'+S.f(q[1]):'închis'}</em></li>`}).join('');
 const L=[];for(let i=0;L.length<4&&i<400;i++){const q=S.plus(S.azi,i),n=S.sarb(q);if(n&&q.getDay())L.push([q,n])}
 $('#lib').innerHTML=L.map(([q,n])=>`<li><b>${q.getDate()} ${S.luni[q.getMonth()]}</b><span>${S.zile[q.getDay()]}, ${n}</span></li>`).join('')}
}

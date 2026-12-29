{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;root.classList.add('js');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const LU=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'],ZI=['duminică','luni','marți','miercuri','joi','vineri','sâmbătă'];

/* program, după ora Bucureștiului. Aici se schimbă orele: [deschidere, închidere] */
const ORE=[null,[11,20],[11,20],[11,20],[11,20],[11,20],[11,14]],fo=t=>Math.floor(t)+(t%1?':30':':00');
const P=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Bucharest',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,+p.value]));
const azi=new Date(P.year,P.month-1,P.day),plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),wd=azi.getDay(),h=P.hour+P.minute/60;
const paste=y=>{const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,m=Math.floor((d+e+114)/31);return new Date(y,m-1,(d+e+114)%31+14)};
const liber=d=>['1-1','1-2','1-6','1-7','1-24','5-1','6-1','8-15','11-30','12-1','12-25','12-26'].includes(d.getMonth()+1+'-'+d.getDate())||[-2,0,1,49,50].some(n=>+plus(paste(d.getFullYear()),n)===+d);
{const o=$('#acum'),H=ORE[wd];let t;
 if(liber(azi))t='Azi e sărbătoare legală. Sună înainte să vii';
 else if(H&&h>=H[0]&&h<H[1]){o.classList.add('da');t='Deschis acum, până la '+fo(H[1])}
 else if(H&&h<H[0])t='Deschidem azi la '+fo(H[0]);
 else{let i=1;while(!ORE[plus(azi,i).getDay()]||liber(plus(azi,i)))i++;const d=plus(azi,i);t='Închis acum. Deschidem '+(i===1?'mâine':ZI[d.getDay()])+' la '+fo(ORE[d.getDay()][0])}
 o.textContent=t;
 $('#ore').innerHTML=[['Luni–vineri',ORE[1],wd>0&&wd<6],['Sâmbătă',ORE[6],wd===6],['Duminică',ORE[0],wd===0]].map(([n,q,a])=>`<div class="${a?'az':''}"><dt>${n}</dt><dd>${q?fo(q[0])+'–'+fo(q[1]):'închis'}</dd></div>`).join('')}

/* calculator */
{const an=$('#an'),lu=$('#lu'),ai=$('#ai');an.max=P.year;lu.innerHTML=LU.map((l,i)=>`<option value="${i}">${l}</option>`).join('');ai.innerHTML=Array.from({length:8},(_,i)=>`<option>${P.year-i}</option>`).join('');lu.value=4;ai.value=P.year-1;
 const run=()=>{const tip=$('[name=tip]:checked').value,y=+an.value,m=+lu.value,Y=+ai.value,v=Y-y;
  an.style.setProperty('--f',(y-an.min)/(an.max-an.min)*100+'%');$('#ano').textContent=y;$('#ran').hidden=tip!=='p';$('#lul').textContent=tip==='n'?'Prima înmatriculare':'Ultimul ITP';
  if(tip==='p'&&v<0){$('#r1').textContent='Verifică anii';$('#r2').textContent='…';$('#r3').textContent='Ultimul ITP nu poate fi înainte de anul fabricației.';return}
  const n=tip==='t'?6:tip==='n'?36:v>=12?12:24,k=Y*12+m+n,l=k-(P.year*12+P.month-1),f=cl(l/n);
  $('#r1').textContent=tip==='n'?'Primul ITP':l<0?'A expirat în':'Următorul ITP';$('#r2').textContent=LU[k%12]+' '+Math.floor(k/12);
  const de=l>=20?'de ':'';$('#r3').textContent=l>1?`Mai ai aproximativ ${l} ${de}luni.`:l===1?'Expiră luna viitoare. Programează-te de pe acum.':l===0?'Expiră luna aceasta. Sună-ne.':'Nu pleca la drum fără ITP. Sună-ne pentru o programare.';
  anim(f);$('#cer').style.setProperty('--w',l<=2?1:0)};
 let cf=.0,tf=0,on=0;const pune=f=>{const q=Math.PI*(1-f);$('#soare').setAttribute('transform',`translate(${320+Math.cos(q)*260} ${300-Math.sin(q)*260})`);$('#arc').style.strokeDasharray=`${f} 2`};
 const pas=()=>{cf+=(tf-cf)*.07;if(Math.abs(tf-cf)<.0005){cf=tf;on=0}else requestAnimationFrame(pas);pune(1-cf)};
 function anim(f){tf=f;if(calm){cf=f;pune(1-f)}else if(!on){on=1;requestAnimationFrame(pas)}}
 $('#cf').oninput=run;$('#cf').onsubmit=e=>e.preventDefault();run()}

/* prețuri. Pune suma în locul lui null, de exemplu 170. Unde e null apare „la telefon” */
{const PR=[['Autoturisme pe benzină sau GPL',null],['Autoturisme pe motorină',null],['Autoutilitare sub 3,5 tone',null],['Motociclete',null],['Mopede și ATV-uri',null],['Revenire la ITP',null]];
 const ul=$('#lp'),od=$('#odo');od.innerHTML='<span></span>'.repeat(3);const c=[...od.children];c.forEach(s=>s.innerHTML=Array.from({length:10},(_,i)=>`<b>${i}</b>`).join(''));
 ul.innerHTML=PR.map(([n,p])=>`<li><button type="button"><span>${n}</span><b>${p?p+' lei':'la telefon'}</b></button></li>`).join('');const bs=[...ul.querySelectorAll('button')];let cur=0;
 const pick=i=>{cur=i;const b=bs[i].parentNode;ul.style.setProperty('--py',b.offsetTop+'px');ul.style.setProperty('--ph',b.offsetHeight+'px');const v=PR[i][1];od.hidden=!v;od.nextElementSibling.textContent=v?'lei':'la telefon';od.parentNode.classList.toggle('tf',!v);const s=String(v||0).padStart(3,' ');c.forEach((e,j)=>{e.hidden=s[j]===' ';e.style.transform=`translateY(-${+s[j]||0}em)`});$('#pn').textContent=PR[i][0]};
 bs.forEach((b,i)=>{b.onclick=b.onfocus=()=>pick(i);b.onpointerenter=e=>e.pointerType==='mouse'&&pick(i)});new ResizeObserver(()=>pick(cur)).observe(ul)}

/* actele se înclină după cursor */
$$('.ac').forEach(a=>{a.onpointermove=e=>{if(e.pointerType!=='mouse'||calm)return;const f=a.firstElementChild,r=f.getBoundingClientRect(),x=cl((e.clientX-r.left)/r.width),y=cl((e.clientY-r.top)/r.height);f.style.cssText=`--ty:${(x-.5)*22}deg;--tx:${(.5-y)*18}deg;--gx:${x*100}%;--gy:${y*100}%`};a.onpointerleave=()=>a.firstElementChild.style.cssText=''});

/* programarea */
{const z=$('#zi'),o=$('#or'),d=[];for(let i=0;d.length<12;i++){const q=plus(azi,i),H=ORE[q.getDay()];if(H&&!liber(q)&&(i||h<H[1]-1))d.push(q)}
 z.innerHTML=d.map((q,i)=>`<option value="${i}">${ZI[q.getDay()]}, ${q.getDate()} ${LU[q.getMonth()]}</option>`).join('');
 const ore=()=>{const q=d[z.value],H=ORE[q.getDay()],v=o.value;let r='';for(let t=H[0];t<=H[1]-1;t++)if(+q!==+azi||t>h)r+=`<option value="${t}">la ora ${t}:00</option>`;o.innerHTML=r;if([...o.options].some(x=>x.value===v))o.value=v};
 const msg=()=>`Bună ziua! Aș vrea ITP pentru ${$('#ma').value.trim()||'mașina mea'}, ${z.selectedOptions[0].text}, ${o.selectedOptions[0].text}. Mulțumesc!`;
 const lin=()=>{$('#sms').href='sms:+40744329414?&body='+encodeURIComponent(msg())};z.onchange=()=>{ore();lin()};o.onchange=lin;$('#ma').oninput=lin;ore();lin();$('#pf').onsubmit=e=>e.preventDefault();
 $('#cop').onclick=async()=>{let ok=1;try{await navigator.clipboard.writeText(msg())}catch{ok=0}$('#zis').textContent=ok?'Mesaj copiat. Trimite-l prin SMS la 0744 329 414.':'Nu am putut copia. Textul este: '+msg()}}

/* undă în butoane */
$$('.b').forEach(b=>b.addEventListener('pointerenter',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--x',e.clientX-r.left+'px');b.style.setProperty('--y',e.clientY-r.top+'px')}));

/* derulare și meniu */
const hd=$('header'),len=!calm&&window.Lenis?new Lenis({lerp:.11}):null;
const la=(y,d=1.8)=>len?len.scrollTo(y,{duration:d,easing:t=>1-Math.pow(1-t,4)}):scrollTo(0,y);
const men=v=>{hd.classList.toggle('on',v);$('#menu').setAttribute('aria-expanded',v);v?len?.stop():len?.start()};
$('#menu').onclick=()=>men(!hd.classList.contains('on'));addEventListener('keydown',e=>e.key==='Escape'&&men(false));$$('nav a').forEach((a,i)=>a.style.setProperty('--k',i));
const drum=$('#drum'),pasY=i=>(drum.offsetHeight-innerHeight)*i/5;
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{const id=a.getAttribute('href'),t=$(id);if(!t)return;e.preventDefault();men(false);const y=id==='#sus'?0:id==='#verificari'?pasY(1):t.getBoundingClientRect().top+scrollY;la(y,Math.min(2.6,1.2+Math.abs(y-scrollY)/6000))});
$$('#pasi button').forEach(b=>b.onclick=()=>la(pasY(+b.dataset.i)));

/* starea paginii la fiecare cadru */
const st=$$('.st'),bar=$$('#pasi button'),jos=$('.jos'),sec=$$('[data-bg]'),ev=$('#ev'),con=$('#contact'),scena=$('#scena');let L=null,last=0,ps=0,ly=0,slow=0,nf=0,em=.016,inc=0;
const vis=(e,o)=>{if(e._o===o)return;e._o=o;e.style.opacity=o;e.style.visibility=o<.01?'hidden':'visible'};
/* pozițiile se măsoară doar când se schimbă pagina, nu la fiecare cadru */
let M=null,uy=-1,ur=null;const mas=()=>{const y=scrollY,t=e=>e.getBoundingClientRect().top+y;M={dh:drum.offsetHeight,vh:innerHeight,sec:sec.map(s=>[t(s),s.dataset.bg]),ev:t(ev),con:t(con)};uy=-1};new ResizeObserver(mas).observe(document.body);addEventListener('resize',mas);const lis=st.map(e=>[...e.querySelectorAll('li')]);
function ui(y){
 if(!M)mas();if(y===uy)return ur;uy=y;const{dh,vh}=M,p=cl(y/(dh-vh)*5,0,5);
 st.forEach((e,i)=>{const d=p-i,o=i===5?cl((d+.42)/.3):cl((.40-Math.abs(d))/.17);const sch=e._o!==o||o>0;vis(e,o);if(!sch)return;if(!calm)e.style.transform=`translateY(${-d*(i?90:150)}px)`;if(i&&i<5)lis[i].forEach((l,j)=>l.style.setProperty('--v',cl((d+.26-j*.07)/.09)))});
 vis(jos,cl((.3-p)/.15));const a=cl((p-.55)/.2)*cl((4.6-p)/.2);vis($('#pasi'),a);bar.forEach((b,i)=>b.firstElementChild.style.setProperty('--f',cl(p-i-.5)));
 scena.style.setProperty('--al',cl((y-(dh-vh*1.12))/(vh*.5)));
 let c='#ffffff';for(const[t,b]of M.sec)if(t-y<vh*.55)c=b;if(document.body.dataset.c!==c){document.body.dataset.c=c;document.body.style.backgroundColor=c}
 const s_=calm?0:cl((M.ev-y-vh*.34)/(vh*.62));if(ev._s!==s_){ev._s=s_;ev.style.setProperty('--s',s_)}
 const ct=M.con-y;hd.classList.toggle('nite',ct<-70);if(Math.abs(y-ly)>6){hd.classList.toggle('up',y>ly&&y>vh*.5&&!hd.classList.contains('on'));ly=y}
 return ur={p,ct}}
function cadru(t){
 requestAnimationFrame(cadru);len?.raf(t);const dt=Math.min(.05,(t-last)/1000||.016);last=t;const{p,ct}=ui(scrollY);
 if(!L||document.hidden)return;const end=ct<innerHeight,sus=scrollY<M.dh;if(!end&&!sus)return;
 L.attach($(end?'#apus':'#lume'));ps+=(p-ps)*(calm?1:Math.min(1,dt*9));if(end)ps=p;L.draw(ps,dt,end);
 // dacă telefonul nu ține pasul, scade puțin rezoluția; dacă nu ajută, revine
 em+=(dt-em)*.06;if(++slow>45&&nf<4){if(inc&&em>inc*.93){L.lv/=.8;nf=9}else if(em>.0205){inc=em;nf++;L.lv*=.8}else inc=0;slow=0}}
requestAnimationFrame(cadru);

/* lumea 3D se încarcă după ce pagina e deja lizibilă */
const js=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='assets/'+f;s.async=false;s.onload=ok;s.onerror=no;document.head.append(s)});
(async()=>{try{const q=innerWidth<820?.6:1,o={};
 const mod=new Promise((ok,no)=>{let own=0,w;const sing=async()=>{if(own)return;own=1;w?.terminate();try{await js('lucru.js');for(const[n,f,v]of[['roata','roata.js','M_ROATA'],['masina','masina.js','M_MASINA']])if(!o[n]){await js(f);o[n]=await M_MODEL(window[v],q,0)}ok(o)}catch(e){no(e)}};
  try{w=new Worker('assets/lucru.js');const g=setTimeout(sing,5000);w.onerror=e=>{e.preventDefault?.();clearTimeout(g);sing()};
   w.onmessage=e=>{const d=e.data;if(d.ok){clearTimeout(g);const u=f=>new URL('assets/'+f,location.href).href;w.postMessage([['roata',u('roata.js'),'M_ROATA',q,0],['masina',u('masina.js'),'M_MASINA',q,0]])}else if(d.x)sing();else if(!own){o[d.n]=d.o;if(o.roata&&o.masina){w.terminate();ok(o)}}}}catch{sing()}});
 mod.catch(()=>{});await Promise.all(['three.min.js','scena.js','lume.js'].map(js));const l=await LUME.start(await mod,{calm});l.attach($('#lume'));l.draw(0,.001,false);await l.warm();L=window.LUMEA=l;requestAnimationFrame(()=>l.cv.classList.add('on'))}catch(e){console.warn('Scena 3D nu a pornit',e)}})();
}

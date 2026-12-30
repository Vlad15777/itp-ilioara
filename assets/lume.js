/* Lumea site-ului: o mașină pe o oglindă de apă, de la zori până la apus. Cerul și apa sunt calculate în shader. */
LUME.start=async function(data,{calm=false}={}){
const{T,cl,mix,ease,material,softTex,G}=LUME;
const small=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4;
const R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1.5;R.autoClear=false;
const cv=R.domElement;cv.setAttribute('aria-hidden','true');
const C=h=>{const c=parseInt(h.slice(1),16);return new T.Vector3((c>>16)/255,(c>>8&255)/255,(c&255)/255)};
/* patru momente: violet, răsărit, dimineață, apus. Pe rând: cer sus, cer mijloc, orizont, lumină, apă */
const PAL=[['#a88be6','#ee9fc4','#ffab80','#ffd584','#ab9ce2'],['#b99ae8','#fbabc0','#ffb972','#ffe08a','#b6a5e6'],['#c0a9ee','#ffbecb','#ffcc92','#ffe9a6','#c3b8ee'],['#230b3f','#7a2461','#ff8560','#ffd27a','#371a55']].map(a=>a.map(C));
const SKY=`
uniform vec3 cz,cm,ch,cs,cw;uniform vec3 sun;uniform float tm,dusk,sr,sk;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*vn(p)+.25*vn(p*2.03+17.1)+.125*vn(p*4.12+51.8);}
vec3 rc1(){return mix(ch,mix(cm,cz,.55),.62);}vec3 rc2(){return mix(mix(cm,cz,.8),cw,.18);}
vec3 sky(vec3 d){float y=max(d.y,0.);
 vec3 c=mix(ch,cm,smoothstep(0.,.17,y));c=mix(c,cz,smoothstep(.09,.50,y));
 float s=max(dot(d,sun),0.);c=mix(c,cs,pow(s,18.)*.34+pow(s,150.)*.42*sk);
 // soarele, tăiat în fâșii care coboară foarte încet
 if(sk>.5&&s>.9){vec2 w=vec2(dot(d,normalize(cross(sun,vec3(0.,1.,0.)))),d.y-sun.y)/sr;float l=length(w);
  vec3 k=mix(vec3(1.,.34,.62),vec3(1.,.87,.52),smoothstep(-.75,.75,w.y));float f=abs(fract(w.y*5.2+tm*.035)-.5)*2.,th=clamp((.28-w.y)*.52,0.,.6);
  c=mix(c,k,smoothstep(1.012,.988,l)*mix(1.,smoothstep(th-.06,th+.06,f),smoothstep(0.,.07,th)));}
 vec2 h=normalize(sun.xz),q=vec2(dot(d.xz,vec2(-h.y,h.x)),dot(d.xz,h))/(y+.13);float n=fb(q*vec2(.5,1.7)+vec2(tm*.010,0.));float k=smoothstep(.42,.74,n)*smoothstep(.03,.13,y)*(1.-smoothstep(.40,.8,y));
 c=mix(c,mix(mix(ch,vec3(1.),.42),mix(cm,ch,.6),dusk),k*.5);
 // două rânduri de dealuri
 float a=atan(d.x,d.z),r1=.021+.010*sin(a*5.+1.)+.007*sin(a*13.+2.)+.003*sin(a*31.),r2=.008+.006*sin(a*7.+4.)+.004*sin(a*19.+.5)+.0015*sin(a*43.);
 c=mix(c,rc1(),smoothstep(.0014,-.0014,d.y-r1)*.72);c=mix(c,rc2(),smoothstep(.0012,-.0012,d.y-r2)*.80);
 return c;}`;
const su={cz:{value:new T.Vector3()},cm:{value:new T.Vector3()},ch:{value:new T.Vector3()},cs:{value:new T.Vector3()},cw:{value:new T.Vector3()},sr:{value:.085},sk:{value:0},sun:{value:new T.Vector3(0,.1,-1)},tm:{value:0},dusk:{value:0}};
const pal=(d)=>{const i=Math.min(2,Math.floor(d)),t=d-i;['cz','cm','ch','cs','cw'].forEach((k,j)=>su[k].value.copy(PAL[i][j]).lerp(PAL[i+1][j],t));su.dusk.value=cl(d-2)};

/* lumina pentru reflexii: cerul însuși, plus două ferestre moi și două benzi închise care dau contur */
const pm=new T.PMREMGenerator(R);
const envOf=(d,o)=>{pal(d);const s=new T.Scene(),V='varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 s.add(new T.Mesh(new T.SphereGeometry(30,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{cz:{value:su.cz.value.clone()},cm:{value:su.cm.value.clone()},ch:{value:su.ch.value.clone()},cs:{value:su.cs.value.clone()},k:{value:o.k}},vertexShader:V,
 fragmentShader:'uniform vec3 cz,cm,ch,cs;uniform float k;varying vec3 p;void main(){float y=abs(p.y);vec3 c=mix(ch,cm,smoothstep(0.,.2,y));c=mix(c,cz,smoothstep(.12,.7,y));c=pow(c,vec3(2.2))*k;c*=p.y<0.?.55:1.;float a=max(0.,dot(normalize(p),normalize(vec3(-.5,.12,-1.))));c+=pow(cs,vec3(2.2))*pow(a,20.)*k*2.;gl_FragColor=vec4(c,1.);}'})));
 const P=(w,h,x,y,z,c,k,a=1)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{c:{value:new T.Color(c).multiplyScalar(k)},a:{value:a}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float a;varying vec2 u;void main(){vec2 q=abs(u);gl_FragColor=vec4(c,a*smoothstep(1.,.5,q.x)*smoothstep(1.,.5,q.y));}'}));m.position.set(x,y,z);m.lookAt(0,.5,0);s.add(m)};
 P(26,2.6,0,-1.2,11,o.dk,1,.85);P(20,2.2,0,-1.2,-11,o.dk,1,.8);P(3,8,-12,2.5,7,o.dk,1,.45);P(3,8,14,2.5,5,o.dk,1,.45);
 P(12,2.2,1,8,4.5,'#ffffff',o.w);P(7,1.2,-9,4.2,5,'#fff4ea',o.w*.8);
 const t=pm.fromScene(s,.02,.1,80).texture;return t};
const envA=envOf(1.2,{k:1.15,dk:'#40307c',w:4.6}),envB=envOf(3,{k:1.0,dk:'#170d38',w:1.3});

const scene=new T.Scene(),world=new T.Group(),cam=new T.PerspectiveCamera(28,1,.1,120);scene.add(world);scene.environment=envA;
const key=new T.DirectionalLight('#fff1e4',1.1);key.position.set(-3,5,4);scene.add(key);

/* mașina */
const PAINT='#f1ece6';LUME.DEF.vopsea_sus=[PAINT,.30,.24,1];LUME.DEF.vopsea_jos=[PAINT,.30,.24,1];LUME.DEF.cupru=['#e0b25c',1,.2];LUME.DEF.crom=['#ecc77c',1,.12];LUME.DEF.etrier=['#d9a441',.75,.25,1];LUME.DEF.arc=['#d9a441',.7,.3,1]; // finisaje aurii

const shape=d=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(d.pos,3));g.setAttribute('normal',new T.BufferAttribute(d.nor,3));g.setAttribute('ao',new T.BufferAttribute(d.ao,1));g.setIndex(new T.BufferAttribute(d.idx,1));return g};
const car=new T.Group(),shell=new T.Group();world.add(car);car.add(shell);
/* modelul are o singură parte completă în spate: văzut de acolo, jumătatea bună e oglindită */
R.localClippingEnabled=true;const pA=new T.Plane(new T.Vector3(0,0,1),99),pB=new T.Plane(new T.Vector3(0,0,-1),0),shell2=new T.Group();shell2.scale.z=-1;shell.add(shell2);
const MT={},mat=m=>MT[m]??=material(m),pe=(k,m,p)=>MT[k+m]??=Object.assign(material(m),{clippingPlanes:[p]}),DC=data.masina,DR=data.roata;LUME.sport(DC);
for(const k in DC.parts){const m=k.split('|')[1];if(m==='placuta_text')continue; // placa rămâne albă
const g=shape(DC.parts[k]);[[shell,pe('a_',m,pA)],[shell2,pe('b_',m,pB)]].forEach(([s,q])=>{const o=new T.Mesh(g,q);if(m==='geam'||m==='clar')o.renderOrder=3;s.add(o)})}
const fill=new T.Group();shell.add(fill);{const B=(x,y,z,w,h,d,m)=>{const g=new T.BoxGeometry(w,h,d);g.setAttribute('ao',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1));const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);fill.add(o)};
 let a=[9,9],b=[-9,-9];const q=DC.parts[Object.keys(DC.parts).find(k=>k.endsWith('|placuta'))].pos;for(let i=0;i<q.length;i+=3)if(q[i]>2){a=[Math.min(a[0],q[i]),Math.min(a[1],q[i+1])];b=[Math.max(b[0],q[i]),Math.max(b[1],q[i+1])]}
 if(b[0]>0)B(b[0]-.004,(a[1]+b[1])/2,0,.012,b[1]-a[1],.52,'placuta');B(3.40,.47,0,.30,.26,1.20,'rost')}
const geo={};for(const k in DR.parts)geo[k]=shape(DR.parts[k]);
const spin=[],front={};
[[0,.812,0],[2.9,.842,0],[0,-.812,Math.PI],[2.9,-.842,Math.PI]].forEach(([x,z,ry],w)=>{const g=new T.Group(),q=new T.Group();g.position.set(x,.365,z);if(x)g.scale.z=1.14; // spatele are ampatament și roți mai late
 g.rotation.y=ry;g.add(q);
 for(const k in geo){const[a,m]=k.split('|');if(m==='alb'||m==='cauciuc_litere')continue;const rot=['anvelopa','janta','prezoane','disc','butuc'].includes(a);if(w&&!rot&&a!=='etrier')continue;const o=new T.Mesh(geo[k],mat(m));
  if(!w){front[a]??=(()=>{const n=new T.Group();g.add(n);return n})();front[a].add(o)}else(rot?q:g).add(o)}
 car.add(g);spin.push([q,ry?-1:1])});
for(const k of['amort_sus','arc'])if(front[k])front[k].position.y=-.06; // capota e mai joasă
const nm=[];scene.traverse(o=>{if(o.material?.userData?.u)nm.push(o)});
/* reflexia are materialele ei, mai simple: niciun material nu își mai schimbă programul de la un cadru la altul */
const RM=new Map();for(const o of nm){const m=o.material;if(!RM.has(m)){const n=Object.keys(MT).find(k=>MT[k]===m).replace(/^[ab]_/,''),r=material(n,{refl:1});if(m.clippingPlanes)r.clippingPlanes=m.clippingPlanes;RM.set(m,r)}o.userData.m=m;o.userData.r=RM.get(m)}
const sw=k=>{for(const o of nm)o.material=o.userData[k]};
const sh=DC.umbra,shade=new T.DataTexture(sh.d,sh.w,sh.h,T.RedFormat);shade.minFilter=shade.magFilter=T.LinearFilter;shade.needsUpdate=true;

/* halouri și abur */
const dot=softTex('dot'),spr=(c,x,y,z,s)=>{const o=new T.Sprite(new T.SpriteMaterial({map:dot,color:c,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));o.position.set(x,y,z);o.scale.setScalar(s);return o};
const HL=[[-.80,.640,.55,.95],[-.62,.655,.76,.6],[-.80,.640,-.55,.8]].map(a=>{const o=spr('#ffffff',...a);shell.add(o);return o});
const ST=DC.stopuri.flatMap(([x,y,z])=>[[x,y,z,.42],[x,y,-z,.42]]).map(a=>{const o=spr('#ff5a48',...a);shell.add(o);return o});
const AB=Array.from({length:12},(_,i)=>{const o=spr('#ffffff',4,.3,.5,.3);o.userData.i=i/12;car.add(o);return o});

/* apa: reflexia mașinii se randează separat, apoi e unduită */
const rt=new T.WebGLRenderTarget(8,8,{samples:4});
const RP=8,rip=Array.from({length:RP},()=>new T.Vector4(0,0,99,0));let ri=0;
const bu={...su,car:{value:rt.texture},ip:{value:new T.Matrix4()},cp:{value:new T.Vector3()},shd:{value:shade},box:{value:new T.Vector4(...sh.box)},cx:{value:0},cr:{value:0},rip:{value:rip},scan:G.scan,px:{value:new T.Vector2(1,1)}};
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:bu,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:SKY+`
uniform sampler2D car,shd;uniform mat4 ip;uniform vec3 cp;uniform vec4 box,rip[${RP}];uniform vec2 scan,px;uniform float cx,cr;varying vec2 u;
vec2 rings(vec2 p){vec2 g=vec2(0.);for(int i=0;i<${RP};i++){vec4 r=rip[i];if(r.z<7.){vec2 e=p-r.xy;float l=length(e)+1e-4,w=l-r.z*.62;g+=e/l*sin(w*26.)*exp(-w*w*14.)*r.w*exp(-r.z*.62);}}return g;}
void main(){vec4 a=ip*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-cp);
 if(d.y>-.0004){gl_FragColor=vec4(sky(d),1.);}
 else{float t=-cp.y/d.y;vec3 p=cp+d*t;float far=smoothstep(3.,26.,t);
  vec2 q=p.xz;vec2 n=(vec2(vn(q*vec2(2.2,3.4)+tm*vec2(.10,.22)),vn(q*vec2(2.4,3.1)+31.-tm*vec2(.14,.18)))-.5)*.016*(1.-far*.7);
  n+=(vec2(vn(q*9.+tm*.5),vn(q*9.7+9.-tm*.45))-.5)*.006*(1.-far);n+=rings(q)*.055;
  vec3 r=normalize(reflect(d,normalize(vec3(n.x,1.,n.y))));r.y=abs(r.y);vec3 c=sky(r);
  float st=clamp(-d.y,0.,1.);c=mix(c,cw,smoothstep(.02,.42,st)*.58);
  vec4 k=vec4(0.);vec2 o=n*vec2(.55,1.0)/(1.+t*.05);for(int i=0;i<4;i++){float f=float(i)-1.5;k+=texture2D(car,u+o+vec2(0.,f*px.y*1.1));}k*=.25;
  vec3 kc=k.rgb/max(k.a,.001);
  vec2 b=vec2((p.x-cx-box.x)/(box.y-box.x),(-p.z-box.z)/(box.w-box.z));float s=1.;if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){vec2 e_=smoothstep(vec2(0.),vec2(.12),b)*smoothstep(vec2(1.),vec2(.88),b);s=mix(1.,texture2D(shd,b).r,e_.x*e_.y);}
  c*=mix(vec3(.46,.38,.72),vec3(1.),pow(s,1.3));
  c=mix(c,mix(kc,c,.34+.24*smoothstep(.03,.4,st)),k.a);
  float w=p.x-scan.x;c+=(vec3(1.,.55,.35)*exp(-w*w*50.)*.30+vec3(1.)*exp(-w*w*5000.)*.7)*scan.y*exp(-p.z*p.z*.22);
  gl_FragColor=vec4(mix(c,rc2(),smoothstep(.016,0.,-d.y)*.6),1.);
 }}`}));bg.frustumCulled=false;const bs=new T.Scene();bs.add(bg);
/* cerul și apa se desenează la rezoluție mai mică și se întind: sunt moi, nu se vede diferența */
const bt=new T.WebGLRenderTarget(8,8,{depthBuffer:false}),bl=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:bt.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){vec2 p=fract(gl_FragCoord.xy*vec2(.1234,.4562));p+=dot(p,p+45.32);gl_FragColor=vec4(texture2D(t,u).rgb+(fract(p.x*p.y)-.5)/200.,1.);}'})),bls=new T.Scene();bl.frustumCulled=false;bls.add(bl);

/* sus, orașul roman de la orizont (pe ecranele înguste e rotit, ca în cadru să cadă o clădire); la apus, colonada */
const ors=LUME.oras({su,cp:bu.cp.value,rot:innerWidth/innerHeight<.9?-19.5:0,calm});world.add(ors.g);
const col=LUME.colonada({su,G,cp:bu.cp.value,gap:innerWidth/innerHeight<.9?.145:.365,calm:true});world.add(col.g);
/* perdeaua de lumină care trece prin mașină */
const sc=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying vec2 u;void main(){float e=smoothstep(0.,.22,u.x)*smoothstep(1.,.78,u.x)*pow(1.-u.y,1.7);gl_FragColor=vec4(1.,.93,.88,e*k*.42);}'}));
sc.rotation.y=Math.PI/2;sc.scale.set(3.6,2.1,1);sc.position.y=1.05;world.add(sc);

/* opririle camerei. az: unghi, el: înălțime, s: câți metri se văd pe verticală, t: ținta, d: momentul zilei, sx: soarele față de privire */
const S=[
 {az:31,el:2.4,s:4.9,m:1.06,t:[1.45,.62,0],d:1,sx:-15,o:[0,-.135]},
 {az:58,el:2.6,s:2.35,m:1.2,t:[-.15,.60,.05],d:.15,sx:-12,o:[.19,-.12]},
 {az:31,el:6,s:2.5,m:1.02,t:[-.2,.5,.95],d:.9,sx:-10,o:[.23,-.10]},
 {az:3,el:1.7,s:3.1,m:1.0,t:[.28,.60,0],d:1.4,sx:-14,o:[.19,-.13]},
 {az:-66,el:3,s:3.5,m:.95,t:[2.6,.60,.4],d:1.8,sx:-9,o:[.23,-.12]},
 {az:-88,el:3.2,s:3.3,m:1.1,t:[1.6,.75,0],d:2,sx:-14,o:[.02,-.10]}];
const E_={az:-62,el:2.4,s:3.7,m:1.15,t:[1.9,.95,0],d:3,sx:1,o:[.20,-.20]};
let W=0,H=0,host=null,lv=1,tt=0,mx=0,my=0,px=0,py=0,roll=0,I=calm?9:0,lastX=9,bobT=9,li=-1;const tg=new T.Vector3(),ray=new T.Vector3();
const size=()=>{if(!host)return;W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;/* imagine densă, ca mașina să fie netedă; pe ecranele obișnuite se desenează mai mare și se micșorează */
 const pb=Math.min(Math.max(devicePixelRatio||1,1.5),W<820?2.5:2,Math.sqrt(4.4e6/(W*H))),pr=Math.max(Math.min(pb,1.25),pb*lv);R.setPixelRatio(pr);R.setSize(W,H,false);const g=Math.min(pr*.8,1.25);bt.setSize(Math.max(8,W*g|0),Math.max(8,H*g|0));const k=Math.min(pr*.62,1.3);rt.setSize(Math.max(8,W*k|0),Math.max(8,H*k|0));bu.px.value.set(1/rt.width,1/rt.height);cam.aspect=W/H};
let dz=0;const ro=new ResizeObserver(()=>{dz=1}),attach=el=>{if(host===el)return;host&&ro.unobserve(host);host=el;el.append(cv);ro.observe(el);size()};
const drop=(x,z,a)=>{rip[ri].set(x,z,0,a);ri=(ri+1)%RP};
/* atingerea apei face cercuri */
const touch=(cx_,cy_,a)=>{const b=cv.getBoundingClientRect(),x=(cx_-b.left)/b.width*2-1,y=1-(cy_-b.top)/b.height*2;ray.set(x,y,.5).unproject(cam).sub(cam.position).normalize();if(ray.y>-.02)return;const t=-cam.position.y/ray.y;if(t<30)drop(cam.position.x+ray.x*t,cam.position.z+ray.z*t,a)};
let lt=0,lx=0,ly=0;addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;const n=performance.now();if(n-lt>150&&Math.hypot(e.clientX-lx,e.clientY-ly)>34){lt=n;lx=e.clientX;ly=e.clientY;touch(lx,ly,.45)}},{passive:true});
addEventListener('pointerdown',e=>touch(e.clientX,e.clientY,1),{passive:true});

/* p: 0..5 prin scenă; end: scena de la apus */
function draw(p,dt,end){
 if(dz){dz=0;size()} // redimensionarea golește imaginea, deci se face doar chiar înainte de desen
 if(!W)return;tt+=dt;su.tm.value=tt;for(const r of rip)r.z+=dt;const mob=W<=820;
 const i=Math.min(S.length-2,Math.floor(p)),u=ease(cl((p-i-.22)/.6)),a=end?E_:S[i],b=end?E_:S[i+1],L=k=>mix(a[k],b[k],u);
 if(!calm){px+=(mx-px)*Math.min(1,dt*2.6);py+=(my-py)*Math.min(1,dt*2.6)}
 // intrarea: mașina alunecă încet până la locul ei
 I+=dt;const q=1-Math.pow(1-cl(I/3.4),3.2);let x=calm?0:mix(8.5,0,q);if(p>.3||end)x*=1-cl((Math.max(p,end?1:0)-.3)*2);
 const go=end?0:ease(cl((p-4.42)/.58));x-=go*go*13;
 const dx=x-lastX;lastX=x;if(Math.abs(dx)<1.5)roll-=dx/.365;car.position.x=x;
 if(!calm&&Math.abs(dx)>.004&&Math.floor(x*1.4)!==li){li=Math.floor(x*1.4);drop(x-.1,.85,.7);drop(x+2.9,.85,.7)}
 // frâna: roata din față iese lateral
 const ex=end?0:ease(cl(1-Math.abs(p-2)/.62)*1.25>1?1:cl(1-Math.abs(p-2)/.62)*1.25);
 for(const[k,z,yy]of[['anvelopa',.88,0],['janta',1.14,0],['prezoane',1.42,0]])if(front[k]){front[k].position.z=ex*z}
 const br=roll-ex*2.2;for(const k of['anvelopa','janta','prezoane','disc','butuc'])if(front[k])front[k].rotation.z=br;for(const[g,k]of spin)g.rotation.z=roll*k;
 // suspensia: caroseria respiră
 const su3=end?0:cl(1-Math.abs(p-3)/.5);if(su3>.25){bobT+=dt}else bobT=0;const bob=calm?0:su3*(.030*Math.exp(-bobT*.55)*Math.cos(bobT*5.4)+.006*Math.sin(tt*1.8));shell.position.y=bob-.032;shell.rotation.z=bob*.16;
 if(su3>.4&&bobT>0&&bobT<4&&Math.floor(bobT/1.16)!==Math.floor((bobT-dt)/1.16)){drop(0,.85,.6);drop(2.9,.85,.6)}
 // farurile, stopurile, aburul
 const d=L('d'),hl=end?0:cl(1-Math.abs(p-1)/.75),sl=end?1:cl(1-Math.abs(p-4)/.5)*.5+go*.5;
 for(const k of['a_','b_']){MT[k+'led'].emissiveIntensity=2+hl*9;MT[k+'led_mic'].emissiveIntensity=1.5+hl*5;MT[k+'stop'].emissiveIntensity=.35+sl*(end?3.2:2.2);for(const n of['led','led_mic','stop'])RM.get(MT[k+n]).emissiveIntensity=MT[k+n].emissiveIntensity}
 const sp=end||p>3.3;shell2.visible=sp;pA.constant=sp?.012:99;fill.visible=sp;
 HL.forEach((h,j)=>{h.material.opacity=hl*(.80+.06*Math.sin(tt*1.7+j));h.scale.setScalar([1.15,.75,.9][j]*(.7+.3*hl))});ST.forEach(h=>h.material.opacity=sl*(end?.5:.28));
 const ab=end?0:cl(1-Math.abs(p-4)/.45);for(const o of AB){const f=(tt*.16+o.userData.i)%1;o.visible=ab>.01;o.position.set(3.80+f*1.15,.34+f*f*.55,.53+Math.sin(f*5+o.userData.i*20)*.07);o.scale.setScalar(.14+f*.75);o.material.opacity=ab*Math.sin(Math.min(1,f*1.15)*Math.PI)*.34}
 // lumina de verificare
 const sx=[-1.6,-.75,.0,2.2,3.9,5][Math.min(5,i)],sy=[-1.6,-.75,.0,2.2,3.9,5][Math.min(5,i+1)],on=end?0:cl((p-.25)/.3)*cl((4.75-p)/.3),X=mix(sx,sy,u);
 G.scan.value.set(X,on*(.55+.45*Math.sin(Math.PI*cl((p-i-.1)/.8))));sc.position.x=X;sc.material.uniforms.k.value=on*(.45+.55*Math.sin(Math.PI*cl((p-i-.1)/.8)));sc.visible=on>.01;
 // camera
 const az=T.MathUtils.degToRad(L('az')-px*7+(calm?0:(1-q)*10)),el=T.MathUtils.degToRad(L('el')+py*1.6+(calm?0:Math.sin(tt*.25)*.15));
 let s=Math.exp(mix(Math.log(a.s),Math.log(b.s),u));const asp=W/H;if(mob||asp<1.05)s*=mix(a.m,b.m,u)*Math.max(1,.98/asp);else s*=Math.max(1,1.62/asp);
 const D=s/2/Math.tan(T.MathUtils.degToRad(14));tg.set(mix(a.t[0],b.t[0],u)-go*2.2,mix(a.t[1],b.t[1],u),mix(a.t[2],b.t[2],u));
 cam.position.set(tg.x-Math.sin(az)*Math.cos(el)*D,Math.max(.16,tg.y+Math.sin(el)*D),tg.z+Math.cos(az)*Math.cos(el)*D);cam.lookAt(tg);cam.near=Math.max(.05,D*.06);cam.far=D+60;
 const ox=mob?0:mix(a.o[0],b.o[0],u),oy=mob?-.12:mix(a.o[1],b.o[1],u);cam.setViewOffset(W,H,-W*ox,H*oy,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const sa=az+T.MathUtils.degToRad(-(mob?L('sx')*.35:L('sx'))),se=end?.040:mix(.034,.046,cl(d/2));su.sr.value=.070;su.sk.value=end?1:0 /* soarele apare doar la finalul paginii */;su.sun.value.set(Math.sin(sa)*Math.cos(se),Math.sin(se),-Math.cos(sa)*Math.cos(se));
 ors.U.t.value=calm?99:I;ors.g.visible=!end;col.g.visible=!!end;pal(d);scene.environment=end?envB:envA;R.toneMappingExposure=end?1.35:mix(1.35,1.7,cl(d));key.intensity=end?.25:mix(.5,1.2,cl(d));key.color.set(end?'#ffb08a':'#fff1e4');
 bu.cx.value=x;bu.cp.value.copy(cam.position);bu.ip.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
 for(const o of nm)o.material.userData.nm&&o.material.userData.nm.value.copy(o.normalMatrix);
 G.flip.value=-1;world.scale.y=-1;world.updateMatrixWorld(true);sw('r');for(const o of AB)o.visible=false;const sv=sc.visible;sc.visible=false;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(scene,cam);sw('m');sc.visible=sv;for(const o of AB)o.visible=ab>.01;
 G.flip.value=1;world.scale.y=1;world.updateMatrixWorld(true);R.setRenderTarget(bt);R.render(bs,cam);R.setRenderTarget(null);R.clear();R.render(bls,cam);R.render(scene,cam)}
/* încălzirea: piesele se compilează pe rând, cu pauze, înainte ca mașina să intre în cadru */
async function warm(){R.debug.checkShaderErrors=false;const all=[];scene.traverse(o=>{if(o.isMesh||o.isSprite)all.push([o,o.visible,o.frustumCulled])});all.forEach(([o])=>{o.visible=false;o.frustumCulled=false});
 const gv=[shell2.visible,fill.visible];shell2.visible=fill.visible=ors.g.visible=col.g.visible=true;const pz=()=>new Promise(r=>setTimeout(r,0)),st={r:rt,m:null};let t=performance.now();
 for(const k of['r','m']){sw(k);for(const[o]of all){o.visible=true;R.setRenderTarget(st[k]);R.render(scene,cam);o.visible=false;if(performance.now()-t>7){await pz();t=performance.now()}}}
 all.forEach(([o,v,f])=>{o.visible=v;o.frustumCulled=f});[shell2.visible,fill.visible]=gv;sw('m');R.setRenderTarget(null);draw(0,.001,false);await pz();I=calm?9:0;lastX=9;for(const r of rip)r.z=99}
return{draw,warm,attach,size,cv,set lv(v){lv=v;dz=1},get lv(){return lv},replay(){I=0},get done(){return I>3.4}};
};

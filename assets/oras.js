/* Orașul: palate, temple și arcade romane la orizont, câteva, cu aer între ele.
   Lumina e calculată o singură dată, la construire; la deschidere orașul iese încet din ceață. */
LUME.oras=function({su,cp,rot=0,calm}){
const{T}=LUME,X0=1.45,RAD=Math.PI/180,LU=new T.Vector3(-.55,.48,.68).normalize(),pos=[],inf=[],v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let B=new T.Matrix4();const m4=new T.Matrix4(),o=new T.Object3D();
/* t: cât de luminată e piesa (1 = plin, sub .5 = în umbră); k: 0 piatră, 1 țiglă, 2 copac, 3 aur */
const add=(g,x,y,z,t=1,k=0,ry=0,sx=1,sy=1,sz=1)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();nm.getNormalMatrix(o.matrix);m4.multiplyMatrices(B,o.matrix);
 const q=g.index?g.toNonIndexed():g,P=q.attributes.position,N=q.attributes.normal;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m4);pos.push(v.x,v.y,v.z);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();inf.push((n.y<-.7?.62:.10+.90*sst(-.25,.80,n.dot(LU)))*t,k)}};
const BX=new T.BoxGeometry(1,1,1).translate(0,.5,0),box=(x,y,z,w,h,d,t,k)=>add(BX,x,y,z,t,k,0,w,h,d);
const CY={},cyl=(x,y,z,a,b,h,s=10,t=1,k=0)=>{const g=CY[[a,b,s]]??=new T.CylinderGeometry(a,b,1,s,1,true).translate(0,.5,0);add(g,x,y,z,t,k,0,1,h,1)};
/* zid cu deschideri în arc: [centru, jumătate de lățime, înălțimea vârfului] */
const zid=(x,y,z,w,h,d,A,t=1,ry=0)=>{const s=new T.Shape();s.moveTo(-w/2,0);for(const[c,a,top]of A){s.lineTo(c-a,0);s.lineTo(c-a,top-a);s.absarc(c,top-a,a,Math.PI,0,true);s.lineTo(c+a,0)}s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();
 add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:9}),x,y,z,t,0,ry)};
const arcade=(x,y,z,w,h,d,c,r=.60,top=.80,back=1)=>{const b=w/c,a=b*r/2;zid(x,y,z,w,h,d,Array.from({length:c},(_,i)=>[-w/2+b*(i+.5),a,h*top]));if(back)box(x,y,z-.02,w-.05,h,.04,.34);box(x,y+h,z+d/2,w+.24,.16,d+.24)};
const DS=new T.CircleGeometry(1,24);
const fronton=(x,y,z,w,h,d,aur=1)=>{const f=(a,b)=>{const s=new T.Shape();s.moveTo(-a/2,0);s.lineTo(a/2,0);s.lineTo(0,b);s.closePath();return s},Z=z+d/2;add(new T.ExtrudeGeometry(f(w,h),{depth:d,bevelEnabled:false}),x,y,z-d/2);if(aur)add(new T.ShapeGeometry(f(w*.83,h*.765)),x,y+h*.085,Z+.012,.95,3);add(new T.ShapeGeometry(f(w*.78,h*.70)),x,y+h*.11,Z+.024,.60);
 if(aur){const q=h*.155;add(DS,x,y+h*.36,Z+.036,.98,3,0,q,q,1);add(DS,x,y+h*.36,Z+.048,.72,0,0,q*.62,q*.62,1);add(DS,x,y+h*.36,Z+.06,.98,3,0,q*.28,q*.28,1);for(const e of[-1,1])cyl(x+e*(w/2-.16),y+.10,Z-.12,.02,.10,.30,8,1,3)}cyl(x,y+h-.04,Z-.1,.03,.13,.46,8,1,3)};
/* acoperiș în patru ape */
const tigla=(x,y,z,w,h,d)=>{const a=w/2+.2,b=d/2+.2,c=Math.max(0,a-b),p=[[-a,0,b],[a,0,b],[c,h,0],[-c,h,0],[-a,0,-b],[a,0,-b]],f=[0,1,2,0,2,3,1,5,2,4,0,3],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f.flatMap(i=>p[i]),3));g.computeVertexNormals();add(g,x,y,z,1,1)};
/* fus canelat: fâșiile alternează foarte puțin */
const FU={},fus=(x,y,z,a,b,h)=>{const g=FU[[a,b]]??=(()=>{const q=new T.CylinderGeometry(a,b,1,16,1,true).translate(0,.5,0).toNonIndexed(),P=q.attributes.position,l=[[],[]],m=[[],[]],N=q.attributes.normal;for(let i=0;i<P.count;i++){const e=Math.floor(i/6)%2;l[e].push(P.getX(i),P.getY(i),P.getZ(i));m[e].push(N.getX(i),N.getY(i),N.getZ(i))}return l.map((v,e)=>{const u=new T.BufferGeometry();u.setAttribute('position',new T.Float32BufferAttribute(v,3));u.setAttribute('normal',new T.Float32BufferAttribute(m[e],3));return u})})();add(g[0],x,y,z,1,0,0,1,h,1);add(g[1],x,y,z,.86,0,0,1,h,1)};
const coloane=(x,y,z,w,h,c,r,aur=0)=>{for(let i=0;i<c;i++){const X=x-w/2+w*i/(c-1),K=aur?3:0;box(X,y,z,r*2.8,.09,r*2.8);cyl(X,y+.09,z,r*1.08,r*1.26,.10,12);fus(X,y+.18,z,r*.85,r,h-.50);cyl(X,y+h-.33,z,r*.98,r*.98,.05,12,1,K);cyl(X,y+h-.28,z,r*1.36,r*.90,.18,12,1,K);box(X,y+h-.10,z,r*2.9,.10,r*2.9)}};
/* fir auriu, balustradă */
const fir=(x,y,z,w,h=.055)=>box(x,y,z,w,h,.03,.95,3);
const balus=(x,y,z,w)=>{const c=Math.round(w/.42);for(let i=0;i<=c;i++)box(x-w/2+w*i/c,y,z,.11,.26,.11,.94);box(x,y+.26,z,w+.1,.07,.18)};
const chei=(w,d=8)=>{box(0,0,0,w,.16,d);box(0,.16,-.4,w-1,.14,d-.8)};
const CH=new T.LatheGeometry([[.05,0],[.07,.5],[.40,.9],[.47,1.7],[.36,3],[.17,4.1],[0,4.7]].map(a=>new T.Vector2(...a)),9),chip=(x,z,s=1,y=.2)=>add(CH,x,y,z,1,2,0,s*.85,s,s*.85);
const SF=new T.SphereGeometry(1,12,8),pin=(x,z,s=1,y=.2)=>{cyl(x,y,z,.07*s,.11*s,2.9*s,6,.5,2);add(SF,x,y+3.25*s,z,1,2,0,1.35*s,.52*s,1.1*s);add(SF,x-.75*s,y+2.95*s,z+.2,1,2,0,.8*s,.34*s,.8*s);add(SF,x+.85*s,y+3.0*s,z,1,2,0,.75*s,.32*s,.8*s)};

const palat=()=>{chei(19);box(0,.3,-1.8,16,2.5,4,.9);arcade(0,.3,.5,16,2.5,.7,11);
 balus(-5.3,2.96,.75,5.0);balus(5.3,2.96,.75,5.0);box(0,2.96,-1.6,11.4,2.2,2.6,.40);coloane(0,2.96,.25,10.9,2.0,12,.15);box(0,4.96,-.7,11.7,.42,2.4);fir(0,5.10,.52,11.72,.05);tigla(0,5.38,-.7,11.7,.95,2.4);
 box(0,2.96,.0,4.6,3.2,1.6,.42);coloane(0,2.96,1.15,4.2,3.1,6,.17,1);box(0,6.06,.5,5.0,.44,1.8);fir(0,6.20,1.42,5.02);fronton(0,6.5,.5,5.3,1.15,1.8);
 for(const s of[-1,1]){zid(s*7.1,.3,.8,2.5,5.0,.6,[[0,.42,1.8]]);box(s*7.1,.3,-.4,2.5,5.0,2.4);zid(s*7.1,3.4,1.42,1.5,1.5,.05,[[-.36,.22,1.15],[.36,.22,1.15]]);box(s*7.1,3.4,1.43,1.4,1.2,.01,.36);box(s*7.1,5.3,.1,2.8,.2,3);fir(s*7.1,5.17,1.42,2.5,.05);tigla(s*7.1,5.5,.1,2.7,.95,2.7);cyl(s*7.1,6.40,.1,.03,.10,.34,8,1,3)}};
const vila=(s=1)=>{chei(10,6);box(0,.3,-1.5,7.4,2.0,3,.9);arcade(0,.3,.3,7.4,2.0,.5,6);tigla(0,2.46,-.6,7.4,.8,3);box(s*1.9,2.4,-.9,2.6,2.3,2.2);zid(s*1.9,3.1,.2,2.0,1.4,.05,[[-.5,.24,1.1],[.5,.24,1.1]]);box(s*1.9,3.1,.21,1.9,1.15,.01,.36);fir(s*1.9,4.58,.22,2.6,.05);tigla(s*1.9,4.7,-.9,2.6,.8,2.2)};
const templu=(c=6)=>{const w=c*1.12;chei(w+4,7);for(let i=0;i<3;i++)box(0,.3+i*.22,0,w+1.4-i*.4,.22,5.4-i*.4);box(0,.96,-.7,w-1.1,3.5,3,.38);coloane(0,.96,1.75,w-.7,3.5,c,.23,1);box(0,4.46,.4,w+.1,.62,3.7);fir(0,4.64,2.26,w+.12);box(0,5.08,.4,w+.4,.14,4);fronton(0,5.22,.4,w+.4,1.45,3.9)};
const panteon=()=>{chei(14,9);for(const[a,b,h]of[[4.4,.3,4.2],[4.56,4.5,.22],[4.4,4.72,.9],[4.6,5.62,.2],[4.1,5.82,.24],[3.8,6.06,.2]]){cyl(0,b,-2.6,a,a,h,36);add(new T.CircleGeometry(a,36).rotateX(-Math.PI/2),0,b+h,-2.6)}cyl(0,4.60,-2.6,4.58,4.58,.06,36,.95,3);cyl(0,6.26,-2.6,3.74,3.74,.09,36,.95,3);{/* cupolă ascuțită: profil din două arce, nervuri, lanternă aurită */const R=3.7,c=1.05*R,N=22,hy=Math.sqrt((R+c)**2-c*c),pr=Array.from({length:N+1},(_,i)=>{const y=hy*i/N*.985;return[Math.sqrt((R+c)**2-y*y)-c,y*3.5/hy]});add(new T.LatheGeometry(pr.map(q=>new T.Vector2(...q)),44),0,6.3,-2.6);
 class M extends T.Curve{constructor(a){super();this.a=a}getPoint(t,o=new T.Vector3()){const f=t*N,i=Math.min(N-1,Math.floor(f)),u=f-i,r=pr[i][0]+(pr[i+1][0]-pr[i][0])*u+.015,y=pr[i][1]+(pr[i+1][1]-pr[i][1])*u;return o.set(Math.sin(this.a)*r,y,Math.cos(this.a)*r)}}
 for(let i=0;i<10;i++)add(new T.TubeGeometry(new M((-81+18*i)*RAD),22,.045,4),0,6.3,-2.6,.86);
 cyl(0,9.70,-2.6,.46,.54,.10,16,.95,3);cyl(0,9.80,-2.6,.30,.32,.46,12);cyl(0,10.24,-2.6,.42,.40,.07,16,.95,3);cyl(0,10.31,-2.6,.015,.36,.62,12,1,3)}
 for(let i=0;i<2;i++)box(0,.3+i*.2,2.5,8.4-i*.4,.2,3.4);box(0,.7,1.6,6.6,3.2,.5,.34);coloane(0,.7,3.5,7,3.2,8,.20,1);box(0,3.9,2.6,7.6,.52,2.8);fir(0,4.06,4.02,7.62);fronton(0,4.42,2.6,7.9,1.4,3)};
const apeduct=()=>{arcade(0,0,0,15.4,2.5,.8,6,.72,.86,0);arcade(0,2.66,.1,15.4,1.0,.6,15,.62,.80,0)};
const arc=()=>{chei(9,5);zid(0,.3,-.8,5.6,4.0,1.7,[[-1.95,.46,1.9],[0,.86,3.0],[1.95,.46,1.9]]);coloane(0,.3,1.15,5.2,4.0,4,.16,1);box(0,4.3,.05,6,.26,2.3);box(0,4.56,.05,5.2,1.2,1.8);box(0,4.74,.96,3.52,.84,.02,.95,3);box(0,4.78,.975,3.4,.76,.02,.70);for(const[e,l]of[[5.30,2.6],[5.12,2.9],[4.94,2.2]])fir(0,e,.99,l,.06);fir(0,4.40,1.21,6.02,.05);box(0,5.76,.05,5.6,.18,2.1);for(const s of[-1,1])cyl(s*2.2,5.94,.4,.05,.13,.62,8,1,3);box(0,5.94,.4,1.0,.22,.7);cyl(0,6.16,.4,.09,.20,.72,10,1,3);add(SF,0,6.98,.4,1,3,0,.12,.14,.12)};
const amfi=()=>{const R=7.4,c=30;chei(18,6);let y=.3;for(const[h,t]of[[2.15,.80],[1.95,.80],[1.8,.80]]){for(let i=0;i<c;i++){const f=(-90+180*(i+.5)/c)*RAD,w=Math.PI*R/c+.03;zid(Math.sin(f)*R,y,-R+1.5+Math.cos(f)*R,w,h,.4,[[0,w*.31,h*t]],1,f);const u=f+90/c*RAD,Q=R+.42;cyl(Math.sin(u)*Q,y,-R+1.5+Math.cos(u)*Q,.075,.085,h,8)}
  cyl(0,y,-R+1.5,R+.02,R+.02,h,48,.34);cyl(0,y+h-.02,-R+1.5,R+.55,R+.55,.18,48);y+=h}
 cyl(0,y,-R+1.5,R+.3,R+.3,1.35,48);cyl(0,y+1.12,-R+1.5,R+.32,R+.32,.06,48,.95,3);cyl(0,y+1.35,-R+1.5,R+.5,R+.5,.16,48)};
const traian=()=>{chei(5,5);box(0,.3,0,1.7,1.3,1.7);box(0,1.6,0,1.9,.16,1.9);cyl(0,1.76,0,.40,.47,5.6,14);{class H extends T.Curve{getPoint(u,o=new T.Vector3()){const a=u*Math.PI*16;return o.set(Math.sin(a)*(.475-.07*u),1.95+u*5.2,Math.cos(a)*(.475-.07*u))}}add(new T.TubeGeometry(new H,150,.028,4),0,0,0,.74)}fir(0,1.66,.97,1.92,.05);cyl(0,7.24,0,.50,.42,.12,14,1,3);box(0,7.36,0,1.15,.24,1.15);cyl(0,7.6,0,.30,.34,.4,10);cyl(0,8.0,0,.10,.17,.85,8,1,3);add(SF,0,8.95,0,1,3,0,.13,.15,.13)};

/* unde stau: unghiul privirii (31 = deschiderea), distanța, mărimea */
[[31,50,1,apeduct],[7.6,43.5,.96,palat],[50.5,43,.98,panteon],[66,44,1,arc],[79,46,1,vila],
 [-13,46,.95,()=>vila(-1)],[-28,44,.95,templu],[-39.5,46,1,traian],[-56,45,1,amfi],[-83,43,.95,palat],[-103,44,1,()=>templu(8)],
 [19.6,46,1,()=>{chip(-.7,0);chip(.3,.6,.76);chip(1.2,-.2,.9)}],[40.8,46,1,()=>{chip(0,0,.92);chip(.95,.4,.7)}],[59,45,1,()=>{pin(0,0,1.1)}],[72.5,45,1,()=>{chip(-.5,0,.9);chip(.4,.3,1.05)}],[87,46,1,()=>{pin(0,0,1.15);chip(2.4,0,.9)}],
 [-4.6,45,1,()=>{pin(0,0,1.15);pin(-2.0,.5,.85)}],[-20.4,45,1,()=>{chip(0,0,1);chip(.9,.3,.75)}],[-35.4,45,1,()=>{pin(0,0,1)}],[-43.6,46,1,()=>{chip(0,0,.95);chip(-.9,.2,.72)}],[-69.6,45,1,()=>{pin(0,0,1.15);chip(1.9,0,.86)}],[-94.4,45,1,()=>{chip(0,0,1.05);chip(.9,.3,.8)}],[-113,45,1,()=>{pin(0,0,1.1)}],
 [-47,55,.8,vila],[-22,56,.85,panteon],[73,55,.8,templu],[-92,56,.8,traian],[-71,56,.8,vila]
].forEach(([a,r,s,f])=>{const A=(a+rot)*RAD;o.position.set(X0+Math.sin(A)*r,0,-Math.cos(A)*r);o.rotation.set(0,-A,0);o.scale.setScalar(s*(rot?.73:1));o.updateMatrix();B=o.matrix.clone();f()});

const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('q',new T.Float32BufferAttribute(inf,2));
const U={...su,cp:{value:cp},t:{value:calm?99:0},ax:{value:(31)*RAD}};
const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,toneMapped:false,
vertexShader:`attribute vec2 q;uniform float t,ax;varying vec2 k;varying vec3 vW;varying float e,far;
void main(){vec3 p=position;float a=abs(atan(p.x-${X0},-p.z)-ax);e=clamp((t-.1-min(a,1.)*.9)/2.6,0.,1.);e=1.-pow(1.-e,2.6);p.y-=(1.-e)*1.7;far=smoothstep(47.,53.,length(p.xz-vec2(${X0},0.)));
 k=q;vW=p;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
fragmentShader:`uniform vec3 cz,cm,ch,cs;uniform float dusk;varying vec2 k;varying vec3 vW;varying float e,far;
void main(){if(vW.y<0.)discard;float li=k.x,y=vW.y;
 vec3 um=mix(cm,cz,.60)*.90,c=mix(um,mix(vec3(1.,.968,.925),cs,.10),li);
 if(k.y>2.5)c=mix(vec3(.74,.47,.22),vec3(1.,.82,.44),li);else if(k.y>1.5)c=mix(mix(vec3(.47,.43,.62),cz,.30),vec3(.74,.75,.66),li);else if(k.y>.5)c=mix(mix(vec3(.80,.47,.52),cm,.35),vec3(.98,.68,.54),li);
 c*=mix(vec3(1.),vec3(.74,.44,.50),dusk);vec3 ce=mix(ch,cm,smoothstep(0.,9.5,y));c=mix(c,ce,.15+.40*far+.36*smoothstep(3.2,0.,y)*(1.-.4*far));
 gl_FragColor=vec4(c,e);}`}));
mesh.frustumCulled=false;mesh.renderOrder=-1;const G2=new T.Group();G2.add(mesh);
return{g:G2,U,n:pos.length/9};
};

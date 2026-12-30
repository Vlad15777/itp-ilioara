/* Orașul: case romane, vile și arcade la orizont, câteva, cu aer între ele.
   Lumina e calculată o singură dată, la construire; la deschidere orașul iese încet din ceață. */
LUME.oras=function({su,cp,rot=0,calm}){
const{T}=LUME,X0=1.45,RAD=Math.PI/180,LU=new T.Vector3(-.55,.48,.68).normalize(),pos=[],inf=[],v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let B=new T.Matrix4();const m4=new T.Matrix4(),o=new T.Object3D();
/* t: cât de luminată e piesa (1 = plin, sub .5 = în umbră); k: -1 tencuială caldă, 0 piatră, 1 țiglă, 2 copac, 3 aur */
const add=(g,x,y,z,t=1,k=0,ry=0,sx=1,sy=1,sz=1)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();nm.getNormalMatrix(o.matrix);m4.multiplyMatrices(B,o.matrix);
 const q=g.index?g.toNonIndexed():g,P=q.attributes.position,N=q.attributes.normal;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m4);pos.push(v.x,v.y,v.z);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();inf.push((n.y<-.7?.62:.10+.90*sst(-.25,.80,n.dot(LU)))*t,k)}};
const BX=new T.BoxGeometry(1,1,1).translate(0,.5,0),box=(x,y,z,w,h,d,t,k)=>add(BX,x,y,z,t,k,0,w,h,d);
const CY={},cyl=(x,y,z,a,b,h,s=10,t=1,k=0)=>{const g=CY[[a,b,s]]??=new T.CylinderGeometry(a,b,1,s,1,true).translate(0,.5,0);add(g,x,y,z,t,k,0,1,h,1)};
/* zid cu deschideri în arc: [centru, jumătate de lățime, înălțimea vârfului] */
const zid=(x,y,z,w,h,d,A,t=1,ry=0)=>{const s=new T.Shape();s.moveTo(-w/2,0);for(const[c,a,top]of A){s.lineTo(c-a,0);s.lineTo(c-a,top-a);s.absarc(c,top-a,a,Math.PI,0,true);s.lineTo(c+a,0)}s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();
 add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:9}),x,y,z,t,0,ry)};
const arcade=(x,y,z,w,h,d,c,r=.60,top=.80,back=1)=>{const b=w/c,a=b*r/2;zid(x,y,z,w,h,d,Array.from({length:c},(_,i)=>[-w/2+b*(i+.5),a,h*top]));if(back)box(x,y,z-.02,w-.05,h,.04,.34);box(x,y+h,z+d/2,w+.24,.16,d+.24)};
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

/* fereastră cu obloane, ușă în arc, prispă pe doi stâlpi */
const fer=(x,y,z,w=.5,h=.95,ob=1)=>{box(x,y,z+.01,w,h,.02,.30);box(x,y-.10,z+.05,w+.22,.09,.14);box(x,y+h,z+.03,w+.16,.09,.08);if(ob)for(const e of[-1,1])box(x+e*(w*.75+.03),y,z+.03,w*.46,h,.05,.80,2)};
const rand=(x,y,z,w,c,a,h,ob)=>{for(let i=0;i<c;i++)fer(x-w/2+w*(c>1?i/(c-1):.5),y,z,a,h,ob)};
const usa=(x,y,z,w=.8,h=1.7)=>{zid(x,y,z,w+.36,h+.24,.10,[[0,w/2,h]]);box(x,y,z+.02,w,h,.02,.26)};
const prispa=(x,y,z,w,h)=>{coloane(x,y,z+1.0,w-.4,h,2,.13);box(x,y+h,z+.55,w,.16,1.3);tigla(x,y+h+.16,z+.5,w-.1,.42,1.2)};
/* corp de casă: pereți, brâu, cornișă, acoperiș de țiglă */
const corp=(x,y,z,w,h,d,rf,k=0)=>{box(x,y,z,w,h,d,1,k);box(x,y+h-.02,z,w+.26,.14,d+.26);tigla(x,y+h+.12,z,w+.1,rf,d+.1)};

/* conac: două etaje, terasă în centru, aripi și turnulețe */
const palat=()=>{chei(19);
 for(const e of[-1,1]){corp(e*5.1,.3,-1.0,6.0,3.5,3.6,.95,-1);rand(e*5.3,2.35,.8,3.9,4,.44,.85);rand(e*5.3,.85,.8,3.9,4,.44,.80,0);box(e*5.1,1.98,-1.0,6.08,.10,3.68)}
 corp(0,.3,-.9,5.4,5.3,3.8,1.2);rand(0,4.0,1.0,3.6,4,.46,.95);box(0,3.55,-.9,5.5,.11,3.9);fir(0,5.42,1.04,5.42,.05);
 arcade(0,.3,1.3,5.0,2.4,.6,4,.62,.80);balus(0,2.84,1.85,4.7);
 for(const e of[-1,1]){box(e*7.3,.3,-1.7,2.1,5.5,2.1);rand(e*7.3,4.35,-.65,.8,2,.34,.75,0);box(e*7.3,5.75,-1.7,2.4,.14,2.4);tigla(e*7.3,5.89,-1.7,2.1,.95,2.1)}};
const vila=(s=1)=>{chei(10,6);box(0,.3,-1.5,7.4,2.0,3,.9);arcade(0,.3,.3,7.4,2.0,.5,6);tigla(0,2.46,-.6,7.4,.8,3);box(s*1.9,2.4,-.9,2.6,2.3,2.2);zid(s*1.9,3.1,.2,2.0,1.4,.05,[[-.5,.24,1.1],[.5,.24,1.1]]);box(s*1.9,3.1,.21,1.9,1.15,.01,.36);fir(s*1.9,4.58,.22,2.6,.05);tigla(s*1.9,4.7,-.9,2.6,.8,2.2)};
/* casă de oraș: parter cu prispă, etaj cu obloane; l: aripa joasă, pe stânga sau pe dreapta */
const casa=(l=1)=>{chei(11,6);corp(-l*.9,.3,-.9,5.4,4.1,3.6,1.15,-1);box(-l*.9,2.42,-.9,5.5,.10,3.7);rand(-l*.9,2.95,.9,3.7,4,.46,.90);for(const e of[-1,1])fer(-l*.9+e*1.9,.95,.9,.5,.85,0);usa(-l*.9,.3,.9,.8,1.6);prispa(-l*.9,.3,.9,2.3,1.95);
 corp(l*3.3,.3,-.8,3.1,2.3,3.0,.75);rand(l*3.35,1.0,.7,1.6,2,.46,.85);box(-l*2.6,4.9,-1.4,.42,1.1,.42);box(-l*2.6,6.0,-1.4,.56,.12,.56)};
/* vilă mare: loggie, etaj, aripi inegale și un turnuleț subțire cu cupolă mică */
const casaMare=()=>{chei(15,8);corp(-.3,.3,-1.2,8.0,4.7,4.2,1.35,-1);box(-.3,2.72,-1.2,8.1,.11,4.3);
 rand(-.3,3.35,.9,6.4,6,.48,1.0);for(const e of[-1,1])fer(-.3+e*3.1,1.05,.9,.52,.95,0);
 arcade(-.3,.3,1.0,4.6,2.25,.9,4,.64,.80);balus(-.3,2.70,1.85,4.3);fir(-.3,4.82,.92,8.02,.05);
 corp(5.3,.3,-.9,3.4,2.6,3.4,.85);rand(5.35,1.15,.8,1.8,2,.48,.95);
 corp(-5.2,.3,-1.4,2.2,3.3,2.8,.80);rand(-5.2,2.2,0,.9,2,.38,.8,0);
 box(1.9,5.0,-2.0,1.9,2.2,1.9);for(const e of[-1,1])zid(1.9+e*.42,6.0,-1.06,.66,1.05,.06,[[0,.20,.85]]);for(const e of[-1,1])box(1.9+e*.42,6.0,-1.05,.42,.85,.02,.32);box(1.9,7.2,-2.0,2.15,.15,2.15);
 add(new T.LatheGeometry([[.92,0],[.90,.28],[.80,.62],[.60,.98],[.32,1.30],[.07,1.55]].map(a=>new T.Vector2(...a)),20),1.9,7.35,-2.0,1,1);cyl(1.9,8.86,-2.0,.015,.09,.42,8,1,3)};
const apeduct=()=>{arcade(0,0,0,15.4,2.5,.8,6,.72,.86,0);arcade(0,2.66,.1,15.4,1.0,.6,15,.62,.80,0)};
/* palat cu loggie la etaj, turn de colț cu cupolă mică și o aripă joasă */
const palatLoggie=()=>{chei(18,7);
 corp(.4,.3,-1.3,10.6,5.0,4.0,1.35,-1);box(.4,2.72,-1.3,10.7,.11,4.1);fir(.4,5.12,.72,10.62,.05);
 for(const e of[-1,1]){rand(.4+e*3.5,1.0,.7,2.5,3,.48,.95);fer(.4+e*4.4,3.35,.7,.50,1.0)}
 arcade(.4,2.86,.62,7.0,2.0,.35,7,.62,.80);balus(.4,2.84,1.05,6.8);usa(.4,.3,.7,1.0,1.75);prispa(.4,.3,.7,2.5,2.1);
 box(-6.3,.3,-1.3,2.8,6.1,2.8,1,-1);box(-6.3,2.72,-1.3,2.9,.11,2.9);box(-6.3,4.75,-1.3,2.9,.11,2.9);fer(-6.3,1.0,.1,.52,.95,0);fer(-6.3,3.3,.1,.52,1.0);
 for(const e of[-1,1]){zid(-6.3+e*.55,5.0,.10,.90,1.2,.06,[[0,.27,1.0]]);box(-6.3+e*.55,5.0,.11,.56,1.0,.02,.32)}
 box(-6.3,6.4,-1.3,3.1,.16,3.1);add(new T.LatheGeometry([[1.35,0],[1.32,.36],[1.17,.80],[.88,1.24],[.47,1.62],[.09,1.92]].map(a=>new T.Vector2(...a)),24),-6.3,6.56,-1.3,1,1);cyl(-6.3,8.44,-1.3,.015,.10,.48,8,1,3);
 corp(7.2,.3,-1.0,3.2,2.7,3.4,.85);rand(7.25,1.15,.7,1.7,2,.48,.95)};
const traian=()=>{chei(5,5);box(0,.3,0,1.7,1.3,1.7);box(0,1.6,0,1.9,.16,1.9);cyl(0,1.76,0,.40,.47,5.6,14);{class H extends T.Curve{getPoint(u,o=new T.Vector3()){const a=u*Math.PI*16;return o.set(Math.sin(a)*(.475-.07*u),1.95+u*5.2,Math.cos(a)*(.475-.07*u))}}add(new T.TubeGeometry(new H,150,.028,4),0,0,0,.74)}fir(0,1.66,.97,1.92,.05);cyl(0,7.24,0,.50,.42,.12,14,1,3);box(0,7.36,0,1.15,.24,1.15);cyl(0,7.6,0,.30,.34,.4,10);cyl(0,8.0,0,.10,.17,.85,8,1,3);add(SF,0,8.95,0,1,3,0,.13,.15,.13)};

/* unde stau: unghiul privirii (31 = deschiderea), distanța, mărimea */
[[31,50,1,apeduct],[7.6,43.5,.96,palat],[50.5,43,.98,casaMare],[66,45,.95,()=>casa(-1)],[79,46,1,vila],
 [-13,46,.95,()=>vila(-1)],[-28,44,.95,()=>casa(1)],[-39.5,46,1,traian],[-56,45,1,palatLoggie],[-83,43,.95,palat],[-103,44,1,casaMare],
 [19.6,46,1,()=>{chip(-.7,0);chip(.3,.6,.76);chip(1.2,-.2,.9)}],[40.8,46,1,()=>{chip(0,0,.92);chip(.95,.4,.7)}],[59,45,1,()=>{pin(0,0,1.1)}],[72.5,45,1,()=>{chip(-.5,0,.9);chip(.4,.3,1.05)}],[87,46,1,()=>{pin(0,0,1.15);chip(2.4,0,.9)}],
 [-4.6,45,1,()=>{pin(0,0,1.15);pin(-2.0,.5,.85)}],[-20.4,45,1,()=>{chip(0,0,1);chip(.9,.3,.75)}],[-35.4,45,1,()=>{pin(0,0,1)}],[-43.6,46,1,()=>{chip(0,0,.95);chip(-.9,.2,.72)}],[-69.6,45,1,()=>{pin(0,0,1.15);chip(1.9,0,.86)}],[-94.4,45,1,()=>{chip(0,0,1.05);chip(.9,.3,.8)}],[-113,45,1,()=>{pin(0,0,1.1)}],
 [-47,55,.8,vila],[-22,56,.85,()=>casa(-1)],[73,55,.8,()=>casa(1)],[-92,56,.8,traian],[-71,56,.8,vila]
].forEach(([a,r,s,f])=>{const A=(a+rot)*RAD;o.position.set(X0+Math.sin(A)*r,0,-Math.cos(A)*r);o.rotation.set(0,-A,0);o.scale.setScalar(s*(rot?.73:1));o.updateMatrix();B=o.matrix.clone();f()});

const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('q',new T.Float32BufferAttribute(inf,2));
const U={...su,cp:{value:cp},t:{value:calm?99:0},ax:{value:(31)*RAD}};
const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,toneMapped:false,
vertexShader:`attribute vec2 q;uniform float t,ax;varying vec2 k;varying vec3 vW;varying float e,far;
void main(){vec3 p=position;float a=abs(atan(p.x-${X0},-p.z)-ax);e=clamp((t-.1-min(a,1.)*.9)/2.6,0.,1.);e=1.-pow(1.-e,2.6);p.y-=(1.-e)*1.7;far=smoothstep(47.,53.,length(p.xz-vec2(${X0},0.)));
 k=q;vW=p;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
fragmentShader:`uniform vec3 cz,cm,ch,cs;uniform float dusk;varying vec2 k;varying vec3 vW;varying float e,far;
void main(){if(vW.y<0.)discard;float li=k.x,y=vW.y;
 vec3 um=mix(cm,cz,.60)*.90,c=mix(um,mix(k.x>=0.&&k.y<-.5?vec3(1.,.905,.835):vec3(1.,.968,.925),cs,.10),li);
 if(k.y>2.5)c=mix(vec3(.74,.47,.22),vec3(1.,.82,.44),li);else if(k.y>1.5)c=mix(mix(vec3(.47,.43,.62),cz,.30),vec3(.74,.75,.66),li);else if(k.y>.5)c=mix(mix(vec3(.80,.47,.52),cm,.35),vec3(.98,.68,.54),li);
 c*=mix(vec3(1.),vec3(.74,.44,.50),dusk);vec3 ce=mix(ch,cm,smoothstep(0.,9.5,y));c=mix(c,ce,.23+.36*far+.36*smoothstep(3.2,0.,y)*(1.-.4*far));
 gl_FragColor=vec4(c,e);}`}));
mesh.frustumCulled=false;mesh.renderOrder=-1;const G2=new T.Group();G2.add(mesh);
return{g:G2,U,n:pos.length/9};
};

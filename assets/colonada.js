/* Colonada: două brațe de marmură, în cerc în jurul mașinii.
   La deschidere se ridică din apă, pe rând, dinspre centru spre margini. */
LUME.colonada=function({su,G,cp,gap,calm}){
const{T}=LUME,g=new T.Group(),R0=22,R1=24.6,X0=1.45,PH=Math.PI-31*Math.PI/180,H=4.34,SP=.107;
const U={...su,cp:{value:cp},fl:G.flip,t:{value:calm?99:0},gp:{value:gap}};
const VS=`uniform float fl,t,gp;varying vec3 vW,vN,vL;
void main(){mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 w=m*vec4(position,1.);w.y*=fl;
 #ifdef USE_INSTANCING
 vec2 o=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz;
 #else
 vec2 o=w.xz;
 #endif
 float a=atan(o.x-${X0},o.y)-${PH.toFixed(5)};a=abs(atan(sin(a),cos(a)))-gp;
 float e=clamp((t-.15-a*1.15)/2.1,0.,1.);e=1.-pow(1.-e,3.);w.y-=(1.-e)*7.6;
 vW=w.xyz;vL=position;vN=normalize(mat3(m)*normal);vN.y*=fl;w.y*=fl;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform vec3 cz,cm,ch,cs,sun,cp;uniform float dusk,fl;varying vec3 vW,vN,vL;
void main(){if(vW.y<0.)discard;vec2 q=vW.xz-vec2(${X0},0.),e=cp.xz-vec2(${X0},0.);if(dot(q,e/max(length(e),.01))>3.)discard;
 vec3 V=normalize(vec3(cp.x,cp.y,cp.z)-vW);
 #ifdef PLAT
 vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));
 #else
 vec3 N=normalize(vN);
 #endif
 if(dot(N,V)<0.)N=-N;
 float li=smoothstep(.16,.96,.5+.5*dot(N,normalize(vec3(-.50,.52,.62)))),y=vW.y,au=0.;
 vec3 um=mix(mix(cm,cz,.62)*.90,mix(cz,cm,.35)*.95,dusk),lu=mix(vec3(1.,.975,.94),mix(ch,cs,.30)*.86,dusk);
 #ifdef COLOANA
 float a=atan(vL.z,vL.x)*20.,fw=fwidth(a),f=.5+.5*cos(a);
 float fus=step(.40,vL.y)*step(vL.y,3.44);li*=1.-fus*(1.-smoothstep(.25,.9,f))*.34*clamp(1.6-fw,0.,1.);
 li*=1.-.30*smoothstep(3.0,3.95,vL.y)*step(vL.y,3.9);au=smoothstep(3.44,3.47,vL.y)*.62;
 float sp=smoothstep(${(R0+1).toFixed(1)},${(R0+2).toFixed(1)},length(q));li*=1.-.62*sp;
 #endif
 #ifdef PLAT
 au=.75*step(4.63,y)*step(y,4.71)*step(length(q),${(R0+1).toFixed(1)});li*=mix(1.,.25,step(.9,-N.y));
 #endif
 vec3 c=mix(um,lu,li);
 vec3 h=normalize(V+normalize(vec3(-.50,.52,.62)));float s=pow(max(dot(N,h),0.),24.);
 vec3 go=mix(vec3(.66,.42,.22),vec3(1.,.87,.58),li)+vec3(1.,.9,.65)*s*.55;go=mix(go,go*vec3(.86,.62,.62),dusk);
 c=mix(c,go,au);
 c+=cs*pow(max(dot(N,sun),0.),2.)*mix(.10,.34,dusk);
 c=mix(c,ch,smoothstep(1.3,0.,y)*.22);
 float d=length(vW-cp);c=mix(c,mix(ch,cm,smoothstep(0.,6.5,y)),clamp(.10+(d-14.)*.0085,.08,.42)*mix(1.,.7,dusk));
 gl_FragColor=vec4(c,1.);}`;
const M=d=>new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,defines:d,side:T.DoubleSide,toneMapped:false,extensions:{derivatives:true}});
const lat=(p,n,a,b)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n,a,b);
const L=2*Math.PI-2*gap,A=PH+gap;
/* coloanele, pe două rânduri; cele de la capete stau perechi */
const col=lat([[.46,0],[.46,.11],[.41,.13],[.43,.19],[.41,.25],[.345,.28],[.385,.33],[.375,.37],[.318,.41],[.316,1.4],[.300,2.4],[.268,3.42],[.305,3.46],[.275,3.50],[.30,3.62],[.40,3.78],[.355,3.80],[.47,3.90],[.47,4.0],[0,4.0]],20);
const poz=[];const n=Math.round((L-2*.05)/SP);for(let i=0;i<=n;i++)poz.push(A+.05+(L-.1)*i/n);poz.push(A+.05+.047,A+L-.05-.047);
const o=new T.Object3D(),ci=new T.InstancedMesh(col,M({COLOANA:1}),poz.length*2);let k=0;
for(const r of[R0,R1-.02])for(const p of poz){o.position.set(X0+Math.sin(p)*r,.34,Math.cos(p)*r);o.rotation.set(0,p,0);o.scale.setScalar(1);o.updateMatrix();ci.setMatrixAt(k++,o.matrix)}
/* trepte, arhitravă, cornișă */
const a=R0-.44,b=R1+.44,pl=M({PLAT:1});
const tr=lat([[a-1.5,-.1],[a-1.5,.12],[a-1.0,.12],[a-1.0,.24],[a-.5,.24],[a-.5,.35],[b+.5,.35],[b+.5,-.1]],150,A,L);
const gr=lat([[a+.06,H],[a+.06,H+.27],[a,H+.29],[a,H+.37],[a+.08,H+.39],[a+.08,H+.70],[a-.04,H+.74],[a-.22,H+.84],[a-.22,H+.93],[a-.32,H+1.0],[b+.3,H+1.0],[b,H],[a+.06,H]],150,A,L);
const cp1=new T.InstancedMesh(new T.BoxGeometry(b-a+.06,1.0,.10),pl,2);[A,A+L].forEach((p,i)=>{o.position.set(X0+Math.sin(p)*(a+b)/2,H+.5,Math.cos(p)*(a+b)/2);o.rotation.set(0,p+Math.PI/2,0);o.updateMatrix();cp1.setMatrixAt(i,o.matrix)});
const m1=new T.Mesh(tr,pl),m2=new T.Mesh(gr,pl);m1.position.x=m2.position.x=X0;
for(const m of[m1,m2,ci,cp1]){m.frustumCulled=false;g.add(m)}

return{g,U};
};

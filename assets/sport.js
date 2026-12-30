/* Caroseria sport: aceeași mașină, mai joasă, cu pavilion coborât, aripi late în spate,
   coadă ridicată, stopuri rotunde și evacuări duble. Se aplică o dată, peste modelul original. */
LUME.sport=function(DC){
const{T}=LUME,s=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},g=(c,w,x)=>Math.exp(-(((x-c)/w)**2)),P=DC.parts,K=m=>'caroserie|'+m;
/* raze pe suprafața caroseriei: cea mai mare coordonată pe axa A, în punctul (u,v) al celorlalte două */
const tris=f=>{const o=[];for(const m of['vopsea_sus','vopsea_jos','negru_lucios']){const{pos:q,idx:e}=P[K(m)];for(let i=0;i<e.length;i+=3){const t=[e[i]*3,e[i+1]*3,e[i+2]*3];if(t.every(v=>f(q[v],q[v+1],q[v+2])))o.push(t.flatMap(v=>[q[v],q[v+1],q[v+2]]))}}return o};
const hit=(L,A,p,q,no)=>{const B=A?0:1,C=A===2?1:2;let r=-9;for(const t of L){const a=t[C]-t[6+C],b=t[3+C]-t[6+C],c=t[B]-t[6+B],d=t[3+B]-t[6+B],e=a*d-b*c;if(Math.abs(e)<1e-12)continue;const u=((q-t[6+C])*d-b*(p-t[6+B]))/e,v=(a*(p-t[6+B])-(q-t[6+C])*c)/e;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;r=Math.max(r,u*t[A]+v*t[3+A]+(1-u-v)*t[6+A])}return r>-9?r:no};
const grid=(f,a,b,flip)=>{const p=[],e=[];for(let i=0;i<=a;i++)for(let j=0;j<=b;j++)p.push(...f(i/a,j/b));for(let i=0;i<a;i++)for(let j=0;j<b;j++){const k=i*(b+1)+j,w=[k,k+b+1,k+1,k+1,k+b+1,k+b+2];e.push(...(flip?w.reverse():w))}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setIndex(e);G.computeVertexNormals();return G};
const pune=(m,G)=>join(m,{pos:G.attributes.position.array,nor:G.attributes.normal.array,ao:new Float32Array(G.attributes.position.count).fill(1),idx:G.index.array});
/* scoate piesele care nu mai au loc */
const cut=(m,f)=>{const p=P[K(m)],q=p.pos,o=[],r=[];for(let i=0;i<p.idx.length;i+=3){const t=[p.idx[i],p.idx[i+1],p.idx[i+2]];(t.every(v=>f(q[v*3],q[v*3+1],Math.abs(q[v*3+2])))?r:o).push(...t)}p.idx=Uint32Array.from(o);return{pos:q,nor:p.nor,ao:p.ao,idx:r}};
const join=(m,a)=>{const p=P[K(m)],n=p.pos.length/3,c=(A,B,Q=Float32Array)=>{const o=new Q(A.length+B.length);o.set(A);o.set(B,A.length);return o};p.pos=c(p.pos,a.pos);p.nor=c(p.nor,a.nor);p.ao=c(p.ao,a.ao);p.idx=c(Uint32Array.from(p.idx),Uint32Array.from(a.idx,i=>i+n),Uint32Array)};
cut('negru_lucios',(x,y)=>x>3.7&&y>.96);cut('negru_mat',(x,y,z)=>x>2.86&&z<.597);cut('crom',x=>x>3.6);join('satin',cut('crom',(x,y)=>x>1&&y>.95));
cut('rost',(x,y,z)=>x>2.39&&y<1.02&&z>.885);cut('rost',(x,y)=>x>2.6&&y>1.02);{const q=P[K('stop')];for(let i=0;i<q.pos.length;i+=3){q.pos[i]+=q.nor[i]*.0016-(q.pos[i]<3.55?.010:0);q.pos[i+1]=.895+(q.pos[i+1]-.895)*1.35;q.pos[i+2]+=q.nor[i+2]*.0016}} // fosta bandă de lumină devine caroserie
cut('vopsea_jos',(x,y,z)=>x>2.485&&x<2.675&&y>.845&&y<.892&&z>.925);
join('vopsea_jos',cut('stop',()=>true));
/* fără mânerul portierei din spate: locul lui e acoperit cu tablă dreaptă */
{const L=tris((x,y,z)=>x>2.2&&x<2.95&&y>.7&&y<1&&Math.abs(z)>.85),M=L.map(t=>t.map((v,i)=>i%3===2?-v:v));for(const[k,Q]of[[1,L],[-1,M]]){const h=(x,y)=>hit(Q,2,x,y,.945);pune('vopsea_jos',grid((t,v)=>{const x=2.45+.26*t,e=s(0,.12,t)*s(1,.88,t)*s(0,.2,v)*s(1,.8,v);return[x,.825+.09*v,k*(h(x,.825)*(1-v)+h(x,.915)*v+.0025*e)]},14,8,k<0))}}
/* forma nouă */
const D=(x,y,z,o)=>{const a=Math.abs(z);let X=x+.16*g(2,.42,x)+.10*s(.86,1.08,y)*s(.45,1.1,x)*(1-s(2.9,3.5,x)),Y=y,Z=z;
 if(y>.97)Y=.97+(y-.97)*(.87-.12*s(2.1,3.2,x));
 Y-=.045*s(3,3.6,x)*s(.6,.95,y);Y+=.014*s(3.60,3.84,x)*s(.84,.97,y);
 const jos=1-s(.22,.60,y);Y+=.075*s(3.25,3.8,x)*(1-s(.2,.52,y));X-=.10*s(3.4,3.86,x)*jos;
 Y+=.018*g(2.95,.55,x)*s(.78,.95,y)*(1-s(1,1.10,y))*s(.45,.85,a);
 Z*=1+.052*g(2.88,.52,x)*s(.30,.62,y)*(1-s(.88,1.08,y))+.018*g(.02,.45,x)*s(.3,.6,y)*(1-s(.8,1,y))-.022*g(1.5,.6,x)*s(.3,.55,y)*(1-s(.82,1,y))-.075*s(3.2,3.87,x)-.07*s(1,1.36,y);
 if(X>3.35)X=3.35+(X-3.35)*.90;o[0]=X;o[1]=Y;o[2]=Z};
const A=[0,0,0],U=[0,0,0],V=[0,0,0],W=[0,0,0],h=1e-3;
for(const k in P){const{pos:q,nor:n}=P[k];for(let i=0;i<q.length;i+=3){const x=q[i],y=q[i+1],z=q[i+2];D(x,y,z,A);D(x+h,y,z,U);D(x,y+h,z,V);D(x,y,z+h,W);for(let c=0;c<3;c++){U[c]-=A[c];V[c]-=A[c];W[c]-=A[c]}
 const a=n[i],b=n[i+1],d=n[i+2],X=a*(V[1]*W[2]-V[2]*W[1])+b*(W[1]*U[2]-W[2]*U[1])+d*(U[1]*V[2]-U[2]*V[1]),Y=a*(V[2]*W[0]-V[0]*W[2])+b*(W[2]*U[0]-W[0]*U[2])+d*(U[2]*V[0]-U[0]*V[2]),Z=a*(V[0]*W[1]-V[1]*W[0])+b*(W[0]*U[1]-W[1]*U[0])+d*(U[0]*V[1]-U[1]*V[0]),l=Math.hypot(X,Y,Z)||1;
 q[i]=A[0];q[i+1]=A[1];q[i+2]=A[2];n[i]=X/l;n[i+1]=Y/l;n[i+2]=Z/l}}
/* conturul spatelui, citit de pe caroserie */
const tri=tris((x,y,z)=>x>3.25&&z>-.2),sx=(y,z)=>hit(tri,0,y,z,3.6),yt=(x,z)=>hit(tri,1,x,z,.9);
const put=(m,G,x=0,y=0,z=0,ry=0,rz=0)=>{const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.updateMatrix();const e=(G.index?G:Object.assign(G,{index:new T.BufferAttribute(Uint32Array.from({length:G.attributes.position.count},(_,i)=>i),1)}));e.applyMatrix4(o.matrix);const c=e.attributes.position.count;join(m,{pos:e.attributes.position.array,nor:e.attributes.normal.array,ao:new Float32Array(c).fill(1),idx:e.index.array})};
/* panoul negru lucios al stopurilor, cu un fir de crom în jur */
const y0=.795,H=.070,Z1=.735;
/* coada ridicată, trasă din capotă */
{const G=grid((t,v)=>{const z=.82*t,e=1-s(.78,.99,t),l=(a,b)=>a+(b-a)*e,xc=sx(.885,z),xa=3.46,ya=yt(xa,z),X=l(xc-.08,xc+.050),Y=l(yt(xc-.08,z)-.006,ya+.052),q=(a,b,c,w)=>(1-w)*(1-w)*a+2*w*(1-w)*b+w*w*c,a0=l(ya-.004,ya+.0015),c0=l(xc-.012,xc+.002);
 if(v<.62){const w=v/.62;return[q(xa,xa+(X-xa)*.62,X,w),q(a0,a0+.004*e,Y,w),z]}const w=(v-.62)/.38;return[q(X,X+.006*e,c0,w)-.030*Math.sin(Math.PI*w)*e,q(Y,Y-.030,.880,w),z]},40,24);
 for(const m of['vopsea_sus','vopsea_jos'])cut(m,(x,y,z)=>x>3.50&&y>.90&&z<.60);put('vopsea_sus',G)}
put('negru_lucios',grid((t,v)=>{const u=v*2-1,z=t*(Z1-H+H*Math.sqrt(Math.max(0,1-u*u))),y=y0+u*H;return[sx(y,z)+.005,y,z]},30,12));
class C extends T.Curve{constructor(f){super();this.f=f}getPoint(t,o=new T.Vector3()){return o.set(...this.f(t))}}
const fir=(f,n,r)=>put('satin',new T.TubeGeometry(new C(f),n,r,6));
{const l=Z1-H,c=Math.PI*H,n=2*l+c;fir(t=>{let d=t*n,y,z;if(d<l){z=d;y=y0+H}else if(d<l+c){const a=(d-l)/H;z=l+Math.sin(a)*H;y=y0+Math.cos(a)*H}else{z=n-d;y=y0-H}return[sx(y,z)+.006,y,z]},84,.0042)}
/* stopuri rotunde, câte două pe parte */
P[K('stop')]={pos:new Float32Array(0),nor:new Float32Array(0),ao:new Float32Array(0),idx:new Uint32Array(0)};DC.stopuri=[];
for(const z of[.455,.608]){const x=sx(y0,z)+.012,a=Math.atan2(sx(y0,z-.05)-sx(y0,z+.05),.1)*.8,L=(p,n=36)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n).rotateZ(-Math.PI/2);
 put('satin',L([[.054,0],[.060,.006],[.0625,.012],[.060,.017],[.054,.017]]),x,y0,z,-a);put('stop',L([[.053,.008],[.046,.015],[.036,.018],[.027,.016]]),x,y0,z,-a);put('negru_lucios',L([[.027,.010],[.027,.016],[.022,.014]]),x,y0,z,-a);put('satin',L([[.021,.012],[.014,.018],[0,.020]],24),x,y0,z,-a);DC.stopuri.push([x+.06,y0,z])}
/* bară subțire de crom, ca la mașinile clasice */
fir(t=>{const z=.80*t;return[sx(.505,z)+.006,.505,z]},26,.0075);
/* difuzor și evacuări duble */
put('negru_mat',new T.BoxGeometry(.40,.010,.66),3.48,.243,.33,0,.383);for(const z of[.0,.15,.30])put('negru_mat',new T.BoxGeometry(.34,.060,.010),3.50,.230,z,0,.383);
for(const z of[.475,.592]){const L=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),30).rotateZ(-Math.PI/2),x=sx(.42,z)-.05;put('satin',L([[.044,-.05],[.046,.085],[.0445,.092],[.041,.090],[.039,.02]]),x,.362,z);put('negru_mat',L([[.040,.03],[0,.03]]),x,.362,z)}
};

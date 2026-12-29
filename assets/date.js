/* Datele stației, folosite pe toate paginile. Aici se schimbă programul și prețurile. */
window.STATIE={
 /* [deschidere, închidere], de duminică până sâmbătă. 19.5 înseamnă 19:30, null înseamnă închis */
 ore:[null,[11,20],[11,20],[11,20],[11,20],[11,20],[11,14]],
 /* unde suma e null, apare „la telefon” */
 preturi:[['Autoturisme pe benzină sau GPL',null],['Autoturisme pe motorină',null],['Autoutilitare sub 3,5 tone',null],['Motociclete',null],['Mopede și ATV-uri',null],['Revenire la ITP',null]]
};
{const S=window.STATIE;S.zile=['duminică','luni','marți','miercuri','joi','vineri','sâmbătă'];S.luni=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
const P=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Bucharest',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,+p.value]));
S.azi=new Date(P.year,P.month-1,P.day);S.h=P.hour+P.minute/60;S.f=t=>Math.floor(t)+(t%1?':30':':00');S.plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const paste=y=>{const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,m=Math.floor((d+e+114)/31);return new Date(y,m-1,(d+e+114)%31+14)};
const F={'1-1':'Anul Nou','1-2':'Anul Nou','1-6':'Boboteaza','1-7':'Sfântul Ion','1-24':'Ziua Unirii','5-1':'Ziua Muncii','6-1':'Ziua Copilului','8-15':'Adormirea Maicii Domnului','11-30':'Sfântul Andrei','12-1':'Ziua Națională','12-25':'Crăciunul','12-26':'a doua zi de Crăciun'},M={'-2':'Vinerea Mare',0:'Paștele',1:'a doua zi de Paște',49:'Rusaliile',50:'a doua zi de Rusalii'};
S.sarb=d=>{for(const n in M)if(+S.plus(paste(d.getFullYear()),+n)===+d)return M[n];return F[d.getMonth()+1+'-'+d.getDate()]};
S.acum=()=>{const H=S.ore[S.azi.getDay()];if(S.sarb(S.azi))return{t:'Azi e sărbătoare. Sună înainte să vii'};if(H&&S.h>=H[0]&&S.h<H[1])return{da:true,t:'Deschis acum, până la '+S.f(H[1])};if(H&&S.h<H[0])return{da:false,t:'Deschidem azi la '+S.f(H[0])};
 let i=1;while(!S.ore[S.plus(S.azi,i).getDay()]||S.sarb(S.plus(S.azi,i)))i++;const d=S.plus(S.azi,i);return{da:false,t:'Deschidem '+(i===1?'mâine':S.zile[d.getDay()])+' la '+S.f(S.ore[d.getDay()][0])}}}

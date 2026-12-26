// حساب المسافة: قمعان بينهما مسافة معروفة + ميل الهاتف
const JC={
  // اتجاه «الأعلى» في محاور الهاتف من زوايا الميل
  up(b,g){const r=Math.PI/180;b*=r;g*=r;return[-Math.cos(b)*Math.sin(g),Math.sin(b),Math.cos(b)*Math.cos(g)]},
  // تحويله إلى محاور الصورة (يمين، أسفل، أمام) حسب دوران الشاشة
  cam(u,a){a*=Math.PI/180;const s=Math.sin(a),c=Math.cos(a);return[u[0]*c-u[1]*s,-(u[0]*s+u[1]*c),-u[2]]},
  solve(o){ // o:{A,B,Q,w,h,U,D,k}  → {x: المسافة, h: ارتفاع الهاتف}
    const f=o.k*Math.max(o.w,o.h),P=p=>{const d=[(p[0]-o.w/2)/f,(p[1]-o.h/2)/f,1],t=-(d[0]*o.U[0]+d[1]*o.U[1]+d[2]*o.U[2]);return t>.01?d.map(v=>v/t):null};
    const a=P(o.A),b=P(o.B),q=o.Q&&P(o.Q);if(!a||!b)return null;const e=b.map((v,i)=>v-a[i]),n=Math.hypot(...e);if(!n)return null;
    return{h:o.D/n,x:q?e.reduce((s,v,i)=>s+v*(q[i]-a[i]),0)/n*o.D/n:null}},
  floor(x){return Math.floor(x*100+1e-6)/100},
  // أفضل قيمة للعدسة من قياسات معروفة
  fit(R,k0){let best=k0,bs=1e9;for(let k=.5;k<=1.1;k+=.002){let s=((k-k0)/.12)**2*.0002;for(const r of R){const v=JC.solve({...r,k});s+=v&&v.x!=null?(v.x+(r.off||0)-r.true)**2:9}if(s<bs){bs=s;best=k}}return best},
  ray(p,w,h,U,k){const f=k*Math.max(w,h),d=[(p[0]-w/2)/f,(p[1]-h/2)/f,1],t=-(d[0]*U[0]+d[1]*U[1]+d[2]*U[2]);return t>.02?{t:1/t,g:Math.sqrt(Math.max(0,(d[0]**2+d[1]**2+1)/t/t-1))}:null},
  // قالب: صورة القمع بلا متوسطها، مع مكان القاعدة داخلها
  tpl(px,w,h,ax,ay){const n=w*h,v=new Float32Array(n*3),m=[0,0,0];for(let i=0;i<n;i++)for(let c=0;c<3;c++)m[c]+=px[i*4+c]/n;let s=0;for(let i=0;i<n;i++)for(let c=0;c<3;c++){const q=px[i*4+c]-m[c];v[i*3+c]=q;s+=q*q}return{v,w,h,ax,ay,n,s:Math.sqrt(s)}},
  ncc(T,px,W,H,x,y){x-=T.ax;y-=T.ay;if(x<0||y<0||x+T.w>W||y+T.h>H)return-1;let a=0,b=0,c=0,q=0,d=0,k=0;const v=T.v;for(let j=0;j<T.h;j++){let i=((y+j)*W+x)*4;for(let z=0;z<T.w;z++,i+=4,k+=3){const r=px[i],g=px[i+1],l=px[i+2];a+=r;b+=g;c+=l;q+=r*r+g*g+l*l;d+=r*v[k]+g*v[k+1]+l*v[k+2]}}
    const s=q-(a*a+b*b+c*c)/T.n;return s<T.n*25?-1:d/(Math.sqrt(s)*T.s)},
  // البحث عن قمع محفوظ في شريط الأرض المتوقع
  find(M,px,W,H,U,k){const c=[],m=M.T;for(let y=0;y<H;y++)for(let x=2;x<W-2;x++){const r=JC.ray([x,y],W,H,U,k);if(!r||r.g<M.g*.7||r.g>M.g*1.4)continue;const z=M.t/r.t,i=z<.94?0:z>1.07?2:1,q=JC.ncc(m[i],px,W,H,x,y);if(q>.4)c.push([q,x,y,i])}
    c.sort((a,b)=>b[0]-a[0]);const o=[];for(const e of c){if(o.every(f=>Math.abs(f[1]-e[1])>3||Math.abs(f[2]-e[2])>3)){o.push(e);if(o.length>=10)break}}return o},
  pair(A,B,o,h0){let best=null,bs=.95;const L=o.side=='R'?-1:1;for(const a of A)for(const b of B){if((b[1]-a[1])*L<o.w*.25)continue;const v=JC.solve({...o,A:[a[1],a[2]],B:[b[1],b[2]]});if(!v)continue;const z=Math.abs(Math.log(v.h/h0));if(z>.32)continue;const s=a[0]+b[0]-z;if(s>bs){bs=s;best=[a,b]}}return best},
  near(T,px,W,H,x,y,R){let b=[-1,x,y];for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const q=JC.ncc(T,px,W,H,x+i,y+j);if(q>b[0])b=[q,x+i,y+j]}
    if(b[0]>0){const s=(l,r)=>l>0&&r>0&&l+r<2*b[0]?.5*(l-r)/(l-2*b[0]+r):0,X=b[1],Y=b[2],n=(i,j)=>JC.ncc(T,px,W,H,X+i,Y+j);b=[b[0],X+s(n(-1,0),n(1,0)),Y+s(n(0,-1),n(0,1))]}return b}};
if(typeof module!='undefined')module.exports=JC;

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
  fit(R,k0){let best=k0,bs=1e9;for(let k=.5;k<=1.1;k+=.002){let s=((k-k0)/.12)**2*.0002;for(const r of R){const v=JC.solve({...r,k});s+=v&&v.x!=null?(v.x-r.true)**2:9}if(s<bs){bs=s;best=k}}return best},
  // البحث عن القمعين: أي لون (col = لون لمسه المستخدم، أو null)
  cones(px,w,h,col,U,k,D){
    const N=w*h,hu=new Int16Array(N).fill(-1);
    for(let i=0,j=0;i<N;i++,j+=4){const r=px[j],g=px[j+1],b=px[j+2];
      if(col){const l=(r+g+b)/3+1,L=(col[0]+col[1]+col[2])/3+1,q=Math.hypot(r/l-col[0]/L,g/l-col[1]/L,b/l-col[2]/L);if(q<.3&&l/L>.55&&l/L<1.6)hu[i]=0;continue}
      const M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(M<70||d<M*.5)continue;let q=M==r?60*(((g-b)/d)%6):M==g?60*((b-r)/d+2):60*((r-g)/d+4);hu[i]=q<0?q+360:q}
    const out=[],m=new Uint8Array(N),st=new Int32Array(N),L=new Int32Array(N);
    for(let H=0;H<(col?1:360);H+=20){let any=0;for(let i=0;i<N;i++){const v=hu[i];if(v<0){m[i]=0;continue}const z=Math.abs(v-H);if(col||Math.min(z,360-z)<14){m[i]=1;any=1}else m[i]=0}if(!any)continue;
      for(let i=0;i<N;i++){if(m[i]!=1)continue;let n=0,t=0,x0=w,x1=0,y0=h,y1=0;st[t++]=i;m[i]=2;while(t){const c=st[--t],x=c%w,y=(c/w)|0;L[n++]=c;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
        if(x&&m[c-1]==1){m[c-1]=2;st[t++]=c-1}if(x<w-1&&m[c+1]==1){m[c+1]=2;st[t++]=c+1}if(y&&m[c-w]==1){m[c-w]=2;st[t++]=c-w}if(y<h-1&&m[c+w]==1){m[c+w]=2;st[t++]=c+w}}
        const bw=x1-x0+1,bh=y1-y0+1;if(n<30||bh<9||bw>w*.2||bh>h*.45||bh<bw*.6||n<bw*bh*.28||x0<=1||x1>=w-2)continue;
        // شكل القمع: أضيق من الأعلى
        let ta=w,tb=0,ba=w,bb=0;for(let q=0;q<n;q++){const x=L[q]%w,y=(L[q]/w)|0;if(y<y0+bh*.25){if(x<ta)ta=x;if(x>tb)tb=x}if(y>y1-bh*.35){if(x<ba)ba=x;if(x>bb)bb=x}}
        const wb=bb-ba+1;if(!col&&(tb-ta+1)>wb*.75)continue;
        // مركز القاعدة على الأرض، لا حافتها الأمامية
        let y=y1+1;const x=(ba+bb+1)/2;if(U){const f=k*Math.max(w,h),d=[(x-w/2)/f,(y-h/2)/f,1],sn=-(d[0]*U[0]+d[1]*U[1]+d[2]*U[2])/Math.hypot(...d);y-=wb/2*Math.max(0,Math.min(1,sn))}
        out.push({x,y,n,bh,H,x0,x1,y0,y1})}}
    let best=null,bs=0;for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){const a=out[i],b=out[j],r=Math.min(a.bh,b.bh)/Math.max(a.bh,b.bh),z=Math.abs(a.H-b.H);if(r<.5||Math.abs(a.x-b.x)<w*.2||Math.min(z,360-z)>20)continue;
      if(U){const v=JC.solve({A:[a.x,a.y],B:[b.x,b.y],w,h,U,D,k});if(!v||v.h>3.5||v.h<.4)continue}
      const s=Math.sqrt(a.n+b.n)*r*(Math.abs(a.x-b.x)/w);if(s>bs){bs=s;best=[a,b]}}
    return{pair:best&&best.sort((a,b)=>a.x-b.x),all:out}}};
if(typeof module!='undefined')module.exports=JC;

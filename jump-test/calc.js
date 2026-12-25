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
  // البحث عن القمعين باللون
  cones(px,w,h,hue,U,k){
    const m=new Uint8Array(w*h);for(let i=0,j=0;i<m.length;i++,j+=4){const r=px[j],g=px[j+1],b=px[j+2],M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(M<90||d<M*.52)continue;let q=M==r?60*(((g-b)/d)%6):M==g?60*((b-r)/d+2):60*((r-g)/d+4);if(q<0)q+=360;const z=Math.abs(q-hue);if(Math.min(z,360-z)<13)m[i]=1}
    const out=[],st=[];for(let i=0;i<m.length;i++){if(m[i]!=1)continue;let n=0,x0=w,x1=0,y0=h,y1=0;st.push(i);m[i]=2;const L=[];while(st.length){const c=st.pop(),x=c%w,y=(c/w)|0;n++;L.push(c);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      if(x&&m[c-1]==1){m[c-1]=2;st.push(c-1)}if(x<w-1&&m[c+1]==1){m[c+1]=2;st.push(c+1)}if(y&&m[c-w]==1){m[c-w]=2;st.push(c-w)}if(y<h-1&&m[c+w]==1){m[c+w]=2;st.push(c+w)}}
      const bw=x1-x0+1,bh=y1-y0+1;if(n<14||bw>w*.16||bh>h*.35||bh<bw*.6||n<bw*bh*.28)continue;if(x0<=1||x1>=w-2)continue;
      let sx=0,sn=0;for(const c of L)if(((c/w)|0)>=y1-Math.max(1,bh*.12)){sx+=c%w;sn++}out.push({x:sx/sn+.5,y:y1+.5,n,bh,x0,x1,y0,y1})}
    let best=null,bs=0;for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){const a=out[i],b=out[j],r=Math.min(a.bh,b.bh)/Math.max(a.bh,b.bh);if(r<.45||Math.abs(a.x-b.x)<w*.15)continue;
      if(U){const v=JC.solve({A:[a.x,a.y],B:[b.x,b.y],w,h,U,D:6,k});if(!v||v.h>6)continue}
      const s=Math.sqrt(a.n+b.n)*r*(Math.abs(a.x-b.x)/w);if(s>bs){bs=s;best=[a,b]}}
    return{pair:best&&best.sort((a,b)=>a.x-b.x),all:out}}};
if(typeof module!='undefined')module.exports=JC;

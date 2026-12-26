const $=i=>document.getElementById(i),K='ss_jumptest_v1',num=s=>parseFloat(String(s).replace(',','.').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
let S={D:5,off:1,side:'R',k:.74,rows:[]};try{S={...S,...JSON.parse(localStorage.getItem(K)||'{}')}}catch(e){}
if(S.v!=3){if(S.v!=2){S.D=5;S.off=1}S.v=3;delete S.mem}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}},photos={},vd=$('vd'),ov=$('ov'),_=0;
let mem=null,lock=null,prior=null,held=false,miss=0,stream=null,loop=0,ori=[],det=null,shot=null,sel=2,last='',lastAt=0,ac=null,wake=null;
const show=i=>{document.querySelectorAll('.v').forEach(e=>e.classList.toggle('on',e.id==i));scrollTo(0,0)};
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),2600)};
const ang=()=>(screen.orientation&&screen.orientation.angle)??(window.orientation||0);
addEventListener('deviceorientation',e=>{if(e.beta==null)return;ori.push({t:performance.now(),u:JC.up(e.beta,e.gamma)});if(ori.length>60)ori.shift()});
function tilt(ms){const n=performance.now(),L=ori.filter(o=>n-o.t<ms);if(!L.length)return null;const u=[0,1,2].map(i=>L.reduce((s,o)=>s+o.u[i],0)/L.length),m=Math.hypot(...u),v=u.map(x=>x/m);
  const sh=Math.max(...L.map(o=>Math.acos(Math.min(1,o.u.reduce((s,x,i)=>s+x*v[i],0)))))*180/Math.PI;return{U:JC.cam(v,ang()),shake:sh}}
function beep(f,n){try{ac=ac||new(window.AudioContext||webkitAudioContext)();for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.17;o.frequency.value=f;g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15)}}catch(e){}}
async function start(){
  S.D=num($('D').value);if(!(S.D>=2&&S.D<=12)){$('er').textContent='اكتب المسافة بين القمعين، من 2 إلى 12 م';return}S.off=num($('O').value);if(!(S.off>=0&&S.off<=5)){$('er').textContent='اكتب المسافة من اللوحة إلى الحوض، من 0 إلى 5 م';return}if(S.mem&&S.mem.D!=S.D){mem=lock=prior=null;delete S.mem}$('er').textContent='';save();beep(700,1);
  try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
  try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}})}
  catch(e){$('er').textContent=e.name=='NotAllowedError'?'لم يُسمح بالكاميرا. اسمح بها من إعدادات الموقع ثم أعد المحاولة':'تعذّر فتح الكاميرا';return}
  vd.srcObject=stream;await vd.play().catch(()=>{});show('cam');try{wake=await navigator.wakeLock.request('screen')}catch(e){}
  setTimeout(()=>{if(!ori.length)toast('حساس الميل لا يعمل في هذا الهاتف، ولن يُحسب شيء بدونه')},2500);cancelAnimationFrame(loop);det=null;miss=0;tick()}
function stop(){cancelAnimationFrame(loop);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;try{wake&&wake.release()}catch(e){}}
// حفظ القمعين مرة واحدة ثم إيجادهما آلياً
const ZS=[.88,1,1.14],LW=[320,640,1920];
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function shrink(src,w,h,W){W=Math.min(W,w);const c=cvs(W,Math.round(h*W/w)),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);return{c,w:c.width,h:c.height,px:x.getImageData(0,0,c.width,c.height).data}}
// قالب القمع بحجم وميل محدّدين
function tplAt(m,i,q,rot){const[x0,y0,x1,y1]=m.b[i],ax=Math.round(-x0*q),ay=Math.round(-y0*q),w=Math.max(3,ax+Math.round(x1*q)),h=Math.max(4,ay+Math.round(y1*q)),c=cvs(w,h),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.translate(ax+.5,ay+.5);x.rotate(rot);x.scale(q,q);x.drawImage(m.I[i],-m.a[i][0],-m.a[i][1]);return JC.tpl(x.getImageData(0,0,w,h).data,w,h,ax,ay)}
// ميل القائم العمودي في الصورة عند نقطة
const lean=(p,w,h,U)=>{const f=S.k*Math.max(w,h);return Math.atan2(f*U[0]-(p[0]-w/2)*U[2],-(f*U[1]-(p[1]-h/2)*U[2]))};
function build(m){return Promise.all(m.im.map(u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}))).then(I=>{m.I=I;m.L=LW.slice(0,2).map(W=>I.map((_,i)=>ZS.map(z=>tplAt(m,i,z*Math.min(W,m.w)/m.w,0))));mem=m})}
function learn(o){const v=JC.solve({A:o.p[0],B:o.p[1],w:o.w,h:o.h,U:o.U,D:S.D,k:S.k});if(!v)return;const m={w:o.w,h0:v.h,D:S.D,side:S.side,im:[],a:[],r:[],b:[],n:[]};
  for(const p of[o.p[0],o.p[1]]){const r=JC.ray(p,o.w,o.h,o.U,S.k),q=S.k*Math.max(o.w,o.h)/(r.t*v.h),x0=Math.max(0,Math.round(p[0]-.27*q)),x1=Math.min(o.w,Math.round(p[0]+.27*q)),y0=Math.max(0,Math.round(p[1]-.52*q)),y1=Math.min(o.h,Math.round(p[1]+.2*q)),c=cvs(x1-x0,y1-y0);c.getContext('2d').drawImage(o.c,-x0,-y0);m.im.push(c.toDataURL('image/png'));m.a.push([p[0]-x0,p[1]-y0]);m.r.push(r);m.n.push(lean(p,o.w,o.h,o.U));
    m.b.push([Math.max(-.17*q,.88*(x0-p[0])),Math.max(-.4*q,.88*(y0-p[1])),Math.min(.17*q,.88*(x1-p[0])),Math.min(.1*q,.88*(y1-p[1]))])}
  S.mem=m;save();return build({...m})}
function locate(src,w,h,U,fine){if(!mem||mem.D!=S.D||mem.side!=S.side)return null;const lo=shrink(src,w,h,LW[0]);
  if(prior){const f=lo.w/w,Q=prior.map(d=>[d.x*f,d.y*f]),o={w:lo.w,h:lo.h,U,D:S.D,k:S.k},v=JC.solve({A:Q[0],B:Q[1],...o});
    if(v){const N=Q.map((q,i)=>{const r=JC.ray(q,lo.w,lo.h,U,S.k);return JC.near(tplAt(mem,i,mem.r[i].t*mem.h0/(r.t*v.h)*lo.w/mem.w,lean(q,lo.w,lo.h,U)-mem.n[i]),lo.px,lo.w,lo.h,Math.round(q[0]),Math.round(q[1]),12)}),z=JC.solve({A:[N[0][1],N[0][2]],B:[N[1][1],N[1][2]],...o});
      if(z&&N.every(e=>e[0]>.55)&&Math.abs(Math.log(z.h/v.h))<.2){const P=refine(src,w,h,U,fine,N,lo);if(P)return P}}}
  const M=i=>({T:mem.L[0][i],g:mem.r[i].g,t:mem.r[i].t}),A=JC.find(M(0),lo.px,lo.w,lo.h,U,S.k);if(!A.length)return null;const B=JC.find(M(1),lo.px,lo.w,lo.h,U,S.k);
  let P=JC.pair(A,B,{w:lo.w,h:lo.h,U,D:S.D,k:S.k,side:S.side},mem.h0);if(!P)return null;const g=shrink(src,w,h,LW[1]),f=g.w/lo.w;P=P.map((e,i)=>JC.near(mem.L[1][i][e[3]],g.px,g.w,g.h,Math.round(e[1]*f),Math.round(e[2]*f),3));if(P.some(e=>e[0]<.45))return null;return refine(src,w,h,U,fine,P,g)}
function refine(src,w,h,U,fine,P,g){let last=g,f;const lv=fine?[LW[1],LW[2],LW[2]]:[LW[1]];
  for(const W of lv){if(g.w!=Math.min(W,w))g=shrink(src,w,h,W);f=g.w/last.w;const Q=P.map(e=>[e[1]*f,e[2]*f]),v=JC.solve({A:Q[0],B:Q[1],w:g.w,h:g.h,U,D:S.D,k:S.k});if(!v)return null;
    P=Q.map((q,i)=>{const r=JC.ray(q,g.w,g.h,U,S.k),z=mem.r[i].t*mem.h0/(r.t*v.h)*g.w/mem.w;return JC.near(tplAt(mem,i,z,lean(q,g.w,g.h,U)-mem.n[i]),g.px,g.w,g.h,Math.round(q[0]),Math.round(q[1]),fine?5:3)});last=g}
  if(P.some(e=>e[0]<.5))return null;f=w/last.w;return P.map(e=>({x:e[1]*f,y:e[2]*f,q:e[0]}))}
// القفل: ما دام الهاتف لم يتحرك تبقى النقطتان كما ثُبّتتا تماماً، بلا بحث
function setLock(o){lock=null;const v=JC.solve({A:o.p[0],B:o.p[1],w:o.w,h:o.h,U:o.U,D:S.D,k:S.k});if(!v)return;const g=shrink(o.c,o.w,o.h,LW[1]),f=g.w/o.w,T=[];
  for(const p of[o.p[0],o.p[1]]){const r=JC.ray(p,o.w,o.h,o.U,S.k),q=S.k*Math.max(g.w,g.h)/(r.t*v.h),X=Math.round(p[0]*f),Y=Math.round(p[1]*f),x0=Math.max(2,Math.round(X-.17*q)),x1=Math.min(g.w-2,Math.round(X+.17*q)),y0=Math.max(2,Math.round(Y-.4*q)),y1=Math.min(g.h-2,Math.round(Y+.1*q));if(x1-x0<5||y1-y0<8)return;
    T.push({X,Y,t:JC.tpl(g.c.getContext('2d').getImageData(x0,y0,x1-x0,y1-y0).data,x1-x0,y1-y0,X-x0,Y-y0)})}
  lock={p:[[...o.p[0]],[...o.p[1]]],U:o.U,n:3,w:o.w,h:o.h,T};prior=lock.p.map(p=>({x:p[0],y:p[1]}))}
function still(src,w,h,U){if(!lock||lock.w!=w||lock.h!=h)return false;const a=Math.acos(Math.min(1,U.reduce((s,x,i)=>s+x*lock.U[i],0)))*180/Math.PI;if(a>.6)return false;const g=shrink(src,w,h,LW[1]);let ok=0;
  for(const c of lock.T){const b=JC.near(c.t,g.px,g.w,g.h,c.X,c.Y,2);if(b[0]<.7)continue;if(Math.hypot(b[1]-c.X,b[2]-c.Y)>.6)return false;ok++}
  if(ok<2&&!(ok&&a<.25))return false;if(lock.n<60){const u=lock.U.map((x,i)=>x*lock.n+U[i]),m=Math.hypot(...u);lock.U=u.map(x=>x/m);lock.n++}return true}
function resume(){const t=stream&&stream.getVideoTracks()[0];if(!t||t.readyState!='live'){start();return}show('cam');vd.play().catch(()=>{});det=null;miss=0;last='';cancelAnimationFrame(loop);tick()}
function box(w,h,W,H){const s=Math.min(W/w,H/h);return{s,x:(W-w*s)/2,y:(H-h*s)/2}}
let tk=0;function tick(){loop=requestAnimationFrame(tick);const n=performance.now();if(n-tk<(held?200:det?120:300)||!vd.videoWidth)return;tk=n;
  const w=vd.videoWidth,h=vd.videoHeight,T=tilt(300);let H=null;
  held=!!T&&still(vd,w,h,T.U);if(held){miss=0;det=lock.p.map(p=>({x:p[0],y:p[1]}))}else{const r=T&&locate(vd,w,h,T.U);if(r){miss=0;prior=r;det=det&&det.every((d,i)=>Math.hypot(d.x-r[i].x,d.y-r[i].y)<w*.02)?det.map((d,i)=>({x:d.x*.6+r[i].x*.4,y:d.y*.6+r[i].y*.4})):r}else if(++miss>4)det=null}
  if(det&&T){const v=JC.solve({A:[det[0].x,det[0].y],B:[det[1].x,det[1].y],w,h,U:T.U,D:S.D,k:S.k});H=v&&v.h}
  let st;
  if(!ori.length)st=['r','حساس الميل لا يعمل','جرّب هاتفاً آخر أو متصفح Chrome'];
  else if(T&&Math.abs(T.U[0])>.45)st=['y','أمسك الهاتف أفقياً','فعّل التدوير التلقائي للشاشة'];
  else if(!det)st=mem?['b','وجّه الهاتف نحو القمعين','يبحث عنهما وحده']:['b','اجعل القمعين داخل الصورة ثم التقط','تلمسهما مرة واحدة فقط'];
  else if(H&&H<1.5)st=['y','ارفع الهاتف','الارتفاع المناسب: 1.5 م فأكثر'];
  else if(Math.abs(det[1].x-det[0].x)<w*.55)st=['y','اقترب قليلاً','القمعان بعيدان'];
  else if(!held&&T&&T.shake>.8)st=['y','ثبّت يدك','الهاتف يتحرك'];
  else st=['g','جاهز · التقط',held?'القمعان مثبّتان':'القمعان ظاهران والارتفاع مناسب'];
  $('msg').className=st[0];$('msg').children[0].textContent=st[1];$('msg').children[1].textContent=st[2];$('shot').className=st[0];
  $('cn').innerHTML=held?'القمعان 🔒':det?'القمعان ✓':'القمعان ؟';$('hg').innerHTML='الارتفاع '+(H?'<span class="n">'+H.toFixed(1)+'</span> م':'؟');
  if(st[1]!=last){last=st[1];lastAt=n;beep.p=1}else if(beep.p&&n-lastAt>450){beep.p=0;if(st[0]=='g'){beep(1050,1);navigator.vibrate&&navigator.vibrate(80)}else if(st[0]=='y')beep(620,2);else if(st[0]=='r')beep(300,1)}
  const R=devicePixelRatio||1,W=ov.width=ov.clientWidth*R,Hh=ov.height=ov.clientHeight*R,b=box(w,h,W,Hh),c=ov.getContext('2d');if(det){c.strokeStyle='#2fae66';c.lineWidth=4*R;for(const d of det){c.beginPath();c.arc(b.x+d.x*b.s,b.y+d.y*b.s-14*R,24*R,0,7);c.stroke()}}}
$('shot').onclick=()=>{const T=tilt(250);if(!T||!vd.videoWidth){toast('لا يوجد ميل من الهاتف بعد');return}const w=vd.videoWidth,h=vd.videoHeight,c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(vd,0,0);
  const L=still(c,w,h,T.U),f=L?lock.p.map(p=>({x:p[0],y:p[1],q:1})):locate(c,w,h,T.U,true),p=f?f.map(d=>[d.x,d.y]):[null,null];
  const tr=stream.getVideoTracks()[0],cs=tr.getSettings?tr.getSettings():{};shot={c,w,h,lock:L,U:L?lock.U:T.U,shake:T.shake,p:[p[0],p[1],null],auto:!!f,q:f&&f.map(d=>d.q),lens:tr.label,zoom:cs.zoom};
  beep(1300,1);cancelAnimationFrame(loop);sel=f?2:0;$('tr').value='';show('rev');draw();toast(f?'المس أقرب أثر للوحة':mem?'لم أجد القمعين: المس وسط قاعدة القمع الأول':'المس وسط قاعدة القمع الأول')};
const val=()=>shot&&shot.p.every(Boolean)?JC.solve({A:shot.p[0],B:shot.p[1],Q:shot.p[2],w:shot.w,h:shot.h,U:shot.U,D:S.D,k:S.k}):null,tot=v=>v.x+S.off;
function draw(){if(!shot)return;const R=devicePixelRatio||1,cv=$('im'),W=cv.width=cv.clientWidth*R,H=cv.height=cv.clientHeight*R,x=cv.getContext('2d'),b=box(shot.w,shot.h,W,H);x.drawImage(shot.c,b.x,b.y,shot.w*b.s,shot.h*b.s);
  const col=['#2b6f9e','#2b6f9e','#e05252'],P=p=>[b.x+p[0]*b.s,b.y+p[1]*b.s];x.lineWidth=2*R;x.strokeStyle='#2f7fd1';x.setLineDash([8*R,6*R]);if(shot.p[0]&&shot.p[1]){x.beginPath();x.moveTo(...P(shot.p[0]));x.lineTo(...P(shot.p[1]));x.stroke()}x.setLineDash([]);
  shot.p.forEach((p,i)=>{if(!p)return;const a=P(p);x.beginPath();x.arc(a[0],a[1],(i==sel?9:6)*R,0,7);x.fillStyle=col[i];x.fill();x.strokeStyle='#fff';x.lineWidth=2.5*R;x.stroke()});
  const l=$('lp').getContext('2d'),p=shot.p[sel];l.fillStyle='#dfe9e4';l.fillRect(0,0,300,300);if(p){const z=shot.w/28;l.imageSmoothingEnabled=false;l.drawImage(shot.c,p[0]-z/2,p[1]-z/2,z,z,0,0,300,300);l.strokeStyle=col[sel];l.lineWidth=3;l.beginPath();l.moveTo(150,40);l.lineTo(150,138);l.moveTo(150,162);l.lineTo(150,260);l.moveTo(40,150);l.lineTo(138,150);l.moveTo(162,150);l.lineTo(260,150);l.stroke()}
  document.querySelectorAll('#pk button').forEach((e,i)=>e.classList.toggle('on',i==sel));const v=val();$('res').innerHTML=v&&tot(v)>0?'<span class="n">'+JC.floor(tot(v)).toFixed(2)+'</span> م':'—'}
{const c=$('im');let g=null;c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);g={x:e.offsetX,y:e.offsetY,m:0,o:shot.p[sel]&&[...shot.p[sel]]}});
 c.addEventListener('pointermove',e=>{if(!g||!g.o)return;const b=box(shot.w,shot.h,c.clientWidth,c.clientHeight),dx=e.offsetX-g.x,dy=e.offsetY-g.y;if(!g.m&&Math.hypot(dx,dy)<8)return;g.m=1;if(sel<2)shot.fix=1;shot.p[sel]=[g.o[0]+dx/b.s*.3,g.o[1]+dy/b.s*.3];draw()});
 c.addEventListener('pointerup',e=>{if(g&&!g.m){const b=box(shot.w,shot.h,c.clientWidth,c.clientHeight),x=(e.offsetX-b.x)/b.s,y=(e.offsetY-b.y)/b.s;if(x>=0&&y>=0&&x<=shot.w&&y<=shot.h){shot.p[sel]=[x,y];if(sel<2)shot.fix=1;if(!shot.auto&&sel<2){sel++;const v=sel==2&&JC.solve({A:shot.p[0],B:shot.p[1],w:shot.w,h:shot.h,U:shot.U,D:S.D,k:S.k});toast(sel==1?'المس وسط قاعدة القمع الثاني':v&&v.h<1.45?'الهاتف منخفض ('+v.h.toFixed(1)+' م). الأفضل أن تعيد الصورة':'المس أقرب أثر للوحة')}draw()}}g=null})}
$('pk').onclick=e=>{const b=e.target.closest('button');if(b){sel=+b.dataset.p;draw()}};
$('sv').onclick=()=>{const v=val(),t=num($('tr').value);if(!v||!(tot(v)>0)){toast('المس الأثر أولاً');return}if(!(t>.3&&t<12)){toast('اكتب قياس المتر للمقارنة');$('tr').focus();return}
  const id=Date.now();S.rows.push({id,A:shot.p[0],B:shot.p[1],Q:shot.p[2],w:shot.w,h:shot.h,U:shot.U,D:S.D,off:S.off,true:t,got:tot(v),ht:v.h,k0:S.k,shake:shot.shake,auto:shot.auto,q:shot.q,fix:shot.fix,lock:shot.lock,lens:shot.lens,zoom:shot.zoom});
  const e=cm(tot(v)-t);if(shot.fix)learn(shot);if(shot.fix||!shot.lock)setLock(shot);
  shot.c.toBlob(b=>photos[id]=b,'image/jpeg',.88);save();shot=null;resume();toast('حُفظت المحاولة '+S.rows.length+' · الفرق '+Math.abs(e)+' سم')};
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,cm=v=>Math.round(v*100);
function home(){show('home');$('fg').hidden=!mem&&!S.mem;const e=$('rs'),R=S.rows;e.hidden=!R.length;$('st').textContent=R.length?'محاولة جديدة':'افتح الكاميرا';if(!R.length)return;
  const err=R.map(r=>r.got-r.true),ab=err.map(Math.abs);let ad='';
  if(R.length>=4){const l=R.map((r,i)=>Math.abs(JC.solve({...r,k:JC.fit(R.filter((_,j)=>j!=i),.74)}).x+(r.off||0)-r.true));ad='<div><b><span class="n">'+cm(mean(l))+'</span> سم</b><small>المعدل بعد ضبط العدسة</small></div><div><b><span class="n">'+cm(Math.max(...l))+'</span> سم</b><small>أكبر فرق بعد الضبط</small></div>'}
  e.innerHTML='<h2>النتائج</h2><div class="k"><div><b><span class="n">'+cm(mean(ab))+'</span> سم</b><small>معدل الفرق</small></div><div><b><span class="n">'+cm(Math.max(...ab))+'</span> سم</b><small>أكبر فرق</small></div>'+ad+'</div><table style="margin:12px 0"><tr><th>#</th><th>الصورة</th><th>المتر</th><th>الفرق (سم)</th><th></th></tr>'+R.map((r,i)=>'<tr><td>'+(i+1)+'</td><td><span class="n">'+JC.floor(r.got).toFixed(2)+'</span></td><td><span class="n">'+r.true.toFixed(2)+'</span></td><td><span class="n">'+(cm(err[i])>0?'+':'')+cm(err[i])+'</span></td><td><button data-x="'+r.id+'">حذف</button></td></tr>').join('')+'</table>'+(R.length<4?'<p class="ft">بعد 4 قياسات تُضبط العدسة وتظهر الدقة بعد الضبط</p>':'')+'<button class="go" id="sh" style="background:#2b6f9e">مشاركة النتائج والصور</button>';
  $('sh').onclick=share}
$('rs').addEventListener('click',e=>{const x=e.target.dataset.x;if(x){S.rows=S.rows.filter(r=>r.id!=x);delete photos[x];save();home()}});
async function share(){const F=[new File([JSON.stringify({ua:navigator.userAgent,rows:S.rows},null,1)],'jump_test.txt',{type:'text/plain'})];S.rows.forEach((r,i)=>{if(photos[r.id])F.push(new File([photos[r.id]],'jump_'+(i+1)+'.jpg',{type:'image/jpeg'}))});
  try{if(navigator.canShare&&navigator.canShare({files:F})){await navigator.share({files:F});return}}catch(e){if(e.name=='AbortError')return}
  F.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()},i*400));toast('حُفظت الملفات في التنزيلات')}
$('fg').onclick=()=>{mem=lock=prior=null;delete S.mem;save();home();toast('المس القمعين في الصورة القادمة')};if(S.mem)build({...S.mem}).catch(()=>{});
$('st').onclick=start;$('cx').onclick=()=>{stop();home()};$('rx').onclick=()=>{shot=null;resume()};
const side=()=>document.querySelectorAll('#sd button').forEach(b=>b.classList.toggle('on',b.dataset.s==S.side));$('sd').onclick=e=>{const b=e.target.closest('button');if(b){S.side=b.dataset.s;lock=prior=null;save();side()}};
$('D').value=S.D.toFixed(2);$('O').value=S.off.toFixed(2);side();home();addEventListener('resize',()=>setTimeout(draw,150));document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){stop();if(!shot)home()}});

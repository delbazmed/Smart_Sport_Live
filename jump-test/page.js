const $=i=>document.getElementById(i),K='ss_jumptest_v1',num=s=>parseFloat(String(s).replace(',','.').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
let S={D:6,side:'R',k:.74,rows:[]};try{S={...S,...JSON.parse(localStorage.getItem(K)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}},photos={},vd=$('vd'),ov=$('ov'),small=document.createElement('canvas');
let col=null,prev=null,stream=null,loop=0,ori=[],det=null,shot=null,sel=2,last='',lastAt=0,ac=null,wake=null;
const show=i=>{document.querySelectorAll('.v').forEach(e=>e.classList.toggle('on',e.id==i));scrollTo(0,0)};
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),2600)};
const ang=()=>(screen.orientation&&screen.orientation.angle)??(window.orientation||0);
addEventListener('deviceorientation',e=>{if(e.beta==null)return;ori.push({t:performance.now(),u:JC.up(e.beta,e.gamma)});if(ori.length>60)ori.shift()});
function tilt(ms){const n=performance.now(),L=ori.filter(o=>n-o.t<ms);if(!L.length)return null;const u=[0,1,2].map(i=>L.reduce((s,o)=>s+o.u[i],0)/L.length),m=Math.hypot(...u),v=u.map(x=>x/m);
  const sh=Math.max(...L.map(o=>Math.acos(Math.min(1,o.u.reduce((s,x,i)=>s+x*v[i],0)))))*180/Math.PI;return{U:JC.cam(v,ang()),shake:sh}}
function beep(f,n){try{ac=ac||new(window.AudioContext||webkitAudioContext)();for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.17;o.frequency.value=f;g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15)}}catch(e){}}
async function start(){
  S.D=num($('D').value);if(!(S.D>=2&&S.D<=12)){$('er').textContent='اكتب المسافة بين القمعين، من 2 إلى 12 م';return}$('er').textContent='';save();beep(700,1);
  try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
  try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}})}
  catch(e){$('er').textContent=e.name=='NotAllowedError'?'لم يُسمح بالكاميرا. اسمح بها من إعدادات الموقع ثم أعد المحاولة':'تعذّر فتح الكاميرا';return}
  vd.srcObject=stream;await vd.play().catch(()=>{});show('cam');try{wake=await navigator.wakeLock.request('screen')}catch(e){}
  setTimeout(()=>{if(!ori.length)toast('حساس الميل لا يعمل في هذا الهاتف، ولن يُحسب شيء بدونه')},2500);cancelAnimationFrame(loop);tick()}
function stop(){cancelAnimationFrame(loop);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;try{wake&&wake.release()}catch(e){}}
function box(w,h,W,H){const s=Math.min(W/w,H/h);return{s,x:(W-w*s)/2,y:(H-h*s)/2}}
let tk=0;function tick(){loop=requestAnimationFrame(tick);const n=performance.now();if(n-tk<160||!vd.videoWidth)return;tk=n;
  const w=vd.videoWidth,h=vd.videoHeight,q=640/Math.max(w,h),sw=small.width=Math.round(w*q),sh=small.height=Math.round(h*q),x=small.getContext('2d',{willReadFrequently:true});x.drawImage(vd,0,0,sw,sh);
  const T=tilt(300),r=JC.cones(x.getImageData(0,0,sw,sh).data,sw,sh,col,T&&T.U,S.k,S.D);{const p=r.pair;det=p&&prev&&p.every((c,i)=>Math.hypot(c.x-prev[i].x,c.y-prev[i].y)<sw*.12)?p:null;prev=p}let H=null;
  if(det&&T){const v=JC.solve({A:[det[0].x,det[0].y],B:[det[1].x,det[1].y],w:sw,h:sh,U:T.U,D:S.D,k:S.k});H=v&&v.h}
  let st;
  if(!ori.length)st=['r','حساس الميل لا يعمل','جرّب هاتفاً آخر أو متصفح Chrome'];
  else if(T&&Math.abs(T.U[0])>.45)st=['y','أمسك الهاتف أفقياً','فعّل التدوير التلقائي للشاشة'];
  else if(!det)st=['b','اجعل القمعين داخل الصورة','ظاهران؟ التقط، ثم المسهما في الصورة'];
  else if(H&&H<1.5)st=['y','ارفع الهاتف','الارتفاع المناسب: 1.5 م فأكثر'];
  else if(det[1].x-det[0].x<sw*.55)st=['y','اقترب قليلاً','القمعان بعيدان'];
  else if(T&&T.shake>.8)st=['y','ثبّت يدك','الهاتف يتحرك'];
  else st=['g','جاهز · التقط','القمعان ظاهران والارتفاع مناسب'];
  $('msg').className=st[0];$('msg').children[0].textContent=st[1];$('msg').children[1].textContent=st[2];$('shot').className=st[0];
  $('cn').innerHTML=det?'القمعان ✓':'القمعان ؟';$('hg').innerHTML='الارتفاع '+(H?'<span class="n">'+H.toFixed(1)+'</span> م':'؟');
  if(st[1]!=last){last=st[1];lastAt=n;beep.p=1}else if(beep.p&&n-lastAt>450){beep.p=0;if(st[0]=='g'){beep(1050,1);navigator.vibrate&&navigator.vibrate(80)}else if(st[0]=='y')beep(620,2);else if(st[0]=='r')beep(300,1)}
  const R=devicePixelRatio||1,W=ov.width=ov.clientWidth*R,Hh=ov.height=ov.clientHeight*R,b=box(sw,sh,W,Hh),c=ov.getContext('2d');if(det){c.strokeStyle='#2fae66';c.lineWidth=4*R;for(const d of det){c.beginPath();c.arc(b.x+(d.x0+d.x1)/2*b.s,b.y+(d.y0+d.y1)/2*b.s,Math.max(22*R,d.bh*b.s*.8),0,7);c.stroke()}}}
ov.addEventListener('pointerdown',e=>{const b=box(small.width,small.height,ov.clientWidth,ov.clientHeight),x=Math.round((e.offsetX-b.x)/b.s),y=Math.round((e.offsetY-b.y)/b.s);if(x<2||y<2||x>small.width-3||y>small.height-3)return;
  const d=small.getContext('2d').getImageData(x-1,y-1,3,3).data,c=[0,0,0];for(let i=0;i<36;i+=4)for(let j=0;j<3;j++)c[j]+=d[i+j]/9;col=c;prev=null;toast('أبحث عن قمعين بهذا اللون')});
$('shot').onclick=()=>{const T=tilt(250);if(!T||!vd.videoWidth){toast('لا يوجد ميل من الهاتف بعد');return}const w=vd.videoWidth,h=vd.videoHeight,c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(vd,0,0);
  const q=w/small.width;let p=det?det.map(d=>[d.x*q,d.y*q]):[null,null];if(S.side=='R')p.reverse();
  const tr=stream.getVideoTracks()[0],cs=tr.getSettings?tr.getSettings():{};shot={c,w,h,U:T.U,shake:T.shake,p:[p[0],p[1],null],auto:!!det,lens:tr.label,zoom:cs.zoom};
  beep(1300,1);stop();sel=det?2:0;$('tr').value='';show('rev');draw();toast(det?'المس أقرب أثر للوحة':'المس وسط قاعدة قمع اللوحة')};
const val=()=>shot&&shot.p.every(Boolean)?JC.solve({A:shot.p[0],B:shot.p[1],Q:shot.p[2],w:shot.w,h:shot.h,U:shot.U,D:S.D,k:S.k}):null;
function draw(){if(!shot)return;const R=devicePixelRatio||1,cv=$('im'),W=cv.width=cv.clientWidth*R,H=cv.height=cv.clientHeight*R,x=cv.getContext('2d'),b=box(shot.w,shot.h,W,H);x.drawImage(shot.c,b.x,b.y,shot.w*b.s,shot.h*b.s);
  const col=['#2b6f9e','#2b6f9e','#e05252'],P=p=>[b.x+p[0]*b.s,b.y+p[1]*b.s];x.lineWidth=2*R;x.strokeStyle='#2f7fd1';x.setLineDash([8*R,6*R]);if(shot.p[0]&&shot.p[1]){x.beginPath();x.moveTo(...P(shot.p[0]));x.lineTo(...P(shot.p[1]));x.stroke()}x.setLineDash([]);
  shot.p.forEach((p,i)=>{if(!p)return;const a=P(p);x.beginPath();x.arc(a[0],a[1],(i==sel?9:6)*R,0,7);x.fillStyle=col[i];x.fill();x.strokeStyle='#fff';x.lineWidth=2.5*R;x.stroke()});
  const l=$('lp').getContext('2d'),p=shot.p[sel];l.fillStyle='#dfe9e4';l.fillRect(0,0,300,300);if(p){const z=shot.w/28;l.imageSmoothingEnabled=false;l.drawImage(shot.c,p[0]-z/2,p[1]-z/2,z,z,0,0,300,300);l.strokeStyle=col[sel];l.lineWidth=3;l.beginPath();l.moveTo(150,40);l.lineTo(150,138);l.moveTo(150,162);l.lineTo(150,260);l.moveTo(40,150);l.lineTo(138,150);l.moveTo(162,150);l.lineTo(260,150);l.stroke()}
  document.querySelectorAll('#pk button').forEach((e,i)=>e.classList.toggle('on',i==sel));const v=val();$('res').innerHTML=v&&v.x>0?'<span class="n">'+JC.floor(v.x).toFixed(2)+'</span> م':'—'}
{const c=$('im');let g=null;c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);g={x:e.offsetX,y:e.offsetY,m:0,o:shot.p[sel]&&[...shot.p[sel]]}});
 c.addEventListener('pointermove',e=>{if(!g||!g.o)return;const b=box(shot.w,shot.h,c.clientWidth,c.clientHeight),dx=e.offsetX-g.x,dy=e.offsetY-g.y;if(!g.m&&Math.hypot(dx,dy)<8)return;g.m=1;shot.p[sel]=[g.o[0]+dx/b.s*.3,g.o[1]+dy/b.s*.3];draw()});
 c.addEventListener('pointerup',e=>{if(g&&!g.m){const b=box(shot.w,shot.h,c.clientWidth,c.clientHeight),x=(e.offsetX-b.x)/b.s,y=(e.offsetY-b.y)/b.s;if(x>=0&&y>=0&&x<=shot.w&&y<=shot.h){shot.p[sel]=[x,y];if(!shot.auto&&sel<2){sel++;const v=sel==2&&JC.solve({A:shot.p[0],B:shot.p[1],w:shot.w,h:shot.h,U:shot.U,D:S.D,k:S.k});toast(sel==1?'المس وسط قاعدة القمع الثاني':v&&v.h<1.45?'الهاتف منخفض ('+v.h.toFixed(1)+' م). الأفضل أن تعيد الصورة':'المس أقرب أثر للوحة')}draw()}}g=null})}
$('pk').onclick=e=>{const b=e.target.closest('button');if(b){sel=+b.dataset.p;draw()}};
$('sv').onclick=()=>{const v=val(),t=num($('tr').value);if(!v||!(v.x>0)){toast('المس الأثر أولاً');return}if(!(t>.3&&t<12)){toast('اكتب قياس المتر للمقارنة');$('tr').focus();return}
  const id=Date.now();S.rows.push({id,A:shot.p[0],B:shot.p[1],Q:shot.p[2],w:shot.w,h:shot.h,U:shot.U,D:S.D,true:t,got:v.x,ht:v.h,k0:S.k,shake:shot.shake,auto:shot.auto,lens:shot.lens,zoom:shot.zoom});
  shot.c.toBlob(b=>photos[id]=b,'image/jpeg',.88);save();shot=null;home();toast('حُفظت المحاولة '+S.rows.length)};
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,cm=v=>Math.round(v*100);
function home(){show('home');const e=$('rs'),R=S.rows;e.hidden=!R.length;$('st').textContent=R.length?'محاولة جديدة':'افتح الكاميرا';if(!R.length)return;
  const err=R.map(r=>r.got-r.true),ab=err.map(Math.abs);let ad='';
  if(R.length>=4){const l=R.map((r,i)=>Math.abs(JC.solve({...r,k:JC.fit(R.filter((_,j)=>j!=i),.74)}).x-r.true));ad='<div><b><span class="n">'+cm(mean(l))+'</span> سم</b><small>المعدل بعد ضبط العدسة</small></div><div><b><span class="n">'+cm(Math.max(...l))+'</span> سم</b><small>أكبر فرق بعد الضبط</small></div>'}
  e.innerHTML='<h2>النتائج</h2><div class="k"><div><b><span class="n">'+cm(mean(ab))+'</span> سم</b><small>معدل الفرق</small></div><div><b><span class="n">'+cm(Math.max(...ab))+'</span> سم</b><small>أكبر فرق</small></div>'+ad+'</div><table style="margin:12px 0"><tr><th>#</th><th>الصورة</th><th>المتر</th><th>الفرق (سم)</th><th></th></tr>'+R.map((r,i)=>'<tr><td>'+(i+1)+'</td><td><span class="n">'+JC.floor(r.got).toFixed(2)+'</span></td><td><span class="n">'+r.true.toFixed(2)+'</span></td><td><span class="n">'+(cm(err[i])>0?'+':'')+cm(err[i])+'</span></td><td><button data-x="'+r.id+'">حذف</button></td></tr>').join('')+'</table>'+(R.length<4?'<p class="ft">بعد 4 قياسات تُضبط العدسة وتظهر الدقة بعد الضبط</p>':'')+'<button class="go" id="sh" style="background:#2b6f9e">مشاركة النتائج والصور</button>';
  $('sh').onclick=share}
$('rs').addEventListener('click',e=>{const x=e.target.dataset.x;if(x){S.rows=S.rows.filter(r=>r.id!=x);delete photos[x];save();home()}});
async function share(){const F=[new File([JSON.stringify({ua:navigator.userAgent,rows:S.rows},null,1)],'jump_test.txt',{type:'text/plain'})];S.rows.forEach((r,i)=>{if(photos[r.id])F.push(new File([photos[r.id]],'jump_'+(i+1)+'.jpg',{type:'image/jpeg'}))});
  try{if(navigator.canShare&&navigator.canShare({files:F})){await navigator.share({files:F});return}}catch(e){if(e.name=='AbortError')return}
  F.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()},i*400));toast('حُفظت الملفات في التنزيلات')}
$('st').onclick=start;$('cx').onclick=()=>{stop();home()};$('rx').onclick=()=>{shot=null;start()};
const side=()=>document.querySelectorAll('#sd button').forEach(b=>b.classList.toggle('on',b.dataset.s==S.side));$('sd').onclick=e=>{const b=e.target.closest('button');if(b){S.side=b.dataset.s;save();side()}};
$('D').value=S.D.toFixed(2);side();home();addEventListener('resize',()=>setTimeout(draw,150));document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){stop();home()}});

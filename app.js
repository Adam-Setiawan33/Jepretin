{
const $=i=>document.getElementById(i), mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const S={lay:'strip4',tpl:38,fil:0,amt:1,sm:.25,cap:'',date:true,stk:[],shots:[],timer:3,front:true,sel:-1};
const HOSTED=!!window.claude?.use; let dl=null; // pratinjau di Claude memakai izin unduh sendiri
if(HOSTED) claude.use('downloads').then(d=>dl=d).catch(()=>{});
let stream=null,video=null,run=0,next=0,dirty=true,cache={};
const L=()=>LAYOUTS[S.lay], view=$('view'),vx=view.getContext('2d'),strip=$('strip'),sx=strip.getContext('2d'),raw=mk(8,8),rx=raw.getContext('2d');
let tt;const toast=m=>{$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),4200)};
try{const old=JSON.parse(localStorage.jepretin||'{}');Object.assign(S,clean(localStorage.jepretin2?JSON.parse(localStorage.jepretin2):{cap:old.cap,date:old.date}))}catch{}
$('cap').value=S.cap;$('date').checked=S.date;$('amt').value=S.amt*100;$('smooth').value=S.sm*100;

function clean(d){ // pengaturan dari teman atau simpanan lama selalu diperiksa
  const o={},num=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):null;
  if(Object.hasOwn(LAYOUTS,d.lay))o.lay=d.lay;if(TEMPLATES[d.tpl])o.tpl=d.tpl;if(FILTERS[d.fil])o.fil=d.fil;
  for(const k of ['amt','sm']){const v=num(d[k],0,1);if(v!==null)o[k]=v}
  if(typeof d.cap==='string')o.cap=d.cap.slice(0,26);if(typeof d.date==='boolean')o.date=d.date;
  if(Array.isArray(d.stk))o.stk=d.stk.slice(0,40).filter(k=>k&&STICKERS[k.i]).map(k=>({i:k.i,x:num(k.x,0,1800)??300,y:num(k.y,0,1800)??300,s:num(k.s,30,260)??90,a:num(k.a,-180,180)??0}));
  return o}
let st;function changed(local=true){dirty=true;clearTimeout(st);if(local)st=setTimeout(()=>{const {lay,tpl,fil,amt,sm,cap,date,stk}=S;try{localStorage.jepretin2=JSON.stringify({lay,tpl,fil,amt,sm,cap,date})}catch{}Duo.send({t:'cfg',d:{lay,tpl,fil,amt,sm,cap,date,stk}})},120)}

// ---- Sumber gambar ----
function cover(x,im,iw,ih,a,b,w,h,flip){const k=Math.max(w/iw,h/ih),dw=iw*k,dh=ih*k;x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.translate(a+w/2,b+h/2);if(flip)x.scale(-1,1);x.drawImage(im,-dw/2,-dh/2,dw,dh);x.restore()}
const live=()=>video&&video.videoWidth>0;
let off=false,peerOff=false; // off: kamera sengaja dimatikan pengguna
function curtain(x,a,b,w,h,label='Kamera mati'){x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.fillStyle='#17171c';x.fillRect(a,b,w,h);const z=Math.min(w*.06,h*.07);x.font=`${z}px "Hanken Grotesk",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(label,a+w/2,b+h*.42);x.restore()}
// separuh gambar pada mode berdua: sisi sendiri atau sisi teman
function sisi(x,aku,a,w,h){const v=aku?video:Duo.video;if(aku?!live():peerOff)return curtain(x,a,0,w,h);if(!aku&&!Duo.ready)return curtain(x,a,0,w,h,Duo.conn?'Menunggu video':'Menyambung lagi');cover(x,v,v.videoWidth,v.videoHeight,a,0,w,h,aku?S.front:Duo.peerFront!==false)}
function grab(x,w,h,pose=0){
  if(Duo.active){const t=Duo.role==='guest';sisi(x,!t,0,w/2,h);sisi(x,t,w/2,w/2,h);return}
  if(!live())return off?curtain(x,0,0,w,h):demo(x,w,h,pose);
  cover(x,video,video.videoWidth,video.videoHeight,0,0,w,h,S.front)}
const demos=[0,1,2,3].map(p=>{const c=mk(640,480);demo(c.getContext('2d'),640,480,p);return c});
function pic(i,c,fil=S.fil,amt=S.amt,sm=S.sm,scale=1){
  const s=S.shots[i],w=Math.round(c[2]*scale),h=Math.round(c[3]*scale),kosong=!s&&(live()||Duo.active||S.shots.some(Boolean)),key=[i,s?s.id:kosong?'k':'d',w,h,fil,amt,sm].join();
  if(cache[i]?.key===key)return cache[i].cv;
  const t=mk(w,h),x=t.getContext('2d');
  if(kosong){x.fillStyle='#ebe9f3';x.fillRect(0,0,w,h);x.fillStyle='#b4aecb';x.textAlign='center';x.textBaseline='middle';x.font=`${Math.min(w,h)*.42}px "Bagel Fat One",Impact,sans-serif`;x.fillText(i+1,w/2,h/2);cache[i]={key,cv:t};return t}
  s?cover(x,s.cv,s.cv.width,s.cv.height,0,0,w,h):demo(x,w,h,i);
  x.drawImage(FX.run(t,FILTERS[fil],amt,sm),0,0,w,h);cache[i]={key,cv:t};return t}
const today=()=>S.date?new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
const kosongPertama=()=>Math.max(0,L().c.findIndex((_,i)=>!S.shots[i]));
const full=()=>L().c.every((_,i)=>S.shots[i]);
function paint(x){drawFrame(x,L(),TEMPLATES[S.tpl],pic,{cap:S.cap,date:today(),stk:S.stk})}

// ---- Putaran gambar ----
let tick=0;const curCell=()=>L().c[Math.min(next,L().c.length-1)];
function loop(){requestAnimationFrame(loop);if(document.hidden)return;tick++;
  if(live()||Duo.active||dirty||tick%30===0){const c=curCell(),k=900/Math.max(c[2],c[3]),w=Math.round(c[2]*k),h=Math.round(c[3]*k);
    if(view.width!==w||view.height!==h){view.width=w;view.height=h}if(raw.width!==w||raw.height!==h){raw.width=w;raw.height=h}
    grab(rx,w,h,next);vx.drawImage(FX.run(raw,FILTERS[S.fil],S.amt,S.sm),0,0);
  }
  cicil();
  if(dirty){dirty=false;const l=L();if(strip.width!==l.W||strip.height!==l.H){strip.width=l.W;strip.height=l.H}paint(sx);
    const k=S.stk[S.sel];if(k){sx.save();sx.strokeStyle='#fff';sx.lineWidth=8;sx.strokeRect(k.x-k.s*1.2,k.y-k.s*1.2,k.s*2.4,k.s*2.4);sx.strokeStyle='#2346d6';sx.lineWidth=4;sx.setLineDash([14,10]);sx.strokeRect(k.x-k.s*1.2,k.y-k.s*1.2,k.s*2.4,k.s*2.4);sx.restore()}
    ui()}}
const tc=mk(160,120),tx=tc.getContext('2d');
function thumb(b){if(live())grab(tx,160,120);else tx.drawImage(S.shots[0]?.cv||demos[0],0,0,160,120);b.firstChild.getContext('2d').drawImage(FX.run(tc,FILTERS[b.dataset.i],1,0),0,0)}
// Gambar kecil filter dan bingkai hanya dibuat saat kartunya terlihat, sedikit demi sedikit, supaya HP tidak berat.
const tampak=new Set(),mata=new IntersectionObserver(l=>l.forEach(e=>e.isIntersecting?tampak.add(e.target):tampak.delete(e.target)),{rootMargin:'150px'});
let versi=0;
function cicil(){if(!tampak.size)return;const hidup=live(),k=hidup?null:(S.shots[0]?.id??'d')+'/'+versi;
  if(hidup&&tick%3===0){const l=[...tampak].filter(b=>!b.bingkai);if(l.length){const b=l[(tick/3|0)%l.length];thumb(b);b.kunci=null}}
  let n=0;for(const b of tampak){if(b.bingkai){if(b.kunci===versi)continue;b.bingkai();b.kunci=versi;n+=3}else if(!hidup&&b.kunci!==k){thumb(b);b.kunci=k;n++}if(n>5)break}}

// ---- Tampilan ----
let mode='solo',satuKamera=false,picked=-1;
// foto sendiri dan foto jarak jauh disimpan terpisah, jadi pindah mode tidak menghapus apa pun
const album={solo:[],jauh:[]};
// geser layar supaya kamera dan tombol merah kelihatan bersamaan
const lihat=()=>setTimeout(()=>{if($('screen').getBoundingClientRect().top<60||$('shoot').getBoundingClientRect().bottom>innerHeight-30)$('hint').scrollIntoView()},120);
// satu kalimat petunjuk yang selalu mengikuti keadaan
function petunjuk(n,ada,on,jauh,ulang){
  if(run)return[`Foto ${next+1} dari ${n}`,'Lihat ke kamera dan siapkan gayamu.'];
  if(jauh&&HOSTED)return['Belum bisa di pratinjau ini','Foto jarak jauh jalan setelah web ini dipasang di hosting.'];
  if(jauh&&!Duo.role&&ada===n)return['Fotonya sudah lengkap','Hias lalu simpan. Mau foto lagi? Buat ruang baru.'];
  if(jauh&&!Duo.active)return['Langkah 1 dari 3',!Duo.role?(document.body.classList.contains('tamu')?'Tekan Gabung sekarang di atas.':'Buat ruang, atau masukkan kode dari temanmu.'):Duo.role==='host'?'Kirim undangannya, lalu tunggu temanmu masuk.':'Sedang menyambungkan ke temanmu.'];
  if(jauh&&!Duo.conn)return['Terputus sebentar','Sedang menyambung lagi. Fotomu aman.'];
  if(ulang)return[`Ulang foto ${next+1}`,'Tekan tombol merah untuk memotret ulang foto ini saja. Batal? Ketuk lagi foto kecilnya.'];
  if(ada===n)return['Langkah 3 dari 3','Pilih filter dan bingkai, lalu simpan. Mau ulang satu foto? Ketuk foto kecilnya.'];
  if(!on)return['Langkah 1 dari 3',jauh?'Nyalakan kameramu.':ada?'Nyalakan kamera untuk melanjutkan.':'Nyalakan kamera, atau pakai foto dari galeri.'];
  return['Langkah 2 dari 3',`Tekan tombol merah. Kamera memotret ${n-ada} kali, masing-masing dengan hitungan ${S.timer} detik.${jauh?' Kalian dipotret bersamaan.':''}`]}
function setMode(m){if(m==='solo'&&Duo.role)return toast('Kamu masih di ruang foto jarak jauh. Tekan Keluar dari ruang dulu.');if(run)return;
  if(m!==mode){album[mode]=S.shots;S.shots=album[m];next=kosongPertama();picked=-1;S.sel=-1;cache={}}
  mode=m;$('duo').hidden=m!=='jauh';$('studio').classList.toggle('jauh',m==='jauh');$('mSolo').setAttribute('aria-checked',String(m==='solo'));$('mJauh').setAttribute('aria-checked',String(m==='jauh'));dirty=true}
$('mSolo').onclick=()=>setMode('solo');$('mJauh').onclick=()=>setMode('jauh');
for(const e of document.querySelectorAll('[data-mode]'))e.addEventListener('click',v=>{v.preventDefault();const m=e.dataset.mode;setMode(m);$('studio').scrollIntoView();if(m==='solo'&&e.id==='goSolo'&&!HOSTED&&!live()&&!Duo.role)camera().then(lihat)});
function ui(){const l=L(),n=l.c.length;$('slots').replaceChildren(...l.c.map((_,i)=>{const b=document.createElement('button'),s=S.shots[i];b.textContent=i+1;b.className=(s?'full ':'')+(i===next&&(!full()||picked===i)?'next':'');b.setAttribute('aria-label',s?`Ulangi foto ${i+1}`:`Foto ${i+1}, belum ada`);if(s)b.style.backgroundImage=`url(${s.url})`;b.onclick=()=>{if(run)return;picked=picked===i?-1:i;next=picked<0?kosongPertama():i;dirty=true};return b}));
  for(const [id,v] of [['filters',S.fil],['tpls',S.tpl],['lays',Object.keys(LAYOUTS).indexOf(S.lay)]])[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String((b.dataset.i??i)==v)));
  const on=live(),ada=S.shots.slice(0,n).filter(Boolean).length,jauh=mode==='jauh',penuh=ada===n,ulang=picked===next&&!!S.shots[next];
  $('tag').hidden=!run&&(on||off||Duo.active);$('tag').textContent=run?`Foto ${next+1} dari ${n}`:'Contoh';$('start').hidden=on;$('power').hidden=!on||!!run;$('flip').disabled=!!run;$('flip').hidden=satuKamera||!on;$('flip').lastChild.textContent=S.front?'Depan':'Belakang';
  $('timer').lastChild.textContent=S.timer+' detik';$('timer').disabled=!!run;$('galeri').hidden=jauh||!!run;$('reset').hidden=!ada||!!run;
  const tunggu=jauh&&!Duo.active&&!run;$('shoot').classList.toggle('tunggu',tunggu);
  $('shootTxt').textContent=run?'Berhenti':tunggu?(Duo.role?'Tunggu temanmu':'Belum ada teman'):ulang?`Ulang foto ${next+1}`:penuh?'Ulangi semua':ada?'Lanjutkan':'Mulai foto';
  $('outcap').textContent=ada?'Hasil fotomu':on||Duo.active?'Hasilnya nanti di sini':'Contoh hasil';$('save').disabled=$('sheet').disabled=$('share').disabled=!penuh;$('sheet').hidden=!l.strip;
  $('outnote').textContent=penuh?'':ada?`Kurang ${n-ada} foto lagi, baru bisa disimpan.`:'Tombol simpan aktif setelah fotonya lengkap.';
  const [k1,k2]=petunjuk(n,ada,on,jauh,ulang);$('hint').firstChild.textContent=k1;$('hint').lastChild.textContent=k2;document.body.classList.toggle('live',!!run);
  const k=S.stk[S.sel];$('sdel').disabled=$('ssize').disabled=$('srot').disabled=!k;if(k){$('ssize').value=k.s;$('srot').value=k.a}strip.classList.toggle('grab',S.stk.length>0)}
const card=(name,w,h,draw,click)=>{const b=document.createElement('button'),c=mk(w,h);draw(c.getContext('2d'));b.append(c,name);b.onclick=click;return b};
// gambar contoh dipotong sesuai sel agar tidak gepeng
const miniPic=l=>(i,c)=>{const t=mk(c[2]/2,c[3]/2);demo(t.getContext('2d'),t.width,t.height,i);return t};
const kartu=(n,w,h,i,f)=>{const b=card(n,w,h,()=>{},f);b.dataset.i=i;mata.observe(b);return b};
const KF=FILTERS.map((f,i)=>kartu(f.n,160,120,i,()=>{S.fil=i;changed()}));
const KT=TEMPLATES.map((T,i)=>{const b=kartu(T.n,200,600,i,()=>{S.tpl=i;changed()}),l=LAYOUTS.strip3;b.bingkai=()=>{const x=b.firstChild.getContext('2d');x.save();x.scale(1/3,1/3);drawFrame(x,l,T,miniPic(l));x.restore()};return b});
// tombol kategori di atas daftar; yang baru selalu tampil lebih dulu
function rak(chips,grid,data,kartu,urut){let pilih='Semua';const isi=()=>{
    $(chips).replaceChildren(...['Semua','Baru',...urut].map(k=>{const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-pressed',String(k===pilih));b.onclick=()=>{pilih=k;isi();$(grid).scrollLeft=0};return b}));
    const l=data.map((d,i)=>[d,i]).filter(([d])=>pilih==='Semua'||(pilih==='Baru'?d.u:d.k===pilih||!d.k));
    l.sort(([a,i],[b,j])=>!!a.k-!!b.k||(b.u|0)-(a.u|0)||urut.indexOf(a.k)-urut.indexOf(b.k)||i-j);$(grid).replaceChildren(...l.map(([,i])=>kartu[i]));dirty=true};isi()}
rak('fcats','filters',FILTERS,KF,['Cantik','Warna','Film','Hitam putih','Duo warna','Efek']);
rak('cats','tpls',TEMPLATES,KT,['Kekinian','Manis','Hewan','Pop','Y2K','Retro','Elegan','Nusantara','Acara','Alam','Simpel']);
for(const [k,l] of Object.entries(LAYOUTS))$('lays').append(card(l.n,240,260,x=>{const z=Math.min(230/l.W,250/l.H);x.translate((240-l.W*z)/2,(260-l.H*z)/2);x.scale(z,z);x.fillStyle='#ffd1e0';x.fillRect(0,0,l.W,l.H);x.fillStyle='#2346d6';l.c.forEach(c=>x.fillRect(...c))},()=>setLay(k)));
STICKERS.forEach((q,i)=>$('stks').append(card('',120,120,x=>{x.fillStyle=['#ffd1e0','#cfd9ff','#ffe9ae','#ffd3c8'][i%4];x.fillRect(0,0,120,120);x.translate(60,58);SHAPES[q[0]](x,q[0]==='ketupat'||q[0]==='balloon'?32:44,q[1])},()=>{const l=L(),c=l.c[S.stk.length%l.c.length];if(S.stk.length>=40)return toast('Stikernya sudah penuh, maksimal 40.');S.stk.push({i,x:c[0]+c[2]*.5,y:c[1]+c[3]*.3,s:90,a:0});S.sel=S.stk.length-1;changed()})));
const names='Hati,Pita,Telinga kucing,Kacamata,Mahkota,Cekrek,Bintang,Kilau,Kupu-kupu,Bunga,Stroberi,Awan,Balon,Toga,Api,Planet,Ketupat,Hati piksel'.split(',');[...$('stks').children].forEach((b,i)=>b.append(names[i]));
function setLay(k,local=true){if(run)return;S.lay=k;cache={};S.sel=-1;const l=L();S.stk.forEach(s=>{s.x=Math.min(s.x,l.W-20);s.y=Math.min(s.y,l.H-20)});next=Math.max(0,l.c.findIndex((_,i)=>!S.shots[i]));changed(local)}
const tabs=[...document.querySelectorAll('[role=tab]')];
tabs.forEach((t,i)=>{t.onclick=()=>{tabs.forEach(u=>{u.setAttribute('aria-selected',String(u===t));$(u.getAttribute('aria-controls')).hidden=u!==t});if(t.id!=='t-stk')S.sel=-1;dirty=true};
  t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const u=tabs[(i+d+tabs.length)%tabs.length];u.focus();u.click()}}});

// ---- Kamera ----
function cameraOff(){if(run){stop();Duo.send({t:'stop'})}stream?.getTracks().forEach(t=>t.stop());if(video){video.srcObject=null;video.remove()}stream=video=null;off=true;Duo.send({t:'cam',v:false});dirty=true;ui()}
let starting=null;
const camera=front=>starting??=openCamera(front).finally(()=>{starting=null;$('power').disabled=$('start').disabled=false;ui()});
async function openCamera(front=S.front){
  $('power').disabled=$('start').disabled=true;
  if(!navigator.mediaDevices?.getUserMedia){toast('Kamera butuh alamat https. Sementara itu, pakai Unggah foto.');return false}
  const old=stream;
  try{old?.getTracks().forEach(t=>t.stop());stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:front?'user':'environment',width:{ideal:1920},height:{ideal:1080}}});
    const v=Duo.layar(stream);await v.play();video?.remove();video=v;off=false;S.front=front;const me=stream;me.getVideoTracks()[0].onended=()=>{if(stream===me){cameraOff();toast('Kamera terputus. Tekan Nyalakan kamera untuk menyambung lagi.')}};Duo.send({t:'cam',v:true});Duo.swap(stream);Duo.send({t:'front',v:front});navigator.mediaDevices.enumerateDevices?.().then(d=>{satuKamera=d.filter(x=>x.kind==='videoinput').length<2;dirty=true}).catch(()=>{});dirty=true;return true}
  catch(e){video?.remove();stream=video=null;dirty=true;const app=/Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|Line\//.test(navigator.userAgent);toast(app?'Browser di dalam aplikasi ini memblokir kamera. Ketuk menu titik tiga, lalu pilih Buka di Chrome atau Safari.':e.name==='NotFoundError'?'Kamera tidak ditemukan. Kamu tetap bisa memakai Unggah foto.':e.name==='NotReadableError'?'Kamera sedang dipakai aplikasi lain. Tutup dulu, lalu coba lagi.':'Izin kamera belum diberikan. Izinkan di browser lalu coba lagi, atau pakai Unggah foto.');return false}}
$('start').onclick=()=>camera().then(lihat);$('power').onclick=()=>live()?cameraOff():camera();$('flip').onclick=()=>{if(!run)camera(!S.front)};
$('timer').onclick=()=>{S.timer={3:5,5:10,10:3}[S.timer];dirty=true};
let ac;const beep=(f,d=.09)=>{try{ac??=new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));let ids=0;
function put(i,cv){const t=mk(116,88);cover(t.getContext('2d'),cv,cv.width,cv.height,0,0,116,88);S.shots[i]={id:++ids,cv,url:t.toDataURL('image/jpeg',.7)};dirty=true}
// Mode berdua: tiap HP memotret separuhnya sendiri, lalu saling mengirim foto asli lewat jalur data
const titip={};let sesi='';
function gabung(i,s){const cv=mk(s.w,s.h),x=cv.getContext('2d'),a=[s.aku,s.dia];if(Duo.role==='guest')a.reverse();a.forEach((h,k)=>h&&x.drawImage(h,k*s.w/2,0,s.w/2,s.h));put(i,cv);S.shots[i]=Object.assign(s,S.shots[i])}
function snap(i,g){const c=L().c[i];
  if(!Duo.active){const k=Math.min(1,1600/Math.max(video.videoWidth,video.videoHeight)),cv=mk(Math.round(video.videoWidth*k),Math.round(video.videoHeight*k));grab(cv.getContext('2d'),cv.width,cv.height);return put(i,cv)}
  const k=1200/Math.max(c[2],c[3]),w=2*Math.round(c[2]*k/2),h=Math.round(c[3]*k),s={w,h,g,beres:false,aku:mk(w/2,h),dia:mk(w/2,h)};
  sisi(s.aku.getContext('2d'),true,0,w/2,h);sisi(s.dia.getContext('2d'),false,0,w/2,h);gabung(i,s);
  if(live())s.aku.toBlob(async b=>{s.buf=b&&await b.arrayBuffer();kirimFoto(i,s)},'image/jpeg',.9);else{s.off=true;kirimFoto(i,s)}
  const t=titip[g+i];if(t){delete titip[g+i];terimaFoto(t)}}
const kirimFoto=(i,s)=>Duo.send(s.off?{t:'foto',i,g:s.g,off:true}:{t:'foto',i,g:s.g,buf:s.buf});
async function terimaFoto(d){if(!Number.isInteger(d.i)||d.i<0||d.i>11||typeof d.g!=='string')return;const s=S.shots[d.i];
  if(!s||s.g!==d.g){if(d.g===sesi&&Object.keys(titip).length<12)titip[d.g+d.i]=d;return}
  if(s.beres)return;const x=s.dia.getContext('2d');
  if(d.off)curtain(x,0,0,s.dia.width,s.dia.height);
  else{const n=d.buf?.byteLength;if(!(n>100&&n<4e6))return;try{const u=URL.createObjectURL(new Blob([d.buf],{type:'image/jpeg'})),im=new Image();im.src=u;await im.decode();cover(x,im,im.naturalWidth,im.naturalHeight,0,0,s.dia.width,s.dia.height);URL.revokeObjectURL(u)}catch{return}}
  if(S.shots[d.i]===s||S.shots[d.i]?.g===d.g){s.beres=true;gabung(d.i,s)}}
const kurang=()=>S.shots.map((s,i)=>s?.g&&!s.beres?{i,g:s.g}:0).filter(Boolean);
const tagih=()=>{const l=kurang();if(l.length)Duo.send({t:'minta',l})};
let mulai=0;
async function shoot(remote){
  if(run){if(!remote&&Duo.active&&Date.now()-mulai<1800)return; // teman baru saja menekan duluan, jangan sampai batal
    stop();if(!remote)Duo.send({t:'stop'});return}
  if(!remote&&Duo.active&&!Duo.conn)return toast('Sebentar, temanmu sedang disambungkan lagi.');
  if(!remote&&mode==='jauh'&&!Duo.active)return $('studio').scrollIntoView(),toast(Duo.role?'Tunggu temanmu masuk dulu, ya.':'Buat ruang atau masukkan kode dulu. Mau foto sendiri? Pilih Foto sendiri di atas.');
  if(!live()&&(remote?!Duo.active:!(await camera())))return;
  const l=L();let todo,at=Date.now(),g='';
  if(remote){todo=remote.todo;S.timer=remote.timer;g=remote.g;at=Math.min(at+3000,Math.max(at-300,Duo.keJamku(remote.at)));todo.forEach(i=>delete S.shots[i])}
  else{if(full()&&S.shots[next]&&picked!==next){S.shots=[];next=0}todo=S.shots[next]?[next]:l.c.map((_,i)=>i).filter(i=>!S.shots[i]);
    if(Duo.active){at+=Duo.jeda();g=Duo.acak(8);Duo.send({t:'go',todo,timer:S.timer,lay:S.lay,at,g})}}
  if(g){sesi=g;for(const k in titip)delete titip[k]}
  picked=-1;lihat();mulai=Date.now();const me=run=++ids;S.sel=-1;cache={};dirty=true;
  // semua hitungan berpatokan pada satu jam yang sama, jadi dua HP memotret bersamaan
  let T=at;const sampai=async()=>{const d=T-Date.now();if(d>0)await wait(d);return run===me};
  for(const i of todo){next=i;dirty=true;for(let s=S.timer;s>0;s--){if(!await sampai())return;$('count').textContent=s;beep(660);T+=1000}
    if(!await sampai())return;$('count').textContent='';snap(i,g);beep(1200,.2);$('flash').classList.remove('on');void $('flash').offsetWidth;$('flash').classList.add('on');T+=900;if(!await sampai())return}
  stop();next=0;if(g)for(const t of [2500,7000,15000])setTimeout(tagih,t);
  if(full()){const p=document.querySelector('.paper');p.classList.remove('print');void p.offsetWidth;p.classList.add('print');if(matchMedia('(max-width:640px)').matches)p.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
function stop(){run=0;$('count').textContent='';dirty=true}
$('shoot').onclick=()=>shoot();
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();shoot()}});
$('reset').onclick=()=>{if(run)stop();S.shots=[];S.stk=[];S.sel=-1;next=0;cache={};changed();Duo.send({t:'reset'})};
$('file').onchange=async e=>{const fs=[...e.target.files];e.target.value='';const l=L();if(full()&&fs.length)S.shots=[];
  for(const f of fs){let i=l.c.findIndex((_,k)=>!S.shots[k]);if(i<0)break;try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),cv=mk(Math.round(im.naturalWidth*k),Math.round(im.naturalHeight*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);put(i,cv)}catch{toast('Ada berkas yang tidak bisa dibaca sebagai foto. Coba JPG atau PNG.')}}
  next=Math.max(0,l.c.findIndex((_,k)=>!S.shots[k]));cache={};dirty=true};

// ---- Pengaturan & stiker ----
$('amt').oninput=e=>{S.amt=e.target.value/100;changed()};$('smooth').oninput=e=>{S.sm=e.target.value/100;changed()};
$('cap').oninput=e=>{S.cap=e.target.value;changed()};$('date').onchange=e=>{S.date=e.target.checked;changed()};
$('ssize').oninput=e=>{const k=S.stk[S.sel];if(k){k.s=+e.target.value;changed()}};$('srot').oninput=e=>{const k=S.stk[S.sel];if(k){k.a=+e.target.value;changed()}};
$('sdel').onclick=()=>{if(S.stk[S.sel]){S.stk.splice(S.sel,1);S.sel=S.stk.length-1;changed()}};
let drag=null;const pt=e=>{const r=strip.getBoundingClientRect(),k=strip.width/r.width;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
strip.onpointerdown=e=>{const [a,b]=pt(e);let h=-1;S.stk.forEach((k,i)=>{if(Math.hypot(a-k.x,b-k.y)<k.s*1.3)h=i});S.sel=h;dirty=true;if(h>=0){strip.setPointerCapture(e.pointerId);drag=[a-S.stk[h].x,b-S.stk[h].y];$('t-stk').click()}};
strip.onpointermove=e=>{const k=S.stk[S.sel];if(!drag||!k)return;const [a,b]=pt(e);k.x=Math.min(L().W,Math.max(0,a-drag[0]));k.y=Math.min(L().H,Math.max(0,b-drag[1]));changed()};
strip.onpointerup=strip.onpointercancel=()=>drag=null;

// ---- Simpan ----
async function result(sheet){await document.fonts.ready;const l=L(),c=mk(l.W,l.H);paint(c.getContext('2d'));let o=c;if(sheet){o=mk(1200,1800);const x=o.getContext('2d');x.drawImage(c,0,0);x.drawImage(c,600,0)}return new Promise(r=>o.toBlob(r,'image/png'))}
const need=()=>{if(full()){if(Duo.conn&&kurang().length){tagih();toast('Foto dari temanmu masih dikirim. Tunggu sebentar, lalu simpan lagi.');return false}return true}toast(`Lengkapi dulu ${L().c.length} fotonya, baru bisa disimpan.`);return false};
async function save(sheet){if(!need())return;const b=await result(sheet),d=new Date(),name=`jepretin-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}${sheet?'-4R':''}.png`;
  if(HOSTED){if(!dl)return toast('Unduhan tidak tersedia di tampilan ini. Klik kanan atau tekan lama gambarnya untuk menyimpan.');try{await dl.save({filename:name,data:b})}catch{toast('Foto belum tersimpan. Tekan Simpan foto lagi dan setujui unduhannya.')}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
$('save').onclick=()=>save();$('sheet').onclick=()=>save(true);
if(!HOSTED&&navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})){$('share').hidden=false;$('share').onclick=async()=>{if(!need())return;try{await navigator.share({files:[new File([await result()],'jepretin.png',{type:'image/png'})]})}catch{}}}

// ---- Foto berdua ----
const msg=t=>$('duoMsg').textContent=t;
let code='';
const inRoom=v=>{$('duoForm').hidden=v;$('ruang').hidden=!v;$('cek').hidden=v;$('kode').textContent=code;if(!v){$('duoForm').classList.remove('undang');$('ikutJudul').textContent='Kamu yang diajak';$('ikutTeks').textContent='Masukkan 6 huruf kode dari temanmu.';$('join').textContent='Gabung'}try{v?sessionStorage.jepretinRuang=JSON.stringify({role:Duo.role,code,t:Date.now()}):sessionStorage.removeItem('jepretinRuang')}catch{}jaga(v);chip()};
const chip=()=>{const e=$('link'),on=!!Duo.conn,ajak=Duo.role==='host'&&!Duo.active;$('kotakKode').hidden=$('copy').hidden=!ajak;$('duo').classList.toggle('nyambung',!!Duo.active);$('kirim').hidden=!ajak||!navigator.share;dirty=true;e.hidden=!Duo.role;e.className=on?'on':'';e.textContent=on?(Duo.via==='cadangan'?'Tersambung, jalur cadangan':'Tersambung'):Duo.active?'Menyambung lagi...':Duo.role==='host'?'Menunggu teman':'Menyambungkan...'};
let kunci=null;async function jaga(v){try{if(v&&!document.hidden)kunci??=await navigator.wakeLock?.request('screen');else{kunci?.release();kunci=null}if(kunci)kunci.onrelease=()=>kunci=null}catch{}}
document.addEventListener('visibilitychange',()=>{if(Duo.role&&!document.hidden)jaga(true)});
if(HOSTED){$('duoForm').hidden=$('cek').hidden=true;msg('Fitur ini aktif setelah web dipasang di hosting sendiri, karena halaman pratinjau tidak mengizinkan sambungan video.')}
async function enter(role,c,lanjut){if(!live()&&!(await camera()))return;code=c;msg('Menyiapkan sambungan...');try{const p=Duo.open(role,c,stream,lanjut);inRoom(true);await p}catch{Duo.close();inRoom(false);msg('Tidak bisa memuat layanan sambungan. Periksa internet lalu coba lagi.')}}
let lama=null;try{lama=JSON.parse(sessionStorage.jepretinRuang||'null');if(!(lama?.role==='host'&&/^[A-Z0-9]{6}$/.test(lama.code)&&Date.now()-lama.t<18e5))lama=null}catch{}
if(lama&&!HOSTED){setMode('jauh');$('mk').textContent='Lanjutkan ruang '+lama.code;msg('Halaman sempat dimuat ulang. Ruangmu masih bisa dilanjutkan dengan kode yang sama.')}
$('mk').onclick=()=>{const l=lama;lama=null;$('mk').textContent='Buat ruang';enter('host',l?l.code:Duo.newCode(),!!l)};
$('join').onclick=()=>{const c=$('code').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(c))return msg('Kodenya 6 huruf atau angka.');enter('guest',c)};
$('leave').onclick=()=>{if(run)stop();document.body.classList.remove('tamu');Duo.close();inRoom(false);msg('Kamu sudah keluar dari ruang.')};
const undangan=()=>location.href.split('#')[0]+'#'+code;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(undangan());toast('Tautan undangan disalin. Kirim ke temanmu.')}catch{msg('Salin tautan ini: '+undangan())}};
$('kirim').onclick=()=>navigator.share({text:`Foto bareng yuk! Kode ruangnya ${code}`,url:undangan()}).catch(()=>{});
const tutup=t=>{Duo.close();inRoom(false);msg(t)};
Duo.on={open:c=>{msg('Ruang siap. Kirim undangannya ke temanmu dan biarkan halaman ini tetap terbuka.');chip()},
  step:k=>{msg(k==='perkenalan'?'Server perkenalan belum menjawab. Mencoba lagi...':k==='lagi'?'Sambungan terputus. Sedang menyambung lagi, fotomu aman.':k==='cadangan'?'Jalur langsung terhalang jaringan. Mencoba jalur cadangan...':'Menyambungkan ke temanmu...');chip()},
  join:lagi=>{Duo.send({t:'cam',v:live()});Duo.send({t:'front',v:S.front});if(!lagi){lihat();Duo.peerFront=true;peerOff=false;if(!full()){S.shots=[];next=0}cache={}}else tagih();
    msg(lagi?'Tersambung lagi. Lanjutkan saja.':'Temanmu sudah masuk. Siapa pun boleh menekan tombol merah.');if(Duo.role==='host')changed();dirty=true;chip()},
  status:chip,
  lost:()=>{msg('Sambungan terputus. Sedang menyambung lagi, fotomu aman.');dirty=true;chip()},
  gone:()=>{if(run)stop();const h=Duo.role;Duo.close();inRoom(false);msg('Temanmu keluar dari ruang.');dirty=true},
  error:t=>{if(t==='unavailable-id')return enter('host',Duo.newCode());
    tutup(t==='peer-unavailable'?'Ruang tidak ditemukan. Periksa kodenya, dan pastikan temanmu masih membuka halaman.':t==='browser'?'Browser ini tidak mendukung foto jarak jauh. Coba Chrome atau Safari versi terbaru.':t==='buntu'?'Belum berhasil tersambung lewat semua jalur. Coba pindah jaringan, misalnya dari data seluler ke Wi-Fi, lalu gabung lagi.':'Server perkenalan sedang tidak bisa dihubungi. Periksa internetmu, lalu coba lagi.')},
  data:d=>{if(d.t==='cfg'){const o=clean(d.d||{}),l=o.lay;delete o.lay;Object.assign(S,o);S.sel=Math.min(S.sel,S.stk.length-1);if(l&&l!==S.lay)setLay(l,false);if(document.activeElement!==$('cap'))$('cap').value=S.cap;$('date').checked=S.date;$('amt').value=S.amt*100;$('smooth').value=S.sm*100;changed(false)}
    else if(d.t==='go'&&Array.isArray(d.todo)&&[3,5,10].includes(d.timer)&&isFinite(d.at)&&typeof d.g==='string'){
      if(run){if(Duo.role==='guest'&&Date.now()-mulai<2500)stop();else return} // dua-duanya menekan bersamaan: ikut tuan rumah
      if(Object.hasOwn(LAYOUTS,d.lay)&&d.lay!==S.lay)setLay(d.lay,false);const n=L().c.length,todo=d.todo.filter(i=>Number.isInteger(i)&&i>=0&&i<n).slice(0,n);if(todo.length)shoot({todo,timer:d.timer,at:d.at,g:d.g.slice(0,20)})}
    else if(d.t==='foto')terimaFoto(d);
    else if(d.t==='minta'&&Array.isArray(d.l))d.l.slice(0,12).forEach(q=>{const s=S.shots[q?.i];if(s&&s.g===q.g&&(s.buf||s.off))kirimFoto(q.i,s)});
    else if(d.t==='stop'&&run)stop();else if(d.t==='cam'){peerOff=d.v===false;dirty=true}else if(d.t==='front')Duo.peerFront=!!d.v;else if(d.t==='reset'){if(run)stop();S.shots=[];S.stk=[];S.sel=-1;next=0;cache={};changed(false)}
    else if(d.t==='full')tutup('Ruang ini sudah berisi dua orang.')}};
$('tes').onclick=async()=>{const b=$('tes'),u=$('hasil');b.disabled=true;u.hidden=false;const N={perkenalan:'Server perkenalan',milikmu:'Jalur cadangan milikmu','umum 1':'Jalur cadangan umum 1','umum 2':'Jalur cadangan umum 2'};
  const tulis=(h,k)=>u.replaceChildren(...k.map(n=>{const l=document.createElement('li');l.className=h[n]===undefined?'':h[n]?'ok':'no';l.textContent=`${N[n]||n}: ${h[n]===undefined?'sedang dites...':h[n]?'jalan':'tidak bisa dipakai'}`;return l}));
  const k=['perkenalan',...(window.JEPRETIN?.turnUrl?['milikmu']:[]),'umum 1','umum 2'];tulis({},k);
  const h=await Duo.tes(x=>tulis(x,k)),t=document.createElement('li'),ada=['milikmu','umum 1','umum 2','uji'].some(n=>h[n]);t.className='kes';
  tulis(h,k);t.textContent=!h.perkenalan?'Foto jarak jauh belum bisa dipakai di jaringan ini.':ada?'Siap. Foto jarak jauh bisa tersambung walau jaringannya ketat.':'Foto jarak jauh hanya jalan kalau kedua jaringan mengizinkan sambungan langsung.';u.append(t);b.disabled=false};
const h=location.hash.slice(1).toUpperCase();if(!HOSTED&&/^[A-Z0-9]{6}$/.test(h)){setMode('jauh');$('duoForm').classList.add('undang');document.body.classList.add('tamu');$('ikutJudul').textContent='Kamu diundang foto bareng';$('ikutTeks').textContent='Kodenya sudah terisi. Tekan Gabung sekarang, lalu izinkan kamera.';$('join').textContent='Gabung sekarang';$('code').value=h}
if(!FX.ok)toast('Browser ini tidak mendukung filter. Foto tetap bisa diambil tanpa filter.');
Promise.allSettled(['Pacifico','"Dela Gothic One"','700 Caveat','italic 700 "Playfair Display"','"Press Start 2P"','"Special Elite"','"Bagel Fat One"','italic "Libre Caslon Text"','600 Figtree','800 Figtree','"Great Vibes"','Limelight','Monoton','Shrikhand'].map(f=>document.fonts.load(f.replace(/("?[A-Z].*)$/,'20px $1')))).then(()=>{dirty=true;versi++;opening()});
// ---- Contoh bingkai ----
const G=n=>TEMPLATES.findIndex(t=>t.n===n),F=n=>FILTERS.findIndex(f=>f.n===n);
const SHOW=[['Kucing oren','Asli'],['Neon malam','Lampu neon'],['Balon kilap','Asli'],['Struk kenangan','Hitam putih'],['Batik Madura','Film emas'],['Kartu idola','Kulit kaca'],['Komik aksi','Asli'],['Kapibara santai','Asli']];
$('semua').textContent=`Lihat semua ${TEMPLATES.length} bingkai`;$('semua').onclick=()=>{$('t-tpl').click();$('p-tpl').scrollTop=0;document.querySelector('.tray').scrollIntoView()};
// Empat bilik: kata, warna huruf, foto; warna dindingnya ada di style.css
const BOOTH=[['Duduk.','merah muda'],['Gaya.','biru'],['Jepret.','kuning'],['Pamer.','merah']];
const wall=i=>{document.body.dataset.wall=i;[...$('walls').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));try{localStorage.jepretinWall=i}catch{}};
// gambar kecil di dua tombol utama: satu orang, atau dua orang dari dua tempat
const pilihan=()=>{const a=$('goSolo').querySelector('canvas').getContext('2d'),b=$('goJauh').querySelector('canvas').getContext('2d');demo(a,360,270,0);[[1,0],[2,183]].forEach(([p,x])=>{const c=mk(177,270);demo(c.getContext('2d'),177,270,p);b.drawImage(c,x,0)})};
BOOTH.forEach(([w,c],i)=>{const b=document.createElement('button'),im=new Image(),s=document.createElement('span');im.src=DEMO[i].src;im.alt='';s.textContent=w;b.append(im,s);b.setAttribute('aria-label',`${w} Masuk ke bilik ${c}`);b.onclick=()=>{wall(i);if(!Duo.role)setMode('solo');$('studio').scrollIntoView()};$('booths').append(b);
  const k=document.createElement('button');k.setAttribute('aria-label','Bilik '+c);k.onclick=()=>wall(i);$('walls').append(k)});
{let w=2;try{w=+(localStorage.jepretinWall??2)}catch{}wall([0,1,2,3].includes(w)?w:2)}
function opening(){const l=LAYOUTS.strip4;$('line').replaceChildren(...SHOW.map(([t,f],i)=>{const b=document.createElement('button'),c=mk(300,900),x=c.getContext('2d');x.scale(.5,.5);
    drawFrame(x,l,TEMPLATES[G(t)],(k,q)=>{const a=mk(q[2],q[3]),o=mk(q[2],q[3]);demo(a.getContext('2d'),a.width,a.height,k);o.getContext('2d').drawImage(FX.run(a,FILTERS[F(f)]),0,0);return o});
    b.style.cssText=`--r:${[-4,2.5,-1.5,4,-3,2,-4,3][i]}deg;--y:${[8,-14,16,0,-12,14,-6,10][i]}px`;b.append(c,t);b.onclick=()=>{S.tpl=G(t);S.fil=F(f);changed();$('studio').scrollIntoView()};return b}));
  drawFrame($('pair').getContext('2d'),l,TEMPLATES[G('Putih pop')],(k,q)=>{const o=mk(q[2],q[3]),y=o.getContext('2d');[[k,0],[k+2,1]].forEach(([p,s])=>{const h=mk(q[2]/2,q[3]);demo(h.getContext('2d'),h.width,h.height,p);y.drawImage(FX.run(h,FILTERS[0]),s*q[2]/2,0)});return o},{cap:'kita!'})}
opening();
Promise.allSettled(DEMO.map(d=>d.decode())).then(()=>{demos.forEach((c,p)=>demo(c.getContext('2d'),640,480,p));cache={};dirty=true;opening();pilihan();versi++});
loop();
}

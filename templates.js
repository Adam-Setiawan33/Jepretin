// Tata letak, bentuk gambar, template bingkai, dan stiker.
const cells = (cols,rows,x,y,w,h,g) => Array.from({length:cols*rows},(_,i)=>[x+(i%cols)*(w+g),y+(i/cols|0)*(h+g),w,h]);
const LAYOUTS = {
  strip4:{n:'Strip 4 foto',W:600,H:1800,c:cells(1,4,40,40,520,380,20),strip:1},
  strip3:{n:'Strip 3 foto',W:600,H:1800,c:cells(1,3,40,40,520,500,20),strip:1},
  grid4:{n:'Kotak 4 foto',W:1200,H:1800,c:cells(2,2,60,60,525,750,30)},
  grid6:{n:'Kotak 6 foto',W:1200,H:1800,c:cells(2,3,60,60,525,490,30)},
  post:{n:'Kartu pos 3 foto',W:1800,H:1200,c:[[60,60,1000,900],[1090,60,650,435],[1090,525,650,435]]},
  one:{n:'Polaroid 1 foto',W:1200,H:1440,c:[[60,60,1080,1080]]},
};
for (const l of Object.values(LAYOUTS)) l.foot = Math.max(...l.c.map(c=>c[1]+c[3]));

const TAU = Math.PI*2;
function poly(x,n,r1,r2,rot=-Math.PI/2){x.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()}
const dot=(x,a,b,r,c)=>{if(c)x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()};
const oval=(x,a,b,rx,ry,t,c)=>{if(c)x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,t,0,TAU);x.fill()};
// Setiap bentuk digambar di titik 0,0 dengan jari-jari kira-kira s.
const SHAPES = {
  heart(x,s,c){x.fillStyle=c;x.beginPath();x.moveTo(0,s*.9);x.bezierCurveTo(-s*1.5,-s*.1,-s*.75,-s*1.15,0,-s*.4);x.bezierCurveTo(s*.75,-s*1.15,s*1.5,-s*.1,0,s*.9);x.fill()},
  star(x,s,c){x.fillStyle=c;x.strokeStyle=c;x.lineJoin='round';x.lineWidth=s*.22;poly(x,5,s*.9,s*.42);x.fill();x.stroke()},
  spark(x,s,c){x.fillStyle=c;x.beginPath();x.moveTo(0,-s);for(const [a,b] of [[s,0],[0,s],[-s,0],[0,-s]])x.quadraticCurveTo(0,0,a,b);x.fill()},
  flower(x,s,c,d='#ffd54a'){for(let i=0;i<5;i++){const a=i*TAU/5-1.57;dot(x,Math.cos(a)*s*.52,Math.sin(a)*s*.52,s*.42,c)}dot(x,0,0,s*.3,d)},
  cloud(x,s,c){dot(x,-s*.5,s*.1,s*.36,c);dot(x,-s*.05,-s*.15,s*.48);dot(x,s*.45,s*.1,s*.38);x.fillRect(-s*.5,s*.1,s*.95,s*.37)},
  bow(x,s,c,d='#0002'){x.fillStyle=c;for(const k of [-1,1]){x.beginPath();x.moveTo(0,0);x.bezierCurveTo(k*s*.5,-s*.8,k*s*1.1,-s*.6,k*s,0);x.bezierCurveTo(k*s*1.1,s*.5,k*s*.5,s*.55,0,0);x.fill();x.beginPath();x.moveTo(0,0);x.lineTo(k*s*.6,s);x.lineTo(k*s*.25,s*.95);x.lineTo(0,s*.2);x.fill()}dot(x,0,0,s*.22,c);dot(x,0,0,s*.22,d)},
  berry(x,s,c){x.fillStyle=c;x.beginPath();x.moveTo(0,s);x.bezierCurveTo(-s*1.3,s*.1,-s*.8,-s*.7,0,-s*.5);x.bezierCurveTo(s*.8,-s*.7,s*1.3,s*.1,0,s);x.fill();for(const [a,b] of [[-.35,-.1],[.35,-.1],[0,.15],[-.2,.45],[.2,.45]])oval(x,a*s,b*s,s*.05,s*.09,0,'#ffe9a0');for(const a of [-.9,0,.9])oval(x,Math.sin(a)*s*.35,-s*.55-Math.cos(a)*s*.05,s*.14,s*.34,a*1.4,'#3f9b46')},
  moon(x,s,c){x.fillStyle=c;x.beginPath();x.arc(0,0,s,.6,TAU-.6);x.arc(s*.5,0,s*.66,TAU-1.03,1.03,true);x.fill()},
  leaf(x,s,c,d='#fff5'){x.fillStyle=c;x.beginPath();x.moveTo(0,-s);x.quadraticCurveTo(s*.9,0,0,s);x.quadraticCurveTo(-s*.9,0,0,-s);x.fill();x.strokeStyle=d;x.lineWidth=s*.07;x.beginPath();x.moveTo(0,-s*.8);x.lineTo(0,s);x.stroke()},
  bit(x,s,c){x.fillStyle=c;x.fillRect(-s*.2,-s*.6,s*.4,s*1.2)},
  ball(x,s,c){dot(x,0,0,s*.5,c)},
  snow(x,s,c){x.strokeStyle=c;x.lineWidth=s*.14;x.lineCap='round';x.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6,C=Math.cos(a),D=Math.sin(a);x.moveTo(0,0);x.lineTo(C*s,D*s);for(const k of [-.5,.5]){x.moveTo(C*s*.6,D*s*.6);x.lineTo(C*s*.6+Math.cos(a+k)*s*.35,D*s*.6+Math.sin(a+k)*s*.35)}}x.stroke()},
  ketupat(x,s,c,d='#e9d36a'){x.save();x.rotate(Math.PI/4);const k=s*.7;x.fillStyle=c;x.fillRect(-k,-k,k*2,k*2);x.fillStyle=d;for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)x.fillRect(-k+i*k/2,-k+j*k/2,k/2,k/2);x.restore();x.strokeStyle=c;x.lineWidth=s*.1;x.beginPath();x.moveTo(0,-s);x.lineTo(0,-s*1.5);x.moveTo(0,s);x.lineTo(-s*.25,s*1.5);x.moveTo(0,s);x.lineTo(s*.25,s*1.5);x.stroke()},
  pixheart(x,s,c){x.fillStyle=c;const k=s/3.5;['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((r,j)=>[...r].forEach((v,i)=>+v&&x.fillRect((i-3.5)*k,(j-3)*k,k+.6,k+.6)))},
  balloon(x,s,c){x.strokeStyle='#5558';x.lineWidth=s*.05;x.beginPath();x.moveTo(0,s*.7);x.quadraticCurveTo(s*.3,s*1.1,0,s*1.5);x.stroke();oval(x,0,0,s*.62,s*.75,0,c);x.beginPath();x.moveTo(0,s*.68);x.lineTo(-s*.12,s*.88);x.lineTo(s*.12,s*.88);x.fill();oval(x,-s*.22,-s*.3,s*.1,s*.2,.4,'#fff8')},
  planet(x,s,c,d='#ffe9b0'){dot(x,0,0,s*.6,c);x.strokeStyle=d;x.lineWidth=s*.13;x.beginPath();x.ellipse(0,0,s,s*.28,-.35,-.35,Math.PI+.35);x.stroke()},
  cap(x,s,c='#23233a',d='#ffcf3f'){x.fillStyle=c;x.beginPath();x.moveTo(-s*.5,0);x.lineTo(-s*.5,s*.45);x.quadraticCurveTo(0,s*.75,s*.5,s*.45);x.lineTo(s*.5,0);x.fill();x.fillStyle=c;x.beginPath();x.moveTo(0,-s*.55);x.lineTo(s,-s*.1);x.lineTo(0,s*.35);x.lineTo(-s,-s*.1);x.fill();x.strokeStyle='#fff6';x.lineWidth=s*.04;x.stroke();x.strokeStyle=d;x.lineWidth=s*.07;x.beginPath();x.moveTo(0,-s*.1);x.lineTo(s*.72,s*.05);x.lineTo(s*.72,s*.5);x.stroke();dot(x,s*.72,s*.55,s*.1,d)},
  crown(x,s,c='#ffc928'){x.fillStyle=c;x.beginPath();x.moveTo(-s,s*.55);for(const [a,b] of [[-1,-.4],[-.5,.05],[0,-.7],[.5,.05],[1,-.4],[1,.55]])x.lineTo(a*s,b*s);x.fill();x.fillStyle='#e29a00';x.fillRect(-s,s*.4,s*2,s*.2);dot(x,-s,-s*.42,s*.1,'#ff5d7d');dot(x,0,-s*.74,s*.12);dot(x,s,-s*.42,s*.1)},
  glasses(x,s,c='#1d1d25'){x.fillStyle=c;for(const k of [-1,1]){x.beginPath();x.roundRect(k*s*.53-s*.45,-s*.25,s*.9,s*.62,[s*.1,s*.1,s*.32,s*.32]);x.fill()}x.fillRect(-s*.2,-s*.2,s*.4,s*.12);x.strokeStyle='#fff9';x.lineWidth=s*.07;x.beginPath();for(const k of [-.75,.32]){x.moveTo(k*s,s*.12);x.lineTo((k+.22)*s,-s*.12)}x.stroke()},
  ears(x,s,c='#3a2b33'){for(const k of [-1,1]){for(const [z,q] of [[1,c],[.55,'#ff9db4']]){x.fillStyle=q;x.beginPath();x.moveTo(k*s*(.65-.35*z),s*.4);x.quadraticCurveTo(k*s*.75,-s*.9*z,k*s*(.7+.2*z),-s*.6*z);x.quadraticCurveTo(k*s*1.05,0,k*s*(.65+.32*z),s*.4);x.fill()}}},
  bubble(x,s,c='#fff'){x.fillStyle=c;x.strokeStyle='#22222c';x.lineWidth=s*.07;x.beginPath();x.ellipse(0,0,s*1.15,s*.52,0,2.3,1.85+TAU);x.lineTo(-s*.75,s*.9);x.closePath();x.fill();x.stroke();x.fillStyle='#22222c';x.textAlign='center';x.textBaseline='middle';x.font=`${s*.42}px "Dela Gothic One",Impact,sans-serif`;x.fillText('Cekrek!',0,s*.03)},
  fly(x,s,c='#7b8cff'){for(const k of [-1,1]){oval(x,k*s*.48,-s*.25,s*.34,s*.55,k*.75,c);oval(x,k*s*.36,s*.4,s*.24,s*.36,-k*.6,c);oval(x,k*s*.5,-s*.28,s*.14,s*.28,k*.75,'#fff8')}oval(x,0,0,s*.07,s*.5,0,'#2b2b3a')},
  fire(x,s){for(const [z,c] of [[1,'#ff5a1f'],[.62,'#ffb21f'],[.32,'#fff2a8']]){x.fillStyle=c;const y=s*(1-z);x.beginPath();x.moveTo(0,-s*z+y);x.bezierCurveTo(s*z*.2,-s*z*.3+y,s*z*.9,-s*z*.1+y,s*z*.7,s*z*.5+y);x.bezierCurveTo(s*z*.5,s*z*1.05+y,-s*z*.5,s*z*1.05+y,-s*z*.7,s*z*.5+y);x.bezierCurveTo(-s*z*.85,0+y,-s*z*.25,-s*z*.1+y,0,-s*z+y);x.fill()}},
};
const STICKERS = [['heart','#ff3f66'],['bow','#ff7fa8'],['ears'],['glasses'],['crown'],['bubble'],['star','#ffcf2f'],['spark','#ffffff'],['fly'],['flower','#ffffff'],['berry','#ec2c45'],['cloud','#bfe4ff'],['balloon','#ff5a5a'],['cap'],['fire'],['planet','#9a7bff'],['ketupat','#3f8f3a'],['pixheart','#ff2e63']];

const rng = n => () => (n = (n*16807)%2147483647)/2147483647;
const fill=(x,W,H,c)=>{x.fillStyle=c;x.fillRect(0,0,W,H)};
const grad=(...c)=>(x,W,H)=>{const g=x.createLinearGradient(0,0,W*.4,H);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));fill(x,W,H,g)};
const flat=c=>(x,W,H)=>fill(x,W,H,c);
const stripes=(a,b,w,v=1)=>(x,W,H)=>{fill(x,W,H,a);x.fillStyle=b;if(v)for(let i=0;i<W;i+=w*2)x.fillRect(i,0,w,H);else for(let i=0;i<H;i+=w*2)x.fillRect(0,i,W,w)};
const gingham=(a,b,w)=>(x,W,H)=>{fill(x,W,H,a);x.fillStyle=b;for(let i=0;i<W;i+=w*2)x.fillRect(i,0,w,H);for(let i=0;i<H;i+=w*2)x.fillRect(0,i,W,w)};
const check=(a,b,w)=>(x,W,H)=>{fill(x,W,H,a);x.fillStyle=b;for(let j=0;j*w<H;j++)for(let i=j%2;i*w<W;i+=2)x.fillRect(i*w,j*w,w,w)};
const dots=(a,b,g,r)=>(x,W,H)=>{fill(x,W,H,a);for(let j=0;j*g<H+g;j++)for(let i=0;i*g<W+g;i++)dot(x,i*g+(j%2)*g/2,j*g,r,b)};
const kawung=(a,b,d,g)=>(x,W,H)=>{fill(x,W,H,a);for(let j=0;j*g<H+g;j++)for(let i=0;i*g<W+g;i++){for(let k=0;k<4;k++){const t=k*TAU/4+Math.PI/4,cx=i*g+Math.cos(t)*g*.35,cy=j*g+Math.sin(t)*g*.35;oval(x,cx,cy,g*.29,g*.16,t,b);oval(x,cx,cy,g*.12,g*.04,t,a)}dot(x,i*g,j*g,g*.06,d)}};
// Sebar bentuk di pinggir bingkai ('bentuk:warna' untuk mengunci warnanya); pusatnya selalu dekat tepi foto, tidak menutup wajah.
const scatter=(names,cols,n,lo,hi,seed=7)=>(x,L)=>{const r=rng(seed*7919);const k=n*(L.W*L.H)/1.08e6;let made=0;const put=[];for(let t=0;t<k*30&&made<k;t++){const s=lo+r()*(hi-lo),a=r()*L.W,b=r()*L.H,z=r();let nm=names[r()*names.length|0],c=cols[r()*cols.length|0];if(nm.includes(':'))[nm,c]=nm.split(':');
  if(L.c.some(([p,q,w,h])=>a>p+s*.35&&a<p+w-s*.35&&b>q+s*.35&&b<q+h-s*.35)||b>L.foot+30&&a>L.W*.12&&a<L.W*.88||put.some(([p,q,z])=>Math.hypot(a-p,b-q)<(s+z)*.85))continue;put.push([a,b,s]);x.save();x.translate(a,b);x.rotate((z-.5)*.9);SHAPES[nm](x,s,c);x.restore();made++}};
const both=(...f)=>(x,L)=>f.forEach(g=>g(x,L));
const film=(x,L)=>{x.fillStyle='#f3efe6';for(let y=14;y<L.H;y+=46)for(const a of [9,L.W-29]){x.beginPath();x.roundRect(a,y,20,26,5);x.fill()}};
const ticket=(x,L)=>{x.fillStyle='#c3122f';for(let y=0;y<L.H;y+=50){dot(x,0,y+25,14);dot(x,L.W,y+25,14)}x.strokeStyle='#7d2b16';x.setLineDash([12,10]);x.lineWidth=4;x.beginPath();x.moveTo(30,L.foot+18);x.lineTo(L.W-30,L.foot+18);x.stroke();x.setLineDash([])};
const news=(x,L)=>{x.fillStyle='#25221e';x.fillRect(40,L.foot+14,L.W-80,4);x.fillRect(40,L.foot+22,L.W-80,2);x.fillRect(40,L.H-26,L.W-80,3)};
const window95=(x,L)=>{for(const [a,b,w,h] of L.c){x.fillStyle='#5b6cff';x.fillRect(a,b,w,34);['#ff6fae','#ffe14a','#8af0c4'].forEach((c,i)=>dot(x,a+w-22-i*28,b+17,9,c));x.strokeStyle='#2c2f7a';x.lineWidth=4;x.strokeRect(a,b,w,h)}};
const holly=(x,L)=>{const r=rng(99);for(const [y0,k] of [[14,1],[L.foot+8,1]])for(let a=0;a<=L.W;a+=34){x.save();x.translate(a,y0+Math.sin(a/50)*7);x.rotate(r()*3);SHAPES.leaf(x,24,r()>.5?'#1f7a45':'#2f9a58');x.restore();if(r()>.65)dot(x,a,y0,9,['#ffcf3f','#e8274b'][r()*2|0])}};
const flags=(x,L)=>{for(let a=0,i=0;a<L.W;a+=50,i++){x.fillStyle=i%2?'#fff':'#d5121f';x.beginPath();x.moveTo(a,0);x.lineTo(a+50,0);x.lineTo(a+25,58);x.fill()}};
const PF='"Playfair Display",Georgia,serif',PC='Pacifico,cursive',DG='"Dela Gothic One",Impact,sans-serif',CV='Caveat,cursive',PX='"Press Start 2P",monospace',SE='"Special Elite",monospace',FG='Figtree,sans-serif',BG='"Bagel Fat One","Dela Gothic One",Impact,sans-serif',LC='"Libre Caslon Text",Georgia,serif';
const rule=(c,g=16,w=2)=>(x,L)=>{x.strokeStyle=c;x.lineWidth=w;x.strokeRect(g,g,L.W-2*g,L.H-2*g)};
const linen=(a,b)=>(x,W,H)=>{fill(x,W,H,a);const r=rng(77);x.fillStyle=b;for(let i=0;i<W;i+=4){x.globalAlpha=r()*.5;x.fillRect(i,0,2,H)}for(let i=0;i<H;i+=4){x.globalAlpha=r()*.5;x.fillRect(0,i,W,2)}x.globalAlpha=1};
const mat3=(x,L)=>{for(const [a,b,w,h] of L.c){x.strokeStyle='#cfc8b8';x.lineWidth=3;x.strokeRect(a-7,b-7,w+14,h+14);x.strokeStyle='#fff';x.strokeRect(a-3,b-3,w+6,h+6)}};
// lembar kontak: nomor bingkai dan tanda pensil merah pada foto terpilih
const contact=(x,L)=>{x.fillStyle='#e8b36a';x.font='600 17px '+FG;x.textBaseline='middle';x.textAlign='center';L.c.forEach(([a,b,w,h],i)=>{x.save();x.translate(a-20,b+h/2);x.rotate(-Math.PI/2);x.fillText(`${i+11}      ${i+11}A`,0,0);x.restore()});const [a,b,w,h]=L.c[1]||L.c[0],r=rng(31);x.strokeStyle='#e0402c';x.lineWidth=9;x.lineCap=x.lineJoin='round';x.beginPath();const P=[[0,0],[1,0],[1,1],[0,1],[0,0],[.3,-.01]];P.forEach(([u,v],i)=>{const X=a+8+u*(w-16)+(r()-.5)*16,Y=b+8+v*(h-16)+(r()-.5)*16;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()};
const YEAR = new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0);
// n nama, k kategori, u baru, bg latar, d hiasan, i warna tulisan, ft huruf, t tulisan bawaan, r sudut foto, e [warna, tebal] garis foto
const TEMPLATES = [
  {n:'Putih bersih',k:'Simpel',bg:flat('#fff'),i:'#1b1b1f',ft:FG,t:'jepretin',r:0},
  {n:'Hitam pekat',k:'Simpel',bg:flat('#121214'),i:'#fff',ft:FG,t:'jepretin',r:0},
  {n:'Merah ceri',k:'Simpel',bg:flat('#c3122f'),i:'#ffe9ec',ft:DG,t:'Jepret!',r:14},
  {n:'Biru langit',k:'Simpel',bg:grad('#8fd0ff','#e6f6ff'),d:scatter(['cloud'],['#fff'],13,34,58,3),i:'#1d5c94',ft:PC,t:'hari cerah',r:24},
  {n:'Rol film',k:'Retro',bg:flat('#17130f'),d:film,i:'#ffb347',ft:SE,t:'KODE 400',r:6},
  {n:'Koran pagi',k:'Retro',bg:flat('#efe7d6'),d:news,i:'#25221e',ft:PF,t:'Berita Bahagia',r:0,e:['#25221e',3]},
  {n:'Tiket bioskop',k:'Retro',bg:flat('#f6d79a'),d:ticket,i:'#7d2b16',ft:DG,t:'Masuk 1 orang',r:4},
  {n:'Disko 70-an',k:'Retro',bg:(x,W,H)=>{const c=['#5b1e0f','#c9431c','#f28c28','#f8c353','#fbe7bd'];c.forEach((k,i)=>dot(x,W/2,H,H*(1.12-i*.2),k))},i:'#5b1e0f',ft:PC,t:'goyang terus',r:30},
  {n:'Papan catur',k:'Retro',bg:check('#fff','#17171b',50),i:'#17171b',ft:DG,t:'Geng Kita',r:0,e:['#ff3f66',10],pl:'#ffe14a'},
  {n:'Jendela Y2K',k:'Y2K',bg:grad('#ffb7e4','#c3b5ff','#a9f0ff'),d:both(window95,scatter(['spark'],['#fff'],16,14,30,5)),i:'#3d2f9b',ft:PX,t:'online~',r:0},
  {n:'Krom bintang',k:'Y2K',bg:grad('#f3f5fb','#a9b1c9','#eef1fa','#8d95b2'),d:scatter(['star','spark'],['#fff','#5b63ff','#ff74c6'],20,16,34,11),i:'#23285a',ft:DG,t:'SUPERSTAR',r:26},
  {n:'Gim piksel',k:'Y2K',bg:check('#1f2358','#262b69',40),d:scatter(['pixheart'],['#ff4d78','#ffd84d','#5ef0c0'],18,18,30,4),i:'#fff',ft:PX,t:'PLAYER 1+2',r:0,e:['#5ef0c0',8]},
  {n:'Pita coquette',k:'Manis',bg:stripes('#fff3f6','#ffdbe5',30),d:scatter(['bow'],['#f06a93','#e44a7a'],15,26,40,9),i:'#c73365',ft:PC,t:'manis sekali',r:22,e:['#fff',8]},
  {n:'Kebun stroberi',k:'Manis',bg:gingham('#fff','#ff9fb14d',30),d:scatter(['berry','flower'],['#ec2c45','#ff6b81'],17,24,38,6),i:'#c4213b',ft:CV,t:'petik bareng',r:20},
  {n:'Hati lumer',k:'Manis',bg:grad('#ff9db5','#ffd3dc'),d:scatter(['heart'],['#ff3f66','#fff','#ff7a97'],26,14,36,8),i:'#a30f38',ft:PC,t:'sayang kamu',r:26},
  {n:'Bunga daisi',k:'Manis',bg:flat('#a7d7a0'),d:scatter(['flower'],['#fff'],25,22,42,12),i:'#205c2b',ft:CV,t:'hari yang baik',r:24},
  {n:'Sapi perah',k:'Manis',bg:(x,W,H)=>{fill(x,W,H,'#fff');const r=rng(4321);for(let i=0;i<W*H/16000;i++)oval(x,r()*W,r()*H,20+r()*48,18+r()*32,r()*3,'#1d1b1f')},i:'#1d1b1f',ft:DG,t:'Moo!',r:24,e:['#ffb3c7',10],pl:'#ffd0dc'},
  {n:'Bawah laut',k:'Alam',bg:grad('#7fe3e0','#1c86b8','#0a3f73'),d:scatter(['ball'],['#ffffff66','#ffffff33','#ffffff99'],32,14,46,2),i:'#eafcff',ft:PC,t:'berenang yuk',r:30},
  {n:'Galaksi',k:'Alam',bg:grad('#130a33','#3b1a6e','#0b1440'),d:scatter(['spark','ball','planet','moon'],['#fff','#ffe9b0','#b99bff','#ff9ad1'],30,8,30,21),i:'#ffe9b0',ft:DG,t:'Antariksa',r:18},
  {n:'Hutan tropis',k:'Alam',bg:flat('#12472f'),d:scatter(['leaf'],['#2f8f57','#5fc07a','#1d6b42','#a6d96a'],40,34,66,13),i:'#eaf7c8',ft:DG,t:'Rimba',r:16},
  {n:'Batik kawung',k:'Nusantara',bg:kawung('#3b1f12','#d9a35b','#f3e3c2',84),i:'#f3e3c2',ft:PF,t:'Nusantara',r:4,e:['#f3e3c2',7],pl:'#3b1f12'},
  {n:'Garis Madura',k:'Nusantara',bg:stripes('#fff','#d0121f',34,0),d:null,i:'#d0121f',ft:DG,t:'Taretan',r:0,e:['#17130f',10],pl:'#fff'},
  {n:'Merah putih',k:'Nusantara',bg:(x,W,H)=>{fill(x,W,H,'#fff');x.fillStyle='#d5121f';x.fillRect(0,0,W,H/2)},d:both(flags,scatter(['star'],['#ffcf3f'],9,12,20,3)),i:'#d5121f',ft:DG,t:'Merdeka!',r:12,e:['#fff',8]},
  {n:'Ulang tahun',k:'Acara',bg:flat('#ffe57a'),d:scatter(['balloon','bit','ball'],['#ff5a5a','#3fa7ff','#8e5bff','#2fc27f','#ff8ac2'],30,14,38,17),i:'#d6336c',ft:DG,t:'Selamat Ultah!',r:22},
  {n:'Wisuda',k:'Acara',bg:grad('#16284f','#2a4a8a'),d:scatter(['cap','spark','bit'],['#ffcf3f','#fff','#ffe9a6'],20,16,40,23),i:'#ffe08a',ft:PF,t:'Akhirnya Lulus',r:10,e:['#ffcf3f',5]},
  {n:'Pernikahan',k:'Acara',bg:flat('#f7f1ea'),d:scatter(['flower','leaf'],['#e9b8b0','#b9c6a4','#d99a94','#fff'],32,18,40,31),i:'#7c5a4a',ft:PF,t:'Hari Bahagia',r:8},
  {n:'Lebaran',k:'Acara',bg:grad('#0f6b4b','#0a4433'),d:scatter(['ketupat','moon','spark'],['#a6d36a','#ffe08a','#d6ee9c'],19,16,32,14),i:'#ffe9a6',ft:PC,t:'Mohon maaf lahir batin',r:20,e:['#ffe08a',5]},
  {n:'Tahun baru',k:'Acara',bg:grad('#2a0d4f','#a31f6b','#ff8a4a'),d:scatter(['spark','star','bit'],['#ffe14a','#fff','#6ff0ff'],34,10,30,19),i:'#fff',ft:DG,t:'Halo '+YEAR,r:16},
  {n:'Natal',k:'Acara',bg:flat('#a8172c'),d:both(holly,scatter(['snow'],['#fff'],15,14,26,5)),i:'#fff',ft:PC,t:'Selamat Natal',r:12,e:['#fff',6]},
  {n:'Kelas kita',k:'Acara',bg:(x,W,H)=>{fill(x,W,H,'#fffdf4');x.fillStyle='#a9cdf0';for(let y=30;y<H;y+=36)x.fillRect(0,y,W,2);x.fillStyle='#f28a9a';x.fillRect(26,0,3,H)},d:scatter(['star','heart'],['#ffcf2f','#ff7a97','#6fb7ff'],14,16,28,15),i:'#2a4a8a',ft:CV,t:'kelas paling seru',r:4,e:['#2a4a8a',4]},
  {n:'Galeri',k:'Elegan',bg:flat('#fff'),i:'#1a1a1a',ft:LC,t:'Kenang-kenangan',r:0,z:.62},
  {n:'Lembar kontak',k:'Elegan',bg:flat('#121212'),d:contact,i:'#e8b36a',ft:SE,t:'ROL 24',r:0,z:.55},
  {n:'Hijau botol',k:'Elegan',bg:flat('#23433a'),d:rule('#c9b98a'),i:'#efe6d2',ft:LC,t:'Sore itu',r:0,z:.7},
  {n:'Linen',k:'Elegan',bg:linen('#e4ded2','#c9c0ae'),i:'#3b352c',ft:LC,t:'Di rumah',r:0,z:.66,e:['#fff',5]},
  {n:'Anggur',k:'Elegan',bg:flat('#4a1522'),d:rule('#d9a79a'),i:'#f3dcd2',ft:LC,t:'Malam panjang',r:0,z:.66},
  {n:'Biru tinta',k:'Elegan',bg:flat('#1d2a44'),d:both(rule('#aebbd6',14,3),rule('#aebbd6',22,1)),i:'#e8edf7',ft:LC,t:'Surat untukmu',r:0,z:.62},
  {n:'Paspartu',k:'Elegan',bg:flat('#f3efe5'),d:mat3,i:'#4b4436',ft:LC,t:'Album keluarga',r:0,z:.62},
  {n:'Abu perak',k:'Elegan',bg:grad('#c9cbc9','#a9acab'),i:'#1c1e1e',ft:FG,t:'Studio',r:0,z:.55},
  {n:'Putih pop',k:'Pop',bg:flat('#fff'),i:'#ee4a2a',ft:BG,t:'jepret!',r:0},
  {n:'Blok warna',k:'Pop',bg:(x,W,H)=>['#f9bd1f','#f58fb4','#2346d6','#ee4a2a'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,H*i/4,W,H/4+1)}),i:'#ffd9e6',ft:BG,t:'geng jepret',r:0},
  {n:'Gelombang',k:'Pop',bg:(x,W,H)=>{fill(x,W,H,'#ffd1e0');x.strokeStyle='#ee4a2a';x.lineWidth=26;for(let k=-1;k*62<W+60;k++){x.beginPath();for(let y=0;y<=H;y+=10)x.lineTo(k*62+Math.sin(y/52)*17,y);x.stroke()}},i:'#ee4a2a',ft:BG,t:'mantap',r:26,pl:'#fff'},
  {n:'Totol besar',k:'Pop',bg:dots('#f9bd1f','#2346d6',96,27),i:'#2346d6',ft:BG,t:'kocak abis',r:30,pl:'#fff'},
  {n:'Kobalt',k:'Pop',bg:flat('#2346d6'),i:'#f9bd1f',ft:BG,t:'bestie',r:18},
  {n:'Stiker bintang',k:'Pop',bg:flat('#f58fb4'),d:scatter(['star','heart','spark'],['#f9bd1f','#2346d6','#fff','#ee4a2a'],22,22,42,26),i:'#2346d6',ft:BG,t:'gemas',r:22},
];
// r angka: sudut bulat. r bentuk: 'arch' lengkung, 'oval', ['s',n] renda, ['n',n] sudut cekung
function cellPath(x,[a,b,w,h],r){x.beginPath();
  if(r==='oval')x.ellipse(a+w/2,b+h/2,w/2,h/2,0,0,TAU);
  else if(r==='arch'){const q=Math.min(w/2,h*.42);x.moveTo(a,b+h);x.lineTo(a,b+q);x.ellipse(a+w/2,b+q,w/2,q,0,Math.PI,TAU);x.lineTo(a+w,b+h);x.closePath()}
  else if(Array.isArray(r)&&r[0]==='n'){const q=r[1];x.moveTo(a+q,b);x.lineTo(a+w-q,b);x.arc(a+w,b,q,Math.PI,Math.PI/2,true);x.lineTo(a+w,b+h-q);x.arc(a+w,b+h,q,-Math.PI/2,-Math.PI,true);x.lineTo(a+q,b+h);x.arc(a,b+h,q,0,-Math.PI/2,true);x.lineTo(a,b+q);x.arc(a,b,q,Math.PI/2,0,true);x.closePath()}
  else if(Array.isArray(r)){const q=r[1],W=w-2*q,H=h-2*q,nx=Math.max(2,Math.round(W/(2*q))),ny=Math.max(2,Math.round(H/(2*q))),p=W/nx,o=H/ny;
    for(let i=0;i<nx;i++)x.ellipse(a+q+p*(i+.5),b+q,p/2,q,0,Math.PI,TAU);for(let i=0;i<ny;i++)x.ellipse(a+w-q,b+q+o*(i+.5),q,o/2,0,-Math.PI/2,Math.PI/2);
    for(let i=nx-1;i>=0;i--)x.ellipse(a+q+p*(i+.5),b+h-q,p/2,q,0,0,Math.PI);for(let i=ny-1;i>=0;i--)x.ellipse(a+q,b+q+o*(i+.5),q,o/2,0,Math.PI/2,Math.PI*1.5);x.closePath()}
  else if(r)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}
function drawSticker(x,k){const q=STICKERS[k.i];if(!q)return;x.save();x.translate(k.x,k.y);x.rotate(k.a*Math.PI/180);SHAPES[q[0]](x,k.s,q[1]);x.restore()}
// pic(i, sel) mengembalikan gambar yang sudah difilter untuk sel ke-i
function drawFrame(x,L,T,pic,o={}){
  x.save();T.bg(x,L.W,L.H);x.restore();
  const cell=f=>L.c.forEach((c,i)=>{x.save();if(T.a||T.m){const [a,b,w,h]=c;x.translate(a+w/2,b+h/2);x.rotate((i%2?1:-1)*(T.a||0)*Math.PI/180);x.scale(T.m||1,T.m||1);x.translate(-a-w/2,-b-h/2)}f(c,i);x.restore()});
  cell((c,i)=>{if(T.p){x.save();T.p(x,c,i,L);x.restore()}x.save();cellPath(x,c,T.r);x.clip();const im=pic(i,c);if(im)x.drawImage(im,...c);else{x.fillStyle='#d9ccd0';x.fillRect(...c)}x.restore();if(T.e){x.strokeStyle=T.e[0];x.lineWidth=T.e[1];cellPath(x,c,T.r);x.stroke()}});
  if(T.d){x.save();T.d(x,L);x.restore()}
  if(T.o)cell((c,i)=>T.o(x,c,i,L));
  const mid=(L.foot+L.H)/2,h=L.H-L.foot,t=(o.cap||T.t);let z=Math.min(h*.36,L.W*.15)*(T.z||1);
  x.textAlign='center';x.textBaseline='middle';
  if(T.tx){x.save();T.tx(x,L,{t,date:o.date,mid,h});x.restore();(o.stk||[]).forEach(k=>drawSticker(x,k));return}
  const F=()=>x.font=(T.ft===FG?'800 ':T.ft===PF?'italic 700 ':T.ft===CV?'700 ':T.ft===LC?'italic ':'')+z+'px '+T.ft;F();
  const m=x.measureText(t).width,mx=L.W*(T.w||.8);if(m>mx){z*=mx/m;F()}
  if(T.pl){const w=Math.min(m,mx)+60;x.fillStyle=T.pl;x.beginPath();x.roundRect(L.W/2-w/2,mid-h*.36,w,h*.72,h*.12);x.fill()}
  const ty=mid-(o.date?h*.09:0),out=(w,...p)=>{if(!T.so)return;x.strokeStyle=T.so[0];x.lineWidth=w;x.lineJoin='round';x.strokeText(...p)};
  out(T.so?.[1],t,L.W/2,ty);x.fillStyle=T.i;x.fillText(t,L.W/2,ty);
  if(o.date){x.font=`600 ${Math.min(h*.14,30)}px ${FG}`;out(8,o.date,L.W/2,mid+h*.22);x.fillText(o.date,L.W/2,mid+h*.22)}
  (o.stk||[]).forEach(k=>drawSticker(x,k));
}
// Foto contoh sebelum kamera menyala (demo.js)
function demo(x,W,H,p){const im=DEMO[p%4];if(!im.naturalWidth)return fill(x,W,H,'#3c5a51');const k=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;x.drawImage(im,(W-w)/2,(H-h)/2,w,h)}

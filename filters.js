// Filter berjalan di WebGL supaya hasilnya sama di Chrome, Firefox dan Safari/iPhone.
// Tambah filter: salin satu baris, ubah nama dan angkanya. Taruh di akhir daftar supaya pilihan yang tersimpan tidak bergeser.
// k kategori, u baru, b terang, c kontras, s warna, w hangat, f pudar, v vinyet, g bintik, bl cahaya lembut
// sh warna bayangan, mi warna tengah, hi warna terang, m efek khusus
const FILTERS = [
  {n:'Asli'},
  {n:'Studio cerah',k:'Cantik',b:.07,c:1.06,s:1.08,w:.01,m:11},
  {n:'Seoul lembut',k:'Cantik',b:.09,c:.92,s:.88,hi:[.03,.0,.03],f:.06,m:11},
  {n:'Persik',k:'Cantik',b:.05,s:1.05,w:.05,hi:[.05,.01,-.01],f:.05},
  {n:'Sakura',k:'Cantik',b:.05,s:.95,sh:[.06,-.01,.05],hi:[.05,-.01,.03],f:.05},
  {n:'Senja',k:'Warna',c:1.08,s:1.2,w:.08,sh:[.03,-.02,.06],hi:[.07,.02,-.05],v:.35},
  {n:'Kopi susu',k:'Warna',c:1.02,s:.62,w:.07,sh:[.05,.02,-.01],f:.09,v:.2},
  {n:'Matcha',k:'Warna',s:.8,sh:[-.01,.04,-.01],hi:[.03,.05,-.04],f:.07},
  {n:'Laut',k:'Warna',c:1.05,s:1.05,w:-.06,sh:[-.03,.02,.07]},
  {n:'Lavender',k:'Warna',b:.03,s:.85,sh:[.05,-.01,.1],hi:[.02,-.01,.05],f:.05},
  {n:'Film 90-an',k:'Film',c:1.08,s:.9,w:.03,sh:[.0,.03,.03],hi:[.05,.03,-.04],f:.08,g:.09,v:.3},
  {n:'Kamera saku',k:'Film',b:.05,c:1.22,s:1.15,w:-.02,g:.05,v:.45},
  {n:'Polaroid',k:'Film',b:.04,c:.9,s:.82,sh:[.03,.04,.07],hi:[.06,.04,-.03],f:.1,v:.2},
  {n:'Cahaya bocor',k:'Film',c:1.03,s:1.02,w:.04,f:.06,g:.05,m:12},
  {n:'Sinema',k:'Warna',c:1.12,s:.92,sh:[-.05,.01,.05],hi:[.07,.02,-.05],v:.4},
  {n:'Sepia',k:'Hitam putih',s:0,sh:[.07,.02,-.05],hi:[.1,.05,-.06],f:.06,v:.35,g:.05},
  {n:'Hitam putih',k:'Hitam putih',s:0,c:1.12},
  {n:'Noir',k:'Hitam putih',s:0,c:1.5,b:-.03,v:.6,g:.1},
  {n:'Perak',k:'Hitam putih',s:0,c:.95,b:.05,sh:[.0,.01,.04],f:.09,g:.07},
  {n:'Duo ceri',k:'Duo warna',m:1,sh:[.36,.0,.16],hi:[1,.88,.84]},
  {n:'Duo biru',k:'Duo warna',m:1,sh:[.05,.05,.42],hi:[1,.93,.45]},
  {n:'Neon',k:'Warna',c:1.15,s:1.5,sh:[.12,-.05,.22],hi:[-.02,.05,.08],v:.4},
  {n:'VHS',k:'Film',c:1.05,s:1.2,f:.05,g:.1,m:8},
  {n:'Glitch',k:'Efek',c:1.08,m:3},
  {n:'Komik',k:'Efek',c:1.25,s:1.5,m:6},
  {n:'Sketsa',k:'Efek',m:10},
  {n:'Piksel',k:'Efek',s:1.2,c:1.1,m:2},
  {n:'Termal',k:'Efek',m:7},
  {n:'Mata ikan',k:'Efek',c:1.05,v:.5,m:5},
  {n:'Cermin',k:'Efek',m:4},
  {n:'Kaleido',k:'Efek',s:1.15,m:9},
  {n:'Mimpi',k:'Cantik',b:.05,c:.93,s:1.1,sh:[.04,.0,.07],m:13},
  // ---- tambahan ----
  {n:'Kulit kaca',k:'Cantik',u:1,b:.05,c:1.02,s:1.03,hi:[.01,.01,.03],bl:.34},
  {n:'Susu stroberi',k:'Cantik',u:1,b:.05,c:.93,s:.94,sh:[.06,.0,.035],hi:[.05,-.005,.02],f:.06,bl:.2},
  {n:'Madu',k:'Cantik',u:1,b:.03,s:1.08,w:.035,mi:[.045,.015,-.035],bl:.22},
  {n:'Pipi merona',k:'Cantik',u:1,b:.03,s:1.04,mi:[.075,-.018,.015],bl:.16},
  {n:'Embun pagi',k:'Cantik',u:1,b:.06,c:.95,s:.86,w:-.03,sh:[.0,.025,.05],hi:[.0,.02,.02],f:.05,bl:.22},
  {n:'Krem vanila',k:'Cantik',u:1,b:.04,c:.9,s:.76,w:.03,hi:[.04,.03,-.03],sh:[.05,.035,.01],f:.08},
  {n:'Bening',k:'Cantik',u:1,b:.05,c:1.14,s:1.12,w:-.018,mi:[.02,-.004,.025],bl:.14},
  {n:'Boneka',k:'Cantik',u:1,b:.06,c:1.05,s:1.2,mi:[.05,-.015,.045],hi:[.03,-.01,.03],bl:.3},
  {n:'Jam emas',k:'Warna',u:1,c:1.06,s:1.14,w:.06,hi:[.1,.045,-.06],sh:[.03,-.01,.0],bl:.2,v:.25},
  {n:'Senja ungu',k:'Warna',u:1,c:1.05,s:1.1,sh:[.09,-.03,.16],hi:[.09,.01,-.03],v:.3},
  {n:'Film laga',k:'Warna',u:1,c:1.18,s:1.06,sh:[-.09,.02,.08],mi:[.06,.01,-.05],hi:[.04,.02,-.04],v:.35},
  {n:'Zaitun',k:'Warna',u:1,c:1.03,s:.7,sh:[.01,.045,-.03],mi:[.03,.035,-.055],hi:[.03,.03,-.04],f:.05},
  {n:'Karamel',k:'Warna',u:1,c:1.07,s:.84,w:.05,sh:[.08,.02,-.04],hi:[.06,.03,-.05],v:.25},
  {n:'Es mint',k:'Warna',u:1,b:.04,c:.96,s:.8,sh:[-.03,.07,.055],hi:[-.02,.05,.03],f:.05},
  {n:'Biru malam',k:'Warna',u:1,b:-.03,c:1.14,s:.74,w:-.05,sh:[-.05,.0,.13],hi:[-.01,.01,.05],v:.45},
  {n:'Kota hujan',k:'Warna',u:1,c:1.05,s:.5,w:-.035,sh:[-.02,.03,.07],f:.05,g:.04,v:.28},
  {n:'Musim gugur',k:'Warna',u:1,c:1.09,s:1.08,w:.045,sh:[.07,.0,-.04],mi:[.055,.0,-.05],v:.22},
  {n:'Tropis',k:'Warna',u:1,b:.02,c:1.1,s:1.45,sh:[-.03,.03,.05],hi:[.04,.025,-.03]},
  {n:'Permen karet',k:'Warna',u:1,b:.04,c:1.03,s:1.14,sh:[-.03,.02,.17],hi:[.1,-.045,.06],f:.02},
  {n:'Langit fajar',k:'Warna',u:1,b:.03,c:.97,s:.98,sh:[-.02,.02,.14],hi:[.1,.03,-.04],f:.04},
  {n:'Film potret',k:'Film',u:1,b:.02,s:.95,w:.02,sh:[.01,.025,.025],mi:[.025,.005,-.015],hi:[.035,.02,-.02],f:.035,g:.045},
  {n:'Film hijau',k:'Film',u:1,c:1.07,s:.98,sh:[-.03,.055,.02],hi:[.01,.03,-.02],f:.035,g:.05},
  {n:'Film emas',k:'Film',u:1,b:.01,c:1.1,s:1.14,w:.05,sh:[.04,.01,-.03],hi:[.06,.035,-.045],g:.06,v:.22},
  {n:'Film malam',k:'Film',u:1,b:-.02,c:1.12,s:1.02,w:-.03,sh:[-.03,.045,.09],g:.07,v:.35,m:14},
  {n:'Digicam 2000',k:'Film',u:1,b:.07,c:1.32,s:1.24,w:-.035,sh:[.0,.0,.07],g:.035,v:.25,bl:.2},
  {n:'Film lawas',k:'Film',u:1,b:.02,c:.94,s:.82,sh:[.12,.0,.08],hi:[.05,.05,-.09],f:.08,g:.12,v:.3},
  {n:'Film 8 mm',k:'Film',u:1,c:1.1,s:.78,w:.07,sh:[.05,.02,-.03],f:.05,g:.09,v:.75,m:34},
  {n:'Tahun 70-an',k:'Film',u:1,c:.97,s:.86,w:.07,sh:[.09,.03,-.01],hi:[.08,.05,-.1],f:.09,g:.05,v:.18},
  {n:'Kertas perak',k:'Hitam putih',u:1,s:0,c:1.18,sh:[.025,.012,-.01],hi:[.03,.015,-.03],g:.07,v:.3},
  {n:'Abu lembut',k:'Hitam putih',u:1,s:0,b:.05,c:.92,f:.04,bl:.36},
  {n:'Kontras tegas',k:'Hitam putih',u:1,s:0,b:-.07,c:1.75,v:.2},
  {n:'Cetak biru',k:'Hitam putih',u:1,m:1,sh:[.02,.11,.3],hi:[.95,.98,1],g:.04},
  {n:'Duo jeruk',k:'Duo warna',u:1,m:1,sh:[.33,.04,.3],hi:[1,.76,.34]},
  {n:'Duo mint',k:'Duo warna',u:1,m:1,sh:[.01,.22,.28],hi:[.86,1,.84]},
  {n:'Duo anggur',k:'Duo warna',u:1,m:1,sh:[.2,.02,.37],hi:[1,.78,.88]},
  {n:'Gradien senja',k:'Duo warna',u:1,m:29,sh:[.12,.03,.36],mi:[.94,.26,.42],hi:[1,.9,.58]},
  {n:'Gradien permen',k:'Duo warna',u:1,m:29,sh:[.2,.08,.6],mi:[.98,.42,.74],hi:[.84,1,.98]},
  {n:'Gradien laut',k:'Duo warna',u:1,m:29,sh:[.02,.08,.27],mi:[.07,.53,.64],hi:[1,.97,.82]},
  {n:'Lampu neon',k:'Efek',u:1,c:1.12,v:.25,m:24},
  {n:'Tirai sore',k:'Efek',u:1,c:1.02,s:.98,w:.02,m:35},
  {n:'Prisma pelangi',k:'Efek',u:1,b:.01,c:1.02,m:25},
  {n:'Hologram',k:'Efek',u:1,c:1.05,s:.75,m:15},
  {n:'Bokeh',k:'Efek',u:1,s:1.06,w:.02,v:.2,m:26},
  {n:'Bokeh hati',k:'Efek',u:1,b:.02,s:1.05,mi:[.03,-.01,.02],m:36},
  {n:'Kilau bintang',k:'Efek',u:1,c:1.06,bl:.1,m:21},
  {n:'Salju',k:'Efek',u:1,b:.02,s:.86,w:-.03,sh:[-.01,.01,.06],m:27},
  {n:'Kaca nako',k:'Efek',u:1,c:1.04,m:30},
  {n:'Bayang prisma',k:'Efek',u:1,c:1.04,s:1.08,m:16},
  {n:'Ngebut',k:'Efek',u:1,c:1.08,s:1.1,m:31},
  {n:'Pantulan air',k:'Efek',u:1,c:1.03,m:18},
  {n:'Pop empat',k:'Efek',u:1,b:-.04,c:1.15,m:19},
  {n:'Titik koran',k:'Efek',u:1,c:1.08,s:1.08,m:17},
  {n:'Lukisan',k:'Efek',u:1,c:1.06,s:1.25,m:28},
  {n:'Ukiran',k:'Efek',u:1,c:1.15,m:22},
  {n:'3D merah biru',k:'Efek',u:1,s:.4,c:1.06,m:32},
  {n:'Kamera CCTV',k:'Efek',u:1,s:.12,c:1.15,sh:[-.02,.05,.01],hi:[-.03,.03,-.02],g:.09,v:.5,m:23},
];
const FX = (() => {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:false});
  if (!gl) return {ok:false, run:s => s};
  const vs = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 r;uniform float b,c,s,w,f,v,g,bl,amt,sm;uniform vec3 sh,mi,hi;
#define M(k) (MODE==k)
float L(vec3 x){return dot(x,vec3(.299,.587,.114));}
float R(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 S(vec2 p){return texture2D(t,clamp(p,.001,.999)).rgb;}
vec3 scr(vec3 a,vec3 e){return 1.-(1.-clamp(a,0.,1.))*(1.-e);}
vec3 hue(float h){return clamp(.5+.62*cos(6.2832*(h+vec3(0.,.67,.33))),0.,1.);}
vec3 blur(vec2 p,float d){vec3 a=vec3(0.);for(int i=0;i<16;i++){float k=float(i);float q=k*2.39996;a+=S(p+vec2(cos(q),sin(q))*sqrt((k+.5)/16.)*d*vec2(r.y/r.x,1.));}return a/16.;}
vec3 soft(vec2 p){vec3 o=S(p);if(sm<.01)return o;vec3 a=o;float n=1.;for(int i=0;i<20;i++){float k=float(i);float q=k*2.39996;vec3 e=S(p+vec2(cos(q),sin(q))*sqrt((k+.5)/20.)*.016*vec2(r.y/r.x,1.));float z=exp(-dot(e-o,e-o)*90.);a+=e*z;n+=z;}return mix(o,a/n,sm);}
void main(){vec2 p=u;vec2 q=u-.5;float as=r.x/r.y;
if(M(2)){vec2 n=vec2(floor(64.*as),64.);p=(floor(u*n)+.5)/n;}
if(M(4))p.x=.5-abs(u.x-.5);
if(M(5)){float d=length(q*vec2(as,1.));p=.5+q*(.55+d*d*1.1);}
if(M(9)){vec2 k=q*vec2(as,1.);float a=atan(k.y,k.x),d=length(k);float z=1.04720;a=abs(mod(a,z)-z*.5)+1.0472;p=.5+vec2(cos(a),sin(a))*d*vec2(1./as,1.)*.9;}
if(M(18)){if(u.y<.34){float k=.34-u.y;p.y=.34+k*1.05;p.x+=sin(k*150.)*.012*(.3+k*2.4);}}
if(M(19))p=fract(u*2.);
if(M(23)){float d=length(q);p=.5+q*(.92+d*d*.3);}
if(M(30)){float k=u.x*as*13.,e=fract(k)-.5;p.x=u.x+(e*.9-e*e*e*5.2)*.07/as;}
if(M(8))p.x+=sin(u.y*42.)*.0022+(R(vec2(floor(u.y*90.),3.))-.5)*.004;
vec3 o=soft(u),x=soft(p);
if(M(8)){x.r=S(p+vec2(.007,0.)).r;x.b=S(p-vec2(.007,0.)).b;}
if(M(3)){float k=step(.8,R(vec2(floor(u.y*22.),7.)))*.05;x=vec3(S(p+vec2(.014+k,0.)).r,S(p+vec2(k,0.)).g,S(p+vec2(k-.014,0.)).b);}
if(M(16)){float d=length(q*vec2(as,1.)),k=smoothstep(.16,.75,d);x.r=S(.5+q*(1.-.07*k)).r;x.b=S(.5+q*(1.+.07*k)).b;vec2 e=q/max(length(q),.001);x=mix(x,max(S(p-e*.1),S(p-e*.17)*.9),k*.55);}
if(M(31)){vec3 a=vec3(0.);float d=length(q*vec2(as,1.)),k=smoothstep(.2,.72,d)*.26;for(int i=0;i<16;i++)a+=S(.5+q*(1.-k*(float(i)+R(u*91.))/16.));x=mix(x,a/16.,smoothstep(.18,.34,d));}
if(M(32)){x.r=dot(S(p+vec2(.012,0.)),vec3(.5,.4,.1));vec3 e=S(p-vec2(.012,0.));x.gb=mix(vec2(L(e)),e.gb,.55);}
if(M(28)){vec2 e=vec2(1./as,1.)*.0042;float best=9.;for(int j=0;j<4;j++){vec2 z=vec2(j==0||j==2?-1.:1.,j<2?-1.:1.);vec3 a=vec3(0.),a2=vec3(0.);for(int i=0;i<9;i++){float k=float(i);vec2 o2=vec2(mod(k,3.),floor(k/3.));vec3 y=S(p+z*o2*e);a+=y;a2+=y*y;}a/=9.;float q2=dot(a2/9.-a*a,vec3(1.));if(q2<best){best=q2;x=a;}}}
if(bl>.001){vec3 e=blur(p,.034);x=mix(x,1.-(1.-x)*(1.-e*e),bl);}
if(M(11)||M(13)){vec3 e=blur(p,M(13)?.055:.03);float k=M(13)?.6:.28;x=mix(x,1.-(1.-x)*(1.-e*e),k);}
x=(x-.5)*c+.5+b;x.r+=w;x.b-=w;float l=L(x);x=mix(vec3(l),x,s);l=clamp(l,0.,1.);
if(M(1))x=mix(sh,hi,smoothstep(.05,.92,l));
else if(M(29)){float k=smoothstep(.04,.94,l);x=k<.5?mix(sh,mi,k*2.):mix(mi,hi,k*2.-1.);}
else x+=sh*(1.-l)+mi*4.*l*(1.-l)+hi*l;
if(M(7)){x=l<.25?mix(vec3(.04,0.,.25),vec3(.45,0.,.6),l*4.):l<.5?mix(vec3(.45,0.,.6),vec3(.95,.2,.2),(l-.25)*4.):l<.75?mix(vec3(.95,.2,.2),vec3(1.,.8,.1),(l-.5)*4.):mix(vec3(1.,.8,.1),vec3(1.),(l-.75)*4.);}
if(M(6)||M(10)){vec2 e=vec2(1./r.y)*r.y/420.;e.x/=as;float gx=L(S(p+vec2(e.x,0.)))-L(S(p-vec2(e.x,0.))),gy=L(S(p+vec2(0.,e.y)))-L(S(p-vec2(0.,e.y)));float ed=length(vec2(gx,gy));
 if(M(10)){float k=smoothstep(.03,.2,ed);float ht=step(.5,fract((u.x*as+u.y)*70.))*step(l,.38)*.35;x=mix(vec3(.99,.97,.93),vec3(.16,.13,.2),clamp(k+ht,0.,1.));}
 else{x=floor(x*5.+.5)/5.;vec2 h=mat2(.8,-.6,.6,.8)*(u*vec2(as,1.))*75.;float d=length(fract(h)-.5);x*=1.-.35*step(d,(.62-l)*.75);x=mix(x,vec3(.06),smoothstep(.12,.25,ed));}}
if(M(14)){vec3 e=blur(p,.05);x=scr(x,vec3(.95,.2,.08)*smoothstep(.5,.95,L(e))*(1.-l*.75)*.75);}
if(M(15)){float k=u.x*as*.7+u.y*1.05+l*.45;vec3 e=hue(k);x=mix(scr(x,e*.34),x*(.7+e*.5),.4);x=scr(x,vec3(.55)*pow(max(0.,sin(k*12.6)),14.)*.45);}
if(M(17)){vec3 y=clamp(x,0.,1.);vec2 z=u*vec2(as,1.)*88.;for(int i=0;i<3;i++){float a=i==0?.26:i==1?1.31:.0,k=i==0?y.r:i==1?y.g:y.b;vec2 h=mat2(cos(a),-sin(a),sin(a),cos(a))*z;float d=length(fract(h)-.5),e=sqrt(1.-k)*.72;float n=smoothstep(e+.09,e-.09,d)*step(.03,1.-k);if(i==0)x.r=1.-n;else if(i==1)x.g=1.-n;else x.b=1.-n;}x=x*vec3(.98,.95,.88)+vec3(.02,.03,.08);}
if(M(18)&&u.y<.34){float k=.34-u.y;x=mix(x*vec3(.62,.8,.95),vec3(.1,.35,.55),.18+k*.7);x+=.16*smoothstep(.93,1.,sin(k*150.+sin(u.x*21.)*2.));}
if(M(19)){vec2 z=floor(u*2.);float k=z.x+z.y*2.;vec3 A=k<.5?vec3(.14,.27,.84):k<1.5?vec3(.55,.05,.4):k<2.5?vec3(.05,.35,.35):vec3(.36,.05,.5),B=k<.5?vec3(.96,.56,.7):k<1.5?vec3(1.,.5,.12):k<2.5?vec3(.98,.3,.35):vec3(.1,.72,.75),C=k<.5?vec3(1.,.93,.55):k<1.5?vec3(.98,.95,.75):k<2.5?vec3(1.,.86,.5):vec3(1.,.8,.92);x=mix(mix(A,B,smoothstep(.36,.42,l)),C,smoothstep(.72,.78,l));vec2 e=abs(fract(u*2.)-.5);x=mix(x,vec3(1.),step(.494,max(e.x,e.y)));}
if(M(21)){vec3 a=vec3(0.);for(int j=0;j<4;j++){vec2 z=j==0?vec2(1.,0.):j==1?vec2(-1.,0.):j==2?vec2(0.,1.):vec2(0.,-1.);for(int i=1;i<13;i++){float k=float(i);vec3 y=S(p+z*vec2(1./as,1.)*k*.0085);a+=vec3(max(L(y)-.93,0.))*12.*exp(-k*.26);}}x=scr(x,clamp(a*vec3(1.,.95,.84)*.5,0.,.85));vec2 z=u*vec2(as,1.)*6.,h=floor(z),e=fract(z)-.5-(vec2(R(h),R(h+7.))-.5)*.6;float k=R(h+3.),t2=step(.72,k)*smoothstep(.2,.52,length(q));x=scr(x,vec3(1.,.97,.88)*t2*clamp(.012/(abs(e.x)*abs(e.y)*60.+.01)*smoothstep(.34*k,0.,length(e)),0.,1.));}
if(M(22)){float y=(u.y+.02*sin(u.x*as*9.)+.03*sin(u.x*as*3.+1.)-l*.016)*92.,d=abs(fract(y)-.5)*2.;float k=smoothstep(.12,-.12,d-(1.-l)*1.02);float y2=(u.x*as+u.y*.6)*80.,d2=abs(fract(y2)-.5)*2.;k=max(k,smoothstep(.14,-.14,d2-(.42-l)*2.));x=mix(vec3(.95,.95,.86),vec3(.05,.27,.24),k);}
if(M(23)){x*=.86+.14*sin(u.y*560.);x+=.05*step(.985,R(vec2(floor(u.y*140.),5.)));}
if(M(24)){float k=smoothstep(.18,.82,u.x+(l-.5)*.12);vec3 e=mix(vec3(1.,.12,.55),vec3(.08,.5,1.),k);x=mix(x*vec3(.5,.42,.7),l*e*1.55+pow(l,3.)*.55,.8)+vec3(.05,.0,.1)*(1.-l);}
if(M(25)){float k=(u.x*as*.82+u.y*.62-.42)/.3;float e=smoothstep(0.,.18,k)*smoothstep(1.,.8,k);x=scr(x,hue(.02+k*.78)*e*.5);k=(u.x*as*.82+u.y*.62-1.02)/.12;e=smoothstep(0.,.3,k)*smoothstep(1.,.7,k);x=scr(x,hue(.02+k*.78)*e*.3);}
if(M(26)||M(36)){float far=smoothstep(.2,.62,length(q*vec2(1.,.95)));for(int j=0;j<3;j++){float n=3.4+float(j)*2.3;vec2 z=u*vec2(as,1.)*n+float(j)*3.7,h=floor(z),e=fract(z)-.5-(vec2(R(h+1.),R(h+9.))-.5)*.42;float k=R(h+4.),rd=.17+.13*k,d;if(M(36)){vec2 y=vec2(abs(e.x),e.y+.02)/rd;y.y-=sqrt(max(abs(y.x),.0001))*.62;d=length(y)*rd*1.02;}else d=length(e);float o2=smoothstep(rd,rd-.025,d)*(.55+.45*smoothstep(rd*.5,rd,d));vec3 y=M(36)?mix(vec3(1.,.35,.5),vec3(1.,.72,.8),R(h+6.)):mix(vec3(1.,.72,.35),mix(vec3(1.,.5,.62),vec3(.55,.75,1.),step(.6,R(h+2.))),step(.45,R(h+6.)));x=scr(x,y*o2*step(.42,k)*far*(.9-float(j)*.14));}}
if(M(27)){for(int j=0;j<4;j++){float n=5.+float(j)*5.;vec2 z=u*vec2(as,1.)*n+float(j)*1.7,h=floor(z),e=fract(z)-.5-(vec2(R(h+1.),R(h+9.))-.5)*.6;float rd=(.05+.1*R(h+5.));x=scr(x,vec3(.95,.98,1.)*smoothstep(rd,rd*.25,length(e))*step(.35,R(h+4.))*.92);}}
if(M(30)){float e=fract(u.x*as*13.);x*=.86+.24*smoothstep(0.,.4,e)*smoothstep(1.,.75,e);x+=.09*smoothstep(.06,0.,abs(e-.22));}
if(M(34)){float k=R(vec2(floor(u.x*as*240.),1.));x+=.2*step(.991,k)*step(.3,R(vec2(floor(u.y*7.),k)));vec2 z=u*vec2(as,1.)*17.,h=floor(z);float d=length((fract(z)-.5-(vec2(R(h),R(h+3.))-.5)*.7)*vec2(1.,1.+R(h+2.)));x=mix(x,vec3(.09,.06,.04),step(.93,R(h+5.))*smoothstep(.09,.05,d));vec2 e=abs(q)-vec2(.455,.45);float o2=length(max(e,0.))+min(max(e.x,e.y),0.);x*=1.-smoothstep(-.005,.03,o2-.0);}
if(M(35)){float k=(u.y+u.x*as*.3)*8.5,e=abs(fract(k)-.5)*2.,n=smoothstep(.16,.44,e)*smoothstep(-.1,.18,u.x*as*.9+.1-abs(u.y-.52)*.25);float j=smoothstep(.028,.05,abs(u.x*as-.1*u.y-.62*as));n*=j;x=mix(x*vec3(.66,.6,.7),scr(x*1.08,vec3(.24,.13,.01)),n);}
if(M(8))x*=.92+.08*sin(u.y*700.);
if(M(12)){float k=smoothstep(.75,0.,distance(u,vec2(1.02,.8)));float j=smoothstep(.5,0.,distance(u,vec2(-.05,.1)));x=1.-(1.-clamp(x,0.,1.))*(1.-vec3(1.,.42,.12)*k*.85)*(1.-vec3(.95,.15,.35)*j*.6);}
x=mix(x,vec3(.93,.9,.88),f)+f*.25*(1.-l);
x*=1.-v*smoothstep(.35,.85,length(q)*1.15);
x+=(R(floor(u*vec2(as,1.)*520.))-.5)*g*2.;
gl_FragColor=vec4(clamp(mix(o,x,amt),0.,1.),1.);}`;
  // Satu program kecil per efek, dibuat saat pertama dipakai, supaya HP tidak menghitung efek yang tidak terpakai.
  const names = 'r b c s w f v g bl amt sm sh mi hi'.split(' '), progs = {};
  const sh1 = (k,src) => { const o = gl.createShader(k); gl.shaderSource(o,src); gl.compileShader(o); if (!gl.getShaderParameter(o,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const V = sh1(gl.VERTEX_SHADER,vs);
  const prog = m => { if (m in progs) return progs[m];
    const P = gl.createProgram(); gl.attachShader(P,V); gl.attachShader(P,sh1(gl.FRAGMENT_SHADER,'#define MODE '+m+'\n'+fs)); gl.bindAttribLocation(P,0,'p'); gl.linkProgram(P);
    if (!gl.getProgramParameter(P,gl.LINK_STATUS)) return progs[m] = null;
    const U = {P}; for (const k of names) U[k] = gl.getUniformLocation(P,k); return progs[m] = U; };
  if (!prog(0)) return {ok:false, run:s => s};
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for (const [a,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,a,v);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  const D = {b:0,c:1,s:1,w:0,f:0,v:0,g:0,bl:0};
  // Hasil ada di kanvas bersama: salin segera setelah run().
  return {ok:true, run(src, F, amt=1, sm=0) {
    if (cv.width !== src.width || cv.height !== src.height) { cv.width = src.width; cv.height = src.height; }
    gl.viewport(0,0,cv.width,cv.height);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    const U = prog(F.m|0) || prog(0); gl.useProgram(U.P);
    for (const k in D) gl.uniform1f(U[k], F[k] ?? D[k]);
    gl.uniform2f(U.r,cv.width,cv.height); gl.uniform1f(U.amt,amt); gl.uniform1f(U.sm,sm);
    gl.uniform3fv(U.sh,F.sh||[0,0,0]); gl.uniform3fv(U.hi,F.hi||[0,0,0]); gl.uniform3fv(U.mi,F.mi||[0,0,0]);
    gl.drawArrays(gl.TRIANGLES,0,3); return cv;
  }};
})();

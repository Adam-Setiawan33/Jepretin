// Foto berdua jarak jauh.
// Perkenalan lewat server PeerJS, setelah itu video dan foto mengalir langsung antar-perangkat (WebRTC).
// Kalau jalur langsung diblokir jaringan, otomatis pindah ke jalur cadangan (TURN).
const Duo = {
  peer:null, conn:null, call:null, role:null, code:'', stream:null, video:null, on:{},
  active:false,            // sudah pernah tersambung dan ruangnya belum ditutup
  via:'', rtt:0, offset:0, // jalur yang dipakai, jeda jaringan, selisih jam dengan teman
  _t:{}, _n:0, _rn:0,

  // ---- Bahan ----
  lib(){ return window.Peer ? Promise.resolve() : (this._lib ??= new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='peerjs.min.js'; s.onload=ok; s.onerror=()=>{ this._lib=null; s.remove(); no(Error('lib')) }; document.head.append(s) })) },
  acak(n){ const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(n))].map(v=>a[v%a.length]).join('') },
  newCode(){ return this.acak(6) },
  timer(k,f,ms){ clearTimeout(this._t[k]); this._t[k]=f?setTimeout(f,ms):0 },

  // ---- Daftar server ----
  async servers(){
    const C=window.JEPRETIN||{}, out={stun:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}], turn:[]};
    if(C.iceServers) return {stun:[],turn:[{nama:'uji',ice:C.iceServers}]};
    if(C.turnUrl) try{
      const c=new AbortController(), t=setTimeout(()=>c.abort(),6000), r=await fetch(C.turnUrl,{signal:c.signal}); clearTimeout(t);
      const j=await r.json(), l=(Array.isArray(j)?j:[].concat(j.iceServers||[])).filter(s=>s&&s.urls);
      if(r.ok&&l.length) out.turn.push({nama:'milikmu',ice:l});
    }catch{}
    // Server umum Open Relay: kata sandinya memang diumumkan untuk dipakai bebas, berlaku sementara
    if(crypto.subtle) try{
      const u=String(Math.floor(Date.now()/1000)+6*3600), e=new TextEncoder(), k=await crypto.subtle.importKey('raw',e.encode('openrelayprojectsecret'),{name:'HMAC',hash:'SHA-1'},false,['sign']);
      const credential=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',k,e.encode(u))))), h='staticauth.openrelay.metered.ca';
      out.turn.push({nama:'umum 1',ice:[{urls:[`turn:${h}:80`,`turn:${h}:443?transport=tcp`,`turns:${h}:443?transport=tcp`],username:u,credential}]});
    }catch{}
    out.turn.push({nama:'umum 2',ice:[{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]});
    return out;
  },
  // Percobaan ganjil dipaksa lewat jalur cadangan, percobaan genap memakai semua jalur
  rute(n){
    const own=this.ice.turn[0]?.nama==='milikmu', turn=(own?this.ice.turn.slice(0,1+(n>1)):this.ice.turn).flatMap(t=>t.ice);
    this.peer.options.config={iceServers:[...this.ice.stun,...turn],iceTransportPolicy:(n%2||window.JEPRETIN?.paksaCadangan)&&turn.length?'relay':'all',sdpSemantics:'unified-plan'};
  },

  // ---- Membuka ruang ----
  async open(role,code,stream,lanjut=false){
    this.close(); this.role=role; this.code=code; this.stream=stream; const me=this.sid=this.acak(10);
    await this.lib(); this.ice=await this.servers(); if(this.sid!==me) return;
    this._boot=0; this._lanjut=lanjut; this.boot();
  },
  boot(){
    const host=this.role==='host', p=this.peer=host?new Peer('jepretin-id-'+this.code,window.PEER_OPTS):new Peer(window.PEER_OPTS), kini=()=>p===this.peer; this.rute(0); // server cadangan harus siap di kedua sisi sejak awal
    const ulang=()=>{ if(!kini()) return; this.peer=null; p.destroy(); if(++this._boot>5) return this.on.error?.('jaringan'); this.on.step?.('perkenalan'); this.timer('boot',()=>this.boot(),Math.min(8000,1200*this._boot)) };
    this.timer('open',()=>{ if(kini()&&!p.open) ulang() },12000);
    let pernah=false;
    p.on('open',()=>{ if(!kini()) return; pernah=true; this.timer('open'); this._boot=0; if(host){ if(!this.conn) this.on.open?.(this.code) } else if(!this.conn&&!this._t.dial) this.dial(0) });
    p.on('disconnected',()=>{ if(!kini()||p.destroyed) return; if(!pernah) return setTimeout(ulang,50); this.timer('sinyal',()=>{ if(kini()&&!p.destroyed&&p.disconnected) p.reconnect() },1500) });
    p.on('error',e=>{ if(!kini()) return;
      if(e.type==='peer-unavailable') return this.tiada();
      if(e.type==='unavailable-id'){ if(this.active||this._lanjut) return ulang(); return this.on.error?.('unavailable-id') }
      if(e.type==='browser-incompatible') return this.on.error?.('browser');
      setTimeout(()=>{ if(p.destroyed&&!this.conn) ulang() },50); // PeerJS baru menutup diri setelah melapor
    });
    if(!host) return;
    p.on('connection',c=>c.on('open',()=>{ if(!kini()) return c.close(); const sid=String(c.metadata?.sid||'');
      if(this.conn?.open&&sid!==this.psid&&Date.now()-this._seen<9000){ c.send({t:'full'}); return setTimeout(()=>c.close(),800) }
      this.masuk(c,sid) }));
    p.on('call',async c=>{ const sid=String(c.metadata?.sid||''); for(let i=0;i<40&&this.psid!==sid;i++) await new Promise(r=>setTimeout(r,100));
      if(!kini()||this.psid!==sid||!this.conn) return c.close(); this.rute(0); c.answer(this.kirim()); this.media(c) });
  },

  // ---- Tamu menelepon tuan rumah ----
  dial(n){
    if(this.role!=='guest'||this.conn) return; this._n=n; const p=this.peer; this._try?.close(); this._try=null;
    if(!p||p.destroyed) return;
    if(!p.open){ if(p.disconnected) p.reconnect(); return this.timer('dial',()=>this.dial(n),1500) }
    if(this.active?Date.now()>this._batas:n>=6){ this.timer('dial'); return this.active?this.habis():this.on.error?.('buntu') }
    this.on.step?.(this.active?'lagi':n%2?'cadangan':'langsung');
    this.rute(n); const c=this._try=p.connect('jepretin-id-'+this.code,{reliable:true,metadata:{sid:this.sid}}); if(!c) return this.timer('dial',()=>this.dial(n),1500);
    c.on('open',()=>{ if(this._try!==c) return c.close(); this._try=null; this.timer('dial'); this.masuk(c,'') });
    this.timer('dial',()=>this.dial(n+1),n%2?14000:9000);
  },
  tiada(){ // kode belum dikenal server: bisa jadi tuan rumah sedang menyambung ulang
    if(this.conn) return; this._sepi=(this._sepi||0)+1;
    if(!this.active&&this._sepi>3){ this.timer('dial'); return this.on.error?.('peer-unavailable') }
    this.timer('dial',()=>this.dial(this._n),2500);
  },

  // ---- Tersambung ----
  masuk(c,sid){
    const lama=this.conn, lagi=this.active&&(this.role==='guest'||sid===this.psid);
    this.conn=c; if(lama&&lama!==c) lama.close(); if(this.role==='host') this.psid=sid;
    this.active=true; this._lanjut=true; this._sepi=0; this._seen=Date.now(); this._best=1e9; this.timer('batas'); this.timer('dial');
    c.on('data',d=>{ if(c===this.conn&&d&&typeof d==='object') this.terima(d) });
    c.on('close',()=>{ if(c===this.conn) this.putus() });
    clearInterval(this._beat); this._beat=setInterval(()=>this.denyut(),2000); this.denyut();
    if(this.role==='guest') this.dering(0);
    this.on.join?.(lagi);
  },
  terima(d){
    this._seen=Date.now();
    if(d.t==='ping') return this.send({t:'pong',k:d.k,n:Date.now()});
    if(d.t==='pong'){ const r=Date.now()-d.k; if(!(r>=0&&r<2e4&&isFinite(d.n))) return; this.rtt=r; if(r<=this._best*1.15){ this._best=Math.min(r,this._best); this.offset=d.n-(d.k+r/2) } return }
    if(d.t==='bye') return this.habis();
    if(d.t==='recall'){ if(this.role==='guest') this.dering(this._rn+1); return }
    this.on.data?.(d);
  },
  denyut(){
    if(!this.conn) return; if(Date.now()-this._seen>9000) return this.putus();
    this.send({t:'ping',k:Date.now()}); this.jalur();
  },
  putus(){
    const c=this.conn; if(!c) return; this.conn=null; c.close(); this.drop(); clearInterval(this._beat); this.via='';
    this._batas=Date.now()+120000; this.on.lost?.(); this.timer('batas',()=>this.habis(),120000);
    if(this.role==='guest') this.timer('dial',()=>this.dial(0),400);
  },
  habis(){ if(!this.active) return; this.close(true); this.on.gone?.() },

  // ---- Video ----
  kirim(){ // kamera mati pun tetap butuh aliran supaya bisa dinyalakan lagi nanti
    if(this.stream?.getVideoTracks().some(t=>t.readyState==='live')) return this.stream;
    const c=document.createElement('canvas'); c.width=64; c.height=48; c.getContext('2d').fillRect(0,0,64,48); return c.captureStream(1);
  },
  dering(n){
    if(this.role!=='guest'||!this.conn||!this.peer) return; this._rn=n; this.drop();
    if(n>=10) return; if(!this.peer.open){ this.peer.disconnected&&this.peer.reconnect(); return this.timer('dering',()=>this.dering(n),2000) }
    this.rute(n); const c=this.peer.call('jepretin-id-'+this.code,this.kirim(),{metadata:{sid:this.sid}}); if(!c) return this.timer('dering',()=>this.dering(n),2000);
    this.media(c); this.timer('dering',()=>{ if(!this.ready) this.dering(n+1) },12000);
  },
  media(c){
    if(this.call&&this.call!==c){ const o=this.call; this.call=null; o.close() } this.call=c; const kini=()=>c===this.call;
    const rusak=()=>{ if(!kini()||!this.conn) return; this.role==='guest'?this.dering(this._rn+1):this.send({t:'recall'}) };
    c.on('stream',s=>{ if(kini()&&this.video?.srcObject!==s){ this.lepas(); this.video=Duo.layar(s); this.setel() } });
    c.on('close',()=>{ if(kini()){ this.call=null; this.lepas(); if(this.role==='guest'&&this.conn) this.timer('dering',()=>this.dering(this._rn+1),1200) } });
    c.peerConnection?.addEventListener('iceconnectionstatechange',()=>{ const s=c.peerConnection?.iceConnectionState; if(s==='failed') rusak(); else if(s==='disconnected') this.timer('goyah',()=>{ if(c.peerConnection?.iceConnectionState==='disconnected') rusak() },5000) });
  },
  // Video harus menempel di halaman: iPhone menghentikan video yang lepas
  layar(s){ const v=document.createElement('video'); v.muted=v.playsInline=v.autoplay=true; v.setAttribute('playsinline',''); v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none'; v.srcObject=s; document.body.append(v); v.play().catch(()=>{}); return v },
  lepas(){ if(this.video){ this.video.srcObject=null; this.video.remove(); this.video=null } },
  get ready(){ return !!(this.video&&this.video.videoWidth) },
  // Pratinjau cukup kecil, karena foto aslinya dikirim terpisah
  setel(){ const s=this.call?.peerConnection?.getSenders().find(x=>x.track?.kind==='video'); if(!s) return; const p=s.getParameters(), w=s.track.getSettings?.().width||1280; if(!p.encodings?.length) return;
    Object.assign(p.encodings[0],{maxBitrate:this.via==='cadangan'?350000:700000,maxFramerate:24,scaleResolutionDownBy:Math.max(1,w/640)}); s.setParameters(p).catch(()=>{}) },
  swap(stream){ this.stream=stream; const s=this.call?.peerConnection?.getSenders()[0]; s?.replaceTrack(stream.getVideoTracks()[0]).then(()=>this.setel()).catch(()=>{}) },
  async jalur(){
    const pc=this.conn?.peerConnection; if(!pc) return; try{ const r=await pc.getStats(); let pair; r.forEach(x=>{ if(x.type==='transport'&&x.selectedCandidatePairId) pair=r.get(x.selectedCandidatePairId) }); r.forEach(x=>{ if(!pair&&x.type==='candidate-pair'&&x.state==='succeeded'&&(x.nominated||x.selected)) pair=x });
      if(!pair||!this.conn) return; const v=[pair.localCandidateId,pair.remoteCandidateId].some(i=>r.get(i)?.candidateType==='relay')?'cadangan':'langsung'; if(v!==this.via){ this.via=v; this.setel(); this.on.status?.() } }catch{}
  },

  // ---- Umum ----
  send(d){ if(!this.conn?.open) return false; try{ this.conn.send(d); return true }catch{ return false } },
  jeda(){ return Math.min(1500,Math.max(500,this.rtt*1.5+250)) },     // waktu bagi pesan "mulai" untuk sampai
  keJamku(t){ return t-this.offset },                                  // jam teman ke jam perangkat ini
  drop(){ const c=this.call; this.call=null; c?.close(); this.lepas(); this.timer('dering'); this.timer('goyah') },
  close(diam){
    const p=this.peer, c=this.conn; if(c&&!diam) this.send({t:'bye'}); this.peer=null; this.conn=null; this.active=false; this.sid=this.psid=null; this.via=''; this.rtt=this.offset=0; this._sepi=0;
    clearInterval(this._beat); for(const k in this._t) this.timer(k); this._try?.close(); this._try=null; this.drop(); this.role=null; if(p) setTimeout(()=>p.destroy(),c&&!diam?300:0);
  },

  // ---- Tes sambungan: benar-benar mengirim data bolak-balik lewat tiap jalur ----
  async tes(lapor){
    await this.lib().catch(()=>{}); const S=await this.servers(), hasil={};
    const janji=(f,ms)=>new Promise(r=>{ const t=setTimeout(()=>r(false),ms); f(v=>{ clearTimeout(t); r(v) }) });
    const cek=(k,v)=>{ hasil[k]=v; lapor?.({...hasil}) };
    const sinyal=!window.Peer?false:janji(r=>{ const p=new Peer(window.PEER_OPTS); p.on('open',()=>{ r(true); p.destroy() }); p.on('error',()=>{ r(false); p.destroy() }) },10000);
    const lewat=ice=>{ const a=new RTCPeerConnection({iceServers:ice,iceTransportPolicy:'relay'}), b=new RTCPeerConnection({iceServers:ice,iceTransportPolicy:'relay'});
      return janji(async r=>{ a.onicecandidate=e=>e.candidate&&b.addIceCandidate(e.candidate).catch(()=>{}); b.onicecandidate=e=>e.candidate&&a.addIceCandidate(e.candidate).catch(()=>{});
        const d=a.createDataChannel('tes'); d.onopen=()=>d.send('halo'); d.onmessage=()=>r(true); b.ondatachannel=e=>{ e.channel.onmessage=()=>e.channel.send('ok') };
        try{ await a.setLocalDescription(); await b.setRemoteDescription(a.localDescription); await b.setLocalDescription(); await a.setRemoteDescription(b.localDescription) }catch{ r(false) } },12000).finally(()=>{ a.close(); b.close() }) };
    await Promise.all([Promise.resolve(sinyal).then(v=>cek('perkenalan',v)),...S.turn.map(t=>lewat(t.ice).then(v=>cek(t.nama,v)))]);
    return hasil;
  },
};
addEventListener('pagehide',()=>{ Duo.conn?.close(); Duo.peer?.destroy() });
// Begitu internet kembali atau halaman dibuka lagi, langsung coba sambung tanpa menunggu giliran
for(const [t,e] of [[window,'online'],[document,'visibilitychange']]) t.addEventListener(e,()=>{ if(!document.hidden&&Duo.active&&!Duo.conn&&Duo.role==='guest') Duo.timer('dial',()=>Duo.dial(0),300) });

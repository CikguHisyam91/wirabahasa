/* ================== UTILITI ================== */
const $=function(id){return document.getElementById(id)};
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
const UKEY="wbk_users";
function loadUsers(){try{return JSON.parse(localStorage.getItem(UKEY))||{}}catch(e){return {}}}
function saveUsers(u){try{localStorage.setItem(UKEY,JSON.stringify(u))}catch(e){}}
let user=null;
function show(id){
 document.querySelectorAll(".screen").forEach(function(s){s.classList.remove("on")});$(id).classList.add("on");
 if(id==="gameScr"&&typeof SC!=="undefined"&&SC)setTimeout(function(){SC.scale.getParentBounds();SC.scale.refresh()},30);
}

/* ================== BUNYI ================== */
let AC=null;
function snd(f,d,type,v){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type||"square";o.frequency.value=f;g.gain.value=v||0.04;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+d);o.frequency.exponentialRampToValueAtTime(Math.max(40,f*0.5),AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}

/* ================== AKAUN (nama pengguna sahaja, tanpa PIN) ================== */
$("tabLogin").onclick=function(){$("tabLogin").classList.add("on");$("tabReg").classList.remove("on");$("fLogin").style.display="";$("fReg").style.display="none";$("aMsg").textContent=""};
$("tabReg").onclick=function(){$("tabReg").classList.add("on");$("tabLogin").classList.remove("on");$("fReg").style.display="";$("fLogin").style.display="none";$("aMsg").textContent=""};
$("bReg").onclick=function(){
 const n=$("rN").value.trim(),u=$("rU").value.trim().toLowerCase(),t=+$("rT").value,k=$("rK").value.trim();
 if(!n||!u||!k){$("aMsg").textContent="Sila isi semua maklumat.";return}
 if(!/^[a-z0-9_]{3,20}$/.test(u)){$("aMsg").textContent="Nama pengguna: 3-20 huruf kecil/nombor tanpa jarak.";return}
 const us=loadUsers(); if(us[u]){$("aMsg").textContent="Nama pengguna sudah digunakan.";return}
 us[u]={nama:n,tahun:t,kelas:k,best:0,lv:1}; saveUsers(us); login(u);
};
$("bLogin").onclick=function(){
 const u=$("lU").value.trim().toLowerCase(),us=loadUsers();
 if(!us[u]){$("aMsg").textContent="Nama pengguna tidak dijumpai. Daftar dahulu.";return}
 login(u);
};
$("lU").addEventListener("keydown",function(e){if(e.key==="Enter")$("bLogin").click()});
function login(u){user=u;try{localStorage.setItem("wbk_cur",u)}catch(e){}menu()}
$("bOut").onclick=function(){user=null;try{localStorage.removeItem("wbk_cur")}catch(e){}show("authScr")};
function U(){return loadUsers()[user]}
function saveProg(score,lv){if(G&&G.demo)return;const us=loadUsers();const me=us[user];if(!me)return;if(score>me.best)me.best=score;if(lv>me.lv)me.lv=lv;saveUsers(us)}
function menu(){
 const me=U(); if(!me){show("authScr");return}
 $("hello").textContent="Selamat datang, "+me.nama+"! 👋";
 $("helloSub").textContent="Tahun "+me.tahun+" "+me.kelas;
 $("sBest").textContent=me.best; $("sLv").textContent=me.lv;
 $("bCont").textContent="SAMBUNG TAHAP "+me.lv; $("bCont").style.display=me.lv>1?"":"none";
 const us=loadUsers(); const arr=Object.keys(us).map(function(k){return us[k]}).sort(function(a,b){return b.best-a.best}).slice(0,10);
 $("lbList").innerHTML=arr.map(function(x,i){return '<div class="lbr"><span>'+(["🥇","🥈","🥉"][i]||(i+1)+".")+" "+esc(x.nama)+" ("+x.tahun+" "+esc(x.kelas)+')</span><b>'+x.best+'</b></div>'}).join("")||"<div class='lbr'>Belum ada rekod</div>";
 show("menuScr");
}
$("bPlay").onclick=function(){startGame(1)};
$("bCont").onclick=function(){startGame(U().lv)};
$("bDemo").onclick=function(){startDemo()};
$("bDemoA").onclick=function(){startDemo()};

/* ================== POTRET ================== */
/* Tambah nama fail selepas aset dijana (cth: potWira:"potret/wira.png"). Kosong = guna emoji. */
const POTRET={};
const POT_EMOJI={potWira:"🦸",potCikgu:"👩‍🏫"};
function isiPotret(el,k){if(!el)return;if(POTRET[k]){el.innerHTML="";const im=document.createElement("img");im.src="assets/"+POTRET[k];im.alt="";im.onerror=function(){el.textContent=POT_EMOJI[k]||""};el.appendChild(im)}else el.textContent=POT_EMOJI[k]||""}
function isiSemuaPotret(){document.querySelectorAll(".potret").forEach(function(el){isiPotret(el,el.dataset.k)})}

/* ================== KAWALAN (papan kekunci & sentuh) ================== */
const keys={};
const KM={ArrowLeft:"L",a:"L",A:"L",ArrowRight:"R",d:"R",D:"R",ArrowUp:"U",w:"U",W:"U",ArrowDown:"D",s:"D",S:"D"," ":"J",k:"J",K:"J",z:"J",Z:"J",j:"F",J:"F",x:"F",X:"F",c:"B",C:"B"};
addEventListener("keydown",function(e){
 if(G&&G.demo&&!G.over&&G.demoT>0.5){endDemo();return}
 if(G&&G.cine&&$("gameScr").classList.contains("on")){if(e.key==="Escape")tamatCine();else if(!e.repeat)lanjutCine();e.preventDefault();return}
 if(!$("gameScr").classList.contains("on"))return;
 const k=KM[e.key];if(k){keys[k]=true;e.preventDefault()}
 if(e.key==="p"||e.key==="Escape")togglePause();
});
addEventListener("keyup",function(e){const k=KM[e.key];if(k)keys[k]=false});
$("cvWrap").addEventListener("pointerdown",function(){if(G&&G.demo&&!G.over&&G.demoT>0.5)endDemo();else if(G&&G.cine)lanjutCine()});
[["tJ","J"],["tF","F"],["tB","B"]].forEach(function(b){const el=$(b[0]);
 function on(e){e.preventDefault();keys[b[1]]=true;el.classList.add("on")}function off(e){if(e)e.preventDefault();keys[b[1]]=false;el.classList.remove("on")}
 el.addEventListener("touchstart",on,{passive:false});el.addEventListener("touchend",off,{passive:false});el.addEventListener("touchcancel",function(){off()});});
(function(){const dp=$("dpad"),kn=$("knob");let id=null;
 function upd(t){const r=dp.getBoundingClientRect(),cxp=r.left+r.width/2,cyp=r.top+r.height/2;let dx=t.clientX-cxp,dy=t.clientY-cyp;const m=Math.hypot(dx,dy),mx=r.width/2-20;if(m>mx){dx=dx/m*mx;dy=dy/m*mx}
  kn.style.transform="translate("+dx+"px,"+dy+"px)";keys.L=dx<-18;keys.R=dx>18;keys.U=dy<-26;keys.D=dy>30}
 function end(){id=null;keys.L=keys.R=keys.U=keys.D=false;kn.style.transform=""}
 dp.addEventListener("touchstart",function(e){e.preventDefault();const t=e.changedTouches[0];id=t.identifier;upd(t)},{passive:false});
 dp.addEventListener("touchmove",function(e){e.preventDefault();for(const t of e.changedTouches)if(t.identifier===id)upd(t)},{passive:false});
 dp.addEventListener("touchend",function(e){e.preventDefault();for(const t of e.changedTouches)if(t.identifier===id)end()},{passive:false});
 dp.addEventListener("touchcancel",end);
 $("fsBtn").onclick=function(){const d=document.documentElement;const p=d.requestFullscreen?d.requestFullscreen():d.webkitRequestFullscreen?d.webkitRequestFullscreen():null;
  Promise.resolve(p).then(function(){if(screen.orientation&&screen.orientation.lock)screen.orientation.lock("landscape").catch(function(){})}).catch(function(){})};
 setInterval(function(){$("tB").classList.toggle("ada",!!(G&&G.item))},300);
})();
$("pauseBtn").onclick=function(){togglePause()};
function togglePause(){if(!G||G.over||G.demo||$("modal").classList.contains("on"))return;setPaused(true);
 modal('<div class="qhead">⏸ REHAT</div><div class="big">☕</div><button class="btn" id="mRes">SAMBUNG ▶</button><button class="btn red" id="mQuit">KELUAR KE MENU</button>');
 $("mRes").onclick=function(){closeModal();setPaused(false)};
 $("mQuit").onclick=function(){closeModal();saveProg(G.score,G.lv);G.over=true;menu()};}

/* ================== MODAL: KUIZ & PERMAINAN MINI ================== */
function modal(h){$("mbox").innerHTML=h;$("modal").classList.add("on")}
function closeModal(){$("modal").classList.remove("on")}
function pickQs(n){
 const pool=G.tahun<=3?QR:QT;
 const ext=G.tahun>=4&&G.lv<=2?QR.filter(function(q){return q.t==="Situasi"||q.t==="Kefahaman"}).slice(0,4):[];
 const all=shuf(pool.concat(ext).concat((typeof SOALAN!=="undefined"&&SOALAN[G.tahun])||[]));
 const kef=all.filter(function(q){return q.p});const rest=all.filter(function(q){return !q.p});
 const out=[];if(kef.length)out.push(kef[0]);
 for(const q of rest){if(out.length>=n)break;out.push(q)}
 return shuf(out).map(function(q){const ans=q.o[0];const o=shuf(q.o);return {t:q.t,q:q.q,p:q.p,o:o,a:o.indexOf(ans)}});
}
function quiz(n,done){
 const qs=pickQs(n);let i=0,ok=0;
 function showQ(){
  const q=qs[i];let h='<div class="cikgu"><div class="cg-img" id="cgImg"></div><div class="bubble">'+(i===0?"Jawab dengan betul untuk naik taraf senjata!":["Bagus, teruskan!","Baca soalan dengan teliti ya.","Hampir selesai!","Soalan terakhir, kamu boleh!"][i-1]||"Teruskan!")+'</div></div><div class="qhead">🛡️ KUIZ NAIK TARAF SENJATA • '+(i+1)+'/'+qs.length+'</div><div class="prog"><i style="width:'+(i/qs.length*100)+'%"></i></div><span class="tag">'+esc(q.t)+'</span>';
  if(q.p&&P[q.p])h+='<div class="psg"><b>📖 '+esc(P[q.p].t)+'</b><br>'+esc(P[q.p].x)+'</div>';
  if(q.t==="Situasi")h+='<div class="psg">🤔 Fahami situasi di bawah.</div>';
  h+='<div class="qq">'+esc(q.q)+'</div><div class="opts">';
  q.o.forEach(function(o,k){h+='<button class="opt" data-k="'+k+'">'+esc(o)+'</button>'});
  modal(h+'</div>');isiPotret($("cgImg"),"potCikgu");
  document.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){
   const k=+b.dataset.k;document.querySelectorAll(".opt").forEach(function(x){x.disabled=true});
   if(k===q.a){ok++;b.classList.add("good");snd(880,0.15,"triangle",0.05)}else{b.classList.add("bad");document.querySelector('.opt[data-k="'+q.a+'"]').classList.add("good");snd(140,0.3,"sawtooth",0.04)}
   setTimeout(function(){i++;if(i<qs.length)showQ();else result()},1000);
  }});
 }
 function result(){
  const st=ok>=4?"⭐⭐⭐":ok===3?"⭐⭐":"⭐";
  modal('<div class="qhead">📊 KEPUTUSAN KUIZ</div><div class="big">'+st+'</div><p class="center" style="font-size:20px"><b>'+ok+' / '+qs.length+'</b> betul</p><p class="center hint">4-5 betul: senjata naik taraf • 3 betul: kekal • 0-2: turun</p><button class="btn" id="mNext">TERUSKAN BERJUANG ▶</button>');
  $("mNext").onclick=function(){closeModal();done(ok)};
 }
 showQ();
}
/* ---------- Permainan mini (lebih mencabar + kosa kata langka) ---------- */
function senaraiKata(){return G.tahun<=3?KATA_R:KATA_T}
function kadKata(k){return '<div class="kad"><div class="qhead" style="margin:0 0 6px">📘 KOSA KATA BAHARU</div><div class="kw">'+k.e+' '+esc(k.w)+'</div><div><b>Makna:</b> '+esc(k.m)+'</div><div class="hint" style="text-align:left">Contoh ayat: <i>'+esc(k.c)+'</i></div></div>'}
function tamatMg(ok,n,done){
 const penuh=ok===n;
 modal('<div class="qhead">🎁 BONUS PERMAINAN MINI</div><div class="big">'+ok+' / '+n+'</div><p class="center">+'+(ok*500)+' markah'+(penuh?"<br>❤️ +1 Nyawa!":"")+'</p><button class="btn" id="mE">TAHAP SETERUSNYA ▶</button>');
 $("mE").onclick=function(){closeModal();done(ok,penuh)};
}
function mgEjaan(done){
 const words=shuf(senaraiKata()).slice(0,3),masa=G.tahun<=3?45:35,ABJAD="ABDEGHIKLMNOPRSTU";let i=0,ok=0;
 function showW(){
  const K=words[i],w=K.w,pg=G.tahun<=3?2:3;let extra=[];for(let k=0;k<pg;k++)extra.push(ABJAD[Math.floor(Math.random()*ABJAD.length)]);
  const letters=shuf(w.split("").concat(extra));let ch=[],petunjuk=false,baki=masa,habis=false;
  const tm=setInterval(function(){baki-=0.1;const b=$("mTime");if(b)b.style.width=Math.max(0,baki/masa*100)+"%";if(baki<=0&&!habis){next(false)}},100);
  function render(){
   let h='<div class="qhead">🔤 PERMAINAN MINI EJAAN • '+(i+1)+'/3</div><div class="prog"><i id="mTime" style="width:'+(baki/masa*100)+'%;background:linear-gradient(90deg,#ff5e5e,#ffcc33)"></i></div>'+
    '<div class="emo">'+K.e+'</div><div class="psg"><b>Klu makna:</b> '+esc(K.m)+' <span class="hint">('+w.length+' huruf • ada huruf pengacau!)</span></div><div class="slots">';
   for(let k=0;k<w.length;k++)h+='<div class="slot">'+(ch[k]!=null?letters[ch[k]]:"")+'</div>';
   h+='</div><div class="letters">';letters.forEach(function(l,k){h+='<button class="let" data-k="'+k+'"'+(ch.indexOf(k)>=0?" disabled":"")+'>'+l+'</button>'});
   h+='</div><div class="row"><button class="btn red" id="mDel">⌫ PADAM</button><button class="btn blue" id="mHint"'+(petunjuk?" disabled style='opacity:.4'":"")+'>💡 PETUNJUK</button><button class="btn blue" id="mSkip">LANGKAU</button></div>';
   modal(h);
   document.querySelectorAll(".let").forEach(function(b){b.onclick=function(){ch.push(+b.dataset.k);snd(600,0.05,"square",0.03);if(ch.length===w.length)check();else render()}});
   $("mDel").onclick=function(){ch.pop();render()};
   $("mSkip").onclick=function(){next(false)};
   $("mHint").onclick=function(){if(petunjuk)return;petunjuk=true;
    let n=0;while(n<ch.length&&letters[ch[n]]===w[n])n++;ch=ch.slice(0,n);
    for(let k=0;k<letters.length;k++)if(letters[k]===w[n]&&ch.indexOf(k)<0){ch.push(k);break}
    snd(1100,0.1,"triangle",0.04);if(ch.length===w.length)check();else render()};
  }
  function check(){const g=ch.map(function(k){return letters[k]}).join("");if(g===w)next(true);else{snd(140,0.3,"sawtooth",0.04);ch=[];render();const m=$("mbox");m.style.animation="none";void m.offsetWidth;m.style.animation="pop .25s"}}
  function next(r){if(habis)return;habis=true;clearInterval(tm);if(r){ok++;snd(990,0.2,"triangle",0.05)}else snd(140,0.3,"sawtooth",0.04);
   modal('<div class="qhead">🔤 PERMAINAN MINI EJAAN</div><div class="big">'+(r?"✅ BETUL!":(baki<=0?"⏰ MASA TAMAT":"❌ Jawapan:"))+'</div><div class="sent">'+w+'</div>'+kadKata(K)+'<button class="btn" id="mN">SETERUSNYA ▶</button>');
   $("mN").onclick=function(){i++;if(i<3)showW();else tamatMg(ok,3,done)}}
  render();
 }
 showW();
}
function mgPeribahasa(done){
 const items=shuf(PB).slice(0,4);let i=0,ok=0;
 function showP(){
  const it=items[i],jenis=i%2;let o,soalan;
  if(jenis===0){o=shuf(it.o);soalan='<div class="hint">Isi tempat kosong dengan perkataan yang sesuai</div><div class="emo">'+it.e+'</div><div class="sent">'+esc(it.s).replace("___","<u>______</u>")+'</div>'}
  else{o=shuf([it.m].concat(shuf(PB.filter(function(x){return x!==it}).map(function(x){return x.m})).slice(0,3)));soalan='<div class="hint">Apakah maksud peribahasa ini?</div><div class="emo">'+it.e+'</div><div class="sent">'+esc(it.s.replace("___",it.a))+'</div>'}
  let h='<div class="qhead">📜 PERMAINAN MINI PERIBAHASA • '+(i+1)+'/4</div>'+soalan+'<div class="opts">';
  o.forEach(function(x,k){h+='<button class="opt" data-k="'+k+'">'+esc(x)+'</button>'});
  modal(h+'</div>');
  document.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){
   const v=o[+b.dataset.k],r=jenis===0?v===it.a:v===it.m;if(r){ok++;snd(990,0.2,"triangle",0.05)}else snd(140,0.3,"sawtooth",0.04);
   modal('<div class="qhead">📜 PERMAINAN MINI PERIBAHASA</div><div class="emo">'+it.e+'</div><div class="big">'+(r?"✅ BETUL!":"❌ Belum tepat")+'</div><div class="sent">'+esc(it.s).replace("___","<u>"+esc(it.a)+"</u>")+'</div><p class="center"><b>Maksud:</b> '+esc(it.m)+'</p><button class="btn" id="mN">SETERUSNYA ▶</button>');
   $("mN").onclick=function(){i++;if(i<items.length)showP();else tamatMg(ok,items.length,done)};
  }});
 }
 showP();
}
function mgKosaKata(done){
 const L=senaraiKata(),items=shuf(L).slice(0,4);let i=0,ok=0;
 function showK(){
  const K=items[i],jenis=i%2,lain=shuf(L.filter(function(x){return x!==K})).slice(0,3),o=shuf([K].concat(lain));
  let h='<div class="qhead">📘 PERMAINAN MINI KOSA KATA • '+(i+1)+'/4</div>';
  if(jenis===0)h+='<div class="hint">Apakah maksud perkataan ini?</div><div class="sent" style="font-size:28px">'+esc(K.w)+'</div>';
  else h+='<div class="hint">Perkataan manakah yang membawa maksud ini?</div><div class="sent">'+esc(K.m)+'</div>';
  h+='<div class="opts">';o.forEach(function(x,k){h+='<button class="opt" data-k="'+k+'">'+esc(jenis===0?x.m:x.w)+'</button>'});
  modal(h+'</div>');
  document.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){
   const r=o[+b.dataset.k]===K;if(r){ok++;snd(990,0.2,"triangle",0.05)}else snd(140,0.3,"sawtooth",0.04);
   modal('<div class="qhead">📘 PERMAINAN MINI KOSA KATA</div><div class="big">'+(r?"✅ BETUL!":"❌ Belum tepat")+'</div>'+kadKata(K)+'<button class="btn" id="mN">SETERUSNYA ▶</button>');
   $("mN").onclick=function(){i++;if(i<items.length)showK();else tamatMg(ok,items.length,done)};
  }});
 }
 showK();
}

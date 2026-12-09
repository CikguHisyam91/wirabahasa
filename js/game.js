/* ================== ENJIN GAME (PHASER 3) ==================
   Logik permainan dikira dalam fungsi kemaskini(), Phaser melukis semua
   objek (sprite, zarah, kamera, HUD). Koordinat dunia: 960 x 540. */
const W=960,H=540,GROUND=470;
const THEMES=[
 {n:"Hutan Belantara",s1:"#1e3c72",s2:"#ff9f68",g1:"#6b4423",g2:"#3fa34d",fx:"leaf"},
 {n:"Gua Kristal",s1:"#0f0c29",s2:"#5b3a9e",g1:"#2c2340",g2:"#9b59b6",fx:"spark"},
 {n:"Bandar Neon",s1:"#0a0a2a",s2:"#c2185b",g1:"#222222",g2:"#00e5ff",fx:"rain"},
 {n:"Gunung Berapi",s1:"#2b0a0a",s2:"#ff5722",g1:"#3a1a10",g2:"#ff7043",fx:"ash"},
 {n:"Kubu Langit",s1:"#4facfe",s2:"#e0f7fa",g1:"#546e7a",g2:"#eceff1",fx:"cloud"}
];
const BOSSES=["Raja Salah Eja","Gergasi Tatabahasa","Robot Kata Rojak","Naga Peribahasa","Maharaja Buta Huruf"];
const WEAP=["Pistol","Mesingan Berat","Senapang Patah","Penyembur Api","Pelancar Roket","Senapang Laser"];
const INFO_SENJATA=["Tembakan tunggal, seimbang","Tembakan laju bertubi-tubi","5 peluru serentak, musuh berkecai","Api jarak sederhana, musuh terbakar","Roket letupan kuat, kawasan luas","Laser menembusi banyak musuh"];
const ITEMS=[{k:"sat",n:"Meriam Satelit",i:"🛰️"},{k:"bom",n:"Pengeboman Permaidani",i:"✈️"},{k:"art",n:"Bedilan Artileri",i:"🎯"}];
const CAPS=[[0,"⬅️ ➡️  Gerak ke kiri dan kanan"],[4,"💥 Tekan X untuk menembak, tahan X untuk cas tembakan kuat"],[8,"⤒ Tekan Z untuk melompat"],[12,"⬆️ Halakan senjata ke atas untuk tembak dron"],[16,"💀 Mati? Jawab 5 soalan BM untuk naik taraf senjata!"],[21,"👹 Kalahkan BOS di hujung setiap tahap!"],[26,"🎁 Lepas bos: minigame ejaan & peribahasa!"]];
let G=null,SC=null,SIAP=false;

function hx(s){s=s.replace("#","");if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];return parseInt(s,16)}
function diff(){return G.lv+(G.tahun-1)*0.4}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function mudahAlih(){return ("ontouchstart" in window)||matchMedia("(pointer:coarse)").matches}
/* buang entiti dari senarai + padam gambarnya */
function saring(arr,kekal){const out=[];for(const e of arr){if(kekal(e))out.push(e);else padam(e)}return out}
function padam(e){if(e.bub){e.bub.destroy();e.bub=null}if(e.o){e.o.destroy();e.o=null}if(e.o2){e.o2.destroy();e.o2=null}}
function kosong(arr){for(const e of arr)padam(e);return []}
function goncang(v){if(SC)SC.cameras.main.shake(Math.min(700,v*18),Math.min(0.02,v*0.0005))}

/* ---------- Mula / tamat ---------- */
function startGame(lv){
 const me=U();
 G={lv:lv,tahun:me.tahun,maxHp:me.tahun<=2?20:me.tahun<=4?15:10,score:0,lives:3,tier:0,paused:false,t:0,banner:"",bannerT:0,over:false,item:null};
 show("gameScr");
 const mob=mudahAlih();$("touch").style.display=mob?"block":"none";$("gameScr").classList.toggle("mob",mob);
 SC.scene.restart();
}
function startDemo(){
 G={lv:1,tahun:3,maxHp:15,score:0,lives:3,tier:2,paused:false,t:0,banner:"",bannerT:0,over:false,demo:true,demoT:0,item:null};
 show("gameScr");$("touch").style.display="none";$("gameScr").classList.remove("mob");
 SC.scene.restart();
}
function endDemo(){if(!G||G.over)return;G.over=true;for(const k in keys)keys[k]=false;if(user&&U())menu();else show("authScr")}
function setPaused(v){if(G)G.paused=v}
function demoAI(f){
 const p=G.p;G.demoT+=f/60;p.inv=Math.max(p.inv,2);
 if(G.demoT>=30){endDemo();return}
 keys.F=true;keys.R=!(G.bossOn&&p.x>G.len-W+260);keys.L=false;
 let dr=false;for(const e of G.ens){if(e.tp==="drone"&&e.x>p.x-40&&e.x<p.x+170&&e.y<p.y)dr=true}
 keys.U=dr;
 let danger=false;for(const b of G.eb){if(Math.abs(b.x-p.x)<90&&b.y>p.y-10&&b.y<p.y+p.h)danger=true}
 keys.J=p.onG&&(danger||Math.random()<0.02);
}

/* ---------- Bina tahap ---------- */
function binaTahap(s){
 const n=G.lv,d=diff(),ti=(n-1)%THEMES.length;
 G.ti=ti;G.th=THEMES[ti];
 G.len=G.demo?3000:2600+Math.min(n,10)*450;
 G.t=0;G.cam=0;G.pb=[];G.eb=[];G.ens=[];G.plats=[];G.bossOn=false;G.loot=[];G.sp=null;G.items=[];G.crates=[];G.bossKit=false;G.flashW=0;G.paused=false;
 /* latar */
 const bk=this_bk(s,ti);
 if(s.textures.exists(bk)){const im=s.textures.get(bk).getSourceImage();G.bgSc=H/im.height;G.bg=s.add.tileSprite(0,0,W,H,bk).setOrigin(0).setScrollFactor(0).setTileScale(G.bgSc,G.bgSc).setDepth(0)}
 else{G.bg=null;const g=s.add.graphics().setScrollFactor(0).setDepth(0);const a=hx(G.th.s1),b=hx(G.th.s2);g.fillGradientStyle(a,a,b,b,1);g.fillRect(0,0,W,H)}
 /* tanah */
 G.tanah=s.add.tileSprite(0,GROUND,W,H-GROUND,"tanah"+ti).setOrigin(0).setScrollFactor(0).setDepth(1);
 /* platform */
 for(let x=450;x<G.len-700;x+=300+Math.random()*220){
  const pl={x:x,y:300+Math.random()*90,w:Math.round(130+Math.random()*90)};
  pl.o=s.add.tileSprite(pl.x,pl.y,pl.w,22,"plat"+ti).setOrigin(0).setDepth(2);
  G.plats.push(pl);
 }
 G.plats.forEach(function(pl,i){if(i%3===1)G.crates.push({x:pl.x+pl.w/2-14,y:pl.y-28,w:28,h:28,hp:2,fl:0})});
 for(let i=0;i<2;i++)G.loot.push({x:900+Math.random()*(G.len-2000),y:GROUND-28,w:28,h:28});
 /* musuh */
 const gap=Math.max(85,200-d*12);
 for(let x=700;x<G.len-650;x+=gap+Math.random()*140){
  const r=Math.random();let tp=r<0.50?"soldier":(r<0.64?"drone":(r<0.72?"turret":(r<0.90?"lendir":"raksasa")));
  const hp=1+Math.floor(d/3);
  if(tp==="turret"){const pl=G.plats.find(function(p){return x>p.x&&x<p.x+p.w});if(!pl)tp="soldier";else{G.ens.push({tp:tp,x:pl.x+pl.w/2-16,y:pl.y-30,w:32,h:30,hp:hp+1,cd:60+Math.random()*60,on:false});continue}}
  if(tp==="lendir"){G.ens.push({tp:tp,x:x,y:GROUND-30,w:30,h:30,hp:1,cd:30+Math.random()*40,on:false,face:-1,vy:0});continue}
  if(tp==="raksasa"){G.ens.push({tp:tp,x:x,y:GROUND-56,w:48,h:56,hp:hp+3,cd:90+Math.random()*60,on:false,face:-1,vy:0});continue}
  if(tp==="soldier")G.ens.push({tp:tp,x:x,y:GROUND-42,w:26,h:42,hp:hp,cd:80+Math.random()*60,on:false,face:-1});
  else G.ens.push({tp:tp,x:x,y:120+Math.random()*100,by:0,w:40,h:24,hp:hp,cd:90+Math.random()*60,on:false,ph:Math.random()*6});
 }
 const bhp=G.demo?55:Math.round((40+n*28+(G.tahun-1)*6)*1.8);
 G.boss={x:G.len-230,y:200,w:170,h:220,hp:bhp,max:bhp,cd:90,t:0,name:BOSSES[(n-1)%BOSSES.length],dead:false,flash:0};
 if(ti===0&&s.textures.exists("bos1s")){G.boss.o=s.add.sprite(0,0,"bos1s",0).setOrigin(0.5,0.97).setScale(0.85).setDepth(4);G.boss.anim=1;const A=s.anims,fb=function(a,b){return A.generateFrameNumbers("bos1s",{start:a,end:b})};
  if(!A.exists("b_diam")){A.create({key:"b_diam",frames:fb(0,3),frameRate:5,repeat:-1,yoyo:true});A.create({key:"b_serang",frames:fb(4,7),frameRate:10});A.create({key:"b_amuk",frames:fb(12,14),frameRate:7,repeat:-1});A.create({key:"b_ketawa",frames:[{key:"bos1s",frame:11},{key:"bos1s",frame:3}],frameRate:6,repeat:-1})}}
 else G.boss.o=gbr(s,"bos"+(ti+1),0.5,1,1,4,0x6c3483,170,220);
 /* pemain */
 G.po=s.textures.exists("wira")?s.add.sprite(0,0,"wira",0).setOrigin(0.5,89/92).setDepth(6):gbr(s,"wira",0.5,1,1,6,0x2e86de,26,44);
 G.gfx=s.add.graphics().setDepth(6.5);
 G.zzz=s.add.text(0,0,"Zzz",{fontFamily:"Nunito",fontSize:"16px",color:"#ffffff",fontStyle:"bold",stroke:"#24305e",strokeThickness:3}).setOrigin(0.5).setDepth(6.6).setVisible(false);
 spawnPlayer(80);
 /* zarah: letupan, asap & cuaca */
 G.fxE=s.add.particles(0,0,"px",{speed:{min:60,max:260},angle:{min:0,max:360},lifespan:{min:400,max:800},scale:{start:1.2,end:0},gravityY:300,emitting:false}).setDepth(8);
 G.api=s.add.particles(0,0,"px",{speedY:{min:-120,max:-50},speedX:{min:-20,max:20},lifespan:{min:250,max:500},scale:{start:1.3,end:0},tint:[0xffee55,0xff9900,0xff4400,0xcc2200],blendMode:"ADD",emitting:false}).setDepth(5.5);
 G.debu=s.add.particles(0,0,"px",{speed:{min:30,max:220},angle:{min:0,max:360},lifespan:{min:500,max:1000},scale:{start:1.4,end:0.2},alpha:{start:1,end:0},gravityY:-30,emitting:false}).setDepth(8);
 G.asap=s.add.particles(0,0,"px",{speed:{min:5,max:30},lifespan:300,scale:{start:0.9,end:0},tint:0xaaaaaa,emitting:false}).setDepth(7);
 cuaca(s,G.th.fx);
 /* lapisan kuasa khas & HUD */
 G.ov=s.add.graphics().setScrollFactor(0).setDepth(20);
 binaHUD(s);
 const cam=s.cameras.main;cam.setBounds(0,0,G.len,H);cam.setScroll(0,0);
 G.banner="TAHAP "+n+": "+G.th.n;G.bannerT=180;
 if(G.demo)G.bannerT=0;
}
function spawnPlayer(x){G.hp=G.maxHp;G.p={x:x,y:200,w:26,h:44,vx:0,vy:0,onG:false,face:1,cd:0,inv:150,dead:false,ch:0,fw:false}}
function cuaca(s,fx){
 const c={leaf:{x:{min:0,max:W},y:-10,lifespan:7000,speedY:{min:30,max:70},speedX:{min:-30,max:10},scale:{min:0.5,max:0.9},tint:0x8cdc78,alpha:0.6,frequency:220,rotate:{min:0,max:360}},
  rain:{x:{min:0,max:W+200},y:-20,lifespan:1100,speedY:{min:520,max:640},speedX:-80,scaleX:0.35,scaleY:2.2,tint:0xffffff,alpha:0.4,frequency:18},
  ash:{x:{min:0,max:W},y:-10,lifespan:6000,speedY:{min:20,max:60},speedX:{min:-20,max:20},scale:0.5,tint:0xff7840,alpha:0.7,frequency:120},
  spark:{x:{min:0,max:W},y:{min:0,max:GROUND},lifespan:1200,speed:0,scale:{start:0.6,end:0},tint:0xc8a0ff,alpha:{start:0.9,end:0},frequency:70},
  cloud:{x:W+40,y:{min:40,max:240},lifespan:60000,speedX:{min:-25,max:-12},texture:"awan",alpha:0.5,frequency:4000,advance:40000}}[fx];
 if(!c)return;const key=c.texture||"px";delete c.texture;
 s.add.particles(0,0,key,c).setScrollFactor(0).setDepth(9);
}
function this_bk(s,ti){return s.textures.exists("bgc"+(ti+1))?"bgc"+(ti+1):"bg"+(ti+1)}
/* buat imej; jika gambar tiada, guna kotak berwarna */
function gbr(s,key,ox,oy,sc,depth,warna,w,h){
 let o;if(s.textures.exists(key)){o=s.add.image(0,0,key).setOrigin(ox,oy).setScale(sc)}
 else{o=s.add.image(0,0,"px").setOrigin(0.5,1).setTint(warna).setDisplaySize(w,h)}
 return o.setDepth(depth);
}

/* ---------- Tembakan ---------- */
function fire(){
 const p=G.p,t=G.tier;let dx=p.face,dy=0;
 if(keys.U){dx=0;dy=-1}
 const ox=p.x+p.w/2+(dy===-1?p.face*4:p.face*22),oy=dy===-1?p.y-6:p.y+p.h-(p.lutut?20:28);
 function b(ang,sp,o){const c=Math.cos(ang),s=Math.sin(ang);const vx=dx*c-dy*s,vy=dx*s+dy*c;const q={x:ox,y:oy,vx:vx*sp,vy:vy*sp,w:8,h:8,d:1,l:80,k:"P"};for(const k in o)q[k]=o[k];if(q.k==="L"&&dy===-1){q.w=6;q.h=40;q.y-=34}else if(q.k==="L"){q.w=40;q.h=6;if(dx<0)q.x-=32}G.pb.push(q);return q}
 if(t===0){b(0,11,{});p.cd=14;snd(520,0.08,"square",0.03)}
 else if(t===1){b((Math.random()-0.5)*0.12,13,{k:"H",w:10,h:6});p.cd=4;snd(420+Math.random()*80,0.04,"square",0.025)}
 else if(t===2){for(let i=-2;i<=2;i++)b(i*0.11,13,{k:"S",w:12,h:12,d:2,l:46});p.cd=24;goncang(4);snd(120,0.18,"sawtooth",0.06)}
 else if(t===3){for(let i=0;i<2;i++)b((Math.random()-0.5)*0.3,9+Math.random()*2,{k:"F",w:14,h:14,d:0.15,l:62,big:true});p.cd=3;if(Math.random()<0.3)snd(90+Math.random()*60,0.06,"sawtooth",0.02)}
 else if(t===4){b(0,3,{k:"R",w:18,h:10,d:6,l:120});p.cd=28;snd(160,0.25,"triangle",0.05)}
 else{b(0,22,{k:"L",d:2,l:40,big:true,hs:[]});p.cd=7;snd(900,0.06,"sine",0.03)}
 if(t!==3){const up=dy===-1,rot=up?-Math.PI/2:0;kesan(ox+(up?0:dx*10),oy+(up?-6:0),t===2?"v_patah":"v_muncung",t===2?0.75:t===5?0.4:0.5,p.face<0&&!up,rot)}
}
function kesan(x,y,k,sc,fl,rot){if(!SC||!SC.anims.exists(k))return;const sp=SC.add.sprite(x,y,"vfx").setDepth(8).setScale(sc).setFlipX(!!fl).setRotation(rot||0);sp.play(k);sp.once("animationcomplete",function(){sp.destroy()})}
function fireCharge(lv){
 const p=G.p;let dx=p.face,dy=0;
 if(keys.U||p.ut<20){dx=0;dy=-1}
 const sz=lv===2?30:18,ox=p.x+p.w/2+dx*14-sz/2,oy=p.y+18+dy*20-sz/2;
 G.pb.push({x:ox,y:oy,vx:dx*13,vy:dy*13,w:sz,h:sz,d:lv===2?8+G.tier*2:3+G.tier,l:90,big:true,cg:lv,hs:[]});
 p.cd=10;goncang(lv===2?8:3);snd(lv===2?140:260,0.3,"sawtooth",0.06);
}
function boom(x,y,c,n){
 if(!SC||!G.fxE)return;
 G.fxE.setParticleTint(hx(c||"#ffb347"));G.fxE.explode(n||14,x,y);
 if(SC.anims.exists("v_letup")){const sc=Math.min(1.6,0.45+(n||14)/22);const sp=SC.add.sprite(x,y,"vfx").setDepth(8).setScale(sc);sp.play("v_letup");sp.once("animationcomplete",function(){sp.destroy()})}
 else if(SC.textures.exists("letupan")){const sp=SC.add.sprite(x,y,"letupan").setDepth(8);sp.play("letup");sp.once("animationcomplete",function(){sp.destroy()})}
}
/* musuh berkecai jadi debu (kena senapang patah) */
/* ---------- Dialog askar (bahasa rojak, singkatan & salah eja + versi betul) ---------- */
const BUAL=[
 ["Hahaha! Kmi gbolin plaing hbeat!","Hahaha! Kami goblin paling hebat!"],
 ["Raja kmi akn mnang!","Raja kami akan menang!"],
 ["Spaa brani msuk htan ini?","Siapakah yang berani masuk ke hutan ini?"],
 ["Ejaan btul? Tk prlu!","Ejaan yang betul? Tidak perlu!"],
 ["Tmbak dia! Cpaat!","Tembak dia! Cepat!"],
 ["Pnesl kmi tjaam!","Pensel kami tajam!"],
 ["Sklah? Kmi tk prnah prgi!","Sekolah? Kami tidak pernah pergi!"],
 ["Smua hruf brcmpur, sronk!","Semua huruf bercampur, seronok!"],
 ["Kmuas? Aapkah itu kmuas?","Kamus? Apakah itu kamus?"],
 ["Jngaan lrai, wria!","Jangan lari, wira!"],
 ["Bhsaa Mlayu sdah kmi rsoakkn!","Bahasa Melayu sudah kami rosakkan!"],
 ["Bcaa bkuu? Mmbosnkaan!","Membaca buku? Membosankan!"]
];
const BUAL_ASKAR=[
 ["Wei! Sapa bagi lu masuk sini?","Siapakah yang membenarkan awak masuk ke sini?"],
 ["Bro, eja betul2? So boring lah!","Ejaan yang betul tidak membosankan."],
 ["Sy x suka bc buku, bro!","Saya tidak suka membaca buku."],
 ["Alamak, dia dtg dah!","Alamak, dia sudah datang!"],
 ["Skolah ke sekolah, same same lah!","Ejaan yang betul ialah 'sekolah'."],
 ["Kami geng bahasa rojak, ok?","Kami kumpulan bahasa rojak."],
 ["Why u so serius one?","Mengapakah awak begitu serius?"],
 ["Tatabahasa tu boleh mkn ke?","Tatabahasa ialah peraturan bahasa."],
 ["Cpt2! Tembak dia!","Cepat! Tembak dia!"],
 ["Aku x phm ayat penuh2 ni...","Aku tidak faham ayat yang lengkap ini."],
 ["Tq bro, jumpe lg!","Terima kasih, jumpa lagi!"],
 ["Hari ni sy x dtg skolah.","Hari ini saya tidak datang ke sekolah."]
];
const BUAL_MATI=["Adoii! Skiit!","Kmi kalhaa...","Ok ok, sya mngkau kalh!","Nnati sya blajaar eja...","Hlemet sya!"];
const BUAL_BAKAR=["Pnaas! Pnaas!","Tlong! Aiir!","Adhu, bjau sya trbkaar!"];
function cakap(e){
 if(G.demo||G.cine||(G.bualCd||0)>G.t)return;G.bualCd=G.t+150;e.bualT=0;
 const L=BUAL[Math.floor(Math.random()*BUAL.length)];if(e.bub)e.bub.destroy();
 e.bub=SC.add.text(0,0,"💬 "+L[0]+"\n✔ "+L[1],{fontFamily:"Nunito",fontSize:"13px",color:"#24305e",backgroundColor:"#fffffff0",padding:{x:7,y:4},fontStyle:"bold",align:"center",lineSpacing:2}).setOrigin(0.5,1).setDepth(9);
 e.bubT=190;snd(520,0.05,"square",0.015);
}
function terapung(e,senarai){
 const t=SC.add.text(e.x+e.w/2,e.y-6,senarai[Math.floor(Math.random()*senarai.length)],{fontFamily:"Nunito",fontSize:"14px",color:"#ffffff",fontStyle:"bold",stroke:"#000000",strokeThickness:4}).setOrigin(0.5,1).setDepth(9);
 SC.tweens.add({targets:t,y:t.y-40,alpha:0,duration:1300,delay:300,onComplete:function(){t.destroy()}});
}
function hancur(e){
 G.debu.setParticleTint(0xc8b48c);G.debu.explode(45,e.x+e.w/2,e.y+e.h/2);snd(180,0.2,"triangle",0.04);
 if(!e.o)return;const o=e.o,gh=SC.add.image(o.x,o.y,o.texture.key,o.frame.name).setOrigin(o.originX,o.originY).setScale(o.scaleX,o.scaleY).setFlipX(o.flipX).setDepth(5);
 if(o.texture.key!=="px")gh.setTintFill(0xd8c8a0);else gh.setDisplaySize(o.displayWidth,o.displayHeight).setTint(0xd8c8a0);
 SC.tweens.add({targets:gh,alpha:0,scaleY:gh.scaleY*0.15,scaleX:gh.scaleX*1.4,duration:350,ease:"Quad.easeIn",onComplete:function(){gh.destroy()}});
}
function drop(x,y,big){G.items.push({x:x,y:y,w:24,h:24,vy:-4,big:big,t:0})}
function eShoot(x,y,sp){const p=G.p;const a=Math.atan2(p.y+20-y,p.x+13-x);G.eb.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,w:8,h:8,l:200})}
function hurt(dm){
 const p=G.p;if(p.dead||G.demo||p.inv>0)return;
 G.hp-=dm;p.inv=60;goncang(8);p.vy=-4;snd(200,0.15,"square",0.05);boom(p.x+13,p.y+20,"#ffd1e6",8);
 if(G.hp<=0){G.hp=0;p.inv=0;die()}
}

/* ---------- Kuasa khas & kotak hadiah ---------- */
function mulaKuasa(it){
 G.sp={k:it.k,n:it.n,t:0,hitDone:false,tg:[]};G.banner="💥 "+it.n.toUpperCase()+"!";G.bannerT=100;snd(70,1,"sawtooth",0.07);
 for(const e of G.ens)if(!e.mati&&e.x>G.cam-20&&e.x<G.cam+W)G.sp.tg.push({x:e.x+e.w/2,y:e.y+e.h/2});if(G.bossOn&&!G.boss.dead)G.sp.tg.push({x:G.boss.x+G.boss.w/2,y:G.boss.y+G.boss.h/2});
}
function updLoot(f){
 const p=G.p;
 for(const L of G.loot){if(!L.got&&!p.dead&&hit(p,L)){L.got=1;if(G.item){G.score+=500;G.banner="🎁 +500 markah (simpanan penuh)"}else{G.item=ITEMS[Math.floor(Math.random()*ITEMS.length)];G.banner="🎁 Dapat "+G.item.i+" "+G.item.n+"! Tekan C untuk guna"}G.bannerT=150;snd(880,0.2,"triangle",0.05)}}
 G.loot=saring(G.loot,function(L){return !L.got});
 if(keys.B&&!G.bP&&G.item&&!G.sp&&!p.dead&&!G.cine){const it=G.item;G.item=null;G.bP=true;G.cineDah=G.cineDah||{};if(G.cineDah[it.k]){mulaKuasa(it);return}G.cineDah[it.k]=1;mulaCine(it.k,function(){mulaKuasa(it)});return}
 G.bP=keys.B;

 const S=G.sp;if(!S)return;S.t+=f;
 if(S.k==="bom"&&S.t>20&&S.t<80&&Math.floor(S.t)%4===0)boom(G.cam+((S.t-20)/60)*W+Math.random()*40,GROUND-10-Math.random()*60,"#ff7b00",10);
 if(S.k==="art"&&S.t>15&&S.t<75&&Math.random()<0.35){(S.m=S.m||[]).push({x:G.cam+Math.random()*W-260,y:-60,v:10+Math.random()*4,d:1})}
 if(S.k==="met"&&S.t>15&&S.t<75&&Math.random()<0.4){(S.m=S.m||[]).push({x:G.cam+Math.random()*W+200,y:-40,v:9+Math.random()*4})}
 if(S.m)for(const m of S.m){m.x+=(m.d?1:-1)*m.v*0.6*f;m.y+=m.v*f;if(m.y>GROUND-10&&!m.b){m.b=1;boom(m.x,GROUND-10,"#ff5500",14);goncang(10)}}
 if(!S.hitDone&&S.t>=50){S.hitDone=true;goncang(30);G.flashW=12;
  for(const e of G.ens)if(!e.mati&&e.x>G.cam-20&&e.x<G.cam+W){e.hp=0;e.mati=1;boom(e.x+e.w/2,e.y+e.h/2,"#ffdd55",20);G.score+=100}
  G.eb=kosong(G.eb);const B=G.boss;if(G.bossOn&&!B.dead){B.hp-=Math.max(15,B.max*0.3);B.flash=20}}
 if(S.t>110){if(S.spr)S.spr.forEach(function(o){o.destroy()});G.sp=null}
}

/* ---------- Kemas kini setiap bingkai ---------- */
function kemaskini(f){
 if(G.demo){demoAI(f);if(G.over)return}
 G.t+=f;const p=G.p,d=diff();
 if(G.bannerT>0)G.bannerT-=f;
 /* pemain */
 if(!p.dead){
  const spd=3.6;p.vx=0;
  const lutut=keys.D&&p.onG;if(lutut&&!p.lutut){p.lutut=true;p.y+=14;p.h=30}else if(!lutut&&p.lutut){p.lutut=false;p.y-=14;p.h=44}
  if(keys.L){p.vx=p.lutut?0:-spd;p.face=-1} if(keys.R){p.vx=p.lutut?0:spd;p.face=1}
  if(keys.J&&p.onG){p.vy=-12.5;p.onG=false;snd(300,0.1,"triangle",0.03)}
  p.vy+=0.6*f;if(p.vy>14)p.vy=14;
  p.x+=p.vx*f;const oy=p.y;p.y+=p.vy*f;p.onG=false;
  if(p.y+p.h>=GROUND){p.y=GROUND-p.h;p.vy=0;p.onG=true}
  else if(p.vy>0){for(const pl of G.plats){if(p.x+p.w>pl.x&&p.x<pl.x+pl.w&&oy+p.h<=pl.y+1&&p.y+p.h>=pl.y){p.y=pl.y-p.h;p.vy=0;p.onG=true}}}
  if(p.x<G.cam+5)p.x=G.cam+5;if(p.x>G.len-40)p.x=G.len-40;
  if(p.cd>0)p.cd-=f;
  if(keys.F){if((!p.fw||G.tier===1||G.tier===3)&&p.cd<=0)fire();if(p.fw||p.cd>0)p.ch+=f;else p.ch=0;p.fw=true;if(G.demo&&p.cd<=0)fire()}
  else{if(p.fw&&p.ch>=35)fireCharge(p.ch>=90?2:1);p.fw=false;p.ch=0}
  p.ut=keys.U?0:(p.ut===undefined?99:p.ut+f);
  if(p.inv>0)p.inv-=f;
  if(keys.L||keys.R||keys.J||keys.F||keys.U||keys.B||keys.D||!p.onG)p.rehat=0;else{p.rehat=(p.rehat||0)+f;if(p.rehat>180&&Math.floor((p.rehat-180)/180)>Math.floor((p.rehat-180-f)/180)&&G.hp<G.maxHp){G.hp++;snd(1300,0.1,"triangle",0.02)}}
  if(p.onG&&p.vx&&Math.floor(G.t/9)>Math.floor((G.t-f)/9)){G.debu.setParticleTint(0xbbaa88);G.debu.explode(3,p.x+13-p.face*8,p.y+p.h-2)}
  if(!G.bossOn){G.cam=Math.max(G.cam,Math.min(p.x-360,G.len-W))}
  if(!G.bossOn&&G.cam>=G.len-W-1){G.bossOn=true;G.eb=kosong(G.eb);if(G.demo){G.banner="⚠ AMARAN! BOS: "+G.boss.name;G.bannerT=150;snd(110,0.6,"sawtooth",0.06)}else{G.boss.y=-300;mulaCine("bos")}}
 }
 /* peluru pemain */
 for(const b of G.pb){
  if(b.k==="R"&&Math.abs(b.vx)+Math.abs(b.vy)<16){b.vx*=1+0.07*f;b.vy*=1+0.07*f;if(Math.random()<0.5)G.asap.emitParticleAt(b.x,b.y+5,1)}
  if(b.k==="F"){b.vx*=0.985;b.vy=b.vy*0.985-0.04;b.w+=0.35;b.h+=0.35}
  b.x+=b.vx*f;b.y+=b.vy*f;b.l-=f;if(b.k==="R"&&b.l<=0&&!b.ex)boom(b.x,b.y,"#ff9f43",12)}
 G.pb=saring(G.pb,function(b){return b.l>0&&b.x>G.cam-20&&b.x<G.cam+W+20&&b.y>-20&&b.y<H});
 /* musuh */
 const esp=2.6+d*0.25;
 for(const e of G.ens){
  if(!e.on){if(e.x<G.cam+W+30){e.on=true;if(e.tp==="soldier"&&Math.random()<0.6)cakap(e)}else continue}
  if(e.tp==="soldier"&&!e.mati){e.bualT=(e.bualT||0)+f;if(e.bualT>420&&Math.random()<0.004*f)cakap(e)}
  if(e.bub){e.bubT-=f;if(e.bubT<=0){e.bub.destroy();e.bub=null}}
  if(e.mati&&e.rebah>0){e.rebah-=f;if(e.rebah>45)e.x-=e.face*1.5*f;continue}
  if(e.mati&&e.tp==="soldier"&&e.bakar>0&&e.bakar<=30){e.bakar-=f;if(Math.random()<0.3*f)G.asap.emitParticleAt(e.x+e.w/2,e.y+4,1);continue}
  if(e.mati){if(e.bakar>0){e.bakar-=f;e.x+=e.lari*(e.tp==="raksasa"?3:4.5)*f;if(e.tp==="drone"){e.y+=2.2*f;if(e.y>GROUND-e.h){e.y=GROUND-e.h}}
    for(let k=0;k<2;k++)G.api.emitParticleAt(e.x+Math.random()*e.w,e.y+e.h*0.2+Math.random()*e.h*0.7,1);
    if(e.bakar<=0){G.debu.setParticleTint(0x555555);G.debu.explode(18,e.x+e.w/2,e.y+e.h/2)}}
   continue}
  if(e.tp==="soldier"){const dx=p.x-e.x;e.face=dx<0?-1:1;if(Math.abs(dx)>200)e.x+=e.face*(1+d*0.08)*f;e.cd-=f;if(e.cd<=0&&!p.dead){eShoot(e.x+13+e.face*12,e.y+16,esp);e.cd=Math.max(45,130-d*7)}}
  else if(e.tp==="lendir"||e.tp==="raksasa"){const bg=e.tp==="raksasa";e.face=p.x<e.x?-1:1;e.vy+=0.6*f;e.y+=e.vy*f;const gy=GROUND-e.h;if(e.y>=gy){e.y=gy;e.vy=0;e.cd-=f;if(e.cd<=0){e.vy=bg?-9:-7;e.cd=bg?Math.max(60,120-d*5):Math.max(25,60-d*3)}}else{e.x+=e.face*(bg?1.6:2.4+d*0.1)*f}
   if(bg&&e.vy===0&&e.cd>20&&e.cd<22&&!p.dead&&!e.ts){e.ts=1;eShoot(e.x+24,e.y+20,esp)}if(e.cd>=22)e.ts=0}
  else if(e.tp==="drone"){if(!e.by)e.by=e.y;e.x-=(1+d*0.05)*f;e.ph+=0.05*f;e.y=e.by+Math.sin(e.ph)*30;e.cd-=f;if(e.cd<=0&&!p.dead){G.eb.push({x:e.x+16,y:e.y+20,vx:0,vy:esp*0.9,w:8,h:8,l:200});e.cd=Math.max(50,140-d*7)}}
  else{e.cd-=f;if(e.cd<=0&&!p.dead){eShoot(e.x+16,e.y+6,esp);e.cd=Math.max(40,120-d*7)}}
  for(const b of G.pb){if(b.l>0&&!(b.hs&&b.hs.indexOf(e)>=0)&&hit(b,e)){if(b.hs)b.hs.push(e);e.hp-=b.d;if(!b.big&&b.k!=="R")kesan(b.x+b.w/2,b.y+b.h/2,"v_cetus",0.45,b.vx<0);
   if(b.k==="R"){b.ex=1;boom(b.x,b.y,"#ff9f43",20);goncang(8);for(const o of G.ens)if(o!==e&&Math.abs(o.x-b.x)<80&&Math.abs(o.y-b.y)<80)o.hp-=3}
   if(!b.big)b.l=0;e.fl=5;
   if(e.hp<=0&&!e.mati){e.mati=1;
    if(e.tp==="soldier"){if(b.k==="F")terapung(e,BUAL_BAKAR);else if(Math.random()<0.5)terapung(e,BUAL_MATI)}
    if(b.k==="F"){e.bakar=e.tp==="turret"?70:100;e.lari=e.tp==="turret"?0:(e.x<p.x?-1:1);snd(300,0.4,"sawtooth",0.03)}
    else if(b.k==="S")hancur(e);else if(e.tp==="soldier"&&e.o&&e.o.anims){e.rebah=70;e.rebahK=(b.k==="R"||b.cg)?"a_pengsan":"a_jatuh";boom(e.x+e.w/2,e.y+e.h/2,"#ffffff",8);if(e.bub){e.bub.destroy();e.bub=null}}else boom(e.x+e.w/2,e.y+e.h/2);const rd=Math.random();if(rd<0.03)drop(e.x,e.y,true);else if(rd<0.15)drop(e.x,e.y,false);if(Math.random()<0.10&&!G.demo)G.loot.push({x:e.x,y:GROUND-28,w:28,h:28});G.score+=100;goncang(6);snd(90,0.25,"sawtooth",0.05)}}}
  if(e.fl>0)e.fl-=f;
  if(!p.dead&&p.inv<=0&&e.hp>0&&hit(p,e))hurt(2);
 }
 G.ens=saring(G.ens,function(e){return (e.hp>0||e.bakar>0||e.rebah>0)&&e.x>G.cam-120});
 updLoot(f);
 /* kotak kayu & medikit */
 for(const c of G.crates){if(c.fl>0)c.fl-=f;for(const b of G.pb){if(b.l>0&&c.hp>0&&hit(b,c)){c.hp--;c.fl=5;b.l=0;if(c.hp<=0){boom(c.x+14,c.y+14,"#c8a165",12);drop(c.x+2,c.y,Math.random()<0.25);G.score+=50}}}}
 G.crates=saring(G.crates,function(c){return c.hp>0});
 if(!G.bossKit&&p.x>G.len-W-260){G.bossKit=true;G.items.push({x:G.len-W+120,y:GROUND-200,w:24,h:24,vy:0,big:true,t:0})}
 for(const it of G.items){it.t+=f;it.vy+=0.4*f;it.y+=it.vy*f;let fl=GROUND-it.h;for(const pl of G.plats){if(it.x+it.w>pl.x&&it.x<pl.x+pl.w&&it.y+it.h<=pl.y+12&&it.vy>=0)fl=Math.min(fl,pl.y-it.h)}if(it.y>fl){it.y=fl;it.vy=0}
  if(!p.dead&&hit(p,it)){it.got=true;const before=G.hp;G.hp=it.big?G.maxHp:Math.min(G.maxHp,G.hp+3);G.banner=it.big?"✚ HP PENUH!":"✚ +"+(G.hp-before)+" HP";G.bannerT=60;snd(1200,0.25,"triangle",0.05);snd(1600,0.2,"triangle",0.04)}}
 G.items=saring(G.items,function(it){return !it.got&&(it.big||it.t<900)});
 /* bos */
 const B=G.boss;
 if(G.bossOn&&!B.dead){
  B.t+=f;B.y=170+Math.sin(B.t*0.02)*60;B.cd-=f;if(B.flash>0)B.flash-=f;
  if(!B.berserk&&!G.demo&&B.hp>0&&B.hp<=B.max*0.1){B.berserk=1;G.eb=kosong(G.eb);mulaCine("berserk");return}
  const rage=B.berserk?2.4:B.hp<B.max/2?1.4:1;
  if(B.cd<=0&&!p.dead){
   const pat=Math.floor(Math.random()*3);const ox=B.x+30,oy=B.y+90;
   if(pat===0){for(let i=-1;i<=1;i++){const a=Math.atan2(p.y+20-oy,p.x-ox)+i*0.2;G.eb.push({x:ox,y:oy,vx:Math.cos(a)*esp*1.2,vy:Math.sin(a)*esp*1.2,w:10,h:10,l:260,dm:2})}}
   else if(pat===1){const k=8+Math.min(G.lv,10);for(let i=0;i<k;i++){const a=i/k*6.283+B.t;G.eb.push({x:ox+50,y:oy,vx:Math.cos(a)*esp,vy:Math.sin(a)*esp,w:10,h:10,l:260,dm:2})}}
   else{G.ens.push({tp:"drone",x:B.x-20,y:B.y+40,by:0,w:40,h:24,hp:1+Math.floor(d/3),cd:60,on:true,ph:0})}
   if(B.berserk){const k=12;for(let i=0;i<k;i++){const a=i/k*6.283-B.t;G.eb.push({x:ox+50,y:oy,vx:Math.cos(a)*esp*1.1,vy:Math.sin(a)*esp*1.1,w:10,h:10,l:260,dm:2})}goncang(4)}
   B.at=pat===2?40:24;B.pat=pat;
   B.cd=Math.max(30,(95-d*5))/rage;snd(160,0.15,"sawtooth",0.04);
  }
  const core={x:B.x+20,y:B.y+40,w:B.w-30,h:B.h-60};
  for(const b of G.pb){if(b.l>0&&!(b.hs&&b.hs.indexOf(B)>=0)&&hit(b,core)){if(b.hs)b.hs.push(B);B.hp-=b.d;if(b.k==="R"){b.ex=1;boom(b.x,b.y,"#ff9f43",20);goncang(8)}if(!b.big)b.l=0;B.flash=4;G.score+=5}}
  if(!p.dead&&p.inv<=0&&hit(p,core))hurt(3);
  if(B.hp<=0){B.dead=true;B.deadT=G.t;G.score+=2000+G.lv*500;goncang(40);const g0=G;
   for(let i=0;i<8;i++)setTimeout(function(){if(G===g0&&!G.over)boom(B.x+Math.random()*B.w,B.y+Math.random()*B.h,"#ffe066",26)},i*150);
   snd(60,1.2,"sawtooth",0.08);G.eb=kosong(G.eb);setTimeout(function(){if(G===g0)levelClear()},1800)}
 }
 /* peluru musuh */
 for(const b of G.eb){b.x+=b.vx*f;b.y+=b.vy*f;b.l-=f;if(!p.dead&&p.inv<=0&&hit(b,p)){b.l=0;hurt(b.dm||1)}}
 G.eb=saring(G.eb,function(b){return b.l>0&&b.y<H+10&&b.y>-20&&b.x>G.cam-20&&b.x<G.cam+W+20});
}
function die(){
 const p=G.p;if(p.dead||G.demo)return;p.dead=true;G.lives--;boom(p.x+13,p.y+22,"#ff4d4d",30);goncang(20);snd(80,0.6,"sawtooth",0.07);
 const g0=G;
 setTimeout(function(){
  if(G!==g0||G.over)return;
  if(G.lives<=0){gameOver();return}
  setPaused(true);
  quiz(5,function(ok){
   function teruskan(m){G.banner=m+" "+WEAP[G.tier];G.bannerT=160;spawnPlayer(G.cam+80);G.eb=kosong(G.eb);setPaused(false)}
   if(ok>=4&&G.tier<5){const baru=G.tier+1;
    modal('<div class="qhead">🔫 SENJATA BAHARU DIBUKA!</div><div class="big">🎁</div><p class="center">Kamu layak menukar senjata.<br>Pilih senjata yang kamu mahu:</p><div class="opts"><button class="opt" id="sBaru">⬆️ '+WEAP[baru]+'<br><small>'+INFO_SENJATA[baru]+'</small></button><button class="opt" id="sLama">✋ Kekal '+WEAP[G.tier]+'<br><small>'+INFO_SENJATA[G.tier]+'</small></button></div>');
    $("sBaru").onclick=function(){closeModal();G.tier=baru;snd(990,0.2,"triangle",0.05);teruskan("⬆️ Senjata baharu:")};
    $("sLama").onclick=function(){closeModal();teruskan("✋ Kekal senjata:")};return}
   if(ok>=4)teruskan("⭐ Senjata terbaik dikekalkan:");else if(ok===3)teruskan("➖ Senjata kekal.");else{G.tier=Math.max(0,G.tier-1);teruskan("⬇️ Senjata diturunkan. Cuba lagi!")}
  });
 },900);
}
function levelClear(){
 if(!G||G.over||G.demo)return;setPaused(true);saveProg(G.score,G.lv+1);
 const fn=[mgEjaan,mgPeribahasa,mgKosaKata][(G.lv-1)%3];
 modal('<div class="qhead">🏆 TAHAP '+G.lv+' SELESAI!</div><div class="big">🎉</div><p class="center">Bos <b>'+esc(G.boss.name)+'</b> tumpas!<br>Jom main minigame bonus dahulu.</p><button class="btn" id="mGo">MULA PERMAINAN MINI ▶</button>');
 $("mGo").onclick=function(){fn(function(ok,penuh){
  G.score+=ok*500;if(penuh)G.lives=Math.min(5,G.lives+1);
  G.lv++;saveProg(G.score,G.lv);SC.scene.restart();
 })};
}
function gameOver(){
 G.over=true;saveProg(G.score,G.lv);
 modal('<div class="qhead">💀 PERMAINAN TAMAT</div><div class="big">🎖️</div><p class="center" style="font-size:18px">Markah: <b style="color:#f39c12">'+G.score+'</b><br>Tahap dicapai: <b>'+G.lv+'</b></p><button class="btn" id="mAgain">CUBA LAGI ▶</button><button class="btn blue" id="mMenu">MENU UTAMA</button>');
 $("mAgain").onclick=function(){closeModal();startGame(G.lv)};
 $("mMenu").onclick=function(){closeModal();menu()};
}

/* ---------- Lukis (segerakkan objek Phaser dengan data) ---------- */
const PELURU={P:"pP",H:"pH",S:"pS",F:"pF",R:"pR"};
function lukis(s){
 const cam=s.cameras.main;cam.scrollX=G.cam;
 if(G.bg)G.bg.tilePositionX=G.cam*0.2/G.bgSc;
 G.tanah.tilePositionX=G.cam;
 const p=G.p,po=G.po;
 /* pemain */
 const lari=p.onG&&p.vx,rehat=p.onG&&!p.vx&&!p.lutut&&(p.rehat||0)>180;let rot=0,bob=0;
 if(po.anims){
  const main=function(k){if(!po.anims.isPlaying||po.anims.currentAnim.key!==k)po.play(k)},beku=function(n,tx){po.anims.stop();po.setTexture(tx||"wira",n)};
  if(!p.onG)beku(p.vy<-6?20:p.vy<0?21:p.vy<6?22:23);
  else if(p.lutut){if(keys.F)main("w_lutut");else beku(8)}
  else if(keys.U)main("w_serong");
  else if(lari&&(keys.F||p.cd>2))main(["x_pistol","x_mesin","x_patah","x_api","x_lariroket","x_larilaser"][G.tier]||"x_pistol");
  else if(lari)main(G.tier===4?"x_lariroket":"w_lari");
  else if(rehat)main("w_rehat");
  else if(p.bangun>0)beku(15);
  else if(keys.F||p.cd>2)main(["w_tembak","w_mesin","w_patah","w_api","x_roket","x_laser"][G.tier]||"w_tembak");
  else if(G.tier===4)beku(16,"wira2");else if(G.tier===5)beku(24,"wira2");
  else if([0,28,32,36][G.tier])beku([0,28,32,36][G.tier]);
  else main("w_diam");
 }
 if(p.rehatLepas>180&&!rehat)p.bangun=30;p.rehatLepas=rehat?(p.rehat||0):0;if(p.bangun>0)p.bangun--;
 po.setPosition(p.x+13,p.y+p.h+bob).setFlipX(p.face<0).setRotation(rot);
 G.zzz.setVisible(rehat&&!p.dead).setPosition(p.x+13+p.face*14+Math.sin(G.t*0.05)*4,p.y-14-((G.t*0.4)%18)).setAlpha(1-((G.t*0.4)%18)/18);
 po.setVisible(!p.dead&&!(p.inv>0&&Math.floor(p.inv/4)%2));
 const g=G.gfx;g.clear();
 if(!p.dead&&p.ch>=20&&!G.demo){const lv2=p.ch>=90;g.lineStyle(3,lv2?(Math.floor(G.t/3)%2?0x77ffff:0xffffff):(Math.floor(G.t/4)%2?0xbbffbb:0x44ff88));g.strokeCircle(p.x+13,p.y+22,30+Math.sin(G.t*0.6)*4)}
 /* platform di luar skrin disorok */
 for(const pl of G.plats)pl.o.setVisible(pl.x-G.cam<W&&pl.x+pl.w-G.cam>0);
 /* musuh */
 for(const e of G.ens){
  if(!e.o){
   if(e.tp==="soldier")e.o=s.textures.exists("askar")?s.add.sprite(0,0,"askar",0).setOrigin(0.5,90/96).setDepth(5):gbr(s,"askar",0.5,1,1,5,0xc0392b,26,42);
   else if(e.tp==="drone")e.o=gbr(s,"dron",34/69,40/67,0.72,5,0x8e44ad,40,24).setFlipX(true);
   else if(e.tp==="turret"){e.o=gbr(s,"menara",0.5,1,0.62,5,0x7f8c8d,32,30);e.o2=gbr(s,"laras",4/40,0.5,1,5.1,0x2c3e50,22,8)}
   else if(e.tp==="lendir")e.o=gbr(s,"lendir",26/52,44/52,1,5,0x4cd964,30,30);
   else e.o=gbr(s,"raksasa",37/74,73/74,1,5,0x9b59b6,48,56);
  }
  const o=e.o;
  if(e.tp==="soldier"){o.setPosition(e.x+13,e.y+e.h);
   if(o.anims){const main=function(k){if(!o.anims.currentAnim||o.anims.currentAnim.key!==k)o.play(k)};
    if(e.rebah>0){main(e.rebahK);o.setFlipX(e.face<0).setAlpha(Math.min(1,e.rebah/20))}
    else if(e.bakar>0){main(e.bakar>30?"a_panik":"a_hangus");o.setFlipX(e.bakar>30?e.lari<0:e.face<0)}
    else{main(e.cd<15?"a_tembak":(e.cd>=15&&Math.abs(G.p.x-e.x)>200)?"a_jalan":"a_diam");o.setFlipX(e.face<0)}}
   else o.setFlipX(e.face<0)}
  else if(e.tp==="drone")o.setPosition(e.x+20,e.y+24+Math.sin(G.t*0.15)*2);
  else if(e.tp==="turret"){o.setPosition(e.x+16,e.y+e.h);e.o2.setPosition(e.x+16,e.y+12).setRotation(Math.atan2(G.p.y+20-e.y,G.p.x-e.x))}
  else{const sq=e.vy===0?1+Math.sin(G.t*0.2)*0.06:1;o.setPosition(e.x+e.w/2,e.y+e.h);if(o.texture.key!=="px")o.setScale(1,sq)}
  if(e.bub)e.bub.setPosition(Math.max(G.cam+110,Math.min(G.cam+W-110,e.x+e.w/2)),e.y-34);
  if(e.tp==="soldier"&&o.anims&&e.bakar>0&&!(e.rebah>0)){if(e.bakar>30){o.setTint(0xffc090);o.y-=Math.abs(Math.sin(G.t*0.8))*4}else{o.clearTint();o.setAlpha(Math.min(1,e.bakar/12))}}
  else if(e.bakar>0){const k=e.bakar/100;o.setTint(Phaser.Display.Color.GetColor(140+Math.floor(k*80),Math.floor(50+k*60),20));if(e.o2)e.o2.setTint(0x552200);o.setAlpha(Math.min(1,e.bakar/20));if(e.o2)e.o2.setAlpha(Math.min(1,e.bakar/20));
   if(e.lari){o.y-=Math.abs(Math.sin(G.t*0.8))*6;if(e.tp==="soldier")o.setFlipX(e.lari<0);else if(e.tp==="drone")o.setFlipX(e.lari<0);o.setRotation(e.lari*0.15)}}
  else if(e.fl>0){o.setTintFill(0xffffff);if(e.o2)e.o2.setTintFill(0xffffff)}else if(o.texture.key!=="px"){o.clearTint();if(e.o2)e.o2.clearTint()}
 }
 /* bos */
 const B=G.boss,bo=B.o;
 bo.setVisible(!(B.dead&&G.t-B.deadT>40)&&B.x-G.cam<W+200);
 bo.setPosition(B.x+B.w/2-(B.cd<20&&!B.dead&&!B.anim?10:0),B.anim&&B.dead?GROUND+12:B.y+B.h);
 if(B.anim){if(B.at>0)B.at-=1;const main=function(k){if(!bo.anims.isPlaying||bo.anims.currentAnim.key!==k)bo.play(k)},beku=function(n){bo.anims.stop();bo.setFrame(n)};
  if(B.dead)beku(15);else if(G.cine&&G.cine.k==="bos"&&G.cine.t>150)main("b_ketawa");else if(B.berserk)B.at>0?beku(14):main("b_amuk");else if(B.at>0)B.pat===2?beku(10):main("b_serang");else if(B.flash>2)beku(8);else main("b_diam")}
 if(B.flash>0&&!B.anim)bo.setTintFill(0xffffff);else if(B.flash>0)bo.setTint(0xffaaaa);else if(B.berserk&&!B.dead)bo.setTint(Math.floor(G.t/6)%2?0xff4040:0xff9a9a);else if(bo.texture.key!=="px")bo.clearTint();
 if(B.dead)bo.setAlpha(Math.max(0,1-(G.t-B.deadT)/40));
 /* peluru */
 for(const b of G.pb){
  if(!b.o&&!b.cg&&SC.anims.exists("v_peluru")){const V={P:["v_peluru",0.55],H:["v_peluru",0.45],S:["v_peluru",0.45],F:["v_api",0.5],R:["v_roket",0.7],L:["v_laser",0.9]}[b.k];if(V){b.o=s.add.sprite(0,0,"vfx").setDepth(7).setScale(V[1]);b.o.play(V[0]);if(b.k==="F")b.o.anims.setProgress(Math.random());b.vfx=1}}
  if(!b.o){const k=b.cg?"pC"+b.cg:b.k==="L"?(b.h>b.w?"pLv":"pL"):PELURU[b.k];b.o=s.add.image(0,0,k).setDepth(7);if(s.renderer.type===Phaser.WEBGL&&b.o.preFX&&(b.cg||b.k==="L"))b.o.preFX.addGlow(b.cg===2?0x00e5ff:b.cg?0x78ffa0:0xff3cc8,4,0)}
  b.o.setPosition(b.x+b.w/2,b.y+b.h/2);
  if(b.vfx){b.o.setRotation(Math.atan2(b.vy,b.vx));if(b.k==="F"){const a=Math.max(0,b.l/62);b.o.setScale(0.35+(1-a)*0.5).setAlpha(0.35+a*0.65)}continue}
  if(b.k==="R")b.o.setRotation(Math.atan2(b.vy,b.vx));
  if(b.k==="F"){const a=Math.max(0,b.l/62);b.o.setScale(b.w/14).setAlpha(0.3+a*0.6).setTint(Phaser.Display.Color.GetColor(255,Math.floor(80+a*150),40))}
 }
 for(const b of G.eb){if(!b.o)b.o=s.add.image(0,0,b.dm?"pE2":"pE").setDepth(7);b.o.setPosition(b.x+b.w/2,b.y+b.h/2)}
 /* barang */
 for(const c of G.crates){if(!c.o)c.o=s.add.image(0,0,"kotak").setDepth(3);c.o.setPosition(c.x+14,c.y+14);if(c.fl>0)c.o.setTintFill(0xffffff);else c.o.clearTint()}
 for(const it of G.items){if(!it.o){it.o=s.add.image(0,0,it.big?"medikB":"medik").setDepth(3);if(s.renderer.type===Phaser.WEBGL&&it.o.preFX)it.o.preFX.addGlow(0xffffff,3,0)}
  it.o.setPosition(it.x+12,it.y+12+Math.sin(it.t*0.12)*3).setVisible(it.big||it.t<=720||Math.floor(it.t/6)%2===0)}
 for(const L of G.loot){if(!L.o){L.o=s.add.image(0,0,"loot").setDepth(3);if(s.renderer.type===Phaser.WEBGL&&L.o.preFX)L.o.preFX.addGlow(0xffdc50,4,0)}
  L.o.setPosition(L.x+14,L.y+14+Math.sin(G.t*0.1)*3)}
 lukisKhas();
 lukisHUD();
}
function lukisKhas(){
 const g=G.ov;g.clear();const S=G.sp;
 if(S){const t=S.t;
  g.fillStyle(0x00001e,Math.min(0.45,t/40)*(t>90?(110-t)/20:1));g.fillRect(0,0,W,H);
  if(S.k==="sat"&&SC.textures.exists("csat")){if(!S.spr){S.spr=[SC.add.image(W/2,140,"csat",7).setScale(0.45).setScrollFactor(0).setDepth(9)];for(const q of S.tg)S.spr.push(SC.add.image(0,0,"csat",12).setScale(0.18).setScrollFactor(0).setDepth(9),SC.add.image(0,0,"csat",13).setOrigin(0.5,1).setScrollFactor(0).setDepth(9),SC.add.image(0,0,"csat",14).setOrigin(0.5,1).setScale(0.4).setScrollFactor(0).setDepth(9))}
   S.spr[0].setX(W/2+Math.sin(t*0.05)*60).setFrame(t<50?6:7);
   S.tg.forEach(function(q,i){const x=q.x-G.cam,r=S.spr[1+i*3],b=S.spr[2+i*3],m=S.spr[3+i*3];r.setPosition(x,q.y).setVisible(t<50).setRotation(t*0.08);const on=t>=50&&t<85;b.setVisible(on);m.setVisible(on).setPosition(x,GROUND+10);if(on){const w=26*(1-(t-50)/35)+6;b.setDisplaySize(w*6,GROUND-150).setPosition(x,GROUND)}})}
  else if(S.k==="sat"){
   const sx=W/2+Math.sin(t*0.05)*60;g.fillStyle(0xbdc3c7);g.fillRect(sx-14,140,28,20);g.fillStyle(0x2e86de);g.fillRect(sx-50,144,32,12);g.fillRect(sx+18,144,32,12);g.fillStyle(0xe74c3c);g.fillCircle(sx,164,5);
   for(const q of S.tg){const x=q.x-G.cam;
    if(t<50){g.lineStyle(2,Math.floor(t/4)%2?0xff4d4d:0xffffff);const r=30-t*0.4;g.strokeCircle(x,q.y,r);g.lineBetween(x-r-6,q.y,x+r+6,q.y);g.lineBetween(x,q.y-r-6,x,q.y+r+6)}
    else if(t<85){const w=26*(1-(t-50)/35)+4;g.fillStyle(0x00f0ff,0.35);g.fillRect(x-w,0,w*2,GROUND);g.fillStyle(0xe0ffff);g.fillRect(x-w/3,0,w*2/3,GROUND)}}}
  if(S.k==="bom"&&SC.textures.exists("cbom")){if(!S.spr){S.spr=[];for(let i=0;i<3;i++){S.spr.push(SC.add.image(-400,0,"cbom",8).setScale(0.42).setScrollFactor(0).setDepth(9));for(let k=0;k<4;k++)S.spr.push(SC.add.image(-400,0,"cbom",12).setScale(0.09).setScrollFactor(0).setDepth(9))}}
   for(let i=0;i<3;i++){const px=-150+((t-i*8)/80)*(W+300),py=40+i*34;S.spr[i*5].setFrame(8+Math.floor(t/4)%4).setPosition(px,py);for(let k=0;k<4;k++){const bx=px-20-k*30,by=py+((t*7+k*25)%(GROUND-py));S.spr[i*5+1+k].setPosition(bx,by).setVisible(t>15&&t<85)}}}
  else if(S.k==="bom"){for(let i=0;i<3;i++){const px=-150+((t-i*8)/80)*(W+300),py=30+i*28;
    g.fillStyle(0x34495e);g.fillEllipse(px,py,92,18);g.fillStyle(0x2c3e50);g.fillTriangle(px-6,py,px-22,py-28,px+8,py);g.fillTriangle(px-6,py,px-22,py+28,px+8,py);g.fillRect(px-46,py-14,10,14);
    if(t>15&&t<85)for(let k=0;k<4;k++){const bx=px-20-k*30,by=py+((t*7+k*25)%(GROUND-py));g.fillStyle(0x111111);g.fillEllipse(bx,by,8,14)}}}
  if(S.m&&S.k==="art"&&SC.textures.exists("cart")){S.spr=S.spr||[];for(const m of S.m){if(!m.o){m.o=SC.add.image(0,0,"cart",13).setScale(0.22).setScrollFactor(0).setDepth(9);S.spr.push(m.o)}m.o.setVisible(!m.b).setPosition(m.x-G.cam,m.y)}}
  else if(S.m)for(const m of S.m){if(m.b)continue;const x=m.x-G.cam;g.lineStyle(10,0xff7b00,0.8);g.lineBetween(x,m.y,x+36,m.y-60);g.lineStyle(5,0xfff3b0,1);g.lineBetween(x,m.y,x+18,m.y-30);g.fillStyle(0xffcc66);g.fillCircle(x,m.y,8)}
 }
 if(G.flashW>0){g.fillStyle(0xffffff,G.flashW/12);g.fillRect(0,0,W,H);G.flashW-=1}
}

/* ---------- HUD ---------- */
function teks(s,x,y,saiz,warna,font,ox){return s.add.text(x,y,"",{fontFamily:font||"Nunito",fontSize:saiz+"px",color:warna,fontStyle:font?"":"bold"}).setOrigin(ox||0,0.5).setScrollFactor(0).setDepth(31)}
const PS="'Press Start 2P'";
function binaHUD(s){
 const h={};G.hud=h;
 h.g=s.add.graphics().setScrollFactor(0).setDepth(30);
 h.skor=teks(s,22,28,12,"#ffcc33",PS);
 h.nyawa=[];for(let i=0;i<5;i++){h.nyawa.push(s.textures.exists("nyawa")?s.add.image(33+i*24,53,"nyawa").setDisplaySize(22,22).setScrollFactor(0).setDepth(31):teks(s,22+i*24,53,18,"#fff").setText("❤️"))}
 h.senjata=teks(s,150,53,13,"#7fdbff");
 h.item=teks(s,22,91,12,"#888888");
 h.hp=teks(s,27,0,9,"#ffffff",PS,0.5);
 h.tajuk=teks(s,W/2,22,10,"#ffffff",PS,0.5);
 h.bos=teks(s,W/2,45,12,"#ffffff",null,0.5);
 h.kapsyen=teks(s,W/2,H-94,22,"#ffffff",null,0.5);
 h.demo=teks(s,W-90,95,16,"#ff5e5e",PS,0.5).setText("● DEMO");
 h.keluar=teks(s,W/2,H-20,10,"#ffcc33",PS,0.5);
 h.banner=teks(s,W/2,H/2-62,14,"#ffcc33",PS,0.5);
 h.tanya=[];
}
function lukisHUD(){
 const h=G.hud,g=h.g;g.clear();
 g.fillStyle(0x000000,0.45);g.fillRoundedRect(10,10,300,64,12);
 h.skor.setText("MARKAH "+G.score);
 h.nyawa.forEach(function(o,i){o.setVisible(i<G.lives)});
 h.senjata.setText("🔫 "+WEAP[G.tier]);
 /* bar HP */
 const top=112;g.fillStyle(0x14183c,0.7);g.fillRoundedRect(14,top,26,G.maxHp*8+12,8);
 for(let i=0;i<G.maxHp;i++){const yy=top+6+(G.maxHp-1-i)*8;g.fillStyle(i<G.hp?(G.hp<=G.maxHp*0.3?(Math.floor(G.t/8)%2?0xff4d6d:0xffd1dc):0xffe066):0x3a3f6b);g.fillRect(19,yy,16,5)}
 h.hp.setText("HP").setY(top+G.maxHp*8+22);
 /* kuasa khas */
 g.fillStyle(0x000000,0.45);g.fillRoundedRect(10,78,300,26,10);
 h.item.setText(G.item?"[C] "+G.item.i+" "+G.item.n:"[C] Tiada kuasa khas").setColor(G.item?"#ffcc33":"#888888");
 h.tajuk.setText("TAHAP "+G.lv+" • "+G.th.n);
 /* kemajuan / bar bos */
 h.bos.setVisible(false);
 if(!G.bossOn){const pr=Math.min(1,G.cam/(G.len-W));g.fillStyle(0x000000,0.5);g.fillRoundedRect(W/2-120,34,240,8,4);g.fillStyle(0x2ecc71);if(pr>0.02)g.fillRoundedRect(W/2-120,34,240*pr,8,4)}
 else if(!G.boss.dead){g.fillStyle(0x000000,0.6);g.fillRoundedRect(W/2-200,36,400,18,8);g.fillStyle(0xe74c3c);g.fillRect(W/2-196,39,392*Math.max(0,G.boss.hp/G.boss.max),12);h.bos.setVisible(true).setText(G.boss.name)}
 /* demo */
 h.kapsyen.setVisible(!!G.demo);h.demo.setVisible(!!G.demo&&Math.floor(G.t/30)%2===1);h.keluar.setVisible(!!G.demo);
 if(G.demo){let cap="";for(const c of CAPS)if(G.demoT>=c[0])cap=c[1];
  g.fillStyle(0x000000,0.7);g.fillRoundedRect(W/2-330,H-120,660,52,14);h.kapsyen.setText(cap);
  h.keluar.setText("TEKAN MANA-MANA UNTUK KELUAR • "+Math.max(0,Math.ceil(30-G.demoT))+"s")}
 /* sepanduk */
 const a=G.bannerT>0?Math.min(1,G.bannerT/30):0;h.banner.setVisible(a>0).setAlpha(a).setText(G.banner);
 if(a>0){g.fillStyle(0x000000,0.6*a);g.fillRoundedRect(W/2-300,H/2-90,600,56,14)}
}

/* ---------- Tekstur buatan (peluru, kotak, platform, tanah) ---------- */
function buatTekstur(s){
 const g=s.make.graphics({x:0,y:0},false);
 function siap(k,w,h){g.generateTexture(k,w,h);g.clear()}
 g.fillStyle(0xffffff);g.fillRect(0,0,6,6);siap("px",6,6);
 g.fillStyle(0xffffff,0.6);g.fillCircle(18,18,18);g.fillStyle(0xffffff,0.9);g.fillCircle(18,18,11);siap("awan",36,36);
 g.fillStyle(0xffe650,0.35);g.fillCircle(7,7,7);g.fillStyle(0xfff7c2);g.fillCircle(7,7,3.5);siap("pP",14,14);
 g.fillStyle(0xffdd55);g.fillRect(0,0,10,6);g.fillStyle(0xffffff);g.fillRect(2,2,6,2);siap("pH",10,6);
 g.fillStyle(0xffc850,0.85);g.fillCircle(6,6,5);siap("pS",12,12);
 g.fillStyle(0xffffff,0.5);g.fillCircle(7,7,7);g.fillStyle(0xffffff);g.fillCircle(7,7,4);siap("pF",14,14);
 g.fillStyle(0x7f8c8d);g.fillRect(4,1,14,8);g.fillStyle(0xe74c3c);g.fillTriangle(18,1,23,5,18,9);g.fillStyle(0xffcc33);g.fillRect(0,3,4,4);siap("pR",23,10);
 g.fillStyle(0xff6ad5);g.fillRect(0,0,40,6);g.fillStyle(0xffffff);g.fillRect(0,2,40,2);siap("pL",40,6);
 g.fillStyle(0xff6ad5);g.fillRect(0,0,6,40);g.fillStyle(0xffffff);g.fillRect(2,0,2,40);siap("pLv",6,40);
 g.fillStyle(0x78ffa0,0.35);g.fillCircle(17,17,17);g.fillStyle(0xbbffbb);g.fillCircle(17,17,9);g.fillStyle(0xffffff);g.fillCircle(17,17,4.5);siap("pC1",34,34);
 g.fillStyle(0x00e5ff,0.35);g.fillCircle(23,23,23);g.fillStyle(0x77ffff);g.fillCircle(23,23,15);g.fillStyle(0xffffff);g.fillCircle(23,23,7.5);siap("pC2",46,46);
 g.fillStyle(0xff3c3c,0.4);g.fillCircle(8,8,8);g.fillStyle(0xffdddd);g.fillCircle(8,8,4);siap("pE",16,16);
 g.fillStyle(0xff3cb4,0.45);g.fillCircle(9,9,9);g.fillStyle(0xffe0f4);g.fillCircle(9,9,5);siap("pE2",18,18);
 g.fillStyle(0xd9a066);g.fillRoundedRect(0,0,28,28,5);g.lineStyle(3,0x8a5a2b);g.strokeRect(3,3,22,22);g.lineBetween(3,3,25,25);siap("kotak",28,28);
 [["medik",22,0xef4444],["medikB",28,0xff3d7f]].forEach(function(m){const z=m[1];g.fillStyle(0xffffff);g.fillRoundedRect(0,0,z,z,7);g.fillStyle(m[2]);g.fillRect(z*0.38,z*0.15,z*0.24,z*0.7);g.fillRect(z*0.15,z*0.38,z*0.7,z*0.24);siap(m[0],z,z)});
 g.fillStyle(0x8e5a2b);g.fillRoundedRect(2,10,28,20,4);g.fillStyle(0xb07535);g.fillRoundedRect(0,4,32,10,4);g.fillStyle(0xf5c518);g.fillRect(13,4,6,26);g.fillRect(2,14,28,3);siap("loot",32,30);
 THEMES.forEach(function(th,i){
  const a=hx(th.g1),b=hx(th.g2);
  g.fillStyle(a);g.fillRoundedRect(0,0,64,18,6);g.fillStyle(b);g.fillRoundedRect(0,0,64,6,3);g.fillStyle(0x000000,0.25);g.fillRect(0,18,64,4);siap("plat"+i,64,22);
  g.fillStyle(a);g.fillRect(0,0,60,70);g.fillStyle(b);g.fillRect(0,0,60,10);g.fillStyle(0x000000,0.18);g.fillRect(0,22,30,6);g.fillRect(30,44,30,6);siap("tanah"+i,60,70);
 });
 g.destroy();
}

/* ================== SINEMATIK: TRAILER BOS & CUTSCENE KUASA KHAS ==================
   Ketik skrin / tekan kekunci = teruskan dialog. Esc atau butang LANGKAU = langkau. */
const DIALOG=[
 [["b","Hahaha! Semua papan tanda di hutan ini sudah kuubah ejaannya!"],["h","'Sekolah' kau eja 'skolah'? Itu tidak boleh dibiarkan!"],["b","Ejaan aku lebih pantas! Tak perlu ikut sistem ejaan!"],["h","Bahasa ada peraturannya. Bersedialah, Raja Salah Eja!"]],
 [["b","Ayat-ayat di gua ini sudah kucampur aduk!"],["h","Tanpa tatabahasa, maksud ayat jadi kelam-kabut."],["b","Siapa peduli kata sendi 'di' dan 'ke'?"],["h","Aku peduli! Mari kita berlawan!"]],
 [["b","BIP BIP! Bahasa rojak is the best, bro!"],["h","Gunakan bahasa Melayu yang betul, bukan bahasa rojak!"],["b","RALAT... tidak faham... MUSNAHKAN!"],["h","Masa untuk memulihkan sistem kau!"]],
 [["b","Grrr... siapa berani menceroboh gunung aku?"],["h","Aku datang memulangkan peribahasa yang kau curi!"],["b","Bagai katak di bawah tempurung, kau tidak tahu kekuatan aku!"],["h","Berani kerana benar. Aku tidak gentar!"]],
 [["b","Akhirnya kau sampai juga, Wira Bahasa."],["h","Pulangkan huruf-huruf yang kau sembunyikan!"],["b","Dunia tanpa membaca... sungguh indah, bukan?"],["h","Membaca jambatan ilmu. Inilah pertarungan terakhir kita!"]]
];
const BERANG=["TIDAAAK! Aku tidak akan kalah! Rasakan kemarahan Raja Salah Eja! Semua huruf akan berterabur selama-lamanya!","GRRR! Tatabahasaku tidak boleh dikalahkan! RASAKAN INI!","RALAT! RALAT! MOD ROJAK MAKSIMUM DIAKTIFKAN!","Api peribahasaku akan membakar segalanya!","Kegelapan buta huruf akan menelan dunia!"];
const SKRIP={
 intro1:["Di Kampung Ilmu, semua penduduk cintakan Bahasa Melayu. Murid-murid gemar membaca setiap hari.","Sehinggalah pada suatu malam... muncullah RAJA SALAH EJA!","Dengan pensel sihirnya, dia menukar semua papan tanda menjadi salah eja!","Buku-buku turut disihir. Murid-murid tidak dapat membaca lagi...","📻 MARKAS: Wira! Hanya kamu yang boleh menyelamatkan Bahasa Melayu!","Misi bermula!"],
 art:[["h","Markas, Markas! Ini Wira. Minta Bedilan Artileri di lokasi saya!"],["r","📻 MARKAS: Diterima, Wira! Berikan koordinat sasaran."],["h","Koordinat sasaran: Grid B-7! Ulang, Grid B-7!"],["r","📻 MARKAS: Koordinat dikunci. Tembak!"]],
 bom:[["h","Markas, Markas! Ini Wira. Minta bantuan Pengeboman Permaidani di lokasi saya. Segera!"],["r","📻 MARKAS: Diterima, Wira! Pesawat pengebom berlepas sekarang. Cari perlindungan!"]]
};
function cTeks(c,x,y,saiz,warna,font,ox,oy,lebar){const t=SC.add.text(x,y,"",{fontFamily:font||"Nunito",fontSize:saiz+"px",color:warna,fontStyle:font?"":"bold",wordWrap:lebar?{width:lebar}:undefined,stroke:"#000000",strokeThickness:font?4:0}).setOrigin(ox===undefined?0:ox,oy===undefined?0:oy).setScrollFactor(0).setDepth(42);c.obj.push(t);return t}
function cImg(c,key,fr,x,y,sc,ox,oy){if(!SC.textures.exists(key))return null;const o=SC.add.image(x,y,key,fr).setScale(sc).setOrigin(ox===undefined?0.5:ox,oy===undefined?0.5:oy).setScrollFactor(0).setDepth(41);c.obj.push(o);return o}
function mulaCine(k,selesai){
 const c={k:k,t:0,selesai:selesai,baris:0,huruf:0,tunggu:0,obj:[]};
 c.g=SC.add.graphics().setScrollFactor(0).setDepth(40);
 c.g2=SC.add.graphics().setScrollFactor(0).setDepth(43);
 c.bintang=[];for(let i=0;i<90;i++)c.bintang.push([Math.random()*W,Math.random()*H,Math.random()*2+0.5]);
 const sk=cTeks(c,W-62,14,14,"#ffffff",null,1,0).setText("LANGKAU ⏭").setBackgroundColor("#00000088").setPadding(8,4,8,4).setDepth(45);
 sk.setInteractive({useHandCursor:true}).on("pointerdown",function(pt,x,y,ev){ev.stopPropagation();tamatCine()});
 keys.B=false;keys.J=false;
 if(k==="bos"){const n=(G.lv-1)%5;c.lines=DIALOG[n];
  c.amaran=cTeks(c,W/2,H/2-40,30,"#ff3b3b",PS,0.5,0.5).setText("⚠ AMARAN ⚠");
  c.nama=cTeks(c,W/2,H/2-10,30,"#ffcc33",PS,0.5,0.5).setText(G.boss.name.toUpperCase()).setVisible(false);
  c.sub=cTeks(c,W/2,H/2+34,12,"#ffffff",PS,0.5,0.5).setText("BOS TAHAP "+G.lv).setVisible(false);
  c.potH=cImg(c,"wiraB",null,170,H-128,0.46);c.potB=cImg(c,"bos"+(n+1),null,170,H-128,0.42);
  c.nm=cTeks(c,240,H-182,12,"#ffcc33",PS);c.isi=cTeks(c,240,H-158,20,"#ffffff",null,0,0,580);
  c.lanjut=cTeks(c,840,H-86,13,"#9fd0ff",null,1,0).setText("Ketik / tekan kekunci ▶");
  c.mula=cTeks(c,W/2,H/2,48,"#ffcc33",PS,0.5,0.5).setText("BERTARUNG!").setVisible(false);
  snd(110,0.6,"sawtooth",0.06);
 }
 if(k==="bom"){c.lines=SKRIP.bom;c.baru=SC.textures.exists("cbom");
  if(c.baru){c.hero=cImg(c,"cbom",0,230,H,1.3,0.5,1);c.op=cImg(c,"cbom",4,W-250,H,1.3,0.5,1).setVisible(false);c.wt=cImg(c,"cbom",3,-200,H,0.8,0.5,1);c.pl=[];for(let i=0;i<3;i++)c.pl.push(cImg(c,"cbom",8,-400,0,0.75-i*0.1).setVisible(false));c.tj=cTeks(c,W/2,40,18,"#ffcc33",PS,0.5,0.5)}
  else c.hero=cImg(c,"wiraB",null,290,H-40,1.35,0.5,1);
  c.isi=cTeks(c,455,140,21,"#24305e",null,0,0,420);c.isi2=cTeks(c,c.baru?80:455,c.baru?150:300,19,"#7CFC9A",null,0,0,420)}
 if(k==="sat"){c.tg=[];for(const e of G.ens)if(!e.mati&&e.x>G.cam-20&&e.x<G.cam+W)c.tg.push([e.x-G.cam,e.y+e.h/2]);if(G.bossOn&&!G.boss.dead)c.tg.push([G.boss.x+G.boss.w/2-G.cam,G.boss.y+G.boss.h/2]);
  if(!c.tg.length)for(let i=0;i<3;i++)c.tg.push([200+i*260,GROUND-30]);
  c.tf1=cTeks(c,W/2,140,16,"#9fe8ff",null,0.5,0.5);c.tf2=cTeks(c,W/2,40,18,"#7CFC9A",PS,0.5,0.5);c.tb=cTeks(c,W/2,360,18,"#ffffff",PS,0.5,0.5).setText("TEMBAK");
  c.baru=SC.textures.exists("csat");if(c.baru){c.hero=cImg(c,"csat",0,W/2,H,1.6,0.5,1);c.rem=cImg(c,"csat",8,W/2,H/2+20,1.5).setVisible(false);c.bumi=cImg(c,"csat",15,W/2,H+120,3.4,0.5,1).setVisible(false);c.sat=cImg(c,"csat",4,W/2,190,1.1).setVisible(false);c.wt=cImg(c,"csat",3,-200,H,0.8,0.5,1).setVisible(false);c.rt=[];c.bm=[];c.ip=[];for(const q of c.tg){c.bm.push(cImg(c,"csat",13,q[0],q[1],1,0.5,1).setVisible(false));c.rt.push(cImg(c,"csat",12,q[0],q[1],0.3).setVisible(false));c.ip.push(cImg(c,"csat",14,q[0],q[1]+30,0.5,0.5,1).setVisible(false))}}}
 if(k==="intro"){c.lines=SKRIP.intro1;c.pn=0;c.pt=0;c.img=cImg(c,"intro1",0,W/2,H/2,1.25).setDepth(39);c.isi=cTeks(c,80,H-92,22,"#ffffff",null,0,0,800);c.isi.setStroke("#000000",5);
  c.jud=cTeks(c,W/2,H/2-20,40,"#ffcc33",PS,0.5,0.5).setText("TAHAP 1").setVisible(false);c.jud2=cTeks(c,W/2,H/2+34,22,"#ffffff",PS,0.5,0.5).setText("HUTAN BELANTARA").setVisible(false);
  c.lanjut=cTeks(c,W-30,H-30,13,"#9fd0ff",null,1,1).setText("Ketik / tekan kekunci ▶");snd(220,0.8,"triangle",0.04)}
 if(k==="berserk"){const n=(G.lv-1)%5;c.bos=n===0&&SC.textures.exists("bos1s")?cImg(c,"bos1s",12,W/2,H-20,1.15,0.5,0.97):cImg(c,"bos"+(n+1),null,W/2,H-30,0.9,0.5,1);c.bsc=c.bos&&c.bos.texture.key==="bos1s"?1.15:0.9;if(c.bos)c.bos.setDepth(41);
  c.amaran=cTeks(c,W/2,70,34,"#ff3b3b",PS,0.5,0.5).setText("⚠ MOD BERSERK ⚠");c.nama=cTeks(c,W/2,118,16,"#ffcc33",PS,0.5,0.5).setText(G.boss.name.toUpperCase()+" MENGAMUK!");
  c.isi=cTeks(c,W/2,H-60,22,"#ffffff",null,0.5,0.5,820);c.isi.setStroke("#000000",5);c.baris1=BERANG[n]||BERANG[0];snd(55,1.5,"sawtooth",0.09);goncang(30)}
 if(k==="art"){c.lines=SKRIP.art;c.baru=SC.textures.exists("cart");if(!c.baru){tamatCine();return}
  c.hero=cImg(c,"cart",0,230,H,1.3,0.5,1);c.op=cImg(c,"cart",4,W-250,H,1.3,0.5,1).setVisible(false);c.trk=cImg(c,"cart",8,W/2-60,H-40,1.6,0.5,1).setVisible(false);c.wt=cImg(c,"cart",3,-200,H,0.8,0.5,1).setVisible(false);
  c.mk=cImg(c,"cart",14,0,0,0.25).setVisible(false);c.rk=[];for(let i=0;i<4;i++)c.rk.push(cImg(c,"cart",12,0,0,0.3).setVisible(false));
  c.isi=cTeks(c,455,140,21,"#24305e",null,0,0,420);c.isi2=cTeks(c,80,150,19,"#7CFC9A",null,0,0,420);c.tj=cTeks(c,W/2,40,18,"#ffcc33",PS,0.5,0.5);c.gl=[];for(let i=0;i<8;i++){c.gl.push(cTeks(c,300+i*60+30,80,16,"#3a2a10",PS,0.5,0.5).setText("ABCDEFGH"[i]).setVisible(false));c.gl.push(cTeks(c,280,110+i*50+25,16,"#3a2a10",PS,0.5,0.5).setText(String(i+1)).setVisible(false))}}
 if(k==="met"){c.m=[];for(let i=0;i<6;i++)c.m.push({x:W*0.55+i*110,y:-60-i*70,v:5+Math.random()*1.5});c.tj=cTeks(c,W/2,48,16,"#ffcc33",PS,0.5,0.5)}
 G.cine=c;
}
function tamatCine(){const c=G&&G.cine;if(!c)return;c.obj.forEach(function(o){o.destroy()});c.g.destroy();c.g2.destroy();G.cine=null;if(c.k==="bos")G.boss.y=170;if(c.selesai)c.selesai()}
function lanjutCine(){const c=G&&G.cine;if(!c||c.t<12)return;
 if(c.k==="intro"){if(c.huruf<c.lines[c.pn].length)c.huruf=c.lines[c.pn].length;else c.lompat=1;return}
 if(c.k==="bos"){if(c.t<150){c.t=150;return}const L=c.lines[c.baris];if(!L)return;if(c.huruf<L[1].length){c.huruf=L[1].length;return}c.baris++;c.huruf=0;c.tunggu=0;return}
 tamatCine()}
function taip(c,teks,laju){c.huruf=Math.min(teks.length,c.huruf+laju);return teks.slice(0,Math.floor(c.huruf))}
function langit(g,c,a){g.fillStyle(0x02030c,a);g.fillRect(0,0,W,H);for(const b of c.bintang){g.fillStyle(0xffffff,a*(0.4+0.6*Math.abs(Math.sin(c.t*0.05+b[0]))));g.fillRect(b[0],b[1],b[2],b[2])}}
function kemasCine(f){
 const c=G.cine;c.t+=f;const g=c.g,g2=c.g2,t=c.t;g.clear();g2.clear();
 if(c.k==="bos"){
  const B=G.boss,bar=Math.min(70,t*3);g.fillStyle(0x000000,1);g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar);
  B.y=t<60?-300+470*Phaser.Math.Easing.Bounce.Out(Math.min(1,t/60)):170+Math.sin(t*0.03)*10;
  if(t>=40&&!c.gegar){c.gegar=1;goncang(28);snd(60,1,"sawtooth",0.08)}
  c.amaran.setVisible(t<60&&Math.floor(t/8)%2===0);
  const kad=t>=60&&t<150;c.nama.setVisible(kad);c.sub.setVisible(kad);
  if(kad){const k=Phaser.Math.Easing.Back.Out(Math.min(1,(t-60)/18));c.nama.setX(W/2+(1-k)*700);c.sub.setX(W/2-(1-k)*700);g.fillStyle(0x000000,0.55);g.fillRect(0,H/2-50,W,110)}
  const L=c.lines[c.baris],dlg=t>=150&&!!L;
  [c.nm,c.isi,c.lanjut].forEach(function(o){o.setVisible(dlg)});if(c.potH)c.potH.setVisible(dlg&&L[0]==="h");if(c.potB)c.potB.setVisible(dlg&&L[0]==="b");
  if(dlg){g.fillStyle(0x10142e,0.94);g.fillRoundedRect(100,H-196,760,128,16);g.lineStyle(3,L[0]==="h"?0x6ab0ff:0xff5e5e);g.strokeRoundedRect(100,H-196,760,128,16);
   g.fillStyle(0xffffff,0.12);g.fillCircle(170,H-132,52);
   c.nm.setText(L[0]==="h"?"WIRA":G.boss.name.toUpperCase()).setColor(L[0]==="h"?"#6ab0ff":"#ff8080");
   const sblm=Math.floor(c.huruf);c.isi.setText(taip(c,L[1],1.1*f));if(Math.floor(c.huruf)>sblm&&sblm%3===0)snd(L[0]==="h"?660:240,0.04,"square",0.015);
   c.lanjut.setAlpha(c.huruf>=L[1].length?0.5+0.5*Math.sin(t*0.15):0);
   if(c.huruf>=L[1].length){c.tunggu+=f;if(c.tunggu>170){c.baris++;c.huruf=0;c.tunggu=0}}}
  if(t>=150&&!L){if(!c.tm){c.tm=t;snd(880,0.3,"square",0.05)}const k=(t-c.tm)/40;c.mula.setVisible(true).setScale(0.5+Math.min(1,k*3)*0.7).setAlpha(k<0.8?1:(1-k)*5);if(k>=1)tamatCine()}
  return;
 }
 const a=Math.min(1,t/10);
 if(c.k==="bom"&&c.baru){
  const L0=c.lines[0][1],L1=c.lines[1][1];
  if(t<140){g.fillStyle(0x0b1020,0.94*a);g.fillRect(0,0,W,H);g.fillStyle(0x1b2a4a,a);g.fillRect(0,H-40,W,40);
   const sb=Math.floor(c.huruf);c.isi.setText(taip(c,L0,0.9*f));if(Math.floor(c.huruf)>sb&&sb%3===0)snd(700,0.03,"square",0.012);
   c.hero.setFrame(c.huruf<L0.length?(Math.floor(t/7)%2?0:2):1);
   g.fillStyle(0xffffff,a);g.fillRoundedRect(440,120,460,120,16);g.fillTriangle(440,200,400,222,452,180)}
  else if(t<250){if(!c.r){c.r=1;c.huruf=0;c.hero.setVisible(false);c.isi.setVisible(false);c.op.setVisible(true);for(let i=0;i<5;i++)setTimeout(function(){snd(200+Math.random()*900,0.05,"sawtooth",0.02)},i*40)}
   g.fillStyle(0x0c1f14,1);g.fillRect(0,0,W,H);g.lineStyle(1,0x33ff66,0.12);for(let x=0;x<W;x+=40)g.lineBetween(x,0,x,H);for(let y=0;y<H;y+=40)g.lineBetween(0,y,W,y);
   for(let i=0;i<12;i++){g.fillStyle([0x33ff66,0xffcc33,0xff4d4d][i%3],Math.floor(t/9+i)%3?0.9:0.2);g.fillCircle(40+i*30,H-60,5)}
   g.fillStyle(0x0d2b12,0.95);g.fillRoundedRect(60,130,460,120,14);g.lineStyle(2,0x33ff66);g.strokeRoundedRect(60,130,460,120,14);
   const sb=Math.floor(c.huruf);c.isi2.setText(taip(c,L1,1*f));if(Math.floor(c.huruf)>sb&&sb%3===0)snd(420,0.03,"square",0.012);
   const tk=t>=205&&t<228;c.op.setFrame(c.huruf<L1.length?(Math.floor(t/7)%2?4:5):tk?6:t>=228?7:5);
   if(tk){if(!c.bp){c.bp=1;snd(1200,0.12,"square",0.05);setTimeout(function(){snd(1500,0.12,"square",0.05)},120)}if(Math.floor(t/4)%2){g2.fillStyle(0xff2020,0.18);g2.fillRect(0,0,W,H)}}}
  else{if(!c.s3){c.s3=1;c.op.setVisible(false);c.isi2.setVisible(false);c.pl.forEach(function(o){o.setVisible(true)});snd(80,1.2,"sawtooth",0.05)}
   langit(g,c,1);g.fillStyle(0x10233f,1);g.fillRect(0,H-90,W,90);g.fillStyle(0x0a1628,1);for(let i=0;i<8;i++)g.fillTriangle(i*140-40,H-90,i*140+50,H-170-(i%3)*30,i*140+140,H-90);
   const u=t-250;c.pl.forEach(function(o,i){o.setFrame(8+Math.floor(t/4)%4).setPosition(-260+(u-i*14)*16,110+i*95+Math.sin(t*0.1+i)*4)});
   c.tj.setText(taip(c,"✈️ PESAWAT PENGEBOM BERLEPAS!",0.6*f));
   c.wt.setPosition(-200+Math.min(1,u/20)*340,H+10);
   if(t>335){g2.fillStyle(0xffffff,Math.min(1,(t-335)/10));g2.fillRect(0,0,W,H)}
   if(t>345)tamatCine()}
  return;
 }
 if(c.k==="bom"){
  g.fillStyle(0x0b1020,0.93*a);g.fillRect(0,0,W,H);g.fillStyle(0x1b2a4a,a);g.fillRect(0,H-40,W,40);
  /* walkie-talkie */
  const wx=322,wy=232;g.fillStyle(0x222222,a);g.fillRoundedRect(wx,wy,40,84,8);g.fillRect(wx+26,wy-40,7,42);g.fillStyle(0x444444,a);for(let i=0;i<4;i++)g.fillRect(wx+7,wy+38+i*9,26,4);
  g.fillStyle(Math.floor(t/10)%2?0x33ff66:0x116622,a);g.fillCircle(wx+12,wy+16,5);
  if(t<130){g.fillStyle(0xffffff,a);g.fillRoundedRect(440,120,460,120,16);g.fillTriangle(440,200,412,224,452,180);const sb=Math.floor(c.huruf);c.isi.setText(taip(c,c.lines[0][1],0.9*f));if(Math.floor(c.huruf)>sb&&sb%3===0)snd(700,0.03,"square",0.012)}
  else{if(!c.r){c.r=1;c.huruf=0;for(let i=0;i<5;i++)setTimeout(function(){snd(200+Math.random()*900,0.05,"sawtooth",0.02)},i*40)}
   c.isi.setText(c.lines[0][1]);g.fillStyle(0xffffff,0.5);g.fillRoundedRect(440,120,460,120,16);
   g.fillStyle(0x0d2b12,0.95);g.fillRoundedRect(440,285,460,110,14);g.lineStyle(2,0x33ff66);g.strokeRoundedRect(440,285,460,110,14);c.isi2.setText(taip(c,c.lines[1][1],1*f))}
  if(t>175)for(let i=0;i<3;i++){const px=-120+(t-175-i*6)*14,py=50+i*22;g.fillStyle(0x34495e,1);g.fillEllipse(px,py,70,14);g.fillTriangle(px-4,py,px-18,py-22,px+6,py);g.fillTriangle(px-4,py,px-18,py+22,px+6,py)}
  if(t>235)tamatCine();return;
 }
 if(c.k==="sat"&&c.baru){
  if(t<95){g.fillStyle(0x0b1020,0.94*a);g.fillRect(0,0,W,H);c.tf1.setVisible(true).setAlign("center").setText("🛰️ SATELIT WIRA-1\nSTATUS: "+(t<75?"SEDIA":"MENGHUBUNGI..."));c.tf1.setY(40);c.tb.setVisible(false);
   const h=t<45;c.hero.setVisible(h).setFrame(t<25?0:1);c.rem.setVisible(!h).setFrame(t<60?8:t<75?9:t<88?10:11);
   if(t>=75&&!c.bp){c.bp=1;snd(1200,0.12,"square",0.05);setTimeout(function(){snd(1500,0.12,"square",0.05)},120)}
   if(t>=88){g2.fillStyle(0xffffff,(t-88)/7);g2.fillRect(0,0,W,H)}}
  else if(t<150){if(!c.s2){c.s2=1;c.tf1.setVisible(false);c.hero.setVisible(false);c.rem.setVisible(false);c.bumi.setVisible(true);c.sat.setVisible(true);snd(300,0.4,"sine",0.04)}
   langit(g,c,1);const u=t-95;c.sat.setFrame(u<14?4:u<28?5:u<42?6:7).setY(190+Math.sin(t*0.05)*6);c.tf2.setText("SATELIT WIRA-1 DALAM ORBIT");
   if(u>=28&&!c.cs){c.cs=1;snd(500,0.6,"sawtooth",0.04)}
   if(t>135){g2.fillStyle(0xffffff,(t-135)/15);g2.fillRect(0,0,W,H)}}
  else{if(!c.s3){c.s3=1;c.bumi.setVisible(false);c.sat.setVisible(false);c.wt.setVisible(true)}
   g.fillStyle(0x02180a);g.fillRect(0,0,W,H);g.lineStyle(1,0x33ff66,0.18);for(let x=0;x<W;x+=40)g.lineBetween(x,0,x,H);for(let y=0;y<H;y+=40)g.lineBetween(0,y,W,y);
   const sl=((t-150)*8)%H;g.fillStyle(0x33ff66,0.12);g.fillRect(0,sl,W,18);g.fillStyle(0x0a3d1a,0.8);g.fillRect(0,GROUND,W,H-GROUND);
   const kunci=t>=190;
   c.tg.forEach(function(q,i){const sc=kunci?0.28:Math.max(0.28,0.9-(t-150)*0.016);c.rt[i].setVisible(t<230).setScale(sc).setRotation(kunci?0:t*0.05).setAlpha(kunci&&Math.floor(t/4)%2?0.6:1);
    if(t>=215){const w=Math.max(8,60-(t-215)*1.5);c.bm[i].setVisible(true).setDisplaySize(w*3,q[1]).setPosition(q[0],q[1]);c.ip[i].setVisible(true).setScale(0.45+Math.min(0.3,(t-215)*0.02))}});
   if(kunci&&!c.kc){c.kc=1;snd(1500,0.25,"square",0.05)}
   c.wt.setPosition(-200+Math.min(1,(t-150)/20)*330,H+10);
   c.tf2.setText(kunci?"SASARAN DIKUNCI: "+c.tg.length:"MENGUNCI SASARAN"+".".repeat(1+Math.floor(t/10)%3));
   if(t>=215&&!c.tb2){c.tb2=1;snd(900,0.6,"sawtooth",0.07);goncang(10)}
   if(t>240){g2.fillStyle(0xffffff,Math.min(1,(t-240)/10));g2.fillRect(0,0,W,H)}
   if(t>252)tamatCine()}
  return;
 }
 if(c.k==="sat"){
  if(t<95){
   g.fillStyle(0x0b1020,0.93*a);g.fillRect(0,0,W,H);
   const px=W/2-125;g.fillStyle(0x222831);g.fillRoundedRect(px,50,250,440,30);g.fillStyle(0x0d3b66);g.fillRoundedRect(px+14,86,222,360,12);g.fillStyle(0x444444);g.fillRoundedRect(W/2-25,62,50,8,4);
   c.tf1.setText("🛰️ SATELIT WIRA-1\nSTATUS: "+(t<62?"SEDIA":"MENGHUBUNGI...")).setVisible(true).setAlign("center");
   const tekan=t>=60&&t<72;g.fillStyle(tekan?0xff8a8a:0xe74c3c);g.fillCircle(W/2,360,tekan?40:46);g.lineStyle(4,0xffffff,0.6);g.strokeCircle(W/2,360,tekan?40:46);c.tb.setVisible(true).setScale(tekan?0.9:1);
   const k=Math.min(1,t/58),fx=W/2+260-(260-20)*k,fy=H+60-(H+60-385)*k;g2.fillStyle(0xf1c27d);g2.fillCircle(fx,fy,26);g2.fillRect(fx-14,fy,28,140);
   if(t>=62&&!c.bp){c.bp=1;snd(1200,0.12,"square",0.05);setTimeout(function(){snd(1500,0.12,"square",0.05)},120)}
   if(t>72&&Math.floor(t/6)%2){g.fillStyle(0xffffff,0.15);g.fillRoundedRect(px+14,86,222,360,12)}
  }else{c.tf1.setVisible(false);c.tb.setVisible(false);
   if(t<150){langit(g,c,1);g.fillStyle(0x1e5aa8);g.fillCircle(W/2,H+520,650);g.fillStyle(0x2e8b57);g.fillEllipse(W/2-160,H-90,260,70);g.fillEllipse(W/2+210,H-60,200,60);g.lineStyle(14,0x7fdbff,0.25);g.strokeCircle(W/2,H+520,662);
    const sx=W/2+Math.sin(t*0.03)*40,sy=150;g.fillStyle(0xbdc3c7);g.fillRect(sx-18,sy-14,36,28);g.fillStyle(0x2e86de);g.fillRect(sx-80,sy-9,56,18);g.fillRect(sx+24,sy-9,56,18);g.fillStyle(0xe74c3c);g.fillCircle(sx,sy+20,6);
    c.tf2.setText("SATELIT WIRA-1 DALAM ORBIT");
    if(t>125){g.fillStyle(0xffffff,(t-125)/25);g.fillRect(0,0,W,H)}}
   else{
    g.fillStyle(0x02180a);g.fillRect(0,0,W,H);g.lineStyle(1,0x33ff66,0.18);for(let x=0;x<W;x+=40)g.lineBetween(x,0,x,H);for(let y=0;y<H;y+=40)g.lineBetween(0,y,W,y);
    const sl=((t-150)*8)%H;g.fillStyle(0x33ff66,0.12);g.fillRect(0,sl,W,18);g.fillStyle(0x0a3d1a,0.8);g.fillRect(0,GROUND,W,H-GROUND);
    const kunci=t>=190;
    for(const q of c.tg){const r=kunci?16:Math.max(16,70-(t-150)*1.5);g.lineStyle(2,kunci?0xff3b3b:0x33ff66);g.strokeCircle(q[0],q[1],r);g.lineBetween(q[0]-r-8,q[1],q[0]+r+8,q[1]);g.lineBetween(q[0],q[1]-r-8,q[0],q[1]+r+8);
     if(t>=215){const w=Math.max(4,30-(t-215)*1.2);g.fillStyle(0x00f0ff,0.4);g.fillRect(q[0]-w,0,w*2,q[1]);g.fillStyle(0xe0ffff);g.fillRect(q[0]-w/3,0,w*2/3,q[1])}}
    if(kunci&&!c.kc){c.kc=1;snd(1500,0.25,"square",0.05)}
    c.tf2.setText(kunci?"SASARAN DIKUNCI: "+c.tg.length:"MENGUNCI SASARAN"+".".repeat(1+Math.floor(t/10)%3));
    if(t>=215&&!c.tb2){c.tb2=1;snd(900,0.6,"sawtooth",0.07);goncang(10)}
    if(t>240){g2.fillStyle(0xffffff,Math.min(1,(t-240)/10));g2.fillRect(0,0,W,H)}
    if(t>252)tamatCine();
   }}
  return;
 }
 if(c.k==="intro"){
  const PD=300,L=c.lines[c.pn];c.pt+=f;const u=c.pt;
  if(u>=PD||c.lompat){c.lompat=0;c.pn++;c.pt=0;c.huruf=0;if(c.pn>=6){tamatCine();return}c.img.setFrame(c.pn);
   if(c.pn===1){snd(60,1.2,"sawtooth",0.08);goncang(18)}if(c.pn===2){snd(900,0.5,"sawtooth",0.05);goncang(8)}if(c.pn===4)for(let i=0;i<5;i++)setTimeout(function(){snd(200+Math.random()*900,0.05,"sawtooth",0.02)},i*40);if(c.pn===5)snd(440,0.6,"square",0.05);return}
  const pan=[[0,0,-20,0],[0,10,0,-10],[-30,0,20,0],[0,-10,0,10],[20,0,-20,0],[-20,0,30,0]][c.pn],k=u/PD;
  c.img.setScale(1.22+k*0.1).setPosition(W/2+pan[0]+(pan[2]-pan[0])*k,H/2+pan[1]+(pan[3]-pan[1])*k);
  if(c.pn===1&&Math.random()<0.02){g2.fillStyle(0xd9a0ff,0.5);g2.fillRect(0,0,W,H);snd(80,0.4,"sawtooth",0.05)}
  const bar=56;g.fillStyle(0x000000,1);g.fillRect(0,0,W,bar);g.fillRect(0,H-bar-50,W,bar+50);
  if(u<15){g2.fillStyle(0x000000,1-u/15);g2.fillRect(0,0,W,H)}if(u>PD-15){g2.fillStyle(0x000000,(u-(PD-15))/15);g2.fillRect(0,0,W,H)}
  const sb=Math.floor(c.huruf);c.isi.setText(taip(c,L,0.7*f));if(Math.floor(c.huruf)>sb&&sb%3===0)snd(c.pn===4?420:640,0.03,"square",0.01);
  const akhir=c.pn===5&&u>90;c.jud.setVisible(akhir);c.jud2.setVisible(akhir);if(akhir){const e=Math.min(1,(u-90)/20);c.jud.setScale(0.4+e*0.6);g.fillStyle(0x000000,0.55*e);g.fillRect(0,H/2-60,W,120)}
  c.lanjut.setAlpha(c.huruf>=L.length?0.5+0.5*Math.sin(t*0.15):0);
  return;
 }
 if(c.k==="berserk"){
  g.fillStyle(0x200000,0.85*a);g.fillRect(0,0,W,H);
  for(let i=0;i<6;i++){g.lineStyle(6,0xff2020,0.25+0.2*Math.sin(t*0.3+i));g.strokeCircle(W/2,H/2+40,80+i*50+(t*3)%50)}
  if(c.bos){const sc=c.bsc+Math.min(0.35,t*0.006);if(c.bos.texture.key==="bos1s")c.bos.setFrame(12+Math.floor(t/12)%3);c.bos.setScale(sc).setX(W/2+(Math.random()-0.5)*(t<150?14:4)).setTint(Math.floor(t/5)%2?0xff3030:0xff9090)}
  c.amaran.setVisible(Math.floor(t/8)%2===0).setScale(1+Math.sin(t*0.2)*0.05);
  if(Math.floor(t)%40===0&&!c["g"+Math.floor(t)]){c["g"+Math.floor(t)]=1;goncang(14);snd(70,0.5,"sawtooth",0.06)}
  const sb=Math.floor(c.huruf);if(t>30){c.isi.setText(taip(c,c.baris1,0.8*f));if(Math.floor(c.huruf)>sb&&sb%3===0)snd(200,0.04,"sawtooth",0.02)}
  if(t>200){g2.fillStyle(0xff0000,Math.min(0.8,(t-200)/20));g2.fillRect(0,0,W,H)}
  if(t>220)tamatCine();
  return;
 }
 if(c.k==="art"){
  const L=c.lines,sb=Math.floor(c.huruf);
  const bual=function(o,teks,laju,bunyi){o.setText(taip(c,teks,laju*f));if(Math.floor(c.huruf)>sb&&sb%3===0)snd(bunyi,0.03,"square",0.012);return c.huruf<teks.length};
  const panel=function(){g.fillStyle(0x0c1f14,1);g.fillRect(0,0,W,H);g.lineStyle(1,0x33ff66,0.12);for(let x=0;x<W;x+=40)g.lineBetween(x,0,x,H);for(let y=0;y<H;y+=40)g.lineBetween(0,y,W,y);g.fillStyle(0x0d2b12,0.95);g.fillRoundedRect(60,130,460,120,14);g.lineStyle(2,0x33ff66);g.strokeRoundedRect(60,130,460,120,14)};
  const radio=function(){for(let i=0;i<5;i++)setTimeout(function(){snd(200+Math.random()*900,0.05,"sawtooth",0.02)},i*40)};
  if(t<140){g.fillStyle(0x0b1020,0.94*a);g.fillRect(0,0,W,H);g.fillStyle(0xffffff,a);g.fillRoundedRect(440,120,460,120,16);g.fillTriangle(440,200,400,222,452,180);
   c.hero.setFrame(bual(c.isi,L[0][1],0.9,700)?(Math.floor(t/7)%2?0:2):0)}
  else if(t<240){if(c.fasa!==2){c.fasa=2;c.huruf=0;radio();c.hero.setVisible(false);c.isi.setVisible(false);c.op.setVisible(true)}panel();
   c.op.setFrame(bual(c.isi2,L[1][1],1,420)?(Math.floor(t/7)%2?4:5):5)}
  else if(t<370){if(c.fasa!==3){c.fasa=3;c.huruf=0;c.op.setVisible(false);c.isi2.setVisible(false);c.hero.setVisible(true).setFrame(1).setPosition(150,H).setScale(0.95);c.gl.forEach(function(o){o.setVisible(true)});c.isi.setVisible(true).setPosition(300,H-70).setColor("#ffffff").setWordWrapWidth(600)}
   g.fillStyle(0x05080f,1);g.fillRect(0,0,W,H);g.fillStyle(0xe9dcb8,1);g.fillRoundedRect(260,60,540,440,10);g.fillStyle(0x9cc28a,0.5);g.fillEllipse(420,200,220,140);g.fillEllipse(640,360,240,160);g.fillStyle(0x7fb3d5,0.5);g.fillEllipse(560,180,120,60);
   g.lineStyle(1,0x6b5a3a,0.6);for(let i=0;i<=8;i++){g.lineBetween(300+i*60,100,300+i*60,500);g.lineBetween(300,100+i*50,780,100+i*50)}
   const tx=300+1*60+30,ty=100+6*50+25,kunci=t>=330;
   g.fillStyle(0x000000,0.7);g.fillRect(260,H-80,640,60);bual(c.isi,L[2][1],0.8,700);
   if(t>=300){const k=Math.min(1,(t-300)/30);c.mk.setVisible(true).setPosition(tx,ty).setScale(1.3-0.92*k).setRotation((1-k)*3).setAlpha(kunci&&Math.floor(t/4)%2?0.5:1)}
   if(kunci&&!c.kc){c.kc=1;snd(1500,0.25,"square",0.05)}
   c.tj.setText(kunci?"KOORDINAT DIKUNCI: B-7":"MENCARI KOORDINAT"+".".repeat(1+Math.floor(t/10)%3))}
  else if(t<420){if(c.fasa!==4){c.fasa=4;c.huruf=0;radio();c.hero.setVisible(false);c.mk.setVisible(false);c.tj.setText("");c.gl.forEach(function(o){o.setVisible(false)});c.isi.setVisible(false);c.isi2.setVisible(true);c.op.setVisible(true).setFrame(6)}panel();bual(c.isi2,L[3][1],1.2,420)}
  else{if(c.fasa!==5){c.fasa=5;c.op.setVisible(false);c.isi2.setVisible(false);c.trk.setVisible(true);c.wt.setVisible(true)}
   const u=t-420;g.fillStyle(0x2a3d5c,1);g.fillRect(0,0,W,H);g.fillStyle(0xf39c5a,0.35);g.fillRect(0,H-200,W,200);g.fillStyle(0x4a3b28,1);g.fillRect(0,H-60,W,60);
   c.trk.setFrame(u<20?8:u<30?9:u<55?10:11);
   if(u>=30&&!c.tb){c.tb=1;snd(90,0.8,"sawtooth",0.08);goncang(14)}
   c.rk.forEach(function(o,i){const v=u-30-i*5;o.setVisible(v>0).setPosition(W/2+20+v*16,H-260-v*11)});
   c.tj.setText(u>=30?"TEMBAK!":"MELARAS MERIAM...");c.wt.setPosition(-200+Math.min(1,u/20)*330,H+10);
   if(u>65){g2.fillStyle(0xffffff,Math.min(1,(u-65)/10));g2.fillRect(0,0,W,H)}
   if(u>75)tamatCine()}
  return;
 }
 if(c.k==="met"){
  langit(g,c,a);const ex=W/2,ey=H+900,er=1000;
  g.fillStyle(0x1e5aa8);g.fillCircle(ex,ey,er);g.fillStyle(0x2e8b57);g.fillEllipse(W/2-200,H-50,300,60);g.fillEllipse(W/2+240,H-30,240,50);
  for(let k=1;k<=4;k++){g.lineStyle(10,0x7fdbff,0.18/k);g.strokeCircle(ex,ey,er+k*12)}
  c.tj.setText(taip(c,"☄️ METEOR MENERJAH ATMOSFERA!",0.6*f));
  for(const m of c.m){m.x-=m.v*0.75*f;m.y+=m.v*f;const dist=Math.hypot(m.x-ex,m.y-ey),api=dist<er+70;
   if(api){m.panas=Math.min(1,(m.panas||0)+0.03*f);const L=40+m.panas*110;g.lineStyle(16*m.panas+4,0xff4400,0.5);g.lineBetween(m.x,m.y,m.x+L*0.6,m.y-L);g.lineStyle(7,0xffcc33,0.9);g.lineBetween(m.x,m.y,m.x+L*0.35,m.y-L*0.6);g.fillStyle(0xfff3b0);g.fillCircle(m.x,m.y,9+m.panas*4);g.fillStyle(0xff7b00,0.35);g.fillCircle(m.x,m.y,22+m.panas*10)}
   else{g.lineStyle(2,0xaaaaaa,0.4);g.lineBetween(m.x,m.y,m.x+14,m.y-22);g.fillStyle(0x8d7b68);g.fillCircle(m.x,m.y,8)}
   if(api&&!m.bunyi){m.bunyi=1;snd(120,0.6,"sawtooth",0.04)}}
  if(t>185){g2.fillStyle(0xff7b00,Math.min(1,(t-185)/25));g2.fillRect(0,0,W,H)}
  if(t>215)tamatCine();
 }
}

/* ---------- Adegan Phaser ---------- */
class Adegan extends Phaser.Scene{
 constructor(){super("Utama")}
 preload(){
  this.load.on("progress",function(v){const pc=Math.round(v*100);$("loadBar").style.width=pc+"%";$("loadTxt").textContent="Memuatkan... "+pc+"%"});
  this.load.spritesheet("wira","assets/sprites/wira.png",{frameWidth:92,frameHeight:92});
  this.load.spritesheet("wira2","assets/sprites/wira2.png",{frameWidth:92,frameHeight:92});
  this.load.spritesheet("cbom","assets/sprites/cine_bom.png",{frameWidth:300,frameHeight:300});
  this.load.spritesheet("csat","assets/sprites/cine_sat.png",{frameWidth:300,frameHeight:300});
  this.load.spritesheet("cart","assets/sprites/cine_art.png",{frameWidth:300,frameHeight:300});
  this.load.spritesheet("intro1","assets/intro/tahap1.jpg",{frameWidth:800,frameHeight:450});
  this.load.spritesheet("bos1s","assets/sprites/bos1_anim.png",{frameWidth:300,frameHeight:300});
  this.load.image("wiraB","assets/sprites/wira_besar.png");
  this.load.spritesheet("askar","assets/sprites/askar.png",{frameWidth:96,frameHeight:96});
  this.load.image("dron","assets/sprites/dron.png");
  this.load.image("menara","assets/sprites/menara.png");
  this.load.image("laras","assets/sprites/menara_laras.png");
  this.load.image("raksasa","assets/sprites/raksasa-ejaan.png");
  this.load.image("lendir","assets/sprites/lendir-soalan.png");
  this.load.spritesheet("vfx","assets/sprites/vfx.png",{frameWidth:96,frameHeight:96});
  this.load.spritesheet("letupan","assets/sprites/letupan.png",{frameWidth:38,frameHeight:44});
  this.load.image("nyawa","assets/ui/nyawa.png");
  for(let i=1;i<=5;i++){this.load.image("bos"+i,"assets/sprites/bos"+i+".png");this.load.image("bg"+i,"assets/bg/tema"+i+".png")}
 }
 create(){
  SC=this;
  if(!this.textures.exists("px"))buatTekstur(this);
  /* latar: sambung gambar asal + cerminannya supaya tiada garis sambungan */
  for(let i=1;i<=5;i++){const k="bg"+i;if(!this.textures.exists(k)||this.textures.exists("bgc"+i))continue;
   const im=this.textures.get(k).getSourceImage(),ct=this.textures.createCanvas("bgc"+i,im.width*2,im.height),c=ct.getContext();
   c.drawImage(im,0,0);c.save();c.translate(im.width*2,0);c.scale(-1,1);c.drawImage(im,0,0);c.restore();ct.refresh()}
  if(!this.anims.exists("w_diam")&&this.textures.exists("wira")){const A=this.anims,fr=function(a,b){return A.generateFrameNumbers("wira",{start:a,end:b})};
   A.create({key:"w_diam",frames:fr(0,3),frameRate:4,repeat:-1,yoyo:true});
   A.create({key:"w_tembak",frames:fr(4,6),frameRate:14,repeat:-1});
   A.create({key:"w_laritembak",frames:[{key:"wira",frame:23},{key:"wira",frame:22}],frameRate:7,repeat:-1});
   if(this.textures.exists("wira2")){const f2=function(a,b){return A.generateFrameNumbers("wira2",{start:a,end:b})};
    A.create({key:"x_pistol",frames:f2(0,3),frameRate:11,repeat:-1});A.create({key:"x_mesin",frames:f2(4,7),frameRate:11,repeat:-1});
    A.create({key:"x_patah",frames:f2(8,11),frameRate:11,repeat:-1});A.create({key:"x_api",frames:f2(12,15),frameRate:11,repeat:-1});
    A.create({key:"x_roket",frames:f2(16,19),frameRate:8,repeat:-1});A.create({key:"x_lariroket",frames:f2(20,23),frameRate:11,repeat:-1});
    A.create({key:"x_laser",frames:f2(24,27),frameRate:12,repeat:-1});A.create({key:"x_larilaser",frames:f2(28,31),frameRate:11,repeat:-1})}
   A.create({key:"w_mesin",frames:fr(29,31),frameRate:16,repeat:-1});
   A.create({key:"w_patah",frames:fr(33,35),frameRate:10,repeat:-1});
   A.create({key:"w_api",frames:fr(37,39),frameRate:12,repeat:-1});
   A.create({key:"w_lutut",frames:fr(8,10),frameRate:12,repeat:-1});
   A.create({key:"w_rehat",frames:fr(12,14),frameRate:2,repeat:-1,yoyo:true});
   A.create({key:"w_lari",frames:fr(16,19),frameRate:11,repeat:-1});
   A.create({key:"w_serong",frames:fr(24,27),frameRate:12,repeat:-1})}
  if(!this.anims.exists("a_diam")&&this.textures.exists("askar")){const A=this.anims,fr=function(a,b){return A.generateFrameNumbers("askar",{start:a,end:b})};
   A.create({key:"a_diam",frames:fr(0,3),frameRate:4,repeat:-1,yoyo:true});
   A.create({key:"a_jalan",frames:fr(4,7),frameRate:8,repeat:-1});
   A.create({key:"a_tembak",frames:fr(8,11),frameRate:12,repeat:-1});
   A.create({key:"a_jatuh",frames:fr(12,15),frameRate:10});
   A.create({key:"a_panik",frames:fr(16,19),frameRate:12,repeat:-1});
   A.create({key:"a_pengsan",frames:[20,21,23].map(function(n){return {key:"askar",frame:n}}),frameRate:8});
   A.create({key:"a_hangus",frames:fr(24,27),frameRate:6})}
  if(!this.anims.exists("v_letup")&&this.textures.exists("vfx")){const A=this.anims,fr=function(a,b){return A.generateFrameNumbers("vfx",{start:a,end:b})};
   A.create({key:"v_muncung",frames:fr(0,3),frameRate:28});A.create({key:"v_peluru",frames:fr(4,6),frameRate:14,repeat:-1});
   A.create({key:"v_patah",frames:fr(8,11),frameRate:22});A.create({key:"v_api",frames:fr(12,15),frameRate:12,repeat:-1});
   A.create({key:"v_roket",frames:fr(16,19),frameRate:14,repeat:-1});A.create({key:"v_cetus",frames:fr(20,23),frameRate:24});
   A.create({key:"v_letup",frames:fr(24,27),frameRate:12});A.create({key:"v_laser",frames:fr(29,31),frameRate:16,repeat:-1})}
  if(!this.anims.exists("letup")&&this.textures.exists("letupan"))this.anims.create({key:"letup",frames:this.anims.generateFrameNumbers("letupan",{start:0,end:7}),frameRate:20,hideOnComplete:true});
  if(!G){
   if(!SIAP){SIAP=true;isiSemuaPotret();let c=null;try{c=localStorage.getItem("wbk_cur")}catch(e){}if(c&&loadUsers()[c]){user=c;menu()}else show("authScr")}
   return;
  }
  binaTahap(this);
  if(G.lv===1&&!G.demo&&this.textures.exists("intro1")&&typeof U==="function"){const me=U();if(me&&!me.intro1)mulaCine("intro",function(){const us=loadUsers();if(us[user]){us[user].intro1=1;saveUsers(us)}})}
  lukis(this);
  const sc=this.scale;setTimeout(function(){sc.getParentBounds();sc.refresh()},50);
 }
 update(time,delta){
  if(!G||G.over||!G.p)return;
  const f=Math.min(3,delta/16.667);
  if(G.cine){if(!G.paused)kemasCine(f)}else if(!G.paused)kemaskini(f);
  if(G.over||!G.hud)return;
  lukis(this);
 }
}
const PERMAINAN=new Phaser.Game({type:Phaser.AUTO,parent:"cvWrap",width:W,height:H,backgroundColor:"#000000",pixelArt:true,
 scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[Adegan],banner:false});
if(window.ResizeObserver)new ResizeObserver(function(){if(SC){SC.scale.getParentBounds();SC.scale.refresh()}}).observe($("cvWrap"));

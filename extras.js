/* ===== EXTRAS (etapa 2) — carregado depois de script.js; não remove nada do jogo original ===== */
/* Novidades: lança-foguetes (tecla 3), fuzil de energia (tecla 4), médico revive aliados (F),
   música cinematográfica sintetizada e vozes de rádio. */
cfg.mus=1;cfg.voice=1;

/* ---------- ARMAS NOVAS ---------- */
W.push(
 {n:'RXP-1 LANÇA-FOGUETES',dmg:0,rpm:40,mag:1,res0:7,rel:2.6,auto:0,sp:0,rec:.06,rocket:1},
 {n:'PL-5 FUZIL DE ENERGIA',dmg:26,rpm:520,mag:30,res0:150,rel:1.8,auto:1,sp:.008,rec:.01,energy:1}
);
W.forEach(w=>{w.am=w.mag;w.rs=w.res0});

(function buildGuns(){
 const rk=mkGun(false,6),en=mkGun(false,7),
 add=(g,geo,mat,sx,sy,sz,x,y,z,rx)=>{const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.x=rx||0;g.add(m);return m};
 // lança-foguetes: tubo grande + ogiva brilhante
 add(rk,UG.c,AM(0x3a4048),.075,.95,.075,0,.04,-.3,Math.PI/2);
 add(rk,UG.c,AM(0x23272d),.09,.18,.09,0,.04,.12,Math.PI/2);
 add(rk,new THREE.ConeGeometry(1,1,10),BM(0xff5a1a),.06,.22,.06,0,.04,-.82,-Math.PI/2);
 add(rk,UG.b,AM(0x1d2126),.03,.05,.14,0,.12,-.1);
 rk.scale.set(1.15,1.2,1.15);
 // fuzil de energia: bobina luminosa roxa
 add(en,UG.c,BM(0xb06bff),.03,.5,.03,0,.075,-.3,Math.PI/2);
 add(en,UG.c,AM(0x2a2e34),.045,.12,.045,0,.075,-.05,Math.PI/2);
 add(en,UG.s,BM(0xd8b0ff),.045,.045,.045,0,.075,-.58);
 en.scale.set(1,1,1.1);
 GUN.push(rk,en);
})();

/* ---------- TIRO ---------- */
const RK=[];
function rocketShot(w){
 const d=new THREE.Vector3(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch)),
 m=new THREE.Group(),b=new THREE.Mesh(UG.c,BM(0x3a4048)),c=new THREE.Mesh(new THREE.ConeGeometry(1,1,10),BM(0xff5a1a));
 b.scale.set(.09,.7,.09);b.rotation.x=Math.PI/2;c.scale.set(.09,.25,.09);c.rotation.x=Math.PI/2;c.position.z=.45;m.add(b,c);
 m.position.set(P.x+d.x*.8+Math.cos(P.yaw)*.2,P.y-.15+d.y*.8,P.z+d.z*.8-Math.sin(P.yaw)*.2);
 m.lookAt(m.position.clone().add(d));S.add(m);RK.push({m,v:d.multiplyScalar(46),t:4});
 noise(.35,1200,.8);tone(70,.4,.8,'sawtooth',30);P.pitch+=w.rec;
 const u=GUN[P.w].userData;u.f.visible=true;u.fl=.06;mlight.intensity=4;
 for(const e of En)if(!e.dead&&e.st=='pat'&&Math.hypot(e.x-P.x,e.z-P.z)<60)e.st='att'}
function energyShot(w){
 const o=new THREE.Vector3(P.x,P.y,P.z),sp=w.sp*(P.ads>.5?.35:1)*(P.moving?1.8:1),
 d=new THREE.Vector3(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch));
 d.x+=rnd(-sp,sp);d.y+=rnd(-sp,sp);d.z+=rnd(-sp,sp);d.normalize();
 const r=ray(o,d,220),end=o.clone().addScaledVector(d,r.t);
 tracer(cam.localToWorld(new THREE.Vector3(.2,-.15,-.9)),end,0xb06bff);
 tone(900,.1,.25,'sawtooth',200);P.pitch+=w.rec;P.yaw+=rnd(-.003,.003);
 const u=GUN[P.w].userData;u.f.visible=true;u.fl=.05;mlight.intensity=2;
 for(const e of En)if(!e.dead&&e.st=='pat'&&Math.hypot(e.x-P.x,e.z-P.z)<50)e.st='att';
 if(r.k==1)sparks(end,5,0xb06bff);
 if(r.k==3){sparks(end,5,0xb06bff);dmgG(w.dmg);hm()}
 if(r.k==2){dmgE(r.e,w.dmg*(r.head?2.5:1),r.head);sparks(end,6,0xb06bff);hm(r.head)}}
{const _shot=shot;shot=function(w,k){if(w.rocket)return rocketShot(w);if(w.energy)return energyShot(w);return _shot(w,k)}}

/* ---------- ATUALIZAÇÃO (foguetes em voo + dica do médico) ---------- */
let _hint=0;
function extrasUpdate(dt){
 for(let i=RK.length-1;i>=0;i--){const r=RK[i],p=r.m.position;r.t-=dt;let h=false;const n=Math.ceil(46*dt/.5);
  for(let s=0;s<n&&!h;s++){p.addScaledVector(r.v,dt/n);
   if(p.y<.1)h=true;else for(const b of B)if(p.y<b.h&&p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1){h=true;break}
   if(!h)for(const e of En)if(!e.dead&&p.y<2.2&&Math.hypot(e.x-p.x,e.z-p.z)<.9){h=true;break}}
  fx(p.x,p.y,p.z,rnd(-.3,.3),rnd(-.3,.3),rnd(-.3,.3),0xffa050,.5,.3,1,1);fx(p.x,p.y,p.z,0,.2,0,0x777777,.8,1,0,2);
  if(h||r.t<=0){boom(p.clone(),11,260);S.remove(r.m);RK.splice(i,1)}}
 if(cfg.cls==1&&G.time-_hint>2.5&&AL.some(a=>a.dead>0&&Math.hypot(a.x-P.x,a.z-P.z)<4)){_hint=G.time;toast('[F] REVIVER ALIADO')}}
{const _u=update;update=function(dt){_u(dt);extrasUpdate(dt)}}
{const _cg=clearGame;clearGame=function(){_cg();RK.forEach(r=>S.remove(r.m));RK.length=0}}

/* ---------- TECLAS: 3 foguetes · 4 energia · F reviver (Médico) ---------- */
addEventListener('keydown',e=>{if(G.state!='play')return;
 if(e.code=='Digit3'&&P.w!=6){P.w=6;P.rel=0}
 if(e.code=='Digit4'&&P.w!=7){P.w=7;P.rel=0}
 if(e.code=='KeyF'&&cfg.cls==1){
  const a=AL.filter(x=>x.dead>0&&Math.hypot(x.x-P.x,x.z-P.z)<4).sort((x,y)=>Math.hypot(x.x-P.x,x.z-P.z)-Math.hypot(y.x-P.x,y.z-P.z))[0];
  if(a){a.dead=0;a.hp=100;G.score+=50;feed('ALIADO REVIVIDO +50');radio('Valeu, médico! De volta à luta.')}else toast('NENHUM ALIADO CAÍDO PERTO')}});
CL[1].d+=' · [F] revive aliados caídos';

/* ---------- MÚSICA CINEMATOGRÁFICA (sintetizada) ---------- */
let MUS;
function music(){
 const g=AC.createGain();g.gain.value=cfg.mus?.18:0;g.connect(MG);MUS=g;
 const prog=[[55,65.4,82.4],[43.65,51.9,65.4],[49,58.3,73.4],[41.2,49,61.7]];let st=0;
 const note=(type,f,t,a,d,out)=>{const o=AC.createOscillator(),e=AC.createGain();o.type=type;o.frequency.value=f;e.gain.setValueAtTime(a,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e);e.connect(out);o.start(t);o.stop(t+d+.05)};
 setInterval(()=>{if(!AC||!MUS.gain.value)return;const t=AC.currentTime,ch=prog[(st/8|0)%4];
  if(st%8==0)ch.forEach(f=>{const o=AC.createOscillator(),e=AC.createGain(),lp=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=f*2;lp.type='lowpass';lp.frequency.value=500;
   e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.12,t+.8);e.gain.linearRampToValueAtTime(0,t+3.6);o.connect(lp);lp.connect(e);e.connect(g);o.start(t);o.stop(t+3.7)});
  if(st%2==0){const o=AC.createOscillator(),e=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(40,t+.2);e.gain.setValueAtTime(.3,t);e.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(e);e.connect(g);o.start(t);o.stop(t+.3)}
  note('triangle',ch[st%3]*4,t,.08,.3,g);st++},450)}
{const _ia=initAudio;initAudio=function(){const first=!AC;_ia();if(first&&AC)music()}}

/* ---------- VOZES DE RÁDIO (voz do navegador, pt-BR) ---------- */
function speak(t){if(!cfg.voice||!window.speechSynthesis||G.state!='play')return;
 const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.pitch=.6;u.rate=1.15;u.volume=Math.min(1,cfg.vol);speechSynthesis.cancel();speechSynthesis.speak(u)}
{const _rad=radio;radio=function(t){_rad(t);speak(t)}}

/* ---------- PAINÉIS DO MENU ---------- */
PN.ars=()=>`<h2>ARSENAL</h2><ul>${wl}${W.slice(6).map(w=>`<li><b>${w.n}</b> · ${w.rocket?'dano em área 260 · raio 11 m':'dano '+w.dmg+' · '+w.rpm+' rpm'} · carregador ${w.mag}</li>`).join('')}<li><b>GRANADA FRAG</b> · raio 9 m · tecla G</li></ul><p>Teclas 3 e 4 trocam para o lança-foguetes e o fuzil de energia.</p>`;
PN.cre=(o=>()=>o()+'<p>Extras: 3 lança-foguetes · 4 fuzil de energia · F (Médico) reviver aliado caído.</p>')(PN.cre);
PN.set=(o=>()=>o()+`<p style="margin-top:10px"><label><input type=checkbox ${cfg.mus?'checked':''} onchange="cfg.mus=+this.checked;if(MUS)MUS.gain.value=cfg.mus?.18:0"> Música</label></p><p><label><input type=checkbox ${cfg.voice?'checked':''} onchange="cfg.voice=+this.checked"> Vozes de rádio</label></p>`)(PN.set);

/* ===== EXTRAS 3 (etapa 4) — carregar depois de extras2.js ===== */
/* Novos objetivos (escolta de comboio, desarmar bombas) · Engenheiro conserta · Reconhecimento marca · missões na Cidade · fogo e feixes de luz */

/* ---------- CLASSES ---------- */
CL[2].d+=' · segure [F] perto de torretas ou do comboio para consertar';
CL[3].d+=' · inimigos marcados sofrem +30% de dano (você e aliados)';
{const _d=dmgE;dmgE=function(e,d,h){return _d(e,SC>0?d*1.3:d,h)}}

/* ---------- MISSÕES ---------- */
MS2[1]=[
 {t:'CAPTURAR O PONTO ALPHA',pts:[[0,20]],tm:10,r:8,col:0xffd24a,v:'Capturando',n:'ponto alpha',rad:'Avancem até o Ponto Alpha e dominem a área!'},
 {t:'ESCOLTAR O COMBOIO',ty:'escort',path:[[6,44],[6,10],[6,-22],[-6,-38]],rad:'O comboio de suprimentos segue pela avenida. Fiquem perto e protejam o veículo!'},
 {t:'DESARMAR AS BOMBAS',ty:'defuse',pts:[[-38,-30],[36,-40],[-10,-45]],tm:4,r:4,col:0xff3a3a,v:'Desarmando',n:'bombas',time:100,rad:'Três bombas armadas! Desarmem todas antes do tempo acabar!'},
 {t:'ELIMINAR O GENERAL',boss:[0,-50],name:'GENERAL',rad:'O General inimigo está no pátio da fábrica. Derrubem-no!'}];
MS2[4].splice(2,0,{t:'DESARMAR AS BOMBAS',ty:'defuse',pts:[[-20,-10],[20,-5],[0,-28]],tm:4,r:4,col:0xff3a3a,v:'Desarmando',n:'bombas',time:90,rad:'O inimigo armou bombas no complexo! Desarmem-nas rápido!'});
MS2[5].splice(1,0,{t:'ESCOLTAR O COMBOIO',ty:'escort',path:[[0,44],[0,10],[0,-20],[0,-44]],rad:'Escoltem o veículo blindado pela avenida central!'});
MAPS[1].d+=' Missão: ponto, comboio, bombas e o General.';MAPS[4].d+=' Inclui desarmar bombas.';MAPS[5].d+=' Inclui escolta de comboio.';

/* troca as condições do extras2 para qualquer mapa com missões */
// (extras2 usa MS2[MP.id] para decidir; o mapa 1 passa a usar o sistema novo)

function mkVeh(path){const g=new THREE.Group(),a=(geo,m,sx,sy,sz,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);g.add(o);return o};
 a(UG.b,M(0x4a5560,.5,.6),2,.9,4.2,0,.9,0);a(UG.b,M(0x2f3a44,.5,.6),1.8,.8,1.8,0,1.7,-.7);a(UG.b,BM(0x3fe0ff),1.6,.1,.1,0,.95,2.15);a(UG.b,BM(0xffc040),.3,.1,.3,0,2.2,-.7);
 [[-1,1.4],[1,1.4],[-1,-1.4],[1,-1.4]].forEach(w=>{const t=a(UG.c,M(0x15171a,.9,.1),.4,.25,.4,w[0]*1.05,.42,w[1]);t.rotation.z=Math.PI/2});
 g.position.set(path[0][0],0,path[0][1]);g.rotation.y=Math.PI;S.add(g);return g}
function initEscort(){const d=ST.d,l=d.path[d.path.length-1],z=zone({x:l[0],z:l[1]},6,0x6fe0ff);z.visible=true;ST.dz=z;ST.vg=mkVeh(d.path);ST.v={i:1,hp:700,mx:700}}
function initDefuse(){ST.tl=ST.d.time;ST.bm=ST.pts.map(p=>{const m=new THREE.Mesh(UG.s,BM(0xff2a2a));m.scale.setScalar(.35);m.position.y=.5;p.zn.add(m);return m})}
{const _s=stage;stage=function(i){_s(i);const t=ST.d.ty;if(t=='escort')initEscort();if(t=='defuse')initDefuse()}}
{const _c=clearST;clearST=function(){if(ST){if(ST.vg)S.remove(ST.vg);if(ST.dz)S.remove(ST.dz)}_c()}}
function escortUpdate(dt){const v=ST.v,g=ST.vg,path=ST.d.path,t=path[v.i],dx=t[0]-g.position.x,dz=t[1]-g.position.z,dd=Math.hypot(dx,dz)||1,dp=Math.hypot(P.x-g.position.x,P.z-g.position.z);
 let near=0;for(const e of En)if(!e.dead&&e.st!='pat'&&Math.hypot(e.x-g.position.x,e.z-g.position.z)<24)near++;
 v.hp-=near*2.5*dt;if(cfg.cls==2&&keys.KeyF&&dp<7)v.hp=Math.min(v.mx,v.hp+90*dt);
 if(v.hp<v.mx*.5&&Math.random()<dt*6)fx(g.position.x,2,g.position.z,0,2,0,0x333333,2,1.5,0,2);
 const go=dp<16;if(go){const s=2.4*dt,ba=Math.atan2(dx,dz);let ok=false;
  for(const o of [0,.8,-.8,1.5,-1.5]){const a=ba+o,nx=g.position.x+Math.sin(a)*s,nz=g.position.z+Math.cos(a)*s;
   if(!hit(nx,nz,2.3)){g.position.x=nx;g.position.z=nz;g.rotation.y+=(((a-g.rotation.y)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI)*Math.min(1,dt*4);ok=true;break}}
  v.st=ok?0:(v.st||0)+dt;if(v.st>3){v.st=0;v.i=Math.min(path.length-1,v.i+1)}
  if(dd<2.5&&++v.i>=path.length){adv();return}}
 if(v.hp<=0){finish(false);$('et').textContent='COMBOIO DESTRUÍDO';return}
 OB[0].x=g.position.x;OB[0].z=g.position.z;mkAt(g.position.x,g.position.z,'COMBOIO');
 $('obj').textContent=ST.d.t;$('obj2').textContent=(go?'Comboio '+(v.hp/v.mx*100|0)+'% · avançando':'⚠ FIQUE PERTO DO COMBOIO')+(cfg.cls==2?' · [F] consertar':'');
 $('bar').firstChild.style.width=(Math.min(1,(v.i-1+Math.max(0,1-dd/40))/(path.length-1))*100)+'%'}
function defuseUpdate(dt){const d=ST.d;missionUpdate(dt);if(!ST||ST.d!==d)return;ST.tl-=dt;
 ST.bm.forEach((m,i)=>{m.visible=!ST.pts[i].ok;m.scale.setScalar(.3+.12*Math.abs(Math.sin(G.time*(6+8*(1-ST.tl/d.time)))))});
 $('obj2').textContent+=' · ⏱ '+Math.max(0,Math.ceil(ST.tl))+'s';
 if(ST.tl<=0){ST.pts.forEach(p=>{if(!p.ok)boom(new THREE.Vector3(p.x,1,p.z),12,0)});finish(false);$('et').textContent='AS BOMBAS DETONARAM'}}
{const _o=objUpdate;objUpdate=function(dt){if(!cfg.mode&&ST&&ST.d.ty){ST.d.ty=='escort'?escortUpdate(dt):defuseUpdate(dt);return}_o(dt)}}
// engenheiro: conserta torretas e estações
{const _u=update;update=function(dt){_u(dt);if(cfg.cls==2&&keys.KeyF)DP.forEach(g=>{if(Math.hypot(P.x-g.position.x,P.z-g.position.z)<5)g.u.l=Math.min(g.u.l+14*dt,45)})}}

/* ---------- FOGO, DESTROÇOS E FEIXES DE LUZ (Cidade e Metrópole) ---------- */
function decor2(id){
 if(id==1){const pits=[];for(let i=0;i<60&&pits.length<7;i++){const x=rnd(-60,60),z=rnd(-60,60);if(okp(x,z,2.5))pits.push([x,z])}
  pits.forEach((p,i)=>{const w=new THREE.Mesh(UG.b,M(0x2a2420,.9,.5)),e=new THREE.Mesh(UG.b,BM(0xff5a10));w.scale.set(3,1.1,1.8);w.position.set(p[0],.5,p[1]);w.rotation.set(.2,i,.15);e.scale.set(1.3,.4,.9);e.position.set(p[0],1.1,p[1]);S.add(w,e);DEC.push(w,e)});
  MP.an.push(dt=>pits.forEach(p=>{if(Math.random()<dt*9)fx(p[0]+rnd(-.5,.5),1,p[1]+rnd(-.5,.5),rnd(-.3,.3),rnd(1.5,3),rnd(-.3,.3),0xff8a30,1.2,.8,1,1.4);if(Math.random()<dt*4)fx(p[0],2,p[1],rnd(-.4,.4),rnd(1,2),rnd(-.4,.4),0x555555,2.5,3,0,2)}));
  for(let i=0;i<5;i++){const c=new THREE.ConeGeometry(4,44,14,1,true);c.translate(0,-22,0);const m=new THREE.Mesh(c,new THREE.MeshBasicMaterial({color:0xffe0a0,transparent:true,opacity:.07,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));
   m.position.set(rnd(-50,50),42,rnd(-40,40));m.rotation.z=.45;m.rotation.y=.6;S.add(m);DEC.push(m)}}
 if(id==5){[-6,6].forEach((x,i)=>{const m=new THREE.Mesh(UG.b,BM(i?0x3fe0ff:0xff3ea8));m.scale.set(.3,.05,110);m.position.set(x,.08,0);S.add(m);DEC.push(m);
   const n=new THREE.Mesh(UG.b,BM(i?0x3fe0ff:0xff3ea8));n.scale.set(110,.05,.3);n.position.set(0,.08,x*5);S.add(n);DEC.push(n)});
  const rings=[0,1,2].map(i=>{const r=new THREE.Mesh(new THREE.TorusGeometry(5+i*1.5,.12,8,40),new THREE.MeshBasicMaterial({color:i%2?0xff3ea8:0x3fe0ff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.set(0,6+i*3,15);S.add(r);DEC.push(r);return r});
  MP.an.push(dt=>rings.forEach((r,i)=>{r.rotation.x+=dt*(.6+i*.3);r.rotation.y+=dt*.5}))}}
{const _lm=loadMap;loadMap=function(id){_lm(id);decor2(id)}}

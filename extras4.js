/* ===== EXTRAS 4 (etapa 5) — carregar depois de extras3.js ===== */
/* Soldados detalhados por classe + animações por classe · visual dos mapas 2–4 · objetivos extras nos modos Conquista/Dominação/Defesa/Invasão */

/* ---------- SOLDADOS: equipamento por classe (0 Assalto · 1 Médico · 2 Engenheiro · 3 Reconhecimento · 4 Suporte · 5 inimigo) ---------- */
function dress(g,cls,en){const gr=new THREE.Group(),
 p=(geo,mt,sx,sy,sz,x,y,z,rx,rz)=>{const o=new THREE.Mesh(geo,mt);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.rotation.set(rx||0,0,rz||0);gr.add(o);return o},
 B_=(c)=>M(c,.55,.6),D=B_(0x1d2126),Y=B_(0xd8a020);g.add(gr);g.userData.gear=gr;g.userData.cls=cls;
 if(cls==0){[-1,1].forEach(s=>{p(UG.b,B_(cfg.col),.5,.12,.55,s*.55,1.5,0);p(UG.b,Y,.2,.15,.1,s*.17,.55,.2)});p(UG.b,D,.5,.3,.1,0,1.2,.27);p(UG.b,B_(cfg.col),.06,.12,.4,0,1.9,0)}
 if(cls==1){p(UG.b,B_(0xe8eef2),.5,.5,.2,0,1.15,-.35);p(UG.b,BM(0xff2a2a),.28,.08,.02,0,1.15,-.46);p(UG.b,BM(0xff2a2a),.08,.28,.02,0,1.15,-.46);p(UG.b,B_(0xe8eef2),.4,.08,.4,0,1.78,0);p(UG.b,B_(0xe8eef2),.14,.2,.14,-.6,1.0,.1);p(UG.b,BM(0x40ff90),.1,.04,.02,0,1.82,.2)}
 if(cls==2){p(UG.b,B_(0xff8a2a),.46,.1,.46,0,1.9,0);p(UG.b,B_(0xff8a2a),.4,.3,.2,0,1.0,-.35);p(UG.b,D,.05,.5,.05,.4,.7,-.3,0,.4);p(UG.b,Y,.1,.08,.1,.3,.9,.2);p(UG.b,Y,.1,.08,.1,-.3,.9,.2);p(UG.b,BM(0xffa030),.3,.04,.04,0,1.75,.2)}
 if(cls==3){p(UG.b,B_(0x2f3a2a),.7,.9,.04,0,1.1,-.3,.15);p(UG.c,D,.015,.6,.015,.2,1.95,-.25);p(UG.s,BM(0xff3030),.03,.03,.03,.2,2.25,-.25);p(UG.b,BM(0x6fe0ff),.34,.07,.04,0,1.72,.2);p(UG.b,D,.1,.1,.9,-.25,1.1,-.3)}
 if(cls==4){for(let i=0;i<6;i++)p(UG.b,Y,.08,.14,.06,-.3+i*.12,1.3-i*.06,.28);p(UG.b,D,.6,.6,.3,0,1.1,-.38);[-1,1].forEach(s=>p(UG.b,B_(cfg.col),.5,.2,.5,s*.55,1.5,0))}
 if(cls==5){[-1,1].forEach(s=>{p(new THREE.ConeGeometry(1,1,6),D,.08,.3,.08,s*.55,1.62,0,0,s*.4);p(UG.c,BM(0xff7a14),.06,.4,.06,s*.15,1.15,-.32)});p(UG.b,BM(0xff7a14),.05,.22,.02,0,1.2,.27,0,.5)}}
dress(mSol,cfg.cls,0);
{const _m=mkEnemy;mkEnemy=function(x,z,pt){_m(x,z,pt);dress(En[En.length-1].g,5,1)}}
{const _a=mkAlly;mkAlly=function(x,z){_a(x,z);const a=AL[AL.length-1];a.cls=Math.random()*5|0;dress(a.g,a.cls,0)}}
{const _p=panel;panel=function(k){_p(k);if(k=='cls'||k=='cus'){const g=mSol.userData.gear;if(g)mSol.remove(g);dress(mSol,cfg.cls,0)}}}

/* ---------- ANIMAÇÕES POR CLASSE (aplicadas dentro de walk) ---------- */
{const _w=walk;walk=function(g,ph,k,dt,rl,fl){_w(g,ph,k,dt,rl,fl);const c=g.userData.cls;if(c==null)return;
 const r=g.userData.rig,t=performance.now()/1000,id=1-r.k;
 if(c==0)g.rotation.x+=.08+.12*r.k;                                   // assalto: postura agressiva
 if(c==1){r.ra.rotation.x+=Math.sin(t*2)*.12-.25*id;r.la.rotation.x-=.35*r.k}  // médico: confere aparelho / carrega kit
 if(c==2)r.ra.rotation.x+=Math.sin(t*9)*.4*id;                         // engenheiro: martela parado
 if(c==3){g.rotation.x+=.18;r.la.rotation.x-=.25*id;r.ll.rotation.x+=.35*id;r.rl.rotation.x-=.35*id}  // reconhecimento: postura baixa
 if(c==4){r.ll.rotation.z=.14*id;r.rl.rotation.z=-.14*id;g.rotation.x-=.05;g.rotation.z+=Math.sin(ph*.5)*.03*r.k}  // suporte: base larga
 if(c==5)r.la.rotation.x+=Math.sin(ph*2)*.06*r.k}}                     // inimigo: arma balança ao correr

/* ---------- COMBOIO: contorna prédios ---------- */
// (corrigido em extras3.js — ver escortUpdate)

/* ---------- VISUAL DOS MAPAS 2, 3 E 4 ---------- */
function decor3(id){
 if(id==2){const h=new THREE.Group(),m=M(0x5d6b57,.5,.5),o=(geo,mt,sx,sy,sz,x,y,z)=>{const q=new THREE.Mesh(geo,mt);q.scale.set(sx,sy,sz);q.position.set(x,y,z);h.add(q);return q};
  o(UG.s,m,1.6,1.3,3.2,0,1.8,0);o(UG.b,m,.4,.4,3.5,0,2,-3.8);o(UG.c,M(0x1d2126),.12,1,.12,0,3.3,0);
  const rot=new THREE.Group();[0,1.57].forEach(a=>{const b=new THREE.Mesh(UG.b,M(0x1d2126));b.scale.set(.3,.06,9);b.rotation.y=a;rot.add(b)});rot.position.y=3.8;h.add(rot);h.position.set(0,0,-50);S.add(h);DEC.push(h);MP.an.push(dt=>rot.rotation.y+=dt*14);
  for(let i=0,k=0;i<80&&k<5;i++){const x=rnd(-60,60),z=rnd(-60,60);if(okp(x,z,4)){const t=new THREE.Group(),c=M(0x4d5a45,.7,.3),b=new THREE.Mesh(UG.b,c);b.scale.set(2.4,1.6,5.5);b.position.y=1.2;const q=new THREE.Mesh(UG.b,M(0x2f382b));q.scale.set(2.3,1.3,2);q.position.set(0,2.6,-1.3);t.add(b,q);t.position.set(x,0,z);t.rotation.y=rnd(0,6);S.add(t);DEC.push(t);B.push({x0:x-2.5,x1:x+2.5,z0:z-2.5,z1:z+2.5,h:2.2});k++}}}
 if(id==3){const mist=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sprT,color:0xcfe8d0,opacity:.14,transparent:true,depthWrite:false}));s.scale.setScalar(rnd(14,22));s.position.set(rnd(-60,60),rnd(1.2,2.6),rnd(-60,60));S.add(s);DEC.push(s);mist.push(s)}
  MP.an.push(dt=>mist.forEach(s=>{s.position.x+=dt*.5;if(s.position.x>62)s.position.x=-62}));
  for(let i=0,k=0;i<120&&k<14;i++){const x=rnd(-60,60),z=rnd(-60,60);if(okp(x,z,3)){const l=new THREE.Mesh(UG.c,M(0x4a3524,.95,.05));l.scale.set(.5,6,.5);l.rotation.set(rnd(0,.3),rnd(0,3),Math.PI/2);l.position.set(x,.5,z);S.add(l);DEC.push(l);k++}}
  for(let i=0;i<4;i++){const c=new THREE.ConeGeometry(3.5,46,14,1,true);c.translate(0,-23,0);const m=new THREE.Mesh(c,new THREE.MeshBasicMaterial({color:0xd8f0a0,transparent:true,opacity:.07,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(rnd(-45,45),44,rnd(-45,45));m.rotation.z=-.4;S.add(m);DEC.push(m)}}
 if(id==4){MP.an.push(()=>{MP.wx=14+10*Math.sin(G.time*.5);S.fog.density=.034+.014*Math.sin(G.time*.5+1)});
  for(let i=0;i<9;i++){const a=i*.7+rnd(0,.4),r=rnd(95,125),b=new THREE.Mesh(new THREE.ConeGeometry(rnd(10,16),rnd(30,48),5),M(0xcfe6f5,.2,.1));b.position.set(Math.cos(a)*r,10,Math.sin(a)*r);b.rotation.y=rnd(0,3);S.add(b);DEC.push(b)}
  const bl=new THREE.Mesh(UG.s,BM(0xff2a2a));bl.scale.setScalar(.6);bl.position.set(0,38,-48);S.add(bl);DEC.push(bl);MP.an.push(()=>bl.visible=Math.sin(G.time*5)>0)}}
{const _lm=loadMap;loadMap=function(id){_lm(id);decor3(id)}}

/* ---------- MODOS 3–6: OBJETIVOS EXTRAS ---------- */
{const _dg=dmgG;dmgG=function(d){if(cfg.mode==6&&!G.hk)return;_dg(d)}}
{const _cg=clearGame;clearGame=function(){_cg();if(G.hz)S.remove(G.hz);if(G.bomb)S.remove(G.bomb.zz);G.hz=null;G.bomb=null;G.hk=0;G.hkp=0;G.hvt=null;G.hvtT=null;G.bT=null}}
function modesExtra(dt){const m=cfg.mode;if(m<3)return;
 if(m<5){G.hvtT=(G.hvtT==null?30:G.hvtT)-dt;   // Conquista/Dominação: alvo de alto valor
  if(G.hvtT<=0&&!G.hvt){G.hvtT=50;const c=SP.filter(p=>Math.hypot(p[0]-P.x,p[1]-P.z)>38),p=c[Math.random()*c.length|0]||SP[0];mkEnemy(p[0],p[1],0);const e=En[En.length-1];e.hp=e.hpm=350;e.sc=1.3;e.hvt=1;
   const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sprT,color:0xffd24a,depthTest:false,transparent:true}));s.scale.setScalar(2);s.position.y=2.8;s.renderOrder=999;e.g.add(s);G.hvt=e;radio('Oficial inimigo identificado! Eliminem-no!');toast('ALVO DE ALTO VALOR')}
  if(G.hvt&&G.hvt.dead){G.hvt=null;G.score+=300;if(m==3)G.tk[1]-=15;else G.sc[0]+=30;feed('ALVO ELIMINADO +300')}}
 if(m==5){G.bT=(G.bT==null?30:G.bT)-dt;     // Defesa: bombas perto do terminal
  if(G.bT<=0&&!G.bomb){G.bT=45;const a=rnd(0,6.28),q=free(OB[2].x+Math.cos(a)*9,OB[2].z+Math.sin(a)*9),zz=zone({x:q[0],z:q[1]},3.5,0xff3a3a);zz.visible=true;
   const bm=new THREE.Mesh(UG.s,BM(0xff2a2a));bm.scale.setScalar(.35);bm.position.y=.5;zz.add(bm);G.bomb={x:q[0],z:q[1],t:0,tl:25,zz,bm};radio('Bomba plantada perto do terminal! Desarmem!');toast('💣 DESARME A BOMBA')}
  const b=G.bomb;if(b){b.tl-=dt;const d=Math.hypot(P.x-b.x,P.z-b.z);b.t=d<3.5?b.t+dt:Math.max(0,b.t-dt*.5);b.bm.scale.setScalar(.3+.12*Math.abs(Math.sin(G.time*10)));
   if(b.t>=3){S.remove(b.zz);G.bomb=null;G.score+=150;feed('BOMBA DESARMADA +150')}
   else if(b.tl<=0){boom(new THREE.Vector3(b.x,1,b.z),10,0);S.remove(b.zz);G.bomb=null;G.th-=30;feed('BOMBA DETONOU −30%')}
   else{mkAt(b.x,b.z,'BOMBA');$('obj2').textContent+=' · 💣 '+Math.ceil(b.tl)+'s'}}}
 if(m==6&&!G.hk){const o=OB[0];                // Invasão: hackear antes de destruir o gerador
  if(!G.hz){G.hz=zone(o,8,0x3fe0ff);G.hz.visible=true;G.hkp=0;radio('Hackeiem o banco de dados para derrubar o escudo do gerador!')}
  const d=Math.hypot(P.x-o.x,P.z-o.z);G.hkp=Math.max(0,Math.min(1,G.hkp+(d<8?dt/10:-dt/30)));
  if(G.hkp>=1){G.hk=1;S.remove(G.hz);G.hz=null;radio('Escudo desativado! Destruam o gerador!');toast('ESCUDO DESATIVADO')}
  else{$('obj').textContent='HACKEAR BANCO DE DADOS';$('obj2').textContent=d<8?'Hackeando… '+(G.hkp*100|0)+'%':'Vá até a zona marcada';$('bar').firstChild.style.width=G.hkp*100+'%';mkAt(o.x,o.z,'HACK')}}}
{const _u=update;update=function(dt){_u(dt);modesExtra(dt)}}
PN.multi=(o=>()=>o().replace('Conquista · 3 pontos e tickets','Conquista · 3 pontos + alvo de alto valor').replace('Dominação · 200 pontos','Dominação · 200 pontos + alvo VIP').replace('Defesa · proteja o terminal 2 min','Defesa · terminal 2 min + bombas').replace('Invasão · gerador e núcleo','Invasão · hack, gerador e núcleo'))(PN.multi);

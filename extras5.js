/* ===== EXTRAS 5 (etapa 6) — carregar depois de extras4.js ===== */
/* Objetivos com elementos reais: reféns em jaulas com guardas · torre/complexo inimigo com porta, guardas e sala de servidores · props de documentos, cargas, terminais */

/* ---------- MISSÕES ATUALIZADAS ---------- */
Object.assign(MS2[3][1],{t:'INVADIR A TORRE DE COMANDO E HACKEAR O BANCO DE DADOS',pts:[[36,-42]],cmp:[36,-42],r:5,rad:'A torre de comando inimiga fica na clareira a sudeste. Entrem pela porta, eliminem os guardas e hackeiem o servidor!'});
Object.assign(MS2[3][0],{rad:'Há prisioneiros em jaulas, vigiados por guardas. Eliminem os guardas e libertem os três!'});
Object.assign(MS2[5][0],{t:'INVADIR A TORRE CENTRAL',pts:[[0,15]],cmp:[0,15],r:5,tm:12,rad:'A torre central está tomada. Entrem pela porta da frente e dominem o saguão!'});
MS2[5][1].path=[[10,44],[10,0],[0,-22],[0,-44]];
MS2[2][0].rad='Pastas de documentos secretos brilham em três pontos da base. Recolham todas!';

/* ---------- PROPS GENÉRICOS ---------- */
const HS=[],ANI=[];
function civ(){const g=new THREE.Group(),a=(geo,mt,sx,sy,sz,x,y,z)=>{const o=new THREE.Mesh(geo,mt);o.scale.set(sx,sy,sz);o.position.set(x,y,z);g.add(o);return o},
 c=M(0xb08a4a,.8,.1),sk=M(0xe0b890,.8,0),pn=M(0x3a3a44,.8,.1);
 a(UG.b,c,.5,.6,.3,0,1,0);a(UG.s,sk,.17,.19,.17,0,1.45,0);a(UG.b,pn,.18,.55,.2,-.12,.4,0);a(UG.b,pn,.18,.55,.2,.12,.4,0);
 g.userData.la=a(UG.b,c,.12,.5,.12,-.3,1.05,0);g.userData.ra=a(UG.b,c,.12,.5,.12,.3,1.05,0);return g}
function hostage(p){const h={g:civ(),x:p.x,z:p.z,p,free:0,ph:rnd(0,9)},c=new THREE.Group(),wd=M(0x4a3524,.9,.05);
 [[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]].forEach(q=>{const o=new THREE.Mesh(UG.b,wd);o.scale.set(.15,2.2,.15);o.position.set(q[0],1.1,q[1]);c.add(o)});
 [1.1,-1.1].forEach(y=>{const o=new THREE.Mesh(UG.b,wd);o.scale.set(2.4,.12,2.4);o.position.set(0,y>0?2.2:.05,0);c.add(o)});
 c.position.set(p.x,0,p.z);h.cage=c;h.g.position.set(p.x,0,p.z);h.g.scale.y=.72;S.add(h.g,c);HS.push(h);
 mkEnemy(p.x+5,p.z+2,1);mkEnemy(p.x-5,p.z-3,1)}
function props(n,p,k){const z=p.zn,add=(geo,mt,sx,sy,sz,x,y,q,par)=>{const o=new THREE.Mesh(geo,mt);o.scale.set(sx,sy,sz);o.position.set(x,y,q);(par||z).add(o);return o};
 if(n=='documentos'){const f=new THREE.Group();add(UG.b,M(0xf2f2f2,.8,0),.6,.04,.8,0,0,0,f);add(UG.b,BM(0x3fe0ff),.66,.05,.86,0,-.05,0,f);z.add(f);ANI.push(()=>{f.rotation.y+=.03;f.position.y=1.3+Math.sin(G.time*3+k)*.15})}
 if(n=='cargas'){add(UG.b,M(0x6b5238,.9,.1),1.3,.8,.9,0,.4,0);add(UG.b,M(0x2a2e34),1.34,.1,.94,0,.85,0);const l=add(UG.s,BM(0xff2a2a),.12,.12,.12,0,1.0,0);ANI.push(()=>l.visible=Math.sin(G.time*8+k)>0)}
 if(n=='terminal'||n=='servidor'||n=='alvo'||n=='torre'){add(UG.b,M(0x252a31,.5,.7),1.8,1.2,.8,0,.6,0);const s=add(UG.b,BM(0x3fe0ff),1.5,.7,.04,0,1.05,.42);s.rotation.x=-.3;ANI.push(()=>s.material.color.setHex(Math.sin(G.time*6)>0?0x3fe0ff:0x6fffd0))}
 if(n=='ponto alpha'){add(UG.c,M(0x8b939c,.6,.5),.08,6,.08,0,3,0);add(UG.b,BM(0xffd24a),1.4,.8,.04,.75,5.5,0)}
 if(n=='reféns')hostage(p)}
{const _s=stage;stage=function(i){_s(i);ANI.length=0;const d=ST.d;ST.pts.forEach((p,k)=>props(d.n,p,k));
 if(d.cmp)for(let j=0;j<4;j++)mkEnemy(d.cmp[0]+rnd(-4,4),d.cmp[1]+rnd(-4,3),1)}}
{const _o=objUpdate;objUpdate=function(dt){_o(dt);ANI.forEach(f=>f());const t=performance.now()/1000;
 for(const h of HS){const u=h.g.userData;
  if(!h.free){if(h.p.ok){h.free=1;S.remove(h.cage);G.score+=50;feed('REFÉM LIBERTADO +50');radio('Obrigado, soldado! Estou a salvo!')}
   else{const s=h.p.t>0?Math.sin(t*14)*.5:0;u.la.rotation.x=.9+s;u.ra.rotation.x=.9-s}}   // ajoelhado, mãos amarradas, se debate quando você chega perto
  else{h.g.scale.y+=(1-h.g.scale.y)*Math.min(1,dt*6);const dx=P.x-h.x,dz=P.z-h.z,d=Math.hypot(dx,dz);
   if(d>4){mv(h,dx/d*3.6*dt,dz/d*3.6*dt,.4);h.ph+=dt*9;h.g.rotation.y=Math.atan2(dx,dz);u.la.rotation.x=Math.sin(h.ph)*.7;u.ra.rotation.x=-Math.sin(h.ph)*.7}
   else{u.la.rotation.x=Math.PI-.3+Math.sin(t*8)*.4;u.ra.rotation.x=Math.PI-.3-Math.sin(t*8)*.4}}   // comemora com os braços para cima
  h.g.position.set(h.x,Math.abs(Math.sin(h.ph))*.04*h.free,h.z)}}}
{const _cg=clearGame;clearGame=function(){_cg();HS.forEach(h=>{S.remove(h.g);S.remove(h.cage)});HS.length=0;ANI.length=0}}

/* ---------- COMPLEXO / TORRE INIMIGA (paredes, porta, telhado, mastro, servidores) ---------- */
function compound(cx,cz,s,col,gl){const t=1.2,h=7,g=2.6,sw=s-g+t/2,add=m=>{DEC.push(m);return m};
 add(box(cx,cz-s,2*s+t,t,h,col,{tex:1,glow:gl}));add(box(cx-s,cz,t,2*s,h,col,{tex:1}));add(box(cx+s,cz,t,2*s,h,col,{tex:1}));
 add(box(cx-g-sw/2,cz+s,sw,t,h,col,{tex:1,glow:gl}));add(box(cx+g+sw/2,cz+s,sw,t,h,col,{tex:1,glow:gl}));   // porta de 5,2 m virada para +z
 add(box(cx,cz+s,2*g,t,1.5,col,{y:h-1.5,ns:1}));add(box(cx,cz,2*s+t,2*s+t,.8,col,{y:h,ns:1}));
 add(box(cx,cz,1.2,1.2,32,0x9aa3ad,{y:h+.8,ns:1,glow:gl}));
 const bc=new THREE.Mesh(UG.s,BM(0xff2a2a));bc.scale.setScalar(.8);bc.position.set(cx,h+33.5,cz);S.add(bc);DEC.push(bc);MP.an.push(()=>bc.visible=Math.sin(G.time*4)>0);
 for(let i=0;i<4;i++){const r=add(box(cx-4.2+i*2.8,cz-s+1.5,1.8,1,2.6,0x252a31));const sc=new THREE.Mesh(UG.b,BM(0x3fe0ff));sc.scale.set(1.5,.12,.03);sc.position.set(cx-4.2+i*2.8,2.2,cz-s+2.05);S.add(sc);DEC.push(sc)}
 const sg=new THREE.Mesh(UG.b,BM(gl));sg.scale.set(3,.4,.05);sg.position.set(cx,6.2,cz+s+.65);S.add(sg);DEC.push(sg)}
function decor4(id){
 if(id==3)compound(36,-42,7,0x6b7060,0xffc040);
 if(id==5)compound(0,15,6.5,0x3a4060,0xff3ea8)}
{const _lm=loadMap;loadMap=function(id){_lm(id);decor4(id)}}

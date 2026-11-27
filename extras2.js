/* ===== EXTRAS 2 (etapa 3) — carregar depois de extras.js ===== */
/* Desempenho · IA tática (agachar, correr, flanquear) · aliados morrem · missões distintas por mapa com chefe */

/* ---------- DESEMPENHO ---------- */
R.setPixelRatio(1);
sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60});sun.shadow.camera.updateProjectionMatrix();
// poucas luzes pontuais (cada uma encarece todos os materiais)
function capLights(){const L=[];S.traverse(o=>{if(o.isPointLight&&o!==mlight)L.push(o)});DS.forEach(g=>g.children.forEach(c=>{if(c.isPointLight)c.visible=false}));
 L.filter(l=>l.visible!==false||true).forEach((l,i)=>{l.visible=i<4&&!DS.some(g=>g.children.includes(l))})}
// visibilidade entre pares com cache (era o maior gargalo)
const LC=new Map();let lct=0;
{const _l=los;los=function(ax,az,bx,bz){const k=(ax|0)+','+(az|0)+','+(bx|0)+','+(bz|0);let v=LC.get(k);if(v===undefined){v=_l(ax,az,bx,bz);LC.set(k,v)}return v}}
{const _f=fx;fx=function(...a){if(PT.length>220)return;_f(...a)}}
{const _m=minimap;let mf=0;minimap=function(){if(mf++%3==0)_m()}}
// soldados: sombra falsa em vez de ~100 malhas projetando sombra
const blobG=new THREE.CircleGeometry(.7,12),blobM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false});
function lite(g){g.traverse(o=>{o.castShadow=false});const b=new THREE.Mesh(blobG,blobM);b.rotation.x=-Math.PI/2;b.position.y=.03;g.add(b)}
{const _e=mkEnemy;mkEnemy=function(x,z,p){_e(x,z,p);lite(En[En.length-1].g)}}
{const _a=mkAlly;mkAlly=function(x,z){_a(x,z);lite(AL[AL.length-1].g)}}

/* ---------- RAIO com agachar e chefe (escala) ---------- */
ray=function(o,d,range){let best={t:range,k:0};
 w:for(let t=.5;t<range;t+=t<30?.5:1.5){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<0){best={t,k:1};break w}for(const b of B)if(y<b.h&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1){best={t,k:1};break w}}
 for(const e of En)if(!e.dead){const c=e.sc||1,s=c*(e.cr?.7:1),th=rs(o,d,{x:e.x,y:1.68*s,z:e.z},.3*c),tb=rs(o,d,{x:e.x,y:s,z:e.z},.55*c),t=Math.min(th??1e9,tb??1e9);if(t<best.t)best={t,k:2,e,head:th!=null&&th<=(tb??1e9)}}
 if(G.gt&&gen.hp>0){const t=rs(o,d,{x:gen.position.x,y:1.8,z:gen.position.z},2.4);if(t!=null&&t<best.t)best={t,k:3}}return best};

/* ---------- IA TÁTICA ---------- */
function brainPre(dt){let i=0;
 for(const e of En){if(e.dead)continue;if(e.role==null)e.role=i++%3; // 0 assalto · 1 flanqueador · 2 apoio
  e.bt=(e.bt||0)-dt;const d=Math.hypot(P.x-e.x,P.z-e.z);
  if(e.st!='att'||e.boss)e.cr=false;
  if(e.bt<=0&&e.st=='att'&&!e.boss){e.bt=rnd(1.5,3);
   e.cr=(e.role==2||e.hurt>0)&&d>12&&d<45&&Math.random()<.6;
   if(e.role==1&&!e.cr&&d>16&&d<50&&Math.random()<.5){const a=Math.atan2(e.x-P.x,e.z-P.z)+(Math.random()<.5?1:-1)*1.1,q=free(P.x+Math.sin(a)*16,P.z+Math.cos(a)*16);e.tx=q[0];e.tz=q[1];e.st='cov';e.t=4}}
  e.fx=e.cr?e.x:null;e.fz=e.z;
  // inimigos também atiram nos aliados (aliados podem morrer)
  e.ac=(e.ac||0)-dt;if(e.ac<=0&&e.st=='att'){let t=null,bd=32;for(const a of AL)if(!a.dead){const q=Math.hypot(a.x-e.x,a.z-e.z);if(q<bd&&los(e.x,e.z,a.x,a.z)){bd=q;t=a}}
   if(t&&(d>bd||Math.random()<.4)){e.ac=rnd(.25,.6);tracer(new THREE.Vector3(e.x,1.3,e.z),new THREE.Vector3(t.x,1.3,t.z),0xff7a30);
    if(Math.random()<.5){t.hp-=rnd(8,16);if(t.hp<=0&&!t.dead){t.dead=.01;feed('ALIADO CAÍDO');radio('Perdemos um soldado!')}}}else e.ac=.3}}}
function brainPost(dt){
 for(const e of En){if(e.fx!=null){e.x=e.fx;e.z=e.fz} // agachado = parado
  const g=e.g,c=e.sc||1,d=Math.hypot(P.x-e.x,P.z-e.z),sp=e.px==null?0:Math.hypot(e.x-e.px,e.z-e.pz)/Math.max(dt,.001);e.px=e.x;e.pz=e.z;
  g.visible=d<95;if(e.dead)continue;
  g.scale.set(c,g.scale.y+(c*(e.cr?.72:1)-g.scale.y)*Math.min(1,dt*10),c);g.rotation.x+=(sp>3.5?.18:0)+(e.cr?.2:0)}
 for(const a of AL){const d=Math.hypot(P.x-a.x,P.z-a.z),sp=a.px==null?0:Math.hypot(a.x-a.px,a.z-a.pz)/Math.max(dt,.001);a.px=a.x;a.pz=a.z;a.g.visible=d<95;if(a.dead)continue;
  const kn=sp<.3&&En.some(e=>!e.dead&&Math.hypot(e.x-a.x,e.z-a.z)<45);a.g.scale.y+=((kn?.8:1)-a.g.scale.y)*Math.min(1,dt*10);a.g.rotation.x+=sp>3.5?.18:kn?.15:0}}

/* ---------- MISSÕES DISTINTAS (Operação nos mapas 2–5) ---------- */
const MS2={
2:[{t:'RECUPERAR DOCUMENTOS',pts:[[-50,40],[50,40],[0,-36]],tm:2,r:4,col:0x6fe0ff,v:'Coletando',n:'documentos',rad:'Documentos secretos estão espalhados pela base. Recolham os três!'},
   {t:'PLANTAR EXPLOSIVOS NOS HANGARES',pts:[[-52,-32],[52,-32]],tm:6,r:5,col:0xffa030,v:'Instalando carga',n:'cargas',rad:'Instalem as cargas nos dois hangares. Cubram os sapadores!'},
   {t:'ELIMINAR O COMANDANTE',boss:[0,-48],name:'COMANDANTE',rad:'O Comandante apareceu no heliponto. Derrubem-no!'}],
3:[{t:'RESGATAR REFÉNS',pts:[[-18,26],[40,36],[-40,-30]],tm:3,r:4,col:0x5aff9a,v:'Libertando',n:'reféns',rad:'Há prisioneiros escondidos na mata. Libertem os três!'},
   {t:'INVADIR A TORRE E HACKEAR O BANCO DE DADOS',pts:[[22,26]],tm:20,r:7,col:0x3fe0ff,v:'Hackeando banco de dados',n:'alvo',rad:'Subam na torre de vigia e mantenham o hack ativo!'},
   {t:'DERROTAR O CAÇADOR',boss:[-34,-38],name:'CAÇADOR',rad:'O Caçador protege a mata. Eliminem-no!'}],
4:[{t:'HACKEAR TERMINAL DA BASE',pts:[[0,30]],tm:15,r:7,col:0x3fe0ff,v:'Invadindo sistema',n:'terminal',rad:'Hackeiem o terminal central. A nevasca esconde o inimigo!'},
   {t:'SABOTAR O REATOR (3 CARGAS)',pts:[[-40,-36],[0,-30],[40,-38]],tm:4,r:5,col:0xff5a3a,v:'Armando carga',n:'cargas',rad:'Sabotem o reator criogênico nos três pontos.'},
   {t:'DESTRUIR O GOLIATÃ',boss:[0,-46],name:'GOLIATÃ',rad:'O Goliatã blindado vem aí. Concentrem fogo!'}],
5:[{t:'INVADIR A TORRE CENTRAL',pts:[[0,15]],tm:12,r:8,col:0xff3ea8,v:'Invadindo torre',n:'torre',rad:'Tomem a praça central e abram a torre!'},
   {t:'HACKEAR O BANCO DE DADOS',pts:[[38,-40]],tm:20,r:7,col:0x3fe0ff,v:'Baixando dados',n:'servidor',rad:'Baixem o banco de dados inimigo. Segurem a posição!'},
   {t:'ELIMINAR O CHEFE CIBERNÉTICO',boss:[-40,-36],name:'CHEFE CIBERNÉTICO',rad:'O chefe cibernético nos espera. Fogo total!'}]};
[[2,' Missão: documentos, explosivos e o Comandante.'],[3,' Missão: reféns, hack da torre e o Caçador.'],[4,' Missão: hack, sabotagem e o Goliatã.'],[5,' Missão: invadir a torre, hackear dados e o chefe.']].forEach(a=>MAPS[a[0]].d+=a[1]);
let ST=null;
function clearST(){if(ST)ST.pts.forEach(p=>S.remove(p.zn));ST=null}
function stage(i){clearST();const d=MS2[MP.id][i];G.mi=i;ST={d,pts:[],boss:null,bt:6};
 (d.pts||[]).forEach(p=>{const q=free(p[0],p[1]),z=zone({x:q[0],z:q[1]},d.r,d.col);z.visible=true;ST.pts.push({x:q[0],z:q[1],t:0,ok:0,zn:z})});
 if(d.boss){mkEnemy(d.boss[0],d.boss[1],0);const b=En[En.length-1];b.hp=b.hpm=1400;b.boss=1;b.sc=1.8;b.cr=false;ST.boss=b}
 G.stage=1;radio(d.rad);toast(d.t)}
function adv(){G.score+=500;const n=G.mi+1;n>=MS2[MP.id].length?finish(true):stage(n)}
function missionUpdate(dt){const d=ST.d;let s,p=0,mk=null;
 if(d.boss){const b=ST.boss;p=Math.max(0,b.hp/b.hpm);s=d.name+': '+Math.max(0,b.hp|0)+' PV';mk=[b.x,b.z,d.name];
  if(b.dead){adv();return}
  if((ST.bt-=dt)<=0){ST.bt=7;const px=P.x,pz=P.z,r=new THREE.Mesh(new THREE.CircleGeometry(8,32),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.4,side:2,depthWrite:false}));
   r.rotation.x=-Math.PI/2;r.position.set(px,.1,pz);S.add(r);toast('⚠ IMPACTO!');sfx.clk();setTimeout(()=>{S.remove(r);if(G.state=='play')boom(new THREE.Vector3(px,.5,pz),8,0)},1400)}}
 else{let left=0,bd=1e9,sum=0;
  for(const q of ST.pts){if(!q.ok){const dd=Math.hypot(P.x-q.x,P.z-q.z);q.t=dd<d.r?q.t+dt:Math.max(0,q.t-dt*.5);
    if(q.t>=d.tm){q.ok=1;q.zn.visible=false;G.score+=100;feed(d.v.toUpperCase()+' CONCLUÍDO +100');sparks({x:q.x,y:1,z:q.z},30,0xffa030);sfx.boom()}
    else{left++;if(dd<bd){bd=dd;mk=[q.x,q.z,d.n.toUpperCase()]}}}
   sum+=q.ok?1:q.t/d.tm}
  p=sum/ST.pts.length;s=left?`${d.v}… ${left} ${d.n} restante(s)`+(bd<d.r?'':' · vá até a zona'):'Concluído!';if(!left){adv();return}}
 if(mk){OB[0].x=mk[0];OB[0].z=mk[1];mkAt(mk[0],mk[1],mk[2])}
 $('obj').textContent=d.t;$('obj2').textContent=s;$('bar').firstChild.style.width=(Math.max(0,Math.min(1,p))*100)+'%'}
{const _sp=setPhase;setPhase=function(n){if(cfg.mode||!MS2[MP.id])return _sp(n);G.phase=0;G.gt=false;G.prog=0;zA.visible=zT.visible=false;gen.visible=term.visible=scr.visible=false;stage(0)}}
{const _ou=objUpdate;objUpdate=function(dt){if(!cfg.mode&&MS2[MP.id]&&ST){missionUpdate(dt);return}_ou(dt)}}
{const _cg=clearGame;clearGame=function(){_cg();clearST()}}

/* ---------- AMBIENTE DISTINTO POR MAPA ---------- */
const DEC=[];
function decor(id){DEC.forEach(o=>S.remove(o));DEC.length=0;
 if(id==2){const g=new THREE.Group(),m=M(0xc9cdbf,.5,.5),dish=new THREE.Mesh(new THREE.SphereGeometry(5,18,8,0,Math.PI*2,0,1.1),m);dish.rotation.x=-.9;dish.position.y=9;dish.material.side=2;
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,9,8),m);mast.position.y=4.5;g.add(mast,dish);g.position.set(0,4.5,0);S.add(g);DEC.push(g);MP.an.push(dt=>g.rotation.y+=dt*.6)}
 if(id==3){const n=140,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=rnd(-55,55);a[i*3+1]=rnd(.8,5);a[i*3+2]=rnd(-55,55)}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(a,3));const pm=new THREE.PointsMaterial({color:0xd8ff6a,size:.5,map:sprT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),pp=new THREE.Points(pg,pm);pp.frustumCulled=false;S.add(pp);DEC.push(pp);
  MP.an.push(dt=>{pp.rotation.y+=dt*.03;pm.opacity=.6+.4*Math.sin(G.time*3)})}
 if(id==4){[0xff5a3a,0x3fe0ff].forEach((c,i)=>{const t=tex(2,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(0,255,160,0)');g.addColorStop(.5,'rgba(120,255,200,.9)');g.addColorStop(1,'rgba(0,120,255,0)');x.fillStyle=g;x.fillRect(0,0,2,64)}),
   p=new THREE.Mesh(new THREE.PlaneGeometry(520,70),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:2}));
   p.position.set(i*80-40,115+i*14,-210);p.rotation.x=-.25;S.add(p);DEC.push(p);MP.an.push(()=>p.material.opacity=.35+.25*Math.sin(G.time*.7+i*2))})}}
{const _lm=loadMap;loadMap=function(id){_lm(id);decor(id);capLights()}}
capLights();

/* ---------- ATUALIZAÇÃO ---------- */
{const _u=update;update=function(dt){lct+=dt;if(lct>.25){LC.clear();lct=0}brainPre(dt);_u(dt);brainPost(dt)}}

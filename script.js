"use strict";
/* ===== NÚCLEO / UTILITÁRIOS ===== */
const $=i=>document.getElementById(i),rnd=(a,b)=>a+Math.random()*(b-a),cv=$('c');
let seed=11;const sr=()=>(seed=seed*16807%2147483647)/2147483647;
const cfg={sens:1,vol:.7,fov:75,col:0x2a63b5,cls:0,map:1,mode:0};
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
const S=new THREE.Scene(),MS=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.1,700),mcam=new THREE.PerspectiveCamera(32,1,.1,100);
const M=(c,r=.7,m=.4)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function size(){R.setSize(innerWidth,innerHeight);cam.aspect=mcam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();mcam.updateProjectionMatrix()}
addEventListener('resize',size);

/* ===== ÁUDIO (sintetizado) ===== */
let AC,MG;
function initAudio(){if(AC){AC.resume();return}AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=cfg.vol;MG.connect(AC.destination);
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240;const pg=AC.createGain();pg.gain.value=.1;lp.connect(pg);pg.connect(MG);
 [55,82.5,110.4].forEach(f=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start()})}
function noise(d,f,v){if(!AC)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
 const s=AC.createBufferSource();s.buffer=b;const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;const g=AC.createGain();g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(MG);s.start()}
function tone(f,d,v,ty='sine',f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(MG);o.start();o.stop(t+d)}
const sfx={shot:(v=.5)=>{noise(.16,5000,v);tone(150,.12,v,'sawtooth',50)},pist:(v=.5)=>{noise(.1,7000,v);tone(220,.09,v,'square',80)},boom:()=>{noise(1.3,900,1.3);tone(90,.9,1,'sine',25)},clk:()=>tone(900,.04,.25,'square'),hurt:()=>tone(110,.25,.7,'sawtooth',40),hit:()=>tone(1500,.05,.2,'triangle')};

/* ===== MATERIAIS E PEÇAS COMPARTILHADAS (visual dos soldados e armas) ===== */
const UG={s:new THREE.SphereGeometry(1,14,10),c:new THREE.CylinderGeometry(1,1,1,14),b:new THREE.BoxGeometry(1,1,1),h:new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2),t:new THREE.TorusGeometry(1,.14,6,18)};
const ART=tex(128,128,x=>{x.fillStyle='#fff';x.fillRect(0,0,128,128);for(let i=0;i<260;i++){x.fillStyle=`rgba(0,0,0,${rnd(.05,.22)})`;x.fillRect(rnd(0,128),rnd(0,128),rnd(1,9),rnd(1,3))}
 for(let i=0;i<60;i++){x.strokeStyle=`rgba(255,255,255,${rnd(.1,.3)})`;x.beginPath();const a=rnd(0,128),b=rnd(0,128);x.moveTo(a,b);x.lineTo(a+rnd(-14,14),b+rnd(-14,14));x.stroke()}});
const VIS=tex(64,64,x=>{x.fillStyle='#bfefff';x.fillRect(0,0,64,64);x.strokeStyle='#2a9fd0';x.lineWidth=2;for(let r=0;r<5;r++)for(let c=0;c<5;c++){const cx=c*14+(r%2?7:0),cy=r*12;x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;x.lineTo(cx+7*Math.cos(a),cy+7*Math.sin(a))}x.closePath();x.stroke()}});
const AM=(c,r=.5,m=.65)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map:ART,bumpMap:ART,bumpScale:.5}),BM=c=>new THREE.MeshBasicMaterial({color:c});
function pt(p,k,sx,sy,sz,x,y,z,mt,rx,ry,rz){const m=new THREE.Mesh(UG[k],mt);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=sx*sy*sz>.012;p.add(m);return m}
function detail(g,body,acc,eye,en,am){const r=g.userData.rig,D=AM(0x1d2126,.6,.6),Y=new THREE.MeshStandardMaterial({color:0xd8a020,roughness:.4,metalness:.5,emissive:0x4a3000}),ac=AM(acc),pl=AM(en?0x2e332c:body),H=Math.PI/2;am.push(ac);
 [-1,1].forEach(s=>{pt(g,'h',.3,.2,.3,s*.54,1.38,0,ac,0,0,s*.22);if(!en)pt(g,'c',.3,.03,.3,s*.54,1.38,0,Y)});
 [r.ll,r.rl].forEach(l=>{pt(l,'s',.13,.12,.1,0,-.36,.13,en?D:Y);pt(l,'c',.13,.36,.14,0,-.55,.02,en?D:pl)});
 [[r.la,.05],[r.ra,.12]].forEach(a=>{pt(a[0],'b',.25,.22,.28,0,-.46,a[1],en?D:ac);pt(a[0],'s',.11,.1,.12,0,-.64,a[1],D);if(en)pt(a[0],'b',.24,.06,.28,0,-.12,a[1],BM(0xff5a1a))});
 if(en){pt(g,'h',.27,.3,.28,0,1.62,0,AM(0x23282c));pt(g,'c',.1,.13,.1,0,1.57,.23,D,H);[-1,1].forEach(s=>{pt(g,'c',.05,.12,.05,s*.12,1.56,.2,D,H);pt(g,'s',.07,.05,.04,s*.1,1.7,.225,new THREE.MeshBasicMaterial({color:eye,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}))});
  pt(g,'t',.13,.13,.13,0,1.42,.2,D,.5);pt(g,'t',.3,.3,.7,0,1.5,.02,AM(0x6b5238,.95,.05),H);pt(g,'b',.025,.2,.02,0,1.76,.25,BM(eye));[-.18,0,.18].forEach(x=>pt(g,'b',.11,.12,.07,x,.96,.27,D))}
 else{pt(g,'s',.34,.3,.2,0,1.14,.17,pl);[-1,1].forEach(s=>{pt(g,'b',.035,.2,.02,s*.07,1.15,.37,Y,0,0,s*.7);pt(g,'c',.07,.5,.07,s*.15,1.12,-.36,ac)});
  pt(g,'h',.27,.26,.28,0,1.6,0,D);pt(g,'b',.3,.17,.02,0,1.7,.245,new THREE.MeshBasicMaterial({map:VIS,color:eye}));pt(g,'c',.14,.07,.14,0,1.5,0,D);pt(g,'c',.012,.6,.012,.22,1.62,-.32,D);pt(g,'b',.3,.03,.02,0,1.3,-.47,BM(eye))}
 pt(g,'b',.075,.1,.3,.3,1.1,.8,D);pt(g,'b',.05,.2,.08,.3,.95,.36,D,.2);pt(g,'c',.035,.14,.035,.3,1.2,.5,D,H);pt(g,'s',.028,.028,.012,.3,1.2,.58,BM(eye));pt(g,'c',.03,.1,.03,.3,1.13,1.1,D,H);pt(g,'b',.06,.12,.22,.3,1.1,.02,D)}
function gdet(g,ix,lh){const A=(w,h,d,x,y,z,c,b,rx)=>{const m=new THREE.Mesh(UG.b,b?BM(c):AM(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.x=rx||0;g.add(m);return m},
 C=(r,l,x,y,z,c,b)=>{const m=new THREE.Mesh(UG.c,b?BM(c):AM(c));m.scale.set(r,l,r);m.rotation.x=Math.PI/2;m.position.set(x,y,z);g.add(m);return m},
 K=0x15171a,T=0x3fd0ff,N=0x23272d,sl=AM(cfg.col,.5,.4),pi=ix==1,hz=pi?.08:.05,gy=pi?-.1:-.11;g.userData.sl=sl.color?sl:sl;
 A(.075,.07,.1,0,gy,hz,0x1d2126);const fa=new THREE.Mesh(UG.b,sl);fa.scale.set(.085,.085,.5);fa.position.set(.02,gy-.12,hz+.3);fa.rotation.x=.4;g.add(fa);
 const lf=new THREE.Mesh(UG.b,sl);lf.scale.set(.08,.08,.45);lf.position.set(-.01,-.03,.3);lf.rotation.x=.45;lh.add(lf);
 if(ix==0){C(.02,.09,0,.01,-.62,K);A(.062,.075,.26,0,0,-.3,0x2a2e34);A(.07,.008,.22,0,.04,-.3,T,1);C(.022,.13,0,.1,-.06,N);C(.019,.004,0,.1,-.13,T,1);A(.05,.04,.12,0,.06,.34,K)}
 if(pi){C(.017,.05,0,.01,-.18,K);A(.01,.014,.01,0,.058,.12,0xff7a14,1);A(.01,.014,.01,0,.058,-.1,0xff7a14,1);A(.064,.008,.12,0,.02,0,T,1);A(.05,.015,.06,0,-.165,.08,K)}
 if(ix==2){A(.035,.12,.035,0,-.1,-.2,K);C(.03,.22,0,.01,-.58,K);A(.04,.04,.05,0,.08,-.05,K);A(.02,.02,.006,0,.085,-.08,0xff3030,1)}
 if(ix==3){C(.04,.22,0,-.05,-.3,0x2a2e34);C(.026,.5,0,.015,-.55,K);C(.026,.5,0,-.02,-.55,K);A(.07,.03,.12,.04,-.01,.05,0xd8a020)}
 if(ix==4){C(.036,.34,0,.095,-.06,N);C(.03,.012,0,.095,-.24,T,1);[-1,1].forEach(s=>A(.01,.14,.01,s*.035,-.07,-.55,K,0,.5));C(.026,.25,0,.01,-.8,K);A(.05,.04,.14,0,.06,.34,K)}
 if(ix==5){C(.04,.4,0,.01,-.5,0x2a2e34);A(.1,.12,.16,-.09,-.1,0,0x3a3f35);for(let i=0;i<4;i++)A(.04,.03,.03,-.05,-.04+i*.0,-.02+i*.04,0xd8a020);A(.03,.05,.2,0,.09,-.1,K);A(.07,.008,.3,0,.045,-.3,T,1)}}
/* ===== SOLDADO 3D (jogador no menu e inimigos) ===== */
function soldier(body,acc,eye,en){const g=new THREE.Group(),am=[];
 const m=(w,h,d,x,y,z,c,basic)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic?new THREE.MeshBasicMaterial({color:c}):M(c,.55,.6));o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
 m(.24,.8,.28,-.17,.4,0,0x1d2025);m(.24,.8,.28,.17,.4,0,0x1d2025);m(.28,.2,.4,-.17,.1,.06,0x2a2e34);m(.28,.2,.4,.17,.1,.06,0x2a2e34);
 m(.74,.62,.44,0,1.1,0,body);m(.5,.2,.46,0,.78,0,0x1d2025);
 const sh=[m(.34,.28,.46,-.52,1.34,0,acc),m(.34,.28,.46,.52,1.34,0,acc)];m(.2,.62,.24,-.52,1.0,.05,body);m(.2,.62,.24,.52,1.0,.12,body);
 const ch=m(.3,.3,.06,0,1.15,.24,acc);am.push(...sh.map(s=>s.material),ch.material);
 m(.36,.36,.38,0,1.68,0,0x14171b);m(.32,.09,.06,0,1.7,.2,eye,true);m(.2,.16,.12,0,1.56,.2,0x0a0c0f);
 m(.07,.11,.8,.3,1.12,.45,0x16181c);m(.05,.05,.3,.3,1.13,.95,0x0b0c0e);if(en){m(.5,.16,.52,0,1.5,0,0x5a4632);m(.8,.34,.5,0,.74,0,0x3d4540);m(.15,.12,.08,-.1,1.7,.21,eye,true);m(.15,.12,.08,.1,1.7,.21,eye,true);m(.42,.14,.42,0,1.9,0,0x14171b);m(.06,.12,.04,0,1.9,.22,eye,true);m(.66,.18,.5,0,1.5,0,0x6b5238);m(.05,.34,.05,.07,1.5,.24,0x222);m(.1,.5,.06,-.3,1.1,.24,0x2c2a26)}
 else{m(.46,.3,.5,-.58,1.36,0,body);m(.46,.3,.5,.58,1.36,0,body);const bp=m(.5,.5,.14,0,1.1,-.28,acc);am.push(bp.material);[-.17,.17].forEach(x=>m(.26,.14,.3,x,.34,.1,0xd8a020));m(.03,.5,.03,-.3,1.1,.24,0x3fd0ff,true);m(.03,.5,.03,.3,1.1,.24,0x3fd0ff,true);m(.14,.14,.04,0,1.22,.27,0xd8a020,true);m(.1,.04,.3,-.58,1.52,0,0xd8a020);m(.1,.04,.3,.58,1.52,0,0xd8a020);m(.52,.14,.5,0,1.46,0,0x2a2e34);m(.3,.2,.05,0,1.73,.2,0x6fe0ff,true)}
 g.rotation.order='YXZ';const C=g.children.slice(),pv=(ix,x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);ix.forEach(i=>{C[i].position.sub(p.position);p.add(C[i])});g.add(p);return p};
 g.userData.rig={ll:pv([0,2],-.17,.8,0),rl:pv([1,3],.17,.8,0),la:pv([8],-.52,1.3,0),ra:pv([9],.52,1.3,0),k:0};
 detail(g,body,acc,eye,en,am);g.userData.acc=am;return g}

/* ===== ANIMAÇÕES DE SOLDADO ===== */
function walk(g,ph,k,dt,rl,fl){const r=g.userData.rig;r.k+=(k-r.k)*Math.min(1,dt*10);const s=Math.sin(ph),a=.75*r.k,q=rl>0?Math.sin(Math.PI*(1-rl/1.6)):0;
 r.ll.rotation.x=s*a;r.rl.rotation.x=-s*a;r.la.rotation.x=-.5-q*.9-s*.12*r.k;r.ra.rotation.x=-.7+s*.08*r.k;r.la.rotation.z=r.ra.rotation.z=0;
 g.rotation.x=.07*r.k-fl;g.rotation.z=s*.035*r.k;g.position.y-=q*.08}
function die(g,t,o){if(!o.dd)o.dd=Math.random()<.5?-1:1;const r=g.userData.rig,f=1-Math.pow(1-Math.min(1,t/.8),3),s=t<.18?Math.sin(t/.18*Math.PI)*.22:0,b=t>.8?Math.exp(-(t-.8)*7)*Math.sin((t-.8)*20)*.05:0;
 g.rotation.x=-1.45*f+s;g.rotation.z=o.dd*.45*f;g.position.y=Math.max(-.3,-t*.5)+b;
 r.ll.rotation.x=-.8*f;r.rl.rotation.x=.5*f;r.la.rotation.x=-2.3*f;r.ra.rotation.x=-.4*f;r.la.rotation.z=.9*f;r.ra.rotation.z=-.9*f}
const _v=new THREE.Vector3();
function gunRel(u,p){if(p<=0){u.mg.visible=true;u.mg.position.copy(u.mg0);u.lh.position.copy(u.lh0);u.zk=0;return 0}
 const s=(a,b)=>Math.min(1,Math.max(0,(p-a)/(b-a))),off=(p<.45?s(.25,.45):p<.55?1:1-s(.55,.8))*.25;
 _v.lerpVectors(u.lh0,u.mg0,s(0,.25)-s(.8,1));u.lh.position.copy(_v);u.lh.position.y-=off;
 u.mg.position.copy(u.mg0);u.mg.position.y-=off;u.mg.visible=!(p>.45&&p<.55);u.zk=Math.sin(s(.85,1)*Math.PI)*.04;
 return Math.min(1,s(0,.15))-s(.85,1)}
/* ===== MENU 3D ===== */
MS.background=new THREE.Color(0x060a12);MS.fog=new THREE.Fog(0x060a12,6,16);
MS.add(new THREE.HemisphereLight(0x6f8fbf,0x0a0c10,.7));
const rim=new THREE.DirectionalLight(0x3fb6ff,2.4);rim.position.set(3,3,-3);MS.add(rim);const key=new THREE.DirectionalLight(0xff9a50,1.6);key.position.set(-3,2,3);MS.add(key);
const mSol=soldier(0x5d6b7b,cfg.col,0x6fe0ff);mSol.scale.set(1.35,1.3,1.35);mSol.position.set(1.3,-1.1,0);MS.add(mSol);
const mFloor=new THREE.Mesh(new THREE.CircleGeometry(4,48),M(0x10151c,.4,.8));mFloor.rotation.x=-Math.PI/2;mFloor.position.set(1.3,-1.1,0);MS.add(mFloor);
mcam.position.set(.6,.5,4.4);mcam.lookAt(1,.4,0);
const mDust=[];for(let i=0;i<60;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.015),new THREE.MeshBasicMaterial({color:0x8ad0ff}));s.position.set(rnd(-4,5),rnd(-1,3),rnd(-3,2));s.userData.v=rnd(.02,.08);MS.add(s);mDust.push(s)}

/* ===== MAPA: CIDADE INDUSTRIAL ===== */
S.fog=new THREE.FogExp2(0xa59f93,.013);S.add(cam);
const sky=new THREE.Mesh(new THREE.SphereGeometry(450,24,12),new THREE.MeshBasicMaterial({map:tex(8,256,x=>{const g=x.createLinearGradient(0,0,0,256);[[0,'#25507f'],[.42,'#7f9fc2'],[.5,'#f0b27c'],[.56,'#7a7f8a'],[1,'#3a4450']].forEach(a=>g.addColorStop(a[0],a[1]));x.fillStyle=g;x.fillRect(0,0,8,256)}),side:THREE.BackSide,fog:false}));S.add(sky);
const HL=new THREE.HemisphereLight(0xaac4e8,0x3a3f48,.75);S.add(HL);
const sun=new THREE.DirectionalLight(0xffc890,1.9);sun.position.set(-80,45,-60);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,far:260});S.add(sun);
const FAC=tex(128,128,x=>{x.fillStyle='#8a929b';x.fillRect(0,0,128,128);for(let i=0;i<400;i++){x.fillStyle=`rgba(${rnd(40,90)|0},${rnd(40,90)|0},${rnd(50,100)|0},.18)`;x.fillRect(rnd(0,128),rnd(0,128),rnd(2,14),rnd(2,14))}
 x.strokeStyle='#454c54';x.lineWidth=2;for(let i=0;i<=128;i+=32){x.strokeRect(0,i,128,32)}x.strokeRect(0,0,64,128);for(let i=0;i<9;i++){x.fillStyle=Math.random()<.5?'#ffd27a':'#6fd6ff';x.fillRect((rnd(0,3)|0)*32+8,(rnd(0,4)|0)*32+12,16,4)}});
const FLR=tex(256,256,x=>{x.fillStyle='#4b525b';x.fillRect(0,0,256,256);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd(20,120)|0},${rnd(20,120)|0},${rnd(30,130)|0},.15)`;x.fillRect(rnd(0,256),rnd(0,256),rnd(1,10),rnd(1,10))}x.strokeStyle='#2c3138';x.lineWidth=3;x.strokeRect(0,0,256,256);x.strokeStyle='#d9b23a55';x.beginPath();x.moveTo(0,128);x.lineTo(256,128);x.stroke()});
FLR.repeat.set(24,24);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({map:FLR,roughness:.45,metalness:.5}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
const B=[];
function box(x,z,w,d,h,col,o={}){let m;if(o.tex){const t=FAC.clone();t.needsUpdate=true;t.repeat.set(w/5,h/5);m=new THREE.MeshStandardMaterial({map:t,color:col,roughness:.8,metalness:.3})}else m=M(col,.75,.4);
 const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,(o.y||0)+h/2,z);b.castShadow=b.receiveShadow=true;S.add(b);if(!o.ns)B.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:h+(o.y||0)});
 if(o.glow){const s=new THREE.Mesh(new THREE.BoxGeometry(w+.3,.35,d+.3),new THREE.MeshBasicMaterial({color:o.glow}));s.position.set(x,(o.y||0)+h-.6,z);S.add(s)}return b}
[[-30,20,18,14,22],[32,22,16,16,26],[-45,-5,12,20,18],[45,-8,14,14,20],[0,-10,10,8,12],[-20,-45,20,12,24],[20,-55,18,12,16],[-55,-40,10,10,14],[55,-35,10,10,28]].forEach((b,i)=>box(b[0],b[1],b[2],b[3],b[4],0xb4bcc6,{tex:1,glow:i%2?0xff8a2a:0x3fb6ff}));
[[0,-67,136,2],[0,67,136,2],[-67,0,2,136],[67,0,2,136]].forEach(w=>box(w[0],w[1],w[2],w[3],34,0x9aa3ad,{tex:1}));
[[-58,50],[58,50],[0,-60],[-62,-10],[62,-10]].forEach(p=>box(p[0],p[1],6,6,64,0xaab2bb,{tex:1,glow:0xffc040}));
box(0,50,130,10,6,0x8b939c,{tex:1,y:60,ns:1});
[[-10,35,12,1.2],[15,32,10,1.2],[-15,0,1.2,10],[20,0,1.2,12],[-5,-28,14,1.2],[30,-25,1.2,10],[-30,-20,10,1.2]].forEach(b=>box(b[0],b[1],b[2],b[3],1.7,0x6c747d));
const OB=[{t:'CAPTURAR PONTO ALPHA',x:0,z:20},{t:'DESTRUIR GERADOR INIMIGO',x:-38,z:-30},{t:'DEFENDER TERMINAL DE COMUNICAÇÃO',x:36,z:-40}];
function hit(x,z,r){for(const b of B)if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)return b;return null}
for(let i=0,n=0;i<300&&n<34;i++){const w=sr()*1.4+1.8,x=(sr()-.5)*120,z=(sr()-.5)*120;
 if(!hit(x,z,w+3)&&Math.hypot(x,z-52)>9&&OB.every(o=>Math.hypot(x-o.x,z-o.z)>13)){box(x,z,w,w*(.8+sr()*.5),1.5+sr()*1.2,sr()<.5?0x56604f:0x5e666e);n++}}
/* gerador, terminal, zonas, fogo */
const gen=new THREE.Group();gen.position.set(OB[1].x,0,OB[1].z);S.add(gen);gen.hp=400;
const gcore=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,3.2,16),new THREE.MeshBasicMaterial({color:0xff7a1a}));gcore.position.y=2;gen.add(gcore);
const gbase=new THREE.Mesh(new THREE.CylinderGeometry(2.6,3,1.2,8),M(0x30353b,.5,.8));gbase.position.y=.6;gen.add(gbase);
const glt=new THREE.PointLight(0xff7a1a,2,25);glt.position.y=3;gen.add(glt);
const term=box(OB[2].x,OB[2].z,2.4,1.2,2.2,0x252a31,{ns:1});const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1),new THREE.MeshBasicMaterial({color:0x3fb6ff}));scr.position.set(OB[2].x,1.6,OB[2].z+.62);S.add(scr);
function zone(o,r,c){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,side:2,depthWrite:false});const rg=new THREE.Mesh(new THREE.RingGeometry(r-.4,r,48),m);rg.rotation.x=-Math.PI/2;rg.position.y=.06;g.add(rg);
 const bm=new THREE.Mesh(new THREE.CylinderGeometry(r,r,40,32,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.1,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));bm.position.y=20;g.add(bm);g.position.set(o.x,0,o.z);g.visible=false;S.add(g);return g}
const zA=zone(OB[0],8,0xffd24a),zT=zone(OB[2],12,0x3fb6ff);
const fires=[[-12,-20],[12,10],[-35,5],[40,-20]].map(p=>{const l=new THREE.PointLight(0xff7a2a,2.5,22);l.position.set(p[0],1.5,p[1]);S.add(l);return{l,x:p[0],z:p[1]}});
const SP=[[-55,-55],[55,-55],[0,-60],[-58,0],[58,5],[-40,60],[40,60]];

/* ===== AMBIENTE CINEMATOGRÁFICO ===== */
{const N=260,ir=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5,0),M(0x6b7078,.9,.2),N),d=new THREE.Object3D();
 for(let i=0;i<N;i++){let x,z,t=0;do{x=(sr()-.5)*130;z=(sr()-.5)*130;t++}while(t<20&&hit(x,z,1.2));const k=.2+sr()*.9;d.position.set(x,k*.25,z);d.rotation.set(sr()*3,sr()*3,sr()*3);d.scale.set(k,k*.6,k*(.7+sr()*.6));d.updateMatrix();ir.setMatrixAt(i,d.matrix)}
 ir.castShadow=ir.receiveShadow=true;S.add(ir)}
fires.forEach((f,i)=>{const w=new THREE.Mesh(new THREE.BoxGeometry(3.2,1.2,1.8),M(0x2a2420,.9,.5));w.position.set(f.x,.5,f.z);w.rotation.set(.2,i,.15);w.castShadow=true;S.add(w);const e=new THREE.Mesh(new THREE.BoxGeometry(1.4,.5,1),new THREE.MeshBasicMaterial({color:0xff5a10}));e.position.set(f.x,1.1,f.z);S.add(e)});
const CHV=tex(64,64,x=>{x.strokeStyle='#e8b923';x.lineWidth=7;[10,30].forEach(y=>{x.beginPath();x.moveTo(8,y+14);x.lineTo(32,y);x.lineTo(56,y+14);x.stroke()})});CHV.wrapS=CHV.wrapT=THREE.ClampToEdgeWrapping;
[[-58,50],[58,50],[0,-60]].forEach(p=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshBasicMaterial({map:CHV,transparent:true,side:2}));c.position.set(p[0],18,p[1]+3.1);S.add(c)});
const LT=[[-150,-120],[150,-100]];
LT.forEach(p=>{const g=new THREE.Group(),st=M(0x8b939c,.7,.4);g.position.set(p[0],0,p[1]);const a=new THREE.Mesh(new THREE.BoxGeometry(14,70,14),st);a.position.y=35;const b=new THREE.Mesh(new THREE.BoxGeometry(50,6,12),st);b.position.y=72;const c=new THREE.Mesh(new THREE.BoxGeometry(51,.6,13),new THREE.MeshBasicMaterial({color:0xffc040}));c.position.y=69;g.add(a,b,c);S.add(g)});
const DS=[];for(let i=0;i<3;i++){const g=new THREE.Group(),h=new THREE.Mesh(new THREE.SphereGeometry(2.2,12,8),M(0x59616b,.5,.7));h.scale.set(1,.7,1.8);const t=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,.4,10),new THREE.MeshBasicMaterial({color:0x6fe0ff}));t.position.y=-1.6;const l=new THREE.PointLight(0x6fe0ff,2,30);l.position.y=-2.5;g.add(h,t,l);g.u={a:i*2.1,r:90+i*25,h:48+i*9,s:.08+i*.02};S.add(g);DS.push(g)}
const ap=new Float32Array(900),ash=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0xffd9a0,size:.09,transparent:true,opacity:.7,depthWrite:false}));
for(let i=0;i<900;i+=3){ap[i]=rnd(-30,30);ap[i+1]=rnd(0,18);ap[i+2]=rnd(-30,30)}ash.geometry.setAttribute('position',new THREE.BufferAttribute(ap,3));ash.frustumCulled=false;S.add(ash);
function envFx(dt){MP.an&&MP.an.forEach(f=>f(dt));for(let i=0;i<900;i+=3){ap[i]+=dt*MP.wx;ap[i+1]-=dt*MP.fl;if(ap[i]>30)ap[i]=-30;if(ap[i]<-30)ap[i]=30;if(ap[i+1]<0)ap[i+1]=18;if(ap[i+1]>18)ap[i+1]=0}ash.geometry.attributes.position.needsUpdate=true;ash.position.set(P.x,0,P.z);
 MP.id==1&&LT.forEach(p=>{if(Math.random()<dt*8)fx(p[0]+rnd(-4,4),1,p[1]+rnd(-4,4),rnd(-1,1),rnd(6,10),rnd(-1,1),0xcfd6de,10,9,0,2.5)});
 DS.forEach(g=>{const u=g.u;u.a+=u.s*dt;g.position.set(Math.cos(u.a)*u.r,u.h+Math.sin(u.a*3)*2,Math.sin(u.a)*u.r);g.rotation.y=-u.a;if(Math.random()<dt*6)fx(g.position.x,g.position.y-2,g.position.z,0,-1,0,0x9fdfff,2,1.2,1,1)})}

/* ===== SISTEMA DE MAPAS ===== */
const MP={id:1,sx:0,sz:52,fire:1,en:[]},B1=B.slice(),OB1=OB.map(o=>({...o})),F1=fires.map(f=>[f.x,f.z]),SKY1=sky.material.map;
const M1=S.children.filter(o=>![sky,floor,cam,HL,sun,ash,gen,term,scr,zA,zT,...DS,...fires.map(f=>f.l)].includes(o));
let MAPOBJ=[];
function free(x,z){for(let i=0;i<14&&hit(x,z,.9);i++){x+=2.5;z+=1.3}return[x,z]}
function skyTex(st){return tex(8,256,x=>{const g=x.createLinearGradient(0,0,0,256);st.forEach(a=>g.addColorStop(a[0],a[1]));x.fillStyle=g;x.fillRect(0,0,8,256)})}
function scat(n,R,w0,w1,h0,h1,cols){for(let i=0,k=0;i<500&&k<n;i++){const w=w0+sr()*(w1-w0),x=(sr()-.5)*R*2,z=(sr()-.5)*R*2;if(!hit(x,z,w+2.5)&&Math.hypot(x-MP.sx,z-MP.sz)>9&&OB.every(o=>Math.hypot(x-o.x,z-o.z)>13)){box(x,z,w,w*(.8+sr()*.5),h0+sr()*(h1-h0),cols[sr()*cols.length|0]);k++}}}
function ring(R,h,col,glow){[[0,-R,2*R+2,2],[0,R,2*R+2,2],[-R,0,2,2*R+2],[R,0,2,2*R+2]].forEach(w=>box(w[0],w[1],w[2],w[3],h,col,{tex:1,glow}))}
function forest(n){const T=[];for(let i=0;i<600&&T.length<n;i++){const x=(sr()-.5)*124,z=(sr()-.5)*124;if(Math.abs(z+12)<7||Math.hypot(x-MP.sx,z-MP.sz)<9||OB.some(o=>Math.hypot(x-o.x,z-o.z)<11)||hit(x,z,1.5))continue;T.push([x,z,.8+sr()*.7]);B.push({x0:x-.5,x1:x+.5,z0:z-.5,z1:z+.5,h:8})}
 const d=new THREE.Object3D();[[new THREE.CylinderGeometry(.35,.55,6,6),M(0x4a3524,.9,.1),3],[new THREE.ConeGeometry(3.2,6,7),M(0x2f5a2a,.9,.1),8],[new THREE.ConeGeometry(2.4,5,7),M(0x3a6a30,.9,.1),11.5]].forEach(a=>{const im=new THREE.InstancedMesh(a[0],a[1],T.length);T.forEach((t,i)=>{d.position.set(t[0],a[2]*t[2],t[1]);d.scale.setScalar(t[2]);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.castShadow=true;im.frustumCulled=false;S.add(im)})}
const MAPS={
1:{n:'CIDADE INDUSTRIAL',d:'Fábricas, passarelas e ruas devastadas ao pôr do sol.',sky:0,fog:[0xa59f93,.013],hemi:[0xaac4e8,0x3a3f48,.75],sun:[0xffc890,1.9,[-80,45,-60]],fc:0xffffff,fe:0,fr:.45,ash:[0xffd9a0,.09],st:[0,52],fire:1,en:[[-8,20],[8,25],[-40,-28],[-34,-33],[34,-38],[38,-44],[-20,-10],[24,-12]]},
2:{n:'BASE MILITAR',d:'Hangares, bunkers, cercas e torres de vigilância.',seed:21,sky:[[0,'#2c4a70'],[.42,'#8aa0b0'],[.5,'#f2b480'],[.56,'#7a7a72'],[1,'#3a3f38']],fog:[0x9fa08a,.014],hemi:[0xb8c4a8,0x3a3a30,.8],sun:[0xffd9a0,1.8,[-60,50,-40]],fc:0xd0c8a8,fe:0x1a1810,fr:.7,ash:[0xd8c8a0,.09],st:[0,55],fire:[[-12,-20],[16,2],[-38,-12],[40,-28]],
 ob:[[0,12,'CAPTURAR POSTO DE COMANDO'],[-40,-38,'DESTRUIR GERADOR DO HANGAR'],[38,-40,'DEFENDER ESTAÇÃO DE RÁDIO']],
 build(){ring(67,34,0x8f9488);[[-58,-58],[58,-58],[-58,58],[58,58]].forEach(p=>{box(p[0],p[1],3,3,18,0x6d7566);box(p[0],p[1],9,9,1.2,0x4a5047,{y:18,ns:1,glow:0xffc040})});
  [[-35,18],[35,18]].forEach(p=>box(p[0],p[1],26,16,10,0x6f7a6a,{tex:1,glow:0xffc040}));
  [[-12,-12,10,8],[14,-14,9,9],[0,-48,14,8],[-50,-5,8,12],[50,-5,8,12]].forEach(b=>box(b[0],b[1],b[2],b[3],3.5,0x5d6556));
  [[-20,-28,24,.6],[20,-28,24,.6],[-50,-22,.6,22],[50,-22,.6,22]].forEach(b=>box(b[0],b[1],b[2],b[3],2.2,0x4a5047));scat(26,60,1.5,3,1.2,2.4,[0x5a634e,0x6a6f58,0x4d4f45])}},
3:{n:'FLORESTA DE GUERRA',d:'Mata densa cortada por um rio, com pontes e ruínas militares.',seed:33,sky:[[0,'#2f5a58'],[.42,'#8fb5a0'],[.5,'#e8d9a0'],[.56,'#5a7a5a'],[1,'#2a3a2a']],fog:[0x7f9a86,.022],hemi:[0x9ac0a0,0x2a3a2a,.9],sun:[0xfff0c0,1.5,[50,40,-60]],fc:0x8aa070,fe:0x101a0c,fr:.9,ash:[0xcfe08a,.08],st:[0,55],fire:[[-20,20],[18,30],[-34,-26],[30,-30]],
 ob:[[27,-12,'CAPTURAR PONTE DO RIO'],[-34,-38,'DESTRUIR GERADOR OCULTO'],[36,-42,'DEFENDER ANTENA DE COMUNICAÇÃO']],
 build(){ring(67,30,0x1f3a22);[[-67,-32],[-22,22],[32,67]].forEach(s=>box((s[0]+s[1])/2,-12,s[1]-s[0],8,.15,0x2a6a8a));[-27,27].forEach(x=>box(x,-12,10,9,.3,0x6b5236,{ns:1,y:.15}));
  box(-35,30,14,10,5,0x58604f);box(32,34,12,10,4,0x58604f);box(-45,-40,8,8,12,0x666d62,{glow:0xffc040});box(10,-50,10,8,4,0x58604f);forest(130);scat(10,60,1.5,2.8,.9,1.8,[0x4a4f45,0x555a50])}},
4:{n:'COMPLEXO ÁRTICO',d:'Laboratórios no gelo, nevasca e visibilidade reduzida.',seed:47,sky:[[0,'#6a8fb8'],[.42,'#c0d6e8'],[.5,'#eef4f8'],[.56,'#b8c8d4'],[1,'#8a9aa8']],fog:[0xc5d4e0,.034],hemi:[0xe0eeff,0x8a9aa8,1],sun:[0xe8f2ff,1.4,[-40,35,-50]],fc:0xffffff,fe:0x6f8aa0,fr:.3,ash:[0xffffff,.16],st:[0,55],fire:0,
 ob:[[0,18,'CAPTURAR TORRE DE RADAR'],[-40,-36,'DESTRUIR REATOR CRIOGÊNICO'],[40,-38,'DEFENDER TERMINAL ÁRTICO']],
 build(){ring(67,30,0xcfe3f0);box(-35,22,18,14,9,0xd5dde5,{tex:1,glow:0x3fe0ff});box(35,18,16,14,11,0xd5dde5,{tex:1,glow:0x3fe0ff});box(0,-12,22,12,8,0xc7d2dc,{tex:1,glow:0x3fe0ff});box(0,-48,3,3,36,0x9aa4ad,{glow:0xffc040});box(-55,-10,8,8,6,0xd5dde5,{tex:1});box(55,-5,8,10,6,0xd5dde5,{tex:1});
  [[-15,40,12,1.5],[18,38,1.5,10],[-25,-25,1.5,12],[24,-20,12,1.5]].forEach(b=>box(b[0],b[1],b[2],b[3],1.8,0xaecbe0));scat(34,60,1.6,3.6,1.5,3.6,[0xaecbe0,0x9fb8c8,0xbcd2e0])}},
5:{n:'METRÓPOLE FUTURISTA',d:'Arranha-céus com neon, veículos abandonados e noite chuvosa.',seed:59,sky:[[0,'#0a0820'],[.42,'#3a1a5a'],[.5,'#ff3ea8'],[.56,'#2a1a44'],[1,'#120a20']],fog:[0x2a1a44,.017],hemi:[0x6a5aaa,0x120a20,.7],sun:[0x8a7aff,.9,[-60,60,40]],fc:0xffffff,fe:0x0c0820,fr:.18,ash:[0xff7ad0,.08],st:[0,55],fire:[[-12,-25],[14,30],[-40,10],[42,20]],
 ob:[[0,15,'CAPTURAR PRAÇA CENTRAL'],[-40,-36,'DESTRUIR NÚCLEO DE ENERGIA'],[38,-40,'DEFENDER SERVIDOR DE COMANDO']],
 build(){ring(67,44,0x2a2f48,0xff3ea8);[[-32,25,14,14,34],[30,28,12,12,28],[-50,-8,10,16,40],[50,-10,12,12,36],[0,-12,10,10,30],[-18,-55,16,10,26],[20,-58,14,10,32]].forEach((b,i)=>box(b[0],b[1],b[2],b[3],b[4],0x3a4060,{tex:1,glow:i%2?0xff3ea8:0x3fe0ff}));
  [[-8,38,12,1.2],[14,36,1.2,8],[-20,-30,1.2,10],[22,-26,10,1.2]].forEach(b=>box(b[0],b[1],b[2],b[3],1.7,0x4a4f66,{glow:0x3fe0ff}));scat(28,60,2.4,3.6,.9,1.6,[0x3a3f4a,0x4a3a4a,0x2f3a4a]);
  [[-20,20,0xff3ea8],[20,15,0x3fe0ff],[-30,-35,0x3fe0ff],[35,-35,0xff3ea8],[0,-30,0xb06bff]].forEach(p=>{const l=new THREE.PointLight(p[2],3,34);l.position.set(p[0],6,p[1]);S.add(l)})}}};

/* ===== MAPAS 2–5: LAYOUTS, PROPS, PISOS E CLIMA PRÓPRIOS ===== */
function ftex(b,k,l){const t=tex(256,256,x=>{x.fillStyle=b;x.fillRect(0,0,256,256);for(let i=0;i<1400;i++){x.fillStyle=`rgba(${rnd(k[0],k[1])|0},${rnd(k[2],k[3])|0},${rnd(k[4],k[5])|0},.2)`;x.fillRect(rnd(0,256),rnd(0,256),rnd(1,8),rnd(1,8))}
 if(l){x.strokeStyle=l;x.lineWidth=4;x.setLineDash([24,16]);x.beginPath();x.moveTo(0,128);x.lineTo(256,128);x.stroke()}});t.repeat.set(24,24);return t}
function dome(x,z,r,col,k,glow){const m=new THREE.Mesh(new THREE.SphereGeometry(r,22,12,0,Math.PI*2,0,Math.PI/2),M(col,.45,.35)),a=r*.78;m.scale.y=k;m.position.set(x,0,z);m.castShadow=m.receiveShadow=true;S.add(m);B.push({x0:x-a,x1:x+a,z0:z-a,z1:z+a,h:r*k*.9});
 if(glow){const g=new THREE.Mesh(new THREE.TorusGeometry(r*.98,.18,6,32),new THREE.MeshBasicMaterial({color:glow}));g.rotation.x=Math.PI/2;g.position.set(x,.3,z);S.add(g)}}
function arch(x,z,w,d,h,col){box(x,z,w,d,h*.6,col,{tex:1,glow:0xffc040});const r=new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,d,18,1,false,Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color:col,roughness:.6,metalness:.5,side:2}));
 r.rotation.x=Math.PI/2;r.scale.z=h*.4/(w/2);r.position.set(x,h*.6,z);r.castShadow=true;S.add(r)}
function spot(x,z,ph){const g=new THREE.Group(),c=new THREE.ConeGeometry(5,34,16,1,true);c.translate(0,-17,0);g.add(new THREE.Mesh(c,new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.1,side:2,depthWrite:false,blending:THREE.AdditiveBlending})));
 g.position.set(x,19,z);g.rotation.z=1;g.rotation.y=ph;S.add(g);MP.an.push(dt=>g.rotation.y+=dt*.5)}
function ice(x,z,s){const m=new THREE.Mesh(new THREE.ConeGeometry(s,s*3.2,5),new THREE.MeshStandardMaterial({color:0xbfe6f8,roughness:.15,metalness:.2,emissive:0x1a4a66}));m.position.set(x,s*1.6,z);m.rotation.y=sr()*3;m.castShadow=true;S.add(m);B.push({x0:x-s*.55,x1:x+s*.55,z0:z-s*.55,z1:z+s*.55,h:s*2.2})}
function car(l,ax,sp,c,o){const b=new THREE.Mesh(new THREE.BoxGeometry(ax?1.5:3.4,.7,ax?3.4:1.5),M(0x20242f,.3,.8)),u=new THREE.Mesh(new THREE.BoxGeometry(ax?1.2:3,.1,ax?3:1.2),new THREE.MeshBasicMaterial({color:c}));u.position.y=-.4;b.add(u);S.add(b);
 MP.an.push(dt=>{o+=sp*dt;if(o>48)o=-48;if(o<-48)o=48;b.position.set(ax?l:o,3.5,ax?o:l)})}
function bill(x,y,z,ry,c1,c2){const m=new THREE.Mesh(new THREE.PlaneGeometry(12,6),new THREE.MeshBasicMaterial({map:tex(64,32,g=>{g.fillStyle='#0a0618';g.fillRect(0,0,64,32);g.fillStyle=c1;g.fillRect(4,6,56,6);g.fillStyle=c2;g.fillRect(4,18,36,6)}),side:2}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)}
const okp=(x,z,r)=>!hit(x,z,r)&&Math.hypot(x-MP.sx,z-MP.sz)>10&&OB.every(o=>Math.hypot(x-o.x,z-o.z)>13);
Object.assign(MAPS[2],{d:'Fortaleza murada com 4 portões, hangares em arco e holofotes varrendo o pátio.',ft:['#6f7266',[40,90,40,90,30,80],'#d9b23a'],wx:.6,fl:.3,
 build(){ring(67,26,0x8f9488);[[-17.5,-28,21,2],[17.5,-28,21,2],[-17.5,28,21,2],[17.5,28,21,2],[-28,-17.5,2,21],[-28,17.5,2,21],[28,-17.5,2,21],[28,17.5,2,21]].forEach(w=>box(w[0],w[1],w[2],w[3],7,0x7d8474,{tex:1}));
  [[-28,-28],[28,-28],[-28,28],[28,28]].forEach(p=>{box(p[0],p[1],3.4,3.4,20,0x6d7566);box(p[0],p[1],7,7,1,0x4a5047,{y:20,ns:1,glow:0xffc040});spot(p[0],p[1],p[0]+p[1]>0?1:3)});
  box(0,0,12,8,4.5,0x5d6556,{tex:1,glow:0xffc040});arch(-50,25,22,18,13,0x6f7a6a);arch(50,25,22,18,13,0x6f7a6a);arch(-52,-8,16,26,12,0x66705f);arch(52,-8,16,26,12,0x66705f);
  const hp=new THREE.Mesh(new THREE.RingGeometry(5,6,36),new THREE.MeshBasicMaterial({color:0xffd24a,side:2}));hp.rotation.x=-Math.PI/2;hp.position.set(0,.06,-50);S.add(hp);box(0,-50,.8,7,.1,0xffd24a,{ns:1});box(0,-50,7,.8,.1,0xffd24a,{ns:1});
  [[-14,40,10,1.3],[14,40,10,1.3],[0,-36,16,1.3]].forEach(b=>box(b[0],b[1],b[2],b[3],1.3,0x8a7a55));scat(14,60,1.5,3,1.2,2.4,[0x5a634e,0x6a6f58])}});
Object.assign(MAPS[3],{d:'Ruínas de pedra, torre de vigia, lago e rio com poucas travessias, em mata fechada com vaga-lumes.',ft:['#3d5233',[20,70,40,110,10,50],null],wx:.3,fl:-.4,
 build(){ring(67,30,0x1f3a22);[[-67,-32],[-22,22],[32,67]].forEach(s=>box((s[0]+s[1])/2,-12,s[1]-s[0],8,.15,0x2a6a8a));[-27,27].forEach(x=>box(x,-12,10,9,.3,0x6b5236,{ns:1,y:.15}));box(-48,40,20,14,.15,0x2a6a8a);
  [[-18,12,14,1.6,3.6],[-11.5,18,1.6,12,2.4],[-24.5,18,1.6,8,4.8],[-18,24,6,1.6,1.8],[-12,10,1.4,1.4,6.5],[-25,11,1.4,1.4,6.5],[-24,25,1.4,1.4,6.5]].forEach(b=>box(b[0],b[1],b[2],b[3],b[4],0x7c8074,{tex:1}));
  [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]].forEach(o=>box(22+o[0],26+o[1],.5,.5,9,0x5a4328));box(22,26,5,5,.5,0x6b5236,{y:9,ns:1});box(22,26,5.4,5.4,.4,0x3a2c1c,{y:12,ns:1});
  box(32,34,12,10,4,0x58604f);box(-45,-40,8,8,12,0x666d62,{glow:0xffc040});box(10,-50,10,8,4,0x58604f);
  for(let i=0,k=0;i<200&&k<9;i++){const x=(sr()-.5)*118,z=(sr()-.5)*118;if(okp(x,z,4)){dome(x,z,2.2+sr()*2.4,0x6a6e66,.9);k++}}forest(150)}});
Object.assign(MAPS[4],{d:'Domos de pesquisa ligados por dutos, campos de estacas de gelo e nevasca forte de lado.',ft:['#dfe9f0',[180,255,200,255,210,255],null],wx:14,fl:3,
 build(){ring(67,30,0xcfe3f0);dome(-35,22,13,0xdfe8ef,.75,0x3fe0ff);dome(36,18,10,0xdfe8ef,.8,0x3fe0ff);dome(0,-14,9,0xdfe8ef,.85,0x3fe0ff);[[0,6,1.6,14],[-18,4,1.6,18],[18,0,1.6,14]].forEach(b=>box(b[0],b[1],b[2],b[3],1.6,0x9fb4c4));
  box(0,-48,3,3,36,0x9aa4ad,{glow:0xffc040});box(-55,-10,8,8,6,0xd5dde5,{tex:1});box(55,-5,8,10,6,0xd5dde5,{tex:1});
  for(let i=0,k=0;i<500&&k<30;i++){const x=(sr()-.5)*120,z=(sr()-.5)*120;if(okp(x,z,3)){ice(x,z,1.2+sr()*1.8);k++}}
  for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),M(0xf2f8fc,.9,0));m.scale.set(3+sr()*3,.5,2+sr()*2);m.position.set((sr()-.5)*110,0,(sr()-.5)*110);S.add(m)}}});
Object.assign(MAPS[5],{d:'Avenidas em cruz entre torres neon, carros voadores, passarela suspensa e chuva forte.',ft:['#14121f',[20,90,20,80,40,140],'#ff3ea8'],wx:3,fl:20,ash:[0xa8c0ff,.07],
 build(){ring(67,44,0x2a2f48,0xff3ea8);[[-22,50,14,14,34],[22,52,14,12,40],[-24,26,16,16,44],[26,28,14,14,38],[-56,22,12,14,30],[56,24,12,14,36],[-58,-8,10,14,40],[58,-10,12,12,46],[-20,-16,12,12,32],[20,-18,12,12,42],[-14,-56,14,10,26],[16,-58,14,10,34],[-60,-52,10,10,28]]
   .forEach((b,i)=>box(b[0],b[1],b[2],b[3],b[4],0x3a4060,{tex:1,glow:i%2?0xff3ea8:0x3fe0ff}));
  box(0,26,34,5,3.5,0x2a3050,{y:24,ns:1,glow:0xff3ea8});bill(-15.8,14,26,Math.PI/2,'#ff3ea8','#3fe0ff');bill(18.8,16,28,-Math.PI/2,'#3fe0ff','#ff3ea8');bill(-13.8,12,-16,Math.PI/2,'#b06bff','#ff3ea8');
  scat(16,60,2.4,3.4,.9,1.5,[0x3a3f4a,0x4a3a4a,0x2f3a4a]);car(-4,0,14,0xff3ea8,0);car(4,0,-11,0x3fe0ff,30);car(-3,1,12,0x3fe0ff,-20);car(3,1,-16,0xff3ea8,25);
  [[-20,20,0xff3ea8],[20,15,0x3fe0ff],[-30,-35,0x3fe0ff],[35,-35,0xff3ea8],[0,-30,0xb06bff]].forEach(p=>{const l=new THREE.PointLight(p[2],3,34);l.position.set(p[0],6,p[1]);S.add(l)})}});
function loadMap(id){const d=MAPS[id];MP.id=id;MAPOBJ.forEach(o=>S.remove(o));MAPOBJ=[];B.length=0;M1.forEach(o=>o.visible=id==1);
 S.fog.color.set(d.fog[0]);S.fog.density=d.fog[1];HL.color.set(d.hemi[0]);HL.groundColor.set(d.hemi[1]);HL.intensity=d.hemi[2];sun.color.set(d.sun[0]);sun.intensity=d.sun[1];sun.position.set(...d.sun[2]);
 floor.material.color.set(d.ft?0xffffff:d.fc);floor.material.map=d.ft?ftex(...d.ft):FLR;floor.material.needsUpdate=true;MP.wx=d.wx??.9;MP.fl=d.fl??.5;MP.an=[];floor.material.emissive.set(d.fe);floor.material.roughness=d.fr;ash.material.color.set(d.ash[0]);ash.material.size=d.ash[1];sky.material.map=d.sky?skyTex(d.sky):SKY1;sky.material.needsUpdate=true;
 OB.length=0;MP.sx=d.st[0];MP.sz=d.st[1];
 if(id==1){B.push(...B1);OB1.forEach(o=>OB.push({...o}))}
 else{d.ob.forEach(o=>OB.push({x:o[0],z:o[1],t:o[2]}));seed=d.seed;const bf=new Set(S.children);d.build();MAPOBJ=S.children.filter(c=>!bf.has(c))}
 const fp=id==1?F1:d.fire;MP.fire=!!fp;fires.forEach((f,i)=>{if(fp){f.x=fp[i][0];f.z=fp[i][1];f.l.position.set(f.x,1.5,f.z)}else f.l.intensity=0});
 gen.position.set(OB[1].x,0,OB[1].z);term.position.set(OB[2].x,1.1,OB[2].z);scr.position.set(OB[2].x,1.6,OB[2].z+.62);zA.position.set(OB[0].x,0,OB[0].z);zT.position.set(OB[2].x,0,OB[2].z);
 [MP.sx,MP.sz]=free(MP.sx,MP.sz);
 MP.en=id==1?d.en:[[OB[0].x-7,OB[0].z+3],[OB[0].x+7,OB[0].z+6],[OB[1].x+4,OB[1].z+4],[OB[1].x-4,OB[1].z-3],[OB[2].x-4,OB[2].z+4],[OB[2].x+4,OB[2].z-3],[(OB[0].x+OB[1].x)/2,(OB[0].z+OB[1].z)/2],[(OB[0].x+OB[2].x)/2,(OB[0].z+OB[2].z)/2]]}
/* ===== PARTÍCULAS / EFEITOS ===== */
const sprT=tex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
let PT=[],TR=[],GR=[];
function fx(x,y,z,vx,vy,vz,col,sz,life,add,grow=1){if(PT.length>700)return;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sprT,color:col,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.position.set(x,y,z);s.scale.setScalar(sz);s.u={v:new THREE.Vector3(vx,vy,vz),l:life,L:life,sz,grow,add};S.add(s);PT.push(s)}
function sparks(p,n,col=0xffb050){for(let i=0;i<n;i++)fx(p.x,p.y,p.z,rnd(-3,3),rnd(0,4),rnd(-3,3),col,.25,.35,1,.3)}
function tracer(a,b,c){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:c,transparent:true}));l.life=.07;S.add(l);TR.push(l)}
function boom(p,rad=9,dmg=170){sfx.boom();shake=1;const l=new THREE.PointLight(0xffa050,8,40);l.position.copy(p);S.add(l);setTimeout(()=>S.remove(l),120);
 for(let i=0;i<22;i++)fx(p.x,p.y+.5,p.z,rnd(-6,6),rnd(1,7),rnd(-6,6),0xff8a30,rnd(1.5,3),rnd(.5,.9),1,1.5);
 for(let i=0;i<16;i++)fx(p.x,p.y+.5,p.z,rnd(-3,3),rnd(1,4),rnd(-3,3),0x3a3a3a,rnd(2,4),rnd(1.5,2.5),0,1.8);
 for(const e of En)if(!e.dead){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<rad){dmgE(e,dmg*(1-d/rad),false);e.st='att'}}
 const d=Math.hypot(P.x-p.x,P.z-p.z);if(d<rad)hurt(90*(1-d/rad));
 if(G.gt&&gen.hp>0&&Math.hypot(gen.position.x-p.x,gen.position.z-p.z)<rad+2)dmgG(dmg*1.2)}

/* ===== ARMAS E JOGADOR ===== */
const W=[{n:'STA-52 FUZIL',dmg:22,rpm:640,mag:30,res0:210,rel:2.1,auto:1,sp:.014,rec:.016},{n:'M-9 PISTOLA',dmg:38,rpm:300,mag:12,res0:72,rel:1.4,auto:0,sp:.006,rec:.03},{n:'VX-9 SMG',dmg:15,rpm:900,mag:35,res0:245,rel:1.7,auto:1,sp:.02,rec:.012},{n:'BR-12 ESCOPETA',dmg:12,pel:9,rpm:75,mag:6,res0:36,rel:2.4,auto:0,sp:.05,rec:.05},{n:'LR-7 SNIPER',dmg:140,rpm:50,mag:5,res0:30,rel:2.2,auto:0,sp:.001,rec:.05,zoom:.7},{n:'HMG-3 METRALHADORA',dmg:20,rpm:780,mag:100,res0:300,rel:4,auto:1,sp:.025,rec:.012}];
W.forEach(w=>{w.am=w.mag;w.rs=w.res0});
const P={x:0,z:52,y:1.7,vy:0,yaw:0,pitch:0,hp:150,max:150,w:0,gr:3,ab:0,abcd:0,cd:0,rel:0,kick:0,last:0,ads:0};
const VM=new THREE.Group();cam.add(VM);
function mkGun(pistol,ix){const g=new THREE.Group(),a=(w,h,d,x,y,z,c,b)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),b?new THREE.MeshBasicMaterial({color:c}):M(c,.5,.7));m.position.set(x,y,z);g.add(m);return m};
 if(!pistol){a(.07,.1,.55,0,0,0,0x3a4048);a(.04,.04,.35,0,.01,-.42,0x1b1e23);a(.05,.14,.09,0,-.11,.05,0x2a2e34);a(.06,.1,.2,0,-.01,.34,0x30353b);a(.03,.04,.06,0,.075,-.1,0x111);g.userData.acc=a(.074,.015,.3,0,.056,-.05,cfg.col,1)}
 else{a(.06,.09,.28,0,0,0,0x3a4048);a(.05,.13,.07,0,-.1,.08,0x24272c);g.userData.acc=a(.062,.012,.18,0,.05,0,cfg.col,1)}
 const mg=pistol?a(.04,.1,.05,0,-.16,.08,0x15171a):a(.045,.17,.075,0,-.13,-.08,0x15171a),lh=a(.065,.065,.11,pistol?-.04:0,pistol?-.11:-.04,pistol?.05:-.26,0x1b1e23);a(.07,.08,.1,0,-.12,pistol?.08:.05,0x1b1e23);
 Object.assign(g.userData,{mg,mg0:mg.position.clone(),lh,lh0:lh.position.clone()});
 const f=new THREE.Sprite(new THREE.SpriteMaterial({map:sprT,color:0xffc070,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));f.position.set(0,.01,pistol?-.2:-.65);f.scale.setScalar(.3);f.visible=false;g.add(f);g.userData.f=f;gdet(g,ix,lh);VM.add(g);return g}
const GUN=[0,1,2,3,4,5].map(i=>{const g=mkGun(i==1,i);g.scale.set(...[[1,1,1],[1,1,1],[.85,.85,.7],[1.1,1.15,.85],[.9,.9,1.6],[1.15,1.3,1.1]][i]);return g}),mlight=new THREE.PointLight(0xffaa55,0,14);VM.add(mlight);mlight.position.set(.2,0,-.9);
/* ===== INIMIGOS (IA) ===== */
let En=[];
function mkEnemy(x,z,pat){[x,z]=free(x,z);const g=soldier(0x4d554b,0x7a1f12,0xff7a14,1);g.position.set(x,0,z);S.add(g);En.push({g,x,z,ox:x,oz:z,hp:100,st:pat?'pat':'att',t:0,cool:rnd(.6,1.6),dead:0,tx:x,tz:z,hurt:0,dir:1,ang:0,stuck:0,ph:rnd(0,9),ci:Math.random()*3|0})}
function mv(o,dx,dz,r=.5){let m=0;if(!hit(o.x+dx,o.z,r)){o.x+=dx;m+=Math.abs(dx)}if(!hit(o.x,o.z+dz,r)){o.z+=dz;m+=Math.abs(dz)}return m}
function los(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/1.2);for(let i=1;i<n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;for(const b of B)if(b.h>1.9&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return false}return true}
function goTo(e,tx,tz,sp,dt){let dx=tx-e.x,dz=tz-e.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;if(e.ang){const c=Math.cos(e.ang),s=Math.sin(e.ang);[dx,dz]=[dx*c-dz*s,dx*s+dz*c]}
 const m=mv(e,dx*sp*dt,dz*sp*dt);if(m<sp*dt*.3){e.stuck+=dt;if(e.stuck>.35){e.ang=(Math.random()<.5?-1:1)*1.3;e.stuck=0;e.at=1}}if(e.at>0){e.at-=dt;if(e.at<=0)e.ang=0}return d}
function cover(e){let best=null,bd=22;for(const b of B)if(b.h>=1.5&&b.h<4){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,d=Math.hypot(cx-e.x,cz-e.z);if(d<bd){bd=d;best=b}}
 if(!best)return;const cx=(best.x0+best.x1)/2,cz=(best.z0+best.z1)/2;let vx=cx-P.x,vz=cz-P.z;const l=Math.hypot(vx,vz)||1,r=Math.max(best.x1-best.x0,best.z1-best.z0)/2+1.4;e.tx=cx+vx/l*r;e.tz=cz+vz/l*r;e.st='cov';e.t=3}
function eShoot(e,d){const o=new THREE.Vector3(e.x+Math.sin(e.yaw)*.6,1.3,e.z+Math.cos(e.yaw)*.6),ok=Math.random()<Math.max(.1,.5-d*.009),t=new THREE.Vector3(P.x+(ok?0:rnd(-1.5,1.5)),1.4,P.z+(ok?0:rnd(-1.5,1.5)));
 tracer(o,t,0xff7a30);fx(o.x,o.y,o.z,0,0,0,0xffb060,.6,.07,1);sfx.shot(Math.max(.05,.35-d*.006));if(ok)hurt(rnd(5,9))}
function dmgE(e,d,head){if(e.dead)return;e.hp-=d;e.hurt=2;e.st=e.st=='pat'?'att':e.st;if(e.hp<=0){e.dead=.01;G.kills++;G.wk=(G.wk||0)+1;G.score+=head?150:100;feed((head?'DISPARO NA CABEÇA +150':'INIMIGO ELIMINADO +100'))}}
function dmgG(d){gen.hp-=d;if(gen.hp<=0&&G.gt){G.gt=false;boom(new THREE.Vector3(gen.position.x,2,gen.position.z),14,0);gcore.material.color.set(0x151515);glt.intensity=0;next()}}
function hurt(n){if(G.state!='play')return;P.hp-=n;P.last=G.time;$('vig').style.opacity=Math.min(.9,.35+n/20);sfx.hurt();if(P.hp<=0)finish(false)}
/* ===== HITSCAN ===== */
function rs(o,d,c,r){const ox=o.x-c.x,oy=o.y-c.y,oz=o.z-c.z,b=ox*d.x+oy*d.y+oz*d.z,k=ox*ox+oy*oy+oz*oz-r*r,ds=b*b-k;if(ds<0)return null;const t=-b-Math.sqrt(ds);return t>0?t:null}
function ray(o,d,range){let best={t:range,k:0};
 w:for(let t=.5;t<range;t+=.5){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<0){best={t,k:1};break w}for(const b of B)if(y<b.h&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1){best={t,k:1};break w}}
 for(const e of En)if(!e.dead){const th=rs(o,d,{x:e.x,y:1.68,z:e.z},.3),tb=rs(o,d,{x:e.x,y:1,z:e.z},.55),t=Math.min(th??1e9,tb??1e9);if(t<best.t)best={t,k:2,e,head:th!=null&&th<=(tb??1e9)}}
 if(G.gt&&gen.hp>0){const t=rs(o,d,{x:gen.position.x,y:1.8,z:gen.position.z},2.4);if(t!=null&&t<best.t)best={t,k:3}}return best}
function fire(){const w=W[P.w];w.am--;P.cd=60/w.rpm/(P.ab>0?1.3:1);P.kick=1;for(let k=0;k<(w.pel||1);k++)shot(w,k);if(w.am<=0)reload()}
function shot(w,k){
 const o=new THREE.Vector3(P.x,P.y,P.z),sp=w.sp*(P.ads>.5?.35:1)*(P.moving?1.8:1),
 d=new THREE.Vector3(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch));d.x+=rnd(-sp,sp);d.y+=rnd(-sp,sp);d.z+=rnd(-sp,sp);d.normalize();
 const r=ray(o,d,200),end=o.clone().addScaledVector(d,r.t),mz=cam.localToWorld(new THREE.Vector3(.2,-.15,-.9));tracer(mz,end,0xbfe9ff);
 if(!k){P.w==1?sfx.pist():sfx.shot();P.pitch+=w.rec*(P.ads>.5?.5:1);P.yaw+=rnd(-.004,.004)}GUN[P.w].userData.f.visible=true;GUN[P.w].userData.fl=.05;mlight.intensity=3;
 for(const e of En)if(!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<50&&e.st=='pat')e.st='att';
 if(r.k==1)sparks(end,4,0xffe0a0);if(r.k==3){sparks(end,5);dmgG(w.dmg);hm()}
 if(r.k==2){dmgE(r.e,w.dmg*(r.head?2.5:1),r.head);sparks(end,6,0xff5030);hm(r.head)}
 if(w.am<=0)reload()}
function hm(h){const e=$('hm');e.style.opacity=1;e.style.borderColor=h?'#ff3030':'#fff';sfx.hit();setTimeout(()=>e.style.opacity=0,90)}
function reload(){const w=W[P.w];if(P.rel>0||w.am>=w.mag||w.rs<=0)return;P.rel=w.rel;sfx.clk();setTimeout(sfx.clk,w.rel*450);setTimeout(()=>tone(500,.06,.3,'square',250),w.rel*750);setTimeout(sfx.clk,w.rel*920)}
function throwG(){if(P.gr<=0||G.state!='play')return;P.gr--;const m=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),M(0x2a3a2a,.5,.6));m.position.set(P.x,P.y-.2,P.z);
 m.u={v:new THREE.Vector3(-Math.sin(P.yaw)*Math.cos(P.pitch)*17,Math.sin(P.pitch)*17+4,-Math.cos(P.yaw)*Math.cos(P.pitch)*17),t:2.2};S.add(m);GR.push(m);sfx.clk()}
const CL=[{n:'ASSALTO',hp:150,sl:[0,1],ab:'ADRENALINA',cd:20,d:'fuzil STA-52 · Adrenalina: +35% velocidade e cadência por 6 s'},{n:'MÉDICO',hp:120,sl:[2,1],ab:'ESTAÇÃO MÉDICA',cd:25,d:'SMG VX-9 · instala estação que cura 30/s num raio de 6 m (18 s)'},{n:'ENGENHEIRO',hp:130,sl:[3,1],ab:'TORRETA',cd:30,d:'escopeta BR-12 · instala torreta automática por 25 s'},{n:'RECONHECIMENTO',hp:100,sl:[4,1],ab:'SCAN',cd:22,d:'sniper LR-7 com mira (botão direito) · revela inimigos através das paredes por 8 s'},{n:'SUPORTE',hp:180,sl:[5,1],ab:'CAIXA DE MUNIÇÃO',cd:25,d:'metralhadora HMG-3 · caixa que repõe munição e granadas num raio de 6 m'}];
let DP=[],SC=0;
function dep(t,p,c){const g=new THREE.Group(),tu=t=='tur',b=new THREE.Mesh(new THREE.BoxGeometry(tu?.8:1.1,.7,.8),M(0x2a3038,.5,.7));b.position.y=.35;const h=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,tu?1:.3),new THREE.MeshBasicMaterial({color:c}));h.position.y=tu?1:.9;g.add(b,h);
 if(!tu){const rg=new THREE.Mesh(new THREE.RingGeometry(5.6,6,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,side:2,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.position.y=.07;g.add(rg)}g.position.copy(p);g.u={t,l:tu?25:18,cd:0};S.add(g);DP.push(g)}
function depUpdate(dt){for(let i=DP.length-1;i>=0;i--){const g=DP[i],u=g.u,gx=g.position.x,gz=g.position.z;u.l-=dt;u.cd-=dt;const d=Math.hypot(P.x-gx,P.z-gz);
 if(u.t=='med'&&d<6)P.hp=Math.min(P.max,P.hp+30*dt);
 if(u.t=='amm'&&d<6&&u.cd<=0){u.cd=3;W.forEach(w=>w.rs=Math.min(w.res0,w.rs+Math.ceil(w.mag*.5)));if(P.gr<3)P.gr++;feed('MUNIÇÃO REPOSTA')}
 if(u.t=='tur'&&u.cd<=0){let b=null,bd=35;for(const e of En)if(!e.dead){const dd=Math.hypot(e.x-gx,e.z-gz);if(dd<bd&&los(gx,gz,e.x,e.z)){bd=dd;b=e}}
  if(b){u.cd=.12;g.rotation.y=Math.atan2(b.x-gx,b.z-gz);tracer(new THREE.Vector3(gx,1,gz),new THREE.Vector3(b.x,1.2,b.z),0xffc060);sfx.pist(.12);if(Math.random()<.7)dmgE(b,9,false);if(b.st=='pat')b.st='att'}}
 if(u.l<=0){S.remove(g);DP.splice(i,1)}}}
function ability(){if(P.abcd>0||G.state!='play')return;const c=cfg.cls,p=new THREE.Vector3(P.x-Math.sin(P.yaw)*2.5,0,P.z-Math.cos(P.yaw)*2.5);P.abcd=CL[c].cd;toast(CL[c].ab);tone(300,.4,.5,'sawtooth',900);
 if(c==0)P.ab=6;else if(c==1)dep('med',p,0x40ff90);else if(c==2)dep('tur',p,0xffa030);else if(c==3)SC=8;else dep('amm',p,0xffd24a)}

/* ===== ALIADOS (IA) ===== */
let AL=[];
function mkAlly(x,z){[x,z]=free(x,z);const g=soldier(0x3a4a5c,cfg.col,0x6fe0ff);g.position.set(x,0,z);S.add(g);AL.push({g,x,z,hp:120,cool:rnd(.3,1),ph:rnd(0,9),yaw:0,ang:0,stuck:0,dead:0})}
function allyUpdate(dt){const o=OB[G.phase];G.ar=(G.ar||0)-dt;
 if(G.ar<=0&&AL.filter(a=>!a.dead).length<4){G.ar=12;mkAlly(MP.sx+rnd(-6,6),MP.sz+4);radio('Reforço aliado chegando!')}
 for(let i=AL.length-1;i>=0;i--){const a=AL[i],o=G.cp?{x:G.cp[i%3].x,z:G.cp[i%3].zz}:cfg.mode==5?OB[2]:cfg.mode==6?gen.position:OB[G.phase];
  if(a.dead){a.dead+=dt;die(a.g,a.dead,a);if(a.dead>6){S.remove(a.g);AL.splice(i,1)}continue}
  a.cool-=dt;let t=null,bd=45,mvg=true;
  for(const e of En)if(!e.dead){const d=Math.hypot(e.x-a.x,e.z-a.z);if(d<bd&&los(a.x,a.z,e.x,e.z)){bd=d;t=e}
   if(d<26&&Math.random()<dt*.35&&los(a.x,a.z,e.x,e.z)){a.hp-=rnd(6,12);if(a.hp<=0){a.dead=.01;feed('ALIADO CAÍDO')}}}
  if(a.dead)continue;
  if(t){a.yaw=Math.atan2(t.x-a.x,t.z-a.z);if(bd>22)goTo(a,t.x,t.z,3.2,dt);else mvg=false;
   if(a.cool<=0){a.cool=Math.random()<.2?rnd(.8,1.4):.2;tracer(new THREE.Vector3(a.x+Math.sin(a.yaw)*.6,1.3,a.z+Math.cos(a.yaw)*.6),new THREE.Vector3(t.x,1.3,t.z),0x8ee1ff);sfx.shot(.07);if(Math.random()<.5)dmgE(t,rnd(8,14),false);if(t.st=='pat')t.st='att'}}
  else{const dp=Math.hypot(P.x-a.x,P.z-a.z);if(dp>(cfg.mode>2?40:12)){goTo(a,P.x,P.z,4.2,dt);a.yaw=Math.atan2(P.x-a.x,P.z-a.z)}else{goTo(a,o.x+(i-2)*3,o.z+(i%2)*4,2.4,dt);a.yaw=Math.atan2(o.x-a.x,o.z-a.z)}}
  a.ph+=dt*(mvg?9:2);a.g.rotation.y=a.yaw;a.g.position.set(a.x,Math.abs(Math.sin(a.ph))*.05*mvg,a.z);walk(a.g,a.ph,mvg?1:0,dt,0,0)}}
/* ===== OBJETIVOS / HUD ===== */
const G={state:'menu',phase:0,prog:0,hold:0,stage:0,kills:0,score:0,time:0,spawn:0};
let shake=0,locked=false;
function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(e.h);e.h=setTimeout(()=>e.style.opacity=0,1800)}
function radio(t){const e=$('radio');e.textContent='📻 '+t;e.style.opacity=1;clearTimeout(e.h);e.h=setTimeout(()=>e.style.opacity=0,5000)}
function feed(t){const d=document.createElement('div');d.textContent=t;$('feed').prepend(d);setTimeout(()=>d.remove(),3500)}
function setPhase(n){if(cfg.mode){G.phase=0;G.prog=0;G.stage=0;zA.visible=zT.visible=false;G.wave=1;G.wk=0;if(cfg.mode>2){modeInit();return}radio(cfg.mode==1?'Segurem a posição! Sobrevivam a 6 ondas de inimigos.':'Primeira equipe a 25 eliminações vence.');toast(cfg.mode==1?'SOBREVIVÊNCIA':'MATA-MATA EM EQUIPES');return}
 G.phase=n;G.gt=n==1;G.prog=0;G.stage=0;zA.visible=n==0;zT.visible=n==2;
 const m=['Comando: avance até o Ponto Alpha e domine a área.','Comando: o gerador inimigo alimenta o escudo. Destrua-o com tiros ou granadas.','Comando: proteja o terminal enquanto o sinal é enviado. Não deixem passar!'];radio(m[n]);toast(OB[n].t)}
function next(){if(cfg.mode==6){invNext();return}if(G.phase<2){G.score+=500;setPhase(G.phase+1)}else finish(true)}
function finish(win){if(G.state!='play')return;G.state='end';document.exitPointerLock();$('hud').classList.remove('on');$('end').classList.add('on');
 $('et').textContent=win?'MISSÃO CUMPRIDA':'VOCÊ FOI ELIMINADO';$('et').style.color=win?'#6fe08a':'#ff5a4a';
 $('es').textContent=`Eliminações: ${G.kills} · Pontuação: ${G.score} · Tempo: ${G.time|0}s`}
function objUpdate(dt){if(cfg.mode>2){modeObj(dt);return}if(cfg.mode){$('mk').style.display='none';let t,s,p;if(cfg.mode==1){const need=4+G.wave*3;t='ONDA '+G.wave+' / 6';s='Elimine '+Math.max(0,need-G.wk)+' inimigos';p=G.wk/need;if(G.wk>=need){if(G.wave>=6){finish(true);return}G.wave++;G.wk=0;G.score+=300;toast('ONDA '+G.wave);radio('Nova onda chegando. Reabasteçam e mantenham a linha!')}}
  else{t='MATA-MATA EM EQUIPES';s='Sua equipe: '+G.kills+' / 25';p=G.kills/25;if(G.kills>=25){finish(true);return}}
  $('obj').textContent=t;$('obj2').textContent=s;$('bar').firstChild.style.width=(Math.min(1,p)*100)+'%';return}
 const o=OB[G.phase],d=Math.hypot(P.x-o.x,P.z-o.z);let s='',p=0;
 if(G.phase==0){const inz=d<8;G.prog=Math.max(0,Math.min(1,G.prog+(inz?dt/10:-dt/25)));p=G.prog;s=inz?'Capturando…':'Entre na zona marcada';if(G.prog>=1)next()}
 else if(G.phase==1){p=gen.hp/400;s=`Gerador: ${Math.max(0,gen.hp|0)} / 400`;gcore.material.color.setHSL(.06,1,.4+.15*Math.sin(G.time*8))}
 else{const inz=d<12;if(G.stage==0){G.prog=Math.min(1,G.prog+(inz?dt/8:0));p=G.prog;s=inz?'Invadindo sistema…':'Aproxime-se do terminal';if(G.prog>=1){G.stage=1;G.hold=40;radio('Sinal enviado! Segurem a posição por 40 segundos!');toast('DEFENDA!')}}
  else{if(inz)G.hold-=dt;p=1-G.hold/40;s=inz?`Defenda: ${Math.ceil(G.hold)}s`:'⚠ VOLTE PARA A ZONA';if(G.hold<=0)next()}}
 $('obj').textContent=OB[G.phase].t;$('obj2').textContent=s;$('bar').firstChild.style.width=(p*100)+'%';
 const v=new THREE.Vector3(o.x,4,o.z).project(cam),mk=$('mk');if(v.z<1){mk.style.display='block';mk.style.left=(v.x*.5+.5)*innerWidth+'px';mk.style.top=(-v.y*.5+.5)*innerHeight+'px';mk.innerHTML=(d|0)+' m'}else mk.style.display='none'}
/* ===== MODOS: CONQUISTA, DOMINAÇÃO, DEFESA, INVASÃO ===== */
function modeInit(){const m=cfg.mode,R=['','','','Conquistem os 3 pontos! Cada ponto drena os tickets do inimigo.','Dominação: segurem o máximo de pontos. Primeira equipe a 200 vence.','Defendam o terminal por 2 minutos! O inimigo chega em 20 segundos.','Invasão: destruam o gerador avançado e depois o núcleo principal.'],T=['','','','CONQUISTA','DOMINAÇÃO','DEFESA','INVASÃO'];
 gen.visible=m==6;term.visible=scr.visible=zT.visible=m==5;
 if(m<5){G.cp=[0,1,2].map(i=>{const z=zone(OB[i],9,0xffffff);z.visible=true;return{z,x:OB[i].x,zz:OB[i].z,own:0,prog:0}});G.tk=[80,80];G.sc=[0,0];G.wk0=0}
 if(m==5){G.tg=OB[2];G.th=100;G.dtm=120}
 if(m==6){gen.position.set(OB[1].x,0,OB[1].z);gen.hp=G.gmax=400;gcore.material.color.set(0xff7a1a);glt.intensity=2;G.gt=true}
 radio(R[m]);toast(T[m])}
function invNext(){if(G.stage==0){G.stage=1;G.score+=500;gen.position.set(OB[2].x,0,OB[2].z);gen.hp=G.gmax=700;gcore.material.color.set(0xff7a1a);glt.intensity=2;G.gt=true;radio('Setor avançado tomado! Destruam o núcleo principal!');toast('NÚCLEO PRINCIPAL')}else finish(true)}
function mkAt(x,z,l){const v=new THREE.Vector3(x,4,z).project(cam),mk=$('mk'),d=Math.hypot(P.x-x,P.z-z);if(v.z<1){mk.style.display='block';mk.style.left=(v.x*.5+.5)*innerWidth+'px';mk.style.top=(-v.y*.5+.5)*innerHeight+'px';mk.innerHTML=l+' · '+(d|0)+' m'}else mk.style.display='none'}
function modeObj(dt){const m=cfg.mode;let t,s,p=0;
 if(m<5){let mine=0,theirs=0;G.cp.forEach((c,i)=>{let f=Math.hypot(P.x-c.x,P.z-c.zz)<9?1:0,e=0;for(const a of AL)if(!a.dead&&Math.hypot(a.x-c.x,a.z-c.zz)<9)f++;for(const x of En)if(!x.dead&&Math.hypot(x.x-c.x,x.z-c.zz)<9)e++;
   if(f&&!e)c.prog=Math.min(1,c.prog+dt*.2*Math.min(f,3));else if(e&&!f)c.prog=Math.max(-1,c.prog-dt*.2*Math.min(e,3));
   const o=c.prog>=.999?1:c.prog<=-.999?-1:(c.own&&Math.sign(c.prog)==c.own?c.own:0);
   if(o!=c.own){c.own=o;const col=o>0?0x3fb6ff:o<0?0xff4a3a:0xffffff;c.z.children.forEach(k=>k.material.color.set(col));if(o>0){feed('PONTO '+'ABC'[i]+' CAPTURADO +100');G.score+=100;toast('PONTO '+'ABC'[i]+' CAPTURADO')}else if(o<0){feed('PONTO '+'ABC'[i]+' PERDIDO');radio('Perdemos o ponto '+'ABC'[i]+'! Retomem!')}}
   if(c.own>0)mine++;if(c.own<0)theirs++});
  const sy=G.cp.map((c,i)=>'ABC'[i]+(c.own>0?'▲':c.own<0?'▼':'○')).join('  ');
  if(m==3){const kd=G.wk-G.wk0;G.wk0=G.wk;G.tk[1]-=mine*.4*dt+kd;G.tk[0]-=theirs*.4*dt;t='CONQUISTA';s=`${sy} · Tickets ${Math.max(0,G.tk[0]|0)} × ${Math.max(0,G.tk[1]|0)}`;p=G.tk[1]/80;if(G.tk[1]<=0){finish(true);return}if(G.tk[0]<=0){finish(false);return}}
  else{G.sc[0]+=mine*dt;G.sc[1]+=theirs*dt;t='DOMINAÇÃO';s=`${sy} · ${G.sc[0]|0} × ${G.sc[1]|0} / 200`;p=G.sc[0]/200;if(G.sc[0]>=200){finish(true);return}if(G.sc[1]>=200){finish(false);return}}
  const q=G.cp.filter(c=>c.own<1).sort((a,b)=>Math.hypot(a.x-P.x,a.zz-P.z)-Math.hypot(b.x-P.x,b.zz-P.z))[0];q?mkAt(q.x,q.zz,'ABC'[G.cp.indexOf(q)]):($('mk').style.display='none')}
 else if(m==5){let n=0;for(const e of En)if(!e.dead&&Math.hypot(e.x-OB[2].x,e.z-OB[2].z)<8)n++;G.th=Math.min(100,G.th+(n?-n*.8:1)*dt);G.dtm-=dt;t='DEFENDA O TERMINAL';s=`Integridade ${Math.max(0,G.th|0)}% · ${Math.max(0,Math.ceil(G.dtm))}s`;p=1-G.dtm/120;
  if(G.dtm<=0){finish(true);return}if(G.th<=0){finish(false);return}mkAt(OB[2].x,OB[2].z,'TERMINAL')}
 else{t=G.stage?'NÚCLEO PRINCIPAL':'GERADOR AVANÇADO';s=`Integridade ${Math.max(0,gen.hp|0)} / ${G.gmax}`;p=gen.hp/G.gmax;gcore.material.color.setHSL(.06,1,.4+.15*Math.sin(G.time*8));mkAt(gen.position.x,gen.position.z,'ALVO')}
 $('obj').textContent=t;$('obj2').textContent=s;$('bar').firstChild.style.width=(Math.max(0,Math.min(1,p))*100)+'%'}
const mm=$('mm').getContext('2d');
function minimap(){mm.clearRect(0,0,170,170);mm.save();mm.beginPath();mm.arc(85,85,83,0,7);mm.clip();mm.translate(85,85);mm.rotate(P.yaw);const s=1.3;
 mm.fillStyle='#35506a';for(const b of B)if(b.h>1)mm.fillRect((b.x0-P.x)*s,(b.z0-P.z)*s,(b.x1-b.x0)*s,(b.z1-b.z0)*s);
 const o=OB[G.phase];if(!cfg.mode){mm.strokeStyle='#ffd24a';mm.lineWidth=2;mm.beginPath();mm.arc((o.x-P.x)*s,(o.z-P.z)*s,8,0,7);mm.stroke()}
 if(G.cp)G.cp.forEach(c=>{mm.strokeStyle=c.own>0?'#3fb6ff':c.own<0?'#ff4a3a':'#fff';mm.lineWidth=2;mm.beginPath();mm.arc((c.x-P.x)*s,(c.zz-P.z)*s,8,0,7);mm.stroke()});
 if(cfg.mode>4){const q=cfg.mode==5?OB[2]:gen.position;mm.strokeStyle='#ffd24a';mm.lineWidth=2;mm.beginPath();mm.arc((q.x-P.x)*s,(q.z-P.z)*s,8,0,7);mm.stroke()}
 mm.fillStyle='#ff4a3a';for(const e of En)if(!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<(SC>0?220:65)){mm.beginPath();mm.arc((e.x-P.x)*s,(e.z-P.z)*s,3,0,7);mm.fill()}
 mm.fillStyle='#4ac0ff';for(const a of AL)if(!a.dead){mm.beginPath();mm.arc((a.x-P.x)*s,(a.z-P.z)*s,3,0,7);mm.fill()}mm.restore();mm.fillStyle='#3fb6ff';mm.beginPath();mm.moveTo(85,76);mm.lineTo(91,92);mm.lineTo(79,92);mm.fill()}

/* ===== LOOP DO JOGO ===== */
const keys={};let trig=false,click=false,clock=new THREE.Clock(),wob=0;
function clearGame(){(G.cp||[]).forEach(c=>S.remove(c.z));G.cp=null;G.tg=null;G.gt=false;En.forEach(e=>S.remove(e.g));En=[];AL.forEach(a=>S.remove(a.g));AL=[];DP.forEach(g=>S.remove(g));DP=[];SC=0;PT.forEach(p=>S.remove(p));PT=[];GR.forEach(g=>S.remove(g));GR=[];TR.forEach(t=>S.remove(t));TR=[]}
function start(){initAudio();clearGame();loadMap(cfg.map);Object.assign(P,{x:MP.sx,z:MP.sz,yaw:0,pitch:0,max:CL[cfg.cls].hp,hp:CL[cfg.cls].hp,w:CL[cfg.cls].sl[0],sl:CL[cfg.cls].sl,gr:3,ab:0,abcd:0,cd:0,rel:0,y:1.7,ads:0});W.forEach(w=>{w.am=w.mag;w.rs=w.res0});
 Object.assign(G,{kills:0,score:0,time:0,spawn:2,state:'play'});gen.hp=400;gcore.material.color.set(0xff7a1a);glt.intensity=2;
 if(cfg.mode!=5)MP.en.forEach(p=>mkEnemy(p[0],p[1],1));G.ar=0;[[-4,4],[4,4],[-8,2],[8,2]].forEach(p=>mkAlly(MP.sx+p[0],MP.sz+p[1]));
 gen.visible=term.visible=scr.visible=!cfg.mode;
 $('menu').classList.remove('on');$('end').classList.remove('on');$('pause').classList.remove('on');$('hud').classList.add('on');setPhase(0);locked=false;cv.requestPointerLock&&cv.requestPointerLock();clock.getDelta()}
function pause(){if(G.state!='play')return;G.state='pause';$('pause').classList.add('on')}
function resume(){$('pause').classList.remove('on');G.state='play';cv.requestPointerLock&&cv.requestPointerLock();clock.getDelta()}
function toMenu(){G.state='menu';document.exitPointerLock();['hud','pause','end'].forEach(i=>$(i).classList.remove('on'));$('menu').classList.add('on')}
function update(dt){G.time+=dt;
 const w=W[P.w];P.cd-=dt;
 if(P.rel>0){P.rel-=dt;if(P.rel<=0){const n=Math.min(w.mag-w.am,w.rs);w.am+=n;w.rs-=n}}
 if(keys.ArrowLeft)P.yaw+=1.8*dt;if(keys.ArrowRight)P.yaw-=1.8*dt;if(keys.ArrowUp)P.pitch+=1.2*dt;if(keys.ArrowDown)P.pitch-=1.2*dt;
 P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch));
 P.ads+=((R.rmb?1:0)-P.ads)*Math.min(1,dt*12);
 const sp=(keys.ShiftLeft?7.5:5)*(P.ab>0?1.35:1)*(1-P.ads*.4),f=(keys.KeyW?1:0)-(keys.KeyS?1:0),sx=(keys.KeyD?1:0)-(keys.KeyA?1:0),l=Math.hypot(f,sx)||1;
 P.moving=f||sx;P.sx=sx;mv(P,(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*sx)/l*sp*dt,(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*sx)/l*sp*dt,.4);
 if(keys.Space&&P.y<=1.71){P.vy=6}P.vy-=18*dt;P.y=Math.max(1.7,P.y+P.vy*dt);if(P.y<=1.7)P.vy=0;
 if(trig&&P.cd<=0&&P.rel<=0&&w.am>0&&(w.auto||click))fire();click=false;
 if(P.ab>0)P.ab-=dt;if(P.abcd>0)P.abcd-=dt;P.kick=Math.max(0,P.kick-dt*8);
 if(G.time-P.last>4&&P.hp<P.max)P.hp=Math.min(P.max,P.hp+14*dt);
 $('vig').style.opacity=Math.max(0,+$('vig').style.opacity-dt*1.2);
 // granadas
 for(let i=GR.length-1;i>=0;i--){const g=GR[i],u=g.u;u.v.y-=16*dt;const nx=g.position.x+u.v.x*dt,nz=g.position.z+u.v.z*dt;if(hit(nx,g.position.z,.15))u.v.x*=-.5;else g.position.x=nx;if(hit(g.position.x,nz,.15))u.v.z*=-.5;else g.position.z=nz;
  g.position.y+=u.v.y*dt;if(g.position.y<.12){g.position.y=.12;u.v.y*=-.4;u.v.x*=.7;u.v.z*=.7}u.t-=dt;if(u.t<=0){boom(g.position.clone());S.remove(g);GR.splice(i,1)}}
 // inimigos
 let alive=0;
 for(let i=En.length-1;i>=0;i--){const e=En[i];
  if(e.dead){e.dead+=dt;die(e.g,e.dead,e);if(e.dead>5){S.remove(e.g);En.splice(i,1)}continue}
  alive++;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);e.t-=dt;e.cool-=dt;e.hurt-=dt;e.yaw=Math.atan2(dx,dz);
  const see=d<60&&los(e.x,e.z,P.x,P.z);let moving=true;
  if(e.st=='pat'){if(see&&d<35)e.st='att';else{if(e.t<=0){e.tx=e.ox+rnd(-12,12);e.tz=e.oz+rnd(-12,12);e.t=rnd(3,6)}if(goTo(e,e.tx,e.tz,1.8,dt)<1)moving=false;e.yaw=Math.atan2(e.tx-e.x,e.tz-e.z)}}
  else{
   if(e.hp<35&&e.st!='ret'&&Math.random()<dt*2){e.st='ret';e.t=4}
   if(e.st=='ret'){goTo(e,e.x-dx,e.z-dz,4.2,dt);if(e.t<=0)e.st='att'}
   else if(e.st=='cov'){e.yaw=Math.atan2(dx,dz);if(goTo(e,e.tx,e.tz,5,dt)<.8||e.t<=0){e.st='att'}}
   else if(see){if(d>20)goTo(e,P.x,P.z,3.2,dt);else if(d<8)goTo(e,e.x-dx,e.z-dz,2.5,dt);else{if(e.t<=0){e.dir=-e.dir;e.t=rnd(1.2,3)}mv(e,-dz/d*e.dir*2.5*dt,dx/d*e.dir*2.5*dt)}
    if(e.cool<=0){eShoot(e,d);e.burst=(e.burst||0)+1;e.cool=e.burst%4==0?rnd(1,1.8):.18;if(e.burst%8==0){e.cool=1.6;e.rl=1.6}}
    if(e.hurt>0&&Math.random()<dt*.7)cover(e)}
   else{const c=G.cp&&G.cp[e.ci],q=c?[c.x,c.zz]:G.tg?[G.tg.x,G.tg.z]:[P.x,P.z];goTo(e,q[0],q[1],4,dt)}}
  e.ph+=dt*(moving?(e.st=='pat'?6:10):2);e.rl=Math.max(0,(e.rl||0)-dt);e.g.rotation.y=e.yaw;e.g.position.set(e.x,Math.abs(Math.sin(e.ph))*.05*moving,e.z);walk(e.g,e.ph,moving?1:0,dt,e.rl,Math.max(0,e.hurt-1.7)*.6)}
 depUpdate(dt);allyUpdate(dt);if(SC>0)SC-=dt;$('scope').style.opacity=W[P.w].zoom&&P.ads>.7?1:0;
 for(const e of En)if(!e.dead){if(SC>0){if(!e.mk){e.mk=new THREE.Sprite(new THREE.SpriteMaterial({map:sprT,color:0xff3030,depthTest:false,transparent:true}));e.mk.scale.setScalar(1.4);e.mk.position.y=2.3;e.mk.renderOrder=999;e.g.add(e.mk)}e.mk.visible=true}else if(e.mk)e.mk.visible=false}
 // reforços
 G.spawn-=dt;const want=cfg.mode==1?3+G.wave*2:cfg.mode==2?10:cfg.mode==3||cfg.mode==4?9:cfg.mode==5?(G.time<20?0:4+(G.time/25|0)*2):cfg.mode==6?7+G.stage*4:[6,8,12][G.phase]+(G.stage==1?3:0);
 if(G.spawn<=0&&alive<want){G.spawn=(G.stage==1||cfg.mode)?2.5:4;const c=SP.filter(p=>Math.hypot(p[0]-P.x,p[1]-P.z)>38);if(c.length){const p=c[Math.random()*c.length|0];cfg.mode==6?mkEnemy(gen.position.x+rnd(-10,10),gen.position.z+rnd(-10,10),1):mkEnemy(p[0],p[1],0)}}
 objUpdate(dt);
 // HUD
 $('hpbar').firstChild.style.width=(P.hp/P.max*100)+'%';$('hpl').textContent=`INTEGRIDADE ${P.hp|0}`;$('am').textContent=P.rel>0?'--':w.am;$('rs').textContent=' / '+w.rs;$('wn').textContent=w.n;$('gr').textContent='GRANADAS ×'+P.gr;
 $('ab').textContent=`[Q] ${CL[cfg.cls].ab} `+(P.abcd>0?(P.abcd|0)+'s':'PRONTA');
 $('score').textContent=`PONTOS ${G.score} · KILLS ${G.kills}`;minimap()}
function render(dt){
 wob+=dt*(P.moving?10:2);const bob=P.moving?Math.sin(wob)*.03:0;
 shake=Math.max(0,shake-dt*2);cam.position.set(P.x+rnd(-1,1)*shake*.2,P.y+bob+rnd(-1,1)*shake*.2,P.z);P.lean=(P.lean||0)+((P.sx||0)-(P.lean||0))*Math.min(1,dt*8);const st=wob/Math.PI|0;if(P.moving&&P.y<1.75&&st!=P.st){P.st=st;noise(.06,450,.1)}cam.rotation.set(P.pitch,P.yaw,-P.lean*.025,'YXZ');
 cam.fov+=(cfg.fov*(1-P.ads*(W[P.w].zoom||.35))-cam.fov)*Math.min(1,dt*12);cam.updateProjectionMatrix();sky.position.copy(cam.position);
 GUN.forEach((g,i)=>{g.visible=i==P.w&&!(W[i].zoom&&P.ads>.7);const u=g.userData;u.f.visible=(u.fl-=dt)>0;const rl=gunRel(u,i==P.w&&P.rel>0?1-P.rel/W[i].rel:0);
  g.position.set(.2*(1-P.ads)+(P.moving?Math.cos(wob*.5)*.012*(1-P.ads):0),-.2+.07*P.ads-rl*.18+bob*.5,-.45+P.kick*.06+(u.zk||0));g.rotation.set(P.kick*.05+rl*.5,0,rl*.3)});mlight.intensity=Math.max(0,mlight.intensity-dt*40);
 envFx(dt);(MP.fire?fires:[]).forEach(f=>{f.l.intensity=2.2+Math.random()*1.2;if(Math.random()<dt*10)fx(f.x+rnd(-.5,.5),1,f.z+rnd(-.5,.5),rnd(-.3,.3),rnd(1.5,3),rnd(-.3,.3),0xff8a30,1.2,.8,1,1.4);if(Math.random()<dt*5)fx(f.x,2,f.z,rnd(-.4,.4),rnd(1,2),rnd(-.4,.4),0x555555,2.5,3,0,2)});
 for(let i=PT.length-1;i>=0;i--){const p=PT[i],u=p.u;u.l-=dt;if(u.l<=0){S.remove(p);p.material.dispose();PT.splice(i,1);continue}p.position.addScaledVector(u.v,dt);const k=u.l/u.L;p.material.opacity=k*(u.add?1:.6);p.scale.setScalar(u.sz*(1+(1-k)*u.grow))}
 for(let i=TR.length-1;i>=0;i--){const t=TR[i];t.life-=dt;if(t.life<=0){S.remove(t);t.geometry.dispose();t.material.dispose();TR.splice(i,1)}}
 R.render(S,cam)}
function loop(){requestAnimationFrame(loop);const dt=Math.min(.05,clock.getDelta());
 if(G.state=='play'){update(dt);render(dt)}
 else if(G.state=='pause'||G.state=='end')R.render(S,cam)
 else{const t=performance.now()/1000;mSol.rotation.y=-.5+Math.sin(t*.4)*.35;mSol.position.y=-1.1+Math.sin(t*1.5)*.012;walk(mSol,t*1.2,0,dt,0,0);mDust.forEach(s=>{s.position.y+=s.userData.v*dt;if(s.position.y>3)s.position.y=-1});R.render(MS,mcam)}}

/* ===== ENTRADA ===== */
addEventListener('keydown',e=>{keys[e.code]=true;if(G.state!='play')return;
 if(e.code=='KeyR')reload();if(e.code=='KeyG')throwG();if(e.code=='KeyQ')ability();if(e.code=='Digit1'&&P.w!=P.sl[0]){P.w=P.sl[0];P.rel=0}if(e.code=='Digit2'&&P.w!=P.sl[1]){P.w=P.sl[1];P.rel=0}if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousedown',e=>{if(G.state!='play')return;if(!locked&&cv.requestPointerLock)cv.requestPointerLock();if(e.button==0){trig=true;click=true}if(e.button==2)R.rmb=true});
addEventListener('mouseup',e=>{if(e.button==0)trig=false;if(e.button==2)R.rmb=false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(G.state!='play'||!locked)return;const s=.0022*cfg.sens*(1-P.ads*.4);P.yaw-=e.movementX*s;P.pitch-=e.movementY*s});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===cv)locked=true;else if(locked){locked=false;pause()}});
document.addEventListener('pointerlockerror',()=>{if(G.state=='play')toast('Mouse indisponível: mire com as setas')});

/* ===== MENU E PAINÉIS ===== */
const wl=W.map(w=>`<li><b>${w.n}</b> · dano ${w.dmg} · ${w.rpm} rpm · carregador ${w.mag}</li>`).join('');
const soon='<span class="tag">EM BREVE · PRÓXIMA ETAPA</span>';
const PN={
 camp:()=>`<h2>CAMPANHA</h2><p><b>Operação Amanhecer de Ferro.</b> Sua unidade invade o complexo industrial de Vektor City. Capture o Ponto Alpha, destrua o gerador que sustenta o escudo inimigo e defenda o terminal de comunicação até o sinal ser enviado.</p><p style="margin:12px 0"><button onclick="cfg.mode=0;start()">Iniciar missão</button></p>`,
 multi:()=>`<h2>MULTIJOGADOR</h2><p>${soon}</p><p>Conquista, Dominação, Defesa, Invasão, Mata-mata e Sobrevivência serão adicionados com bots em equipe. A Operação atual já usa o sistema de objetivos em sequência.</p>`,
 cls:()=>`<h2>CLASSES</h2><ul><li><b>ASSALTO</b> · integridade 150, fuzil, granadas, Adrenalina (+35% velocidade e +30% cadência). <span class="tag">DISPONÍVEL</span></li><li>MÉDICO ${soon}</li><li>ENGENHEIRO ${soon}</li><li>RECONHECIMENTO ${soon}</li><li>SUPORTE ${soon}</li></ul>`,
 ars:()=>`<h2>ARSENAL</h2><ul>${wl}<li><b>GRANADA FRAG</b> · 3 unidades · raio 9 m · tecla G</li></ul><p>${soon} Escopetas, SMGs, sniper, foguetes e armas de energia.</p>`,
 cus:()=>`<h2>PERSONALIZAÇÃO</h2><p>Cor da armadura e das armas:</p>${[0x2a63b5,0xd9822b,0x3fa860,0xb03030,0x8a55d6].map(c=>`<span class="sw" style="background:#${c.toString(16).padStart(6,0)}" onclick="setCol(${c})"></span>`).join('')}`,
 map:()=>`<h2>MAPAS</h2><ul><li><b>1 · CIDADE INDUSTRIAL</b> <span class="tag">DISPONÍVEL</span></li><li>2 · Base Militar ${soon}</li><li>3 · Floresta de Guerra ${soon}</li><li>4 · Complexo Ártico ${soon}</li><li>5 · Metrópole Futurista ${soon}</li></ul>`,
 set:()=>`<h2>CONFIGURAÇÕES</h2><p>Sensibilidade</p><input type=range min=.3 max=3 step=.1 value=${cfg.sens} oninput="cfg.sens=+this.value"><p>Volume</p><input type=range min=0 max=1 step=.05 value=${cfg.vol} oninput="cfg.vol=+this.value;if(MG)MG.gain.value=cfg.vol"><p>Campo de visão</p><input type=range min=60 max=100 step=1 value=${cfg.fov} oninput="cfg.fov=+this.value">`,
 cre:()=>`<h2>CRÉDITOS</h2><p>IRON DAWN · protótipo jogável em Three.js.</p><p>Aliados em IA lutam ao seu lado e se reagrupam. Controles: WASD mover · Shift correr · Espaço pular · Mouse mirar/atirar · Botão direito mira · R recarregar · G granada · Q habilidade · 1/2 armas · setas: mirar (alternativa).</p>`};
PN.cls=()=>`<h2>CLASSES</h2>`+CL.map((c,i)=>`<p style="margin:8px 0"><button style="width:100%;${i==cfg.cls?'border-left-color:#ff8a2a;background:#3fb6ff33':''}" onclick="cfg.cls=${i};panel('cls')">${c.n}${i==cfg.cls?' ✔':''}</button><small>Integridade ${c.hp} · ${c.d}</small></p>`).join('');
PN.multi=()=>`<h2>MODOS DE JOGO</h2><p>Aliados e inimigos em IA, no mapa escolhido em Mapas (atual: ${MAPS[cfg.map].n}).</p>`+[['Operação · objetivos em sequência',0],['Sobrevivência · 6 ondas',1],['Mata-mata em equipes · 25 kills',2],['Conquista · 3 pontos e tickets',3],['Dominação · 200 pontos',4],['Defesa · proteja o terminal 2 min',5],['Invasão · gerador e núcleo',6]].map(m=>`<p style="margin:8px 0"><button style="width:100%;${m[1]==cfg.mode?'border-left-color:#ff8a2a':''}" onclick="cfg.mode=${m[1]};start()">${m[0]}</button></p>`).join('');
PN.ars=()=>`<h2>ARSENAL</h2><ul>${wl}<li><b>GRANADA FRAG</b> · raio 9 m · tecla G</li></ul><p>Armas de energia: ${soon}</p>`;
PN.map=()=>'<h2>MAPAS</h2>'+Object.keys(MAPS).map(k=>`<p style="margin:8px 0"><button style="width:100%;${k==cfg.map?'border-left-color:#ff8a2a;background:#3fb6ff33':''}" onclick="cfg.map=${k};panel('map')">${k} · ${MAPS[k].n}${k==cfg.map?' ✔':''}</button><small>${MAPS[k].d}</small></p>`).join('')+'<p style="margin:12px 0"><button onclick="start()">Jogar neste mapa</button></p>';
function setCol(c){cfg.col=c;mSol.userData.acc.forEach(m=>m.color.setHex(c));GUN.forEach(g=>{g.userData.acc.material.color.setHex(c);g.userData.sl.color.setHex(c)})}
function panel(k){const p=$('panel');p.style.display='none';void p.offsetWidth;p.innerHTML=PN[k]();p.style.display='block'}
[['Jogar',()=>start()],['Campanha',()=>panel('camp')],['Multijogador',()=>panel('multi')],['Seleção de classes',()=>panel('cls')],['Arsenal',()=>panel('ars')],['Personalização',()=>panel('cus')],['Mapas',()=>panel('map')],['Configurações',()=>panel('set')],['Créditos',()=>panel('cre')]]
 .forEach(a=>{const b=document.createElement('button');b.textContent=a[0];b.onclick=a[1];$('nav').appendChild(b)});
size();loop();
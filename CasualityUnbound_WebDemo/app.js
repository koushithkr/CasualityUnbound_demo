const $=i=>document.getElementById(i),view=$('view'),T=THREE;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,1,2000),ren=new T.WebGLRenderer({antialias:true,alpha:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));view.appendChild(ren.domElement);
scene.add(new T.HemisphereLight(0xffffff,0x334455,.85));const sun=new T.DirectionalLight(0xffffff,.55);sun.position.set(80,200,120);scene.add(sun);
const pad=new T.Group();pad.rotation.x=-Math.PI/2;scene.add(pad);
const top3=new T.Group();pad.add(top3);
const mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o));
function box(w,h,d,c,x,y,z,parent=pad){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z+d/2);parent.add(m);return m}
function stl(b64){const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),v=new DataView(u.buffer),n=v.getUint32(80,true),a=new Float32Array(n*9);
for(let i=0;i<n;i++)for(let j=0;j<9;j++)a[i*9+j]=v.getFloat32(96+i*50+j*4,true);
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.computeVertexNormals();return g}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);return{g:c.getContext('2d'),t}}
const base=['Esc','F13','F14','F15','Bksp','Copy','Paste','Cut','Undo','Enter','FN','Prev','Play','Next','Space'];
const fnl=['1','2','3','4','5','RGB','Bri +','Bri −','Hue','Rainbow','FN','↑','↓','←','→'];
let fn=false,on=true,bri=50,hue=200,rain=false,last='READY',vol=50,flash=0,detent=0;
const keys=[],hit=[];
const trayM=new T.Mesh(stl(A.tray),mat(0xc8402f,{transparent:true}));pad.add(trayM);
const pg=stl(A.plate);pg.rotateX(Math.PI);pg.translate(0,0,14.51);const plate=new T.Mesh(pg,mat(0x2c3a42,{transparent:true}));top3.add(plate);
const board=new T.Group();pad.add(board);
const tex=u=>{const t=new T.TextureLoader().load(u);t.anisotropy=8;return t};
const edge=mat(0x0f4a2c),pcb=new T.Mesh(new T.BoxGeometry(123,93,1.51),[edge,edge,edge,edge,mat(0xffffff,{map:tex(A.top)}),mat(0xffffff,{map:tex(A.bot)})]);
pcb.position.z=8.755;board.add(pcb);
const bt=pcb.geometry.attributes.uv;for(let i=20;i<24;i++)bt.setX(i,1-bt.getX(i));
const metal=c=>mat(c,{metalness:.7,roughness:.3});
const list=[];function part(name,g){const m=new T.Group();g.add(m);m.userData.name=name;list.push(m);return m}
function b(p,w,h,d,m,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m=='number'?mat(m):m);o.position.set(x,y,z+d/2);o.userData=p.userData;p.add(o);hit.push(o);return o}
function c(p,r,h,m,x,y,z){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,32),m);o.rotation.x=Math.PI/2;o.position.set(x,y,z+h/2);o.userData=p.userData;p.add(o);hit.push(o);return o}
const glow=[];
for(const [ref,side,x,y,a] of A.parts){const under=side=='B',p=part('',board);p.position.set(x,y,under?8:9.51);p.rotation.z=a;if(under)p.scale.z=-1;
 if(ref[0]=='D'){p.userData.name=ref+' SK6812MINI-E RGB LED (under the board)';b(p,3.2,2.8,1.6,0xf2f0e6,0,0,0);const lens=b(p,2.4,2,.3,mat(0x333333),0,0,1.6);glow.push({lens,x,y});for(const sx of[-2.5,2.5])for(const sy of[-.75,.75])b(p,1.8,.7,.3,metal(0xd6d9dc),sx,sy,0)}
 else{const cap=ref[0]=='C';p.userData.name=ref+(cap?' 100 nF capacitor':ref=='R3'?' 330 Ω resistor':' 4.7 kΩ resistor')+' (0805)';b(p,1.3,1.25,cap?.9:.55,cap?0xa9825a:0x15171a,0,0,0);for(const s of[-.85,.85])b(p,.4,1.3,cap?.95:.6,metal(0xd6d9dc),s,0,0)}}
const x1=part('U4 Seeed XIAO RP2040',board),X=-40.9,Y=33.7;
function flat(p,w,h,z,cw,ch,draw){const t=canvas(cw,ch);draw(t.g);const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t.t,transparent:true}));m.position.set(X,Y,z);m.userData=p.userData;p.add(m);hit.push(m);return m}
const sh=new T.Shape();sh.moveTo(-7.4,-10.5);sh.lineTo(7.4,-10.5);sh.quadraticCurveTo(8.9,-10.5,8.9,-9);sh.lineTo(8.9,9);sh.quadraticCurveTo(8.9,10.5,7.4,10.5);sh.lineTo(-7.4,10.5);sh.quadraticCurveTo(-8.9,10.5,-8.9,9);sh.lineTo(-8.9,-9);sh.quadraticCurveTo(-8.9,-10.5,-7.4,-10.5);
const xb=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false}),mat(0x14161b));xb.position.set(X,Y,9.51);xb.userData=x1.userData;x1.add(xb);hit.push(xb);
flat(x1,17.8,21,10.53,356,420,g=>{g.fillStyle='#fff';g.font='700 17px sans-serif';
 ['D0','D1','D2','D3','D4 SDA','D5 SCL','D6'].forEach((s,i)=>g.fillText(s,34,63+i*50.8));
 g.textAlign='right';['5V','GND','3V3','D10','D9','D8','D7'].forEach((s,i)=>g.fillText(s,322,63+i*50.8));g.textAlign='center';g.fillText('XIAO RP2040',178,405)});
for(const s of[-1,1])for(let i=0;i<7;i++){const y=41.32-i*2.54;b(x1,1.7,1.7,1.12,metal(0xd6a840),X+s*8.05,y,9.45);c(x1,.55,1.16,mat(0x241a08),X+s*8.9,y,9.45)}
b(x1,12,11,1.6,metal(0xc9cdd1),X,30.4,10.51);
flat(x1,11.4,10.4,12.13,228,208,g=>{g.fillStyle='#3a3f45';g.textAlign='center';g.font='700 34px sans-serif';g.fillText('seeed studio',114,60);g.font='700 40px sans-serif';g.fillText('XIAO',114,112);g.font='28px sans-serif';g.fillText('RP2040',114,155)}).position.y=30.4;
for(const z of[10.51,13.11])b(x1,7,7.4,.6,metal(0xc4c9ce),X,41.8,z);
for(const s of[-1,1]){const e=c(x1,1.6,7.4,metal(0xc4c9ce),X+s*3.1,41.8,0);e.rotation.x=0;e.position.z=12.11}
b(x1,6,.4,.9,0x050607,X,45.3,11.65);b(x1,5,.5,.35,0x2a2d33,X,45.4,11.92);
for(const s of[-1,1]){b(x1,2.6,3.4,.8,metal(0x9aa0a6),X+s*5.9,42.2,10.51);c(x1,.75,1.5,mat(0x111215),X+s*5.9,42.2,10.51);
 for(let i=0;i<4;i++)b(x1,.9,.5,.45,i%2?0xa9825a:0x2a2a2e,X+s*5.6,38.6-i*.9,10.51);b(x1,.8,.8,.5,[0xff5544,0x44dd66][s>0?1:0],X+s*3.2,24,10.51)}
b(x1,2.4,2.4,.8,mat(0xf4f4f4),X,24.2,10.51);
const u5=part('U5 MCP23017 I/O expander (SOIC-28)',board);
b(u5,7.5,17.9,2.3,0x141518,50.85,28,9.7);c(u5,.6,.1,mat(0x777777),48.5,35.5,12);
for(let i=0;i<14;i++)for(const s of[-1,1]){const y=28+8.255-i*1.27;b(u5,1,.4,.25,metal(0xd6d9dc),50.85+s*4.1,y,10.6);b(u5,.25,.4,1.1,metal(0xd6d9dc),50.85+s*4.6,y,9.6);b(u5,.8,.4,.25,metal(0xd6d9dc),50.85+s*5,y,9.51)}
const u6=part('U6 0.91 inch OLED module',board);
b(u6,2.5,10.2,2.5,0x17181c,-24,36.5,9.51);for(let i=0;i<4;i++){b(u6,.6,.6,7,metal(0xd6a840),-24,32.69+i*2.54,6.5);c(u6,.7,.4,metal(0xd6d9dc),-24,32.69+i*2.54,13.2)}
b(u6,38,12,1.2,0x1b4f9c,-7,36.5,12);b(u6,31,11.5,1.4,metal(0x10151a),-6.5,36.5,13.2);
const oled=canvas(512,128);oled.t.magFilter=T.NearestFilter;
const scr=new T.Mesh(new T.PlaneGeometry(26,7),new T.MeshBasicMaterial({map:oled.t}));scr.position.set(-6.5,36.5,14.65);u6.add(scr);
const ec=part('SW32 EC11 rotary encoder with push switch',board);
b(ec,12,13.2,6.5,metal(0x9ca2a8),26.25,37,9.51);b(ec,12.4,5,1,0x2f6b3a,26.25,37,9.51);c(ec,3.5,5,metal(0xc9cdd1),26.25,37,16);
for(const [dx,dy] of[[-7,-2.5],[-7,0],[-7,2.5],[7.5,-2.5],[7.5,2.5]])b(ec,1,.6,5,metal(0xd6d9dc),26.25+dx*.95,37+dy,5.5);
const knob=new T.Group();knob.position.set(26.25,37,0);board.add(knob);
function kc(r,h,col,z){const m=c(ec,r,h,metal(col),0,0,z);knob.add(m);m.userData={knob:1}}
kc(3,7,0xaab0b5,20);kc(8,10,0x39434a,23);for(let i=0;i<24;i++){const a=i*Math.PI/12,m=b(ec,.7,.7,9,0x20272c,Math.cos(a)*8,Math.sin(a)*8,23.5);knob.add(m);m.userData={knob:1}}
const mark=b(ec,1.2,5,.6,0xffb000,0,4.5,33);knob.add(mark);mark.userData={knob:1};
for(let i=0;i<15;i++){const x=-41.58+19*(i%5),y=13.5-19*Math.floor(i/5);
 const s=part('MX Blue switch',top3);b(s,14,14,5,0x1b1e22,x,y,9.51);b(s,15.6,15.6,1,0x25292e,x,y,14.51);b(s,13,13,4.6,mat(0xdfe8ee,{transparent:true,opacity:.55}),x,y,15.5);
 for(const [dx,dy] of[[-3.81,2.54],[2.54,5.08]])b(s,.7,.7,3.4,metal(0xd6a840),x+dx,y+dy,6.2);c(s,1.9,3,mat(0x1b1e22),x,y,6.5);
 const stem=new T.Group();s.add(stem);for(const [w,h] of[[4,1.2],[1.2,4]])stem.add(b(s,w,h,4,0x2476d2,x,y,19.5));
 const k=new T.Group();k.position.set(x,y,0);top3.add(k);
 const lab=canvas(128,128),side=mat(0xe8ecee,{side:T.DoubleSide,roughness:.45}),face=mat(0xffffff,{map:lab.t,side:T.DoubleSide,roughness:.5});
 const sq=(a,t)=>{const u=Math.cos(t),v=Math.sin(t);return[a*Math.sign(u)*Math.abs(u)**.36,a*Math.sign(v)*Math.abs(v)**.36]};
 const loft=(rings,m,zb)=>{const p=[],uv=[],ix=[],N=48;rings.forEach(([a,z])=>{for(let n=0;n<=N;n++){const[x,y]=sq(a,n/N*Math.PI*2);p.push(x,y,z);uv.push(x/13.6+.5,y/13.6+.5)}});
  for(let r=0;r<rings.length-1;r++)for(let n=0;n<N;n++){const q=r*(N+1)+n,w=q+N+1;ix.push(q,q+1,w,q+1,w+1,w)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const o=new T.Mesh(g,m);o.position.z=zb;o.userData.key=i;k.add(o);hit.push(o)};
 loft([[9,0],[8.95,1],[8.2,3.5],[7.2,6.4],[6.8,7.2]],side,20);
 loft([1,.85,.65,.45,.25,.001].map(f=>[6.8*f,7.2-.9*(1-f*f)]),face,20);
 const post=new T.Mesh(new T.CylinderGeometry(2.75,2.75,4.5,24),side);post.rotation.x=Math.PI/2;post.position.z=23.8;k.add(post);
 const s0=s;s0.userData.name='SW'+(17+3*(i%5)+Math.floor(i/5))+' MX Blue switch';
 for(const sx of[-1,1])b(s0,1.2,5,2.2,0x30353b,x+sx*7.4,y,17);
 b(s0,5,1.6,.5,mat(0xfff6c8),x,y-4.6,20.1);
 keys.push({k,stem,lab,down:0})}
function labels(){keys.forEach((o,i)=>{const g=o.lab.g,s=(fn?fnl:base)[i];g.fillStyle=i==10&&fn?'#7fd4e8':'#e8ecee';g.fillRect(0,0,128,128);g.fillStyle='#17242b';g.font='700 '+(s.length>5?26:34)+'px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,64,fn?64:54);if(!fn&&i!=10){g.font='500 20px sans-serif';g.fillStyle='#5b6b73';g.fillText(fnl[i],64,98)}o.lab.t.needsUpdate=true})}
let ac;function tick(f){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.03);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.03)}catch(e){}if(navigator.vibrate)navigator.vibrate(8)}
function say(s){last=s;flash=1;$('log').textContent=s}
function turn(d){detent+=d;tick(1800);if(fn)say(d<0?'Page up':'Page down');else{vol=Math.max(0,Math.min(100,vol+d*5));say('Volume '+vol+'%')}}
let knobDown=0;
function click(){knobDown=performance.now();tick(600);say(fn?'Home':'Mute')}
function press(i){keys[i].down=performance.now()+130;tick(900);
 if(i==10){fn=!fn;labels();say(fn?'FN layer on':'Base layer');return}
 say((fn?fnl:base)[i]);
 if(fn){if(i==5)on=!on;if(i==6)bri=Math.min(100,bri+10);if(i==7)bri=Math.max(10,bri-10);if(i==8){hue=(hue+30)%360;rain=false}if(i==9)rain=!rain}}
const ray=new T.Raycaster();
function pick(e){const b=ren.domElement.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);const h=ray.intersectObjects(hit).find(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true});return h&&h.object.userData}
let drag=null,ctl;const el=ren.domElement;
el.addEventListener('pointerdown',e=>{const u=pick(e);ctl.enabled=!u;if(!u||!(u.knob||u.key!==undefined)){ctl.enabled=true;if(u&&u.name){$('log').textContent=u.name}return}el.setPointerCapture(e.pointerId);if(u.knob)drag={x:e.clientX,moved:false};else press(u.key)});
el.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>=16){turn(Math.sign(d));drag.x=e.clientX;drag.moved=true}});
el.addEventListener('pointerup',()=>{if(drag&&!drag.moved)click();drag=null;ctl.enabled=true});
el.addEventListener('pointercancel',()=>{drag=null;ctl.enabled=true});
el.addEventListener('wheel',e=>{const u=pick(e);ctl.enableZoom=!(u&&u.knob);if(u&&u.knob){e.preventDefault();turn(Math.sign(e.deltaY))}},{passive:false});
ctl=new T.OrbitControls(cam,el);ctl.enablePan=false;ctl.minDistance=100;ctl.maxDistance=600;ctl.maxPolarAngle=1.5;
$('l').onclick=()=>turn(-1);$('r').onclick=()=>turn(1);$('p').onclick=click;
addEventListener('keydown',e=>{const i='12345qwertasdfg'.indexOf(e.key.toLowerCase());if(i>=0&&!e.repeat&&!e.ctrlKey&&!e.metaKey)press(i)});
function size(){const w=view.clientWidth,h=view.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();const d=Math.max(250,330/cam.aspect);cam.position.set(0,d*.8,d*.6);ctl.update()}
new ResizeObserver(size).observe(view);
function screen(t){const g=oled.g;g.fillStyle='#000';g.fillRect(0,0,512,128);g.fillStyle='#8fe9ff';g.font='700 36px "Chakra Petch",monospace';
 g.fillText('HACKPAD',8,38);g.fillText(fn?'FN':'BASE',8,82);flash*=.94;g.fillText(last.toUpperCase().slice(0,13),130,82-flash*8);
 g.fillRect(8,104,vol*3,12);g.strokeStyle='#8fe9ff';g.strokeRect(8,104,300,12);
 for(let i=0;i<9;i++){const h=8+Math.abs(Math.sin(t/230+i*.9))*(30+flash*70);g.fillRect(330+i*20,120-h,13,h)}oled.t.needsUpdate=true}
labels();document.fonts.ready.then(labels);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
ren.setAnimationLoop(now=>{screen(still?0:now);
 keys.forEach((o,i)=>{o.k.position.z=now<o.down?-3:0;const h=rain?((now/20+i*24)%360):hue;o.stem.position.z=now<o.down?-3:0;for(const l of glow)if(Math.abs(l.x-o.k.position.x)<2&&Math.abs(l.y-o.k.position.y+5)<3)l.lens.material.emissive.setHSL(h/360,1,on?bri/160:0)});
 knob.rotation.z=-detent*Math.PI/10;knob.position.z=now-knobDown<130?-2:0;const x=+$('x').value;top3.position.z=x*1.6;board.position.z=x*.6;keys.forEach(o=>o.k.visible=$('ck').checked);plate.visible=$('cp').checked;trayM.visible=$('ct').checked;ren.render(scene,cam)});
for(const [n,x,y] of[['H1',-57.5,-42.5],['H2',-57.5,42.5],['H3',57.5,42.5],['H4',57.5,-42.5]]){const p=part(n+' M3 x 10 screw',top3);c(p,2.75,3,metal(0x3a4046),x,y,14.51);c(p,1.45,.1,mat(0x050505),x,y,17.5);c(p,1.5,10,metal(0x8d949a),x,y,4.51)}
const sel=$('part');list.forEach((p,n)=>{const o=document.createElement('option');o.value=n;o.textContent=p.userData.name;sel.appendChild(o)});
let helper;sel.onchange=()=>{if(helper){scene.remove(helper);helper=null}sel.blur();const p=list[sel.value];if(sel.value===''||!p){ctl.target.set(0,0,0);size();return}
 const under=p.scale.z<0,sw=/SW(1|2|30|31)/.test(p.userData.name),top=/^(U|R|C|SW32)/.test(p.userData.name)&&!under;
 if(under){$('ct').checked=false;ctl.maxPolarAngle=Math.PI}if(top)$('cp').checked=false;if(sw||top)$('ck').checked=false;
 $('x').value=0;top3.position.z=board.position.z=0;scene.updateMatrixWorld(true);
 const bx=new T.Box3().setFromObject(p),m=bx.getCenter(new T.Vector3()),r=Math.max(45,bx.getSize(new T.Vector3()).length()*3.5);
 helper=new T.BoxHelper(p,0xffb000);scene.add(helper);ctl.minDistance=20;ctl.target.copy(m);cam.position.set(m.x,m.y+(under?-r:r*.8),m.z+r*.6);ctl.update();$('log').textContent=p.userData.name};
$('back').onclick=()=>{const under=cam.position.y>0;ctl.maxPolarAngle=Math.PI;cam.position.set(0,under?-230:200,under?60:150);if(under){$('ct').checked=false}ctl.update()};

const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W=960,H=540,dpr=1;
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const keys={}, touch={left:false,right:false,jump:false,dash:false};
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','ArrowUp','Space','KeyZ','KeyX'].includes(e.code))e.preventDefault();if(e.code==='KeyR')respawn();});
addEventListener('keyup',e=>keys[e.code]=false);
function bind(id,key){let b=document.getElementById(id);for(const n of ['pointerdown','pointerenter'])b.addEventListener(n,e=>{if(n==='pointerenter'&&!e.buttons)return;touch[key]=true;e.prevent();});for(const n of ['pointerup','pointercancel','pointerleave'])b.addEventListener(n,e=>{touch[key]=false;e.prevent()})}
bind('left','left');bind('right','right');bind('jump','jump');bind('dash','dash');
const names=['THE WOODLINE','THE OLD RUINS','THE GLASS RIDGE','THE STORM PASS','THE SUMMIT'];
const berryPositions=[[315,405],[610,330],[430,250],[720,410],[690,220],[420,150],[790,130],[530,80],[870,70],[480,35]];
let room=0,berries=new Set(),deaths=0,won=false;
const level=[
 [
  [0,450,960,90,'solid'],[0,410,120,40,'solid'],[180,370,160,40,'solid'],[400,315,150,40,'solid'],[610,260,130,40,'solid'],[790,210,170,40,'solid'],[170,215,70,20,'solid'],
  [760,130,45,80,'wall'],[340,420,25,30,'spike'],[580,420,70,30,'spike'],[610,230,25,30,'spike'],[420,285,25,30,'spike'],
  [900,155,50,55,'gate'],[320,405,18,18,'berry'],[645,235,18,18,'berry'],[470,290,18,18,'berry']
 ],
 [
  [0,450,160,90,'solid'],[210,410,140,40,'solid'],[400,350,120,40,'solid'],[560,280,90,40,'solid'],[710,220,250,320,'solid'],[0,300,70,150,'wall'],[100,240,40,210,'wall'],[250,150,30,260,'wall'],[455,120,30,230,'wall'],[610,80,30,200,'wall'],
  [270,380,25,30,'spike'],[410,320,25,30,'spike'],[535,250,25,30,'spike'],[600,250,110,30,'spike'],[600,220,18,18,'berry'],[750,195,18,18,'berry']
 ],
 [
  [0,450,120,90,'solid'],[170,390,130,40,'solid'],[350,330,130,40,'solid'],[540,270,110,40,'solid'],[700,210,260,330,'solid'],[260,260,30,130,'wall'],[470,210,30,120,'wall'],[650,160,30,110,'wall'],
  [140,420,30,30,'spike'],[310,360,40,30,'spike'],[515,240,25,30,'spike'],[410,305,18,18,'berry'],[570,245,18,18,'berry'],[780,185,18,18,'berry']
 ],
 [
  [0,450,100,90,'solid'],[150,390,110,40,'solid'],[320,330,100,40,'solid'],[480,270,90,40,'solid'],[620,210,100,40,'solid'],[780,150,180,390,'solid'],[110,250,30,200,'wall'],[290,190,30,140,'wall'],[440,130,30,140,'wall'],[590,70,30,140,'wall'],
  [220,360,25,30,'spike'],[420,300,25,30,'spike'],[610,180,25,30,'spike'],[350,305,18,18,'berry'],[650,185,18,18,'berry'],[820,125,18,18,'berry']
 ],
 [
  [0,450,150,90,'solid'],[210,390,120,40,'solid'],[390,330,120,40,'solid'],[570,270,100,40,'solid'],[730,210,230,330,'solid'],[330,250,30,80,'wall'],[510,190,30,80,'wall'],[690,130,30,80,'wall'],[850,70,110,140,'solid'],
  [150,420,60,30,'spike'],[320,360,20,30,'spike'],[510,300,20,30,'spike'],[680,240,50,30,'spike'],[620,245,18,18,'berry'],[790,185,18,18,'berry'],[900,45,18,18,'berry']
 ]
];
let spawn={x:60,y:390};
const p={x:60,y:390,w:20,h:26,vx:0,vy:0,ground:false,wall:null,canDash:true,face:1,dashTime:0,inv:0};
function resetLevel(r){room=r;spawn=r===0?{x:60,y:390}:{x:40,y:420};p.x=spawn.x;p.y=spawn.y;p.vx=p.vy=0;p.canDash=true;p.inv=0;won=false;document.getElementById('roomName').textContent=`SCREEN ${room+1} / 5`;document.getElementById('roomSub').textContent=names[room];}
resetLevel(0);
function respawn(){deaths++;p.x=spawn.x;p.y=spawn.y;p.vx=p.vy=0;p.canDash=true;p.inv=30}
function rects(){return level[room].filter(x=>['solid','wall','gate'].includes(x[4]))}
function overlap(a,b){return a.x<b.x+b[2]&&a.x+a.w>b.x&&a.y<b.y+b[3]&&a.y+a.h>b.y}
function solid(r){return r[4]==='solid'||r[4]==='wall'||r[4]==='gate'}
let jumpPressed=false,dashPressed=false;
function update(){
 let left=keys.ArrowLeft||keys.KeyA||touch.left,right=keys.ArrowRight||keys.KeyD||touch.right;
 let jump=keys.ArrowUp||keys.KeyZ||keys.Space||touch.jump,dash=keys.KeyX||keys.ShiftLeft||touch.dash;
 if(!jumpPressed&&jump)p.vy=-10.8,jumpPressed=true;if(!jump&&p.ground)p.vy=-0.2;if(jumpPressed&&!jump)jumpPressed=false;
 if(!dashPressed&&dash&&p.canDash){let dx=(right?1:left?-1:0)||p.face,dy=0;p.vx=dx*13;p.vy=dy;p.dashTime=9;p.canDash=false;dashPressed=true}if(!dash)dashPressed=false;
 if(p.dashTime>0){p.dashTime--;p.vx*=.94;p.vy*=.94}else{
  let acc=(left?-1:right?1:0)*.75;if(acc)p.face=Math.sign(acc);p.vx+=acc;p.vx*=p.ground?.82:.94;p.vx=Math.max(-6,Math.min(6,p.vx));p.vy=Math.min(12,p.vy+.58);
 }
 p.ground=false;p.wall=null;let oldX=p.x;p.x+=p.vx;for(const r of rects())if(solid(r)&&overlap(p,r)){if(p.vx>0)p.x=r[0]-p.w;else if(p.vx<0)p.x=r[0]+r[2];p.vx=0;p.wall=p.x===r[0]?1:p.x+r.w===r[0]?-1:null}
 p.y+=p.vy;for(const r of rects())if(solid(r)&&overlap(p,r)){if(p.vy>0){p.y=r[1]-p.h;p.ground=true}else if(p.vy<0)p.y=r[1]+r[3];p.vy=0}
 if(p.wall&&jump&&p.vy>-.5){p.vy=-9;p.vx=-p.wall*8;p.wall=null}
 if(p.ground)p.canDash=true;
 if(p.y>H+100||p.y>520||p.x<-30||p.x>W+30){respawn();}
 for(const r of level[room])if(r[4]==='spike'&&overlap(p,r))respawn();
 for(let i=0;i<level[room].length;i++){let r=level[room][i];if(r[4]==='berry'&&!berries.has(room+'-'+i)&&overlap(p,r)){berries.add(room+'-'+i);document.getElementById('berries').textContent='◆ '+berries.size}}
 if(p.x>W-25){if(room<4){resetLevel(room+1);spawn={x:40,y:410}}else won=true}
 if(p.x<0&&room>0){resetLevel(room-1);p.x=W-55;p.y=410}
 if(p.inv>0)p.inv--;
}
function roundRect(x,y,w,h,c,r=8){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function draw(){
 let sky=['#8cb8cf','#9dabc4','#83b8ca','#7f9bc4','#6b82b2'][room];ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.arc(W*.78,H*.22,70,0,7);ctx.fill();
 ctx.fillStyle=['#6da7a5','#6d78a0','#60909d','#55678f','#59658d'][room];ctx.beginPath();ctx.moveTo(0,H*.7);for(let x=-40;x<=W+80;x+=130)ctx.quadraticCurveTo(x+65,H*.42,x+130,H*.7);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 ctx.fillStyle='rgba(18,35,45,.35)';ctx.beginPath();ctx.moveTo(0,H*.82);for(let x=-40;x<=W+80;x+=90)ctx.quadraticCurveTo(x+45,H*.62,x+90,H*.82);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 for(const r of level[room]){
  if(r[4]==='solid'||r[4]==='wall'||r[4]==='gate'){
   const gate=r[4]==='gate';ctx.fillStyle=gate?'#ef9a74':['#24394a','#3c4861','#5a7180','#344d70','#35466d'][room];ctx.fillRect(r[0],r[1],r[2],r[3]);
   ctx.fillStyle=['#91c4ad','#8a91ac','#92c4c3','#7f95b5','#7f8db1'][room];ctx.fillRect(r[0],r[1],r[2],5);
   ctx.fillStyle='rgba(255,255,255,.08)';for(let x=r[0]+12;x<r[0]+r[2];x+=32)ctx.fillRect(x,r[1]+10,3,r[3]-10);
  }else if(r[4]==='spike'){ctx.fillStyle='#cc4e67';for(let x=r[0];x<r[0]+r[2];x+=10){ctx.beginPath();ctx.moveTo(x,r[1]+r[3]);ctx.lineTo(x+5,r[1]);ctx.lineTo(x+10,r[1]+r[3]);ctx.fill()}}
  else if(r[4]==='berry'){let i=level[room].indexOf(r);if(!berries.has(room+'-'+i)){ctx.fillStyle='#c85b54';ctx.beginPath();ctx.arc(r[0]+9,r[1]+11,8,0,7);ctx.fill();ctx.fillStyle='#78a95a';ctx.fillRect(r[0]+8,r[1]+2,3,6)}}
 }
 if(p.inv%4<2){ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h/2);ctx.rotate(p.dashTime?.15:0);ctx.fillStyle='#f0c17b';ctx.beginPath();ctx.moveTo(-8,-13);ctx.lineTo(8,-13);ctx.lineTo(9,5);ctx.lineTo(4,13);ctx.lineTo(-7,11);ctx.closePath();ctx.fill();ctx.fillStyle='#26314d';ctx.fillRect(-7,-14,14,5);ctx.fillStyle='#c44956';ctx.fillRect(-9,-10,18,5);ctx.fillStyle='#26314d';ctx.fillRect(p.face>0?4:-8,-7,3,3);ctx.restore()}
 ctx.fillStyle='rgba(255,255,255,.65)';ctx.font='700 12px monospace';ctx.fillText(p.canDash?'DASH READY':'',24,H-18);
 if(won){ctx.fillStyle='rgba(28,35,54,.72)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='900 48px Impact';ctx.fillText('SUMMIT REACHED',W/2,H/2-25);ctx.font='700 16px monospace';ctx.fillText(`BERRIES ${berries.size}  •  FALLS ${deaths}`,W/2,H/2+20);ctx.fillText('Press R to climb again',W/2,H/2+55);ctx.textAlign='left'}
}
function loop(){update();draw();requestAnimationFrame(loop)}loop();

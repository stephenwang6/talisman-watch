"use strict";
function experienceForNextLevel(level){
 const completed=level-1;
 return 32+12*completed+Math.floor(completed*completed/2);
}

const passTimeSeconds=30*60;

class NightGame{
 constructor(event,hero="ranger"){this.event=event;this.w=900;this.h=600;this.reset(hero);}
 reset(hero=this.hero){
  this.hero=hero;this.passed30=false;
  this.state="play";this.time=0;this.kills=0;this.level=1;this.xp=0;this.need=experienceForNextLevel(this.level);this.charge=100;this.iid=0;this.shake=0;this.flash=0;
  this.p={x:0,y:0,hp:100,maxHp:100,immune:0,facing:1,walk:0};
  this.build=Object.fromEntries(Object.keys(gear).map(k=>[k,k==="sword"?1:0]));
  this.enemies=[];this.shots=[];this.drops=[];this.effects=[];this.marks=[];this.hostile=[];
  this.spawnDebt=0;this.swordCD=.12;this.fireCD=.3;this.stormCD=.6;this.orbitPhase=0;this.options=[];this.moved=false;this.destination=null;
  this.bosses=0;this.boss=null;this.nextBoss=95;this.nextElite=29;this.nextWave=17;this.nextPack=4;this.reprieve=0;
  for(let i=0;i<32;i++){
   const outer=i>=16;
   const a=(i%16+(outer?.5:0))*TAU/16+(Math.random()-.5)*.14;
   const r=outer?245+Math.random()*66:119+Math.random()*102;
   this.spawn(i%8===5?"fox":i%4===1?"zombie":"wisp",Math.cos(a)*r,Math.sin(a)*r);
  }
  for(let i=0;i<5;i++){const a=.2+i*1.48;this.addDrop(Math.cos(a)*(91+i*7),Math.sin(a)*(91+i*7),1);}
 }
 spawn(type,x,y){
  const s=foes[type],p=this.p;
  if(x===undefined){const a=Math.random()*TAU;x=p.x+Math.cos(a)*(this.w*.5+48);y=p.y+Math.sin(a)*(this.h*.5+48);}
  const night=this.bosses,minutes=this.time/60;
  const strength=type==="boss"?1+night*.66+night*night*.08:1+Math.min(minutes,12)*.13+night*.18;
  const gainedLevels=this.level-1;
  const levelStrength=type==="boss"?1+gainedLevels*.045:1+gainedLevels*.08+gainedLevels*gainedLevels*.0008;
  const hp=Math.round(s.hp*strength*levelStrength);
  const speedBonus=Math.min(.48,.05*Math.min(minutes,6)+night*.04);
  const e={id:++this.iid,type,x,y,hp,maxHp:hp,r:s.r,speed:s.speed*(1.04+Math.random()*.12+speedBonus),seed:Math.random()*TAU,hit:0,dead:false,kx:0,ky:0,bladeCD:0,act:2.3,cast:0};
  this.enemies.push(e);return e;
 }
 addDrop(x,y,value,kind="xp"){
  if(value<=0)return;
  if(this.drops.length>=260){
   let nearest=null,closest=Infinity;
   for(const d of this.drops){if(d.kind!==kind)continue;const delta=(d.x-x)**2+(d.y-y)**2;if(delta<closest){nearest=d;closest=delta;}}
   if(nearest){
    nearest.value=kind==="hp"?Math.max(nearest.value,value):nearest.value+value;
    if(closest>180**2&&!nearest.drawn){nearest.x=x;nearest.y=y;}
    return;
   }
   if(kind==="xp"){this.xp+=value;return;}
   const displaced=this.drops.pop();this.xp+=displaced.value;
  }
  this.drops.push({x,y,value,kind,seed:Math.random()*TAU,drawn:false});
 }
 addFX(type,x,y,data={}){if(this.effects.length>=240)this.effects.shift();this.effects.push({type,x,y,age:0,life:.4,...data});}
 spark(x,y,color,n=5){
  for(let i=0;i<n;i++){const a=Math.random()*TAU,v=20+Math.random()*80;this.addFX("spark",x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,color,life:.14+Math.random()*.28});}
 }
 closest(x,y,range,excluded=null){
  let found=null,best=range*range;
  for(const e of this.enemies){if(e.dead||excluded?.has(e.id))continue;const dx=e.x-x,dy=e.y-y,d=dx*dx+dy*dy;if(d<best){best=d;found=e;}}
  return found;
 }
 hurt(e,damage,knock=0,source=this.p){
  if(e.dead)return;
  damage=Math.round(damage*(1+this.bosses*.08));e.hp-=damage;e.hit=.095;
  if(knock&&e.type!=="boss"){const dx=e.x-source.x,dy=e.y-source.y,len=Math.hypot(dx,dy)||1;e.kx+=dx/len*knock;e.ky+=dy/len*knock;}
  if(e.hp>0){if(damage>=20)this.addFX("digit",e.x,e.y-21,{value:damage,color:"#ffe0a1",life:.43});return;}
  e.dead=true;this.kills++;this.charge=Math.min(100,this.charge+3.8);
  this.addDrop(e.x,e.y,foes[e.type].xp);this.spark(e.x,e.y,e.type==="fox"?"#f5a485":"#b08be1",5);
  if(e.type==="general"){this.addDrop(e.x+8,e.y+6,24,"hp");this.addFX("ring",e.x,e.y,{radius:62,color:"#e7c58a",life:.38});}
  else if(this.kills%40===0)this.addDrop(e.x+10,e.y+6,22,"hp");
  if(e.type==="boss"){
   this.bosses++;this.boss=null;
   this.nextBoss=this.time+Math.max(58,89-this.bosses*4);
   this.reprieve=this.time+4;this.spawnDebt=0;this.nextPack=Math.max(this.nextPack,this.reprieve+1);this.nextWave=Math.max(this.nextWave,this.reprieve+7);this.nextElite=Math.max(this.nextElite,this.reprieve+9);
   this.marks=this.marks.filter(m=>m.kind!=="curse");this.hostile.length=0;
   this.addFX("ring",e.x,e.y,{radius:104,color:"#f5d68c",life:.7});
   this.p.hp=Math.min(this.p.maxHp,this.p.hp+22);this.charge=100;
   this.xp+=28+Math.min(45,this.bosses*6);
   this.event("seal");return;
  }
  this.event("slay");
 }
 damage(amount){
  if(this.state!=="play"||this.p.immune>0)return;
  this.p.hp=Math.max(0,this.p.hp-amount);this.p.immune=.78;this.flash=.22;this.shake=4;this.event("hit");
  this.addFX("digit",this.p.x,this.p.y-29,{value:"−"+amount,color:"#ff9a91",life:.7});
  if(this.p.hp===0)this.end();
 }
 end(){if(this.state!=="play")return;this.state="lost";this.event("end");}
 continueEndless(){
  if(this.state!=="passed")return;
  this.state="play";
  this.event("continue");
  this.checkLevel();
 }
 grantUpgrade(id){
  if(this.state!=="pick"||!this.options.includes(id))return;
  if(id==="restore")this.p.hp=Math.min(this.p.maxHp,this.p.hp+35);
  else{
   this.build[id]++;
   if(id==="heart"){this.p.maxHp+=20;this.p.hp=Math.min(this.p.maxHp,this.p.hp+35);}
   if(id==="fire")this.fireCD=.10;if(id==="storm")this.stormCD=.10;
  }
  this.state="play";this.options=[];this.p.immune=Math.max(this.p.immune,.48);this.event("upgrade",id);
  this.checkLevel();
 }
 checkLevel(){
  if(this.state!=="play"||this.xp<this.need)return;
  this.xp-=this.need;this.level++;this.need=experienceForNextLevel(this.level);this.options=upgradeOptions(this.build);
  this.state="pick";this.event("level");
 }
 nova(){
  if(this.state!=="play"||this.charge<100)return false;
  const previousSeals=this.bosses;
  this.charge=0;this.shake=6;this.event("nova");this.addFX("nova",this.p.x,this.p.y,{radius:225,life:.59,color:"#e6f4bc"});
  for(const e of this.enemies)if(!e.dead&&distance(this.p,e)<225+e.r)this.hurt(e,70+this.level*5,235);
  // A burst can refill up to 45% of its own charge from a dense pack.
  if(this.bosses===previousSeals)this.charge=Math.min(this.charge,45);
  this.hostile=this.hostile.filter(b=>distance(b,this.p)>225);
  for(const d of this.drops)if(distance(d,this.p)<260)d.drawn=true;
  return true;
 }
 blades(){
  const rank=this.build.orbit;if(!rank)return [];
  const count=1+Math.ceil(rank/2),out=[];
  for(let i=0;i<count;i++){const a=this.orbitPhase+TAU*i/count;out.push({x:this.p.x+Math.cos(a)*(59+rank*3),y:this.p.y+Math.sin(a)*(59+rank*3),a});}
  return out;
 }
 director(dt){
  if(this.time<this.reprieve)return;
  // Two slots stay available for the king and a general in a full horde.
  const gainedLevels=this.level-1;
  const crowdLimit=Math.min(245,Math.floor(94+Math.min(this.time*.23,30)+Math.min(this.bosses*2,12)+gainedLevels*4));
  const spawnRate=4.3+Math.min(5,this.time*.025+this.bosses*.15)+gainedLevels*.28;
  this.spawnDebt+=dt*spawnRate;
  const arrivals=Math.floor(this.spawnDebt);
  this.spawnDebt-=arrivals;
  const available=Math.min(arrivals,crowdLimit-this.enemies.length);
  for(let i=0;i<available;i++){
   const v=Math.random(),type=this.time>10&&v<Math.min(.34,.22+this.bosses*.025)?"fox":v<.50?"zombie":"wisp";this.spawn(type);
  }
  if(this.time>=this.nextWave){
   const a=Math.random()*TAU;
   const waveSize=16+Math.min(10,Math.floor(this.time/18))+gainedLevels;
   for(let i=0;i<waveSize&&this.enemies.length<crowdLimit;i++){const t=a+(i-waveSize/2)*.065;this.spawn(this.time>65?"fox":"wisp",this.p.x+Math.cos(t)*(this.w*.52+40),this.p.y+Math.sin(t)*(this.h*.52+40));}
   this.nextWave=this.time+Math.max(12,18-this.bosses*.7);if(!this.boss)this.event("announce","wave");
  }
  if(this.time>=this.nextPack){
   this.nextPack=this.time+Math.max(3.2,4.8-this.bosses*.15);
   const count=8+Math.min(12,Math.floor(this.time/14))+Math.floor(gainedLevels*.65),a=Math.random()*TAU;
   const x=this.p.x+Math.cos(a)*(this.w*.5+34),y=this.p.y+Math.sin(a)*(this.h*.5+34);
   for(let i=0;i<count&&this.enemies.length<crowdLimit;i++){
    const angle=i*2.4,r=10*Math.sqrt(i);
    this.spawn(this.bosses>0&&i%6===2?"fox":i%5===0?"zombie":"wisp",x+Math.cos(angle)*r,y+Math.sin(angle)*r);
   }
  }
  if(this.time>=this.nextElite){
   this.nextElite=this.time+Math.max(17,33-this.bosses*2);
   if(this.enemies.length<crowdLimit+1){this.spawn("general");if(!this.boss)this.event("announce","generalSpawn");}
  }
  if(!this.boss&&this.time>=this.nextBoss){this.boss=this.spawn("boss");this.event("announce","bossSpawn");this.event("boss");}
 }
 weapons(dt){
  const b=this.build,p=this.p,cool=1-b.focus*.08;this.orbitPhase=(this.orbitPhase+dt*(2.8+b.orbit*.17))%TAU;
  this.swordCD-=dt;this.fireCD-=dt;this.stormCD-=dt;
  if(this.swordCD<=0){
   const target=this.closest(p.x,p.y,420);
   if(target){
    this.swordCD=(.56-.038*b.sword)*cool;this.event("sword");const count=1+Math.floor(b.sword/2),used=new Set();
    for(let i=0;i<count;i++){
     const e=this.closest(p.x,p.y,430,used)||target;used.add(e.id);const a=Math.atan2(e.y-p.y,e.x-p.x);
     this.shots.push({x:p.x+Math.cos(a)*12,y:p.y+Math.sin(a)*12,vx:Math.cos(a)*445,vy:Math.sin(a)*445,angle:a,ttl:1.17,dmg:12+4*b.sword,pierce:b.sword>=4?2:1,hits:new Set()});
    }
   }else this.swordCD=.12;
  }
  if(b.fire&&this.fireCD<=0){
   const e=this.closest(p.x,p.y,354);
   if(e){this.fireCD=Math.max(.90,2.38-b.fire*.11)*cool;this.marks.push({kind:"fire",x:e.x,y:e.y,r:53+8*b.fire,t:.36,duration:.36,dmg:21+8*b.fire});}
   else this.fireCD=.12;
  }
  if(b.storm&&this.stormCD<=0){
   let pos=p;const used=new Set(),pts=[{x:p.x,y:p.y-8}];
   for(let i=0;i<b.storm+2;i++){const e=this.closest(pos.x,pos.y,i?136:325,used);if(!e)break;used.add(e.id);pts.push({x:e.x,y:e.y-6});this.hurt(e,13+b.storm*5);pos=e;}
   if(pts.length>1){this.stormCD=(2.0-.12*b.storm)*cool;this.addFX("bolt",p.x,p.y,{points:pts,life:.23});this.event("storm");}else this.stormCD=.15;
  }
  if(b.orbit){for(const blade of this.blades())for(const e of this.enemies)if(!e.dead&&e.bladeCD<=0&&distance(e,blade)<e.r+15){e.bladeCD=.34;this.hurt(e,8+b.orbit*4,42,blade);}}
 }
 tick(dt,move){
  if(this.state!=="play")return;
  this.time+=dt;const p=this.p,speed=148*(1+this.build.speed*.12);let len=Math.hypot(move.x,move.y);
  // With no direct input, walk to the clicked point and stop exactly on it; any key or joystick input cancels the order.
  if(len<.03&&this.destination){
   const dx=this.destination.x-p.x,dy=this.destination.y-p.y,dist=Math.hypot(dx,dy);
   if(dist<2)this.destination=null;
   else{const k=Math.min(1,dist/(speed*dt));move={x:dx/dist*k,y:dy/dist*k};len=1;}
  }else this.destination=null;
  const factor=Math.max(1,len);
  p.x+=move.x/factor*speed*dt;p.y+=move.y/factor*speed*dt;
  if(len>.03){this.moved=true;p.walk+=dt*10;if(Math.abs(move.x)>.1)p.facing=Math.sign(move.x);}
  p.immune=Math.max(0,p.immune-dt);this.flash=Math.max(0,this.flash-dt);this.shake=Math.max(0,this.shake-dt*16);
  this.enemies=this.enemies.filter(e=>!e.dead);this.director(dt);
  for(const e of this.enemies){
   if(this.state!=="play")return;
   let dx=p.x-e.x,dy=p.y-e.y,len=Math.hypot(dx,dy)||1;
   if(e.type==="boss"&&len>Math.max(this.w,this.h)*.95+140){
    const a=Math.atan2(dy,dx);e.x=p.x+Math.cos(a)*(this.w*.5+48);e.y=p.y+Math.sin(a)*(this.h*.5+48);
    dx=p.x-e.x;dy=p.y-e.y;len=Math.hypot(dx,dy)||1;e.act=1.2;e.cast=.55;
   }
   if(e.type!=="boss"&&len>Math.max(this.w,this.h)*1.3+130){e.dead=true;this.spawnDebt+=.6;continue;}
   e.hit=Math.max(0,e.hit-dt);e.bladeCD-=dt;e.cast=Math.max(0,e.cast-dt);e.act-=dt;
   if(e.type==="boss"&&e.act<=0&&len<435){
    const tier=this.bosses;
    e.act=Math.max(2.1,3.25-tier*.16);e.cast=.58;
    const curse=(x,y,r)=>this.marks.push({kind:"curse",x,y,r,t:.92,duration:.92,dmg:25+Math.min(22,tier*3)});
    curse(p.x,p.y,57+Math.min(13,tier*2));
    if(tier>0){const offset=(tier%2?1:-1)*72;curse(p.x+dy/len*offset,p.y-dx/len*offset,43);}
    const a=Math.atan2(dy,dx),spread=Math.min(4,2+Math.floor((tier+1)/2)),speed=115+Math.min(58,tier*9);
    for(let j=-spread;j<=spread;j++){const dir=a+j*.24;this.hostile.push({x:e.x,y:e.y,vx:Math.cos(dir)*speed,vy:Math.sin(dir)*speed,ttl:3.8});}
   }
   const weave=e.type==="wisp"?Math.sin(this.time*2.3+e.seed)*8:0,v=e.cast>0?0:e.speed;
   e.x+=(dx/len*v-dy/len*weave+e.kx)*dt;e.y+=(dy/len*v+dx/len*weave+e.ky)*dt;e.kx*=Math.exp(-9*dt);e.ky*=Math.exp(-9*dt);
   if(len<e.r+10){this.damage(foes[e.type].touch+Math.min(13,this.bosses*2));e.x-=dx/len*10*dt;e.y-=dy/len*10*dt;}
  }
  if(this.state!=="play")return;this.weapons(dt);
  for(const s of this.shots){
   const x=s.x,y=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;s.ttl-=dt;
   for(const e of this.enemies){
    if(e.dead||s.hits.has(e.id))continue;
    const dx=s.x-x,dy=s.y-y,k=cap(((e.x-x)*dx+(e.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
    if(Math.hypot(x+k*dx-e.x,y+k*dy-e.y)>e.r+4)continue;
    s.hits.add(e.id);this.hurt(e,s.dmg,56,{x,y});this.spark(e.x,e.y,"#ffdda2",2);
    if(--s.pierce<=0){s.ttl=0;break;}
   }
  }
  this.shots=this.shots.filter(s=>s.ttl>0);
  for(const m of this.marks){m.t-=dt;if(m.t>0)continue;
   if(m.kind==="fire"){this.addFX("burst",m.x,m.y,{color:"#ffb36a",radius:m.r,life:.38});this.spark(m.x,m.y,"#ff965e",10);this.event("fire");for(const e of this.enemies)if(!e.dead&&distance(m,e)<m.r+e.r)this.hurt(e,m.dmg,78,m);}
   else if(this.boss){this.addFX("burst",m.x,m.y,{color:"#ee6d99",radius:m.r,life:.45});if(distance(m,p)<m.r+6)this.damage(m.dmg);}
  }
  this.marks=this.marks.filter(m=>m.t>0);
  for(const orb of this.hostile){orb.x+=orb.vx*dt;orb.y+=orb.vy*dt;orb.ttl-=dt;if(distance(orb,p)<15){this.damage(12);orb.ttl=0;}}
  this.hostile=this.hostile.filter(o=>o.ttl>0);
  if(this.state!=="play")return;
  const reach=76+34*this.build.pull;
  for(const d of this.drops){
   const dx=p.x-d.x,dy=p.y-d.y,len=Math.hypot(dx,dy);
   if(len<reach)d.drawn=true;
   if(d.drawn){const step=Math.min(len,(185+200*Math.min(1,len/95))*dt);d.x+=dx/(len||1)*step;d.y+=dy/(len||1)*step;
    if(len-step<12){d.gone=true;if(d.kind==="hp"){p.hp=Math.min(p.maxHp,p.hp+d.value);this.addFX("digit",p.x,p.y-26,{value:"+"+d.value,color:"#9ef3b3",life:.65});}else this.xp+=d.value;this.event("pickup");}
   }
  }
  this.drops=this.drops.filter(d=>!d.gone);
  for(const f of this.effects){f.age+=dt;if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt;}}
  this.effects=this.effects.filter(f=>f.age<f.life);
  if(!this.passed30&&this.state==="play"&&this.p.hp>0&&this.time>=passTimeSeconds){
   this.passed30=true;this.state="passed";this.event("milestone");return;
  }
  this.checkLevel();
 }
}

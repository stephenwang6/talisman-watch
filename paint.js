"use strict";
function artIcon(id){
 const c=document.createElement("canvas");c.width=c.height=32;const g=c.getContext("2d");
 const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
 const line=(x,y,u,v,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();};
 if(id==="sword"){poly([[5,26],[7,20],[23,4],[28,2],[27,8],[11,24]],"#e7eff0");poly([[8,22],[26,4],[24,10],[11,25]],"#8acbc3");line(5,18,15,28,3,"#efc87c");line(6,25,3,29,3,"#a2604e");}
 else if(id==="fire"||id==="nova"){g.save();g.translate(16,16);g.rotate(id==="fire"?.22:-.15);g.fillStyle=id==="fire"?"#ffd78b":"#e8e9b1";g.fillRect(-8,-13,16,26);g.strokeStyle=id==="fire"?"#af503b":"#4e8e77";g.lineWidth=2;g.strokeRect(-6,-11,12,22);for(const [x,y,u,v] of [[-3,-5,3,-5],[0,-8,0,7],[-3,-2,3,2],[3,-2,-4,4],[-3,7,4,5]])line(x,y,u,v,1.7,g.strokeStyle);g.restore();}
 else if(id==="orbit"){poly([[26,3],[23,13],[29,11],[23,21],[12,26],[3,22],[11,20],[15,14],[15,9]],"#90e6cc");poly([[24,5],[19,17],[10,22],[17,14]],"#eff8d5");poly([[4,22],[14,23],[10,29]],"#d5b67c");}
 else if(id==="storm"){poly([[20,1],[6,18],[14,18],[10,31],[28,11],[20,11],[24,1]],"#bd95ff");poly([[21,3],[11,16],[18,15],[15,24],[23,13],[17,13]],"#efe2ff");}
 else if(id==="pull"){poly([[16,1],[26,11],[22,24],[13,31],[5,19],[7,9]],"#55bcad");poly([[16,3],[17,14],[7,18],[10,10]],"#c4f4ce");poly([[17,14],[23,12],[14,28]],"#79e7bd");}
 else if(id==="speed"){poly([[12,4],[24,6],[20,17],[27,18],[26,23],[17,25],[5,26],[3,21],[12,16]],"#8ac9dc");line(9,19,18,20,2,"#f6d89d");}
 else if(id==="heart"||id==="restore"){poly([[12,3],[20,3],[19,11],[24,15],[25,25],[20,29],[11,29],[7,24],[8,16],[13,11]],"#db686d");g.fillStyle="#ffe0a2";g.fillRect(11,4,10,4);g.fillRect(13,17,6,6);}
 else{g.strokeStyle="#e3c784";g.lineWidth=3;g.beginPath();g.arc(16,16,11,0,TAU);g.stroke();poly([[16,5],[21,16],[16,26],[11,16]],"#ffe3a0");}
 return c.toDataURL();
}
class NightView{
 constructor(canvas,game,images){this.c=canvas;this.ctx=canvas.getContext("2d",{alpha:false});this.g=game;this.a=images;this.fixed=[["gate",0,-154,129],["lantern",-119,-134,58],["lantern",119,-134,58],["maple",-286,-104,155],["lion",231,-99,80],["lantern",-160,131,60],["maple",286,181,166],["lantern",160,131,60],["lion",-285,193,64]];this.resize();}
 resize(){
  const w=this.c.clientWidth,h=this.c.clientHeight,d=Math.min(devicePixelRatio||1,1.6);
  this.d=d;this.c.width=Math.round(w*d);this.c.height=Math.round(h*d);this.width=w;this.height=h;this.s=cap(Math.min(w/845,h/588),.75,1.6);
  this.g.w=w/this.s;this.g.h=h/this.s;
 }
 ellipse(x,y,rx,ry,color){const c=this.ctx;c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill();}
 ring(x,y,r,col,width=1,flat=1){const c=this.ctx;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.ellipse(x,y,Math.max(.1,r),Math.max(.1,r*flat),0,0,TAU);c.stroke();}
 glow(x,y,r,tint){const c=this.ctx,gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,tint);gr.addColorStop(1,"transparent");c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r);}
 line(x,y,u,v,col,w){const c=this.ctx;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();}
 terrain(left,top){
  const c=this.ctx,g=this.g,size=392;
  for(let j=Math.floor(top/size);j<=(top+g.h)/size;j++)for(let i=Math.floor(left/size);i<=(left+g.w)/size;i++){
   c.save();c.translate(i*size+(i&1?size:0),j*size+(j&1?size:0));c.scale(i&1?-1:1,j&1?-1:1);c.drawImage(this.a.court,0,0,size+.4,size+.4);c.restore();
  }
  c.fillStyle="#18292e44";c.fillRect(left-9,top-9,g.w+18,g.h+18);
  if(Math.abs(g.p.x)<g.w/2+150&&Math.abs(g.p.y)<g.h/2+150){
   c.save();c.scale(1,.76);this.ellipse(0,0,119,119,"#19272564");
   [65,97,108,116].forEach((r,i)=>this.ring(0,0,r,i===2?"#c6b47c78":"#bca97358",i===1?2.5:1.1));
   for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);
    for(let j=0;j<3;j++){const y=-94+j*5;if((i>>(j%3))&1){this.line(-11,y,-2,y,"#c8af7480",2.5);this.line(2,y,11,y,"#c8af7480",2.5);}else this.line(-11,y,11,y,"#c8af7480",2.5);}c.restore();}
   c.fillStyle="#b59b6845";c.font='52px "KaiTi","SimSun",serif';c.textAlign="center";c.fillText("敕",0,15);c.restore();
  }
 }
 props(left,top){
  const g=this.g,list=[],add=(name,x,y,h)=>{if(x>left-180&&x<left+g.w+180&&y>top-10&&y<top+g.h+190)list.push({name,x,y,h});};
  this.fixed.forEach(v=>add(...v));const size=262;
  for(let j=Math.floor((top-120)/size);j<=Math.ceil((top+g.h+170)/size);j++)for(let i=Math.floor((left-130)/size);i<=Math.ceil((left+g.w+130)/size);i++){
   const n=seededValue(i,j),x=(i+.18+seededValue(i+117,j)*.57)*size,y=(j+.22+seededValue(i,j+57)*.57)*size;
   if((Math.abs(x)<370&&Math.abs(y)<265)||n<.3)continue;
   const name=n<.56?"lantern":n<.82?"maple":n<.94?"lion":"gate",h={lantern:57,maple:138,lion:69,gate:111}[name]*(.9+seededValue(i+44,j)*.25);add(name,x,y,h);
  }return list;
 }
 prop(o){
  const c=this.ctx,img=this.a[o.name],w=o.h*img.width/img.height;
  this.ellipse(o.x,o.y-2,w*.45,o.h*.07,"#06131c74");
  const overlap=Math.abs(o.x-this.g.p.x)<w*.58&&this.g.p.y+12<o.y&&this.g.p.y>o.y-o.h-15;
  c.globalAlpha=overlap?.47:.91;
  c.drawImage(img,Math.round(o.x-w/2),Math.round(o.y-o.h),w,o.h);c.globalAlpha=1;
  if(o.name==="lantern"){this.glow(o.x,o.y-o.h*.47,33,"#f9be583d");this.glow(o.x,o.y,47,"#e4aa4933");}
 }
 sprite(id,x,y,h,face=1,bob=0,flash=false,lean=0){
  const c=this.ctx,img=this.a[id],w=h*img.width/img.height;c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);c.rotate(lean);if(flash)c.filter="brightness(1.75)";
  c.drawImage(img,-w*.5,-h*.70-bob,w,h);c.restore();
 }
 actor(e){
  const g=this.g,c=this.ctx;
  if(e===g.p){
   const p=e;this.ellipse(p.x,p.y+10,18,6,"#08121bd0");this.ring(p.x,p.y+10,20,"#b2e8bb8a",1,.38);
   if(p.immune>0)this.ring(p.x,p.y-5,23,"#edecb296",1.8);
   this.sprite(g.hero,p.x,p.y,61,p.facing,Math.abs(Math.sin(p.walk))*2,p.immune>0&&Math.floor(p.immune*12)%2===1,.027*Math.sin(p.walk));
   return;
  }
  const s=foes[e.type],anim=g.time*(e.type==="zombie"?5:7.2)+e.seed,bob=e.type==="wisp"?5+Math.sin(anim*.55)*2.5:Math.max(0,Math.sin(anim))*(e.type==="zombie"?5:2.2);
  this.ellipse(e.x,e.y+s.h*.22,e.r*1.12,e.r*.36,"#08121b9e");
  if(e.type==="boss")this.ring(e.x,e.y+12,e.r*1.35,"#eb6e747e",2,.38);
  this.sprite(e.type,e.x,e.y,s.h,e.x>g.p.x?-1:1,bob,e.hit>0,.038*Math.sin(anim));
  if((e.type==="general"||e.type==="boss")&&e.hp<e.maxHp){const w=e.r*2;c.fillStyle="#0d131c";c.fillRect(e.x-w/2,e.y-s.h*.77,w,3);c.fillStyle=e.type==="boss"?"#f18b76":"#ecbb76";c.fillRect(e.x-w/2,e.y-s.h*.77,w*e.hp/e.maxHp,3);}
 }
 gem(d){
  const c=this.ctx,y=d.y+Math.sin(this.g.time*3+d.seed)*1.3;
  if(d.kind==="hp"){c.fillStyle="#3b222d";c.fillRect(d.x-5,y-6,10,13);c.fillStyle="#e78182";c.fillRect(d.x-4,y-2,8,7);c.fillStyle="#e3c68e";c.fillRect(d.x-3,y-8,6,3);return;}
  const v=d.value>=5?6:d.value>=2?4.7:3.8;this.ellipse(d.x,d.y+3,5,2,"#0619247f");
  c.fillStyle=d.value>=5?"#f3c56f":"#44bfaa";c.beginPath();c.moveTo(d.x,y-v*1.45);c.lineTo(d.x+v,y-1);c.lineTo(d.x,y+v);c.lineTo(d.x-v,y-1);c.closePath();c.fill();
  c.fillStyle=d.value>=5?"#fff4bf":"#b6ffe1";c.beginPath();c.moveTo(d.x,y-v*1.45);c.lineTo(d.x,y+1);c.lineTo(d.x-v,y-1);c.fill();
 }
 sword(x,y,a,orbit=false){
  const c=this.ctx;c.save();c.translate(x,y);c.rotate(a);
  if(orbit){
   c.fillStyle="#c8ffdb";c.beginPath();c.moveTo(14,-1);c.quadraticCurveTo(0,12,-13,5);c.quadraticCurveTo(2,5,8,-9);c.closePath();c.fill();this.line(-5,5,8,-3,"#52bea6",2);
  }else{
   this.line(-32,0,0,0,"#f9cd694b",3);c.fillStyle="#fff2c6";c.beginPath();c.moveTo(11,0);c.lineTo(-4,-2.6);c.lineTo(-10,0);c.lineTo(-4,2.6);c.fill();this.line(-7,-4,-7,4,"#dfad5b",2);this.line(-8,0,-13,0,"#ab6644",2.5);
  }c.restore();
 }
 effect(f){
  const c=this.ctx,k=f.age/f.life;c.save();c.globalAlpha=Math.max(0,1-k);
  if(f.type==="spark"){c.fillStyle=f.color;c.fillRect(f.x,f.y,2.7*(1-k)+.6,2.7*(1-k)+.6);}
  else if(f.type==="digit"){c.textAlign="center";c.font="bold 13px Consolas,monospace";c.lineWidth=2.5;c.strokeStyle="#19232c";c.strokeText(f.value,f.x,f.y-k*25);c.fillStyle=f.color;c.fillText(f.value,f.x,f.y-k*25);}
  else if(f.type==="bolt"){for(let i=1;i<f.points.length;i++){const a=f.points[i-1],b=f.points[i];let x=a.x,y=a.y;for(let j=1;j<=5;j++){const t=j/5,n=j===5?0:Math.sin(i*5+j*8+Math.floor(k*3))*7,xx=a.x+(b.x-a.x)*t+n,yy=a.y+(b.y-a.y)*t-n;this.line(x,y,xx,yy,"#aa82e488",4);this.line(x,y,xx,yy,"#ece0ff",1.5);x=xx;y=yy;}}}
  else{const r=f.radius*(1-(1-k)**2);this.ring(f.x,f.y,r,f.color,f.type==="nova"?3:2);this.ring(f.x,f.y,Math.max(1,r-6),f.color,1);if(f.type==="burst")this.glow(f.x,f.y,Math.max(1,r),f.color+"91");}
  c.restore();
 }
 draw(joy){
  const c=this.ctx,g=this.g,p=g.p;const left=p.x-g.w/2,top=p.y-g.h/2;
  const jx=g.shake*Math.sin(g.time*140),jy=g.shake*Math.cos(g.time*127);
  c.setTransform(this.d*this.s,0,0,this.d*this.s,(-left+jx)*this.d*this.s,(-top+jy)*this.d*this.s);c.imageSmoothingEnabled=false;
  this.terrain(left,top);const props=this.props(left,top);
  for(const d of g.drops)if(Math.abs(d.x-p.x)<g.w*.53&&Math.abs(d.y-p.y)<g.h*.55)this.gem(d);
  for(const m of g.marks){const col=m.kind==="fire"?"#e4a351":"#f66f98",t=1-m.t/m.duration;this.ellipse(m.x,m.y,m.r,m.r,col+"24");this.ring(m.x,m.y,m.r,col+"ab",1.5);this.ring(m.x,m.y,m.r*t,col,2.4);}
  const list=props.map(o=>({y:o.y,prop:o}));list.push({y:p.y+10,actor:p});for(const e of g.enemies)if(!e.dead&&Math.abs(e.x-p.x)<g.w/2+65&&Math.abs(e.y-p.y)<g.h/2+85)list.push({y:e.y+e.r*.5,actor:e});
  list.sort((a,b)=>a.y-b.y);for(const o of list){if(o.prop)this.prop(o.prop);else this.actor(o.actor);}
  for(const s of g.shots)this.sword(s.x,s.y,s.angle);
  if(g.build.orbit){this.ring(p.x,p.y,59+g.build.orbit*3,"#80debc49",1);for(const b of g.blades())this.sword(b.x,b.y,b.a+1.2,true);}
  for(const o of g.hostile){this.glow(o.x,o.y,13,"#ff548e9e");this.ellipse(o.x,o.y,4.5,4.5,"#ffe1dc");}
  if(g.destination){this.ring(g.destination.x,g.destination.y,9,"#b2e8bb",1.4);this.ellipse(g.destination.x,g.destination.y,2.2,2.2,"#d8f5dc");}
  for(const f of g.effects)this.effect(f);
  c.setTransform(this.d,0,0,this.d,0,0);
  for(let i=0;i<19;i++){const x=(seededValue(i,2)*this.width+g.time*(5+i%3))%(this.width+20),y=(seededValue(i,9)*this.height+g.time*(6+i%5))%(this.height+20);c.fillStyle=i%3?"#efbc864a":"#afc9d23d";c.fillRect(x,y,2+i%3,1.6);}
  const v=c.createRadialGradient(this.width*.5,this.height*.5,Math.min(this.width,this.height)*.28,this.width*.5,this.height*.5,Math.hypot(this.width,this.height)*.56);v.addColorStop(0,"transparent");v.addColorStop(1,g.flash>0?"#90334b68":"#07102070");c.fillStyle=v;c.fillRect(0,0,this.width,this.height);
  if(joy){this.ellipse(joy.x,joy.y,39,39,"#101e2a74");this.ring(joy.x,joy.y,39,"#e5d5b995",1.4);this.ellipse(joy.x+joy.dx*27,joy.y+joy.dy*27,15,15,"#e5d7b9a8");}
 }
}

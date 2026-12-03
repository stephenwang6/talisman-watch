"use strict";
const TAU=Math.PI*2;
const cap=(value,lo,hi)=>Math.min(hi,Math.max(lo,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const formatTime=s=>Math.floor(s/60).toString().padStart(2,"0")+":"+Math.floor(s%60).toString().padStart(2,"0");
const gear={
 sword:{limit:6,kind:"weapon",color:"#f3d798",info:rank=>{
  const count=1+Math.floor(rank/2);
  return tr("swordInfo",{damage:12+4*rank,count,s:count===1?"":"s"});
 }},
 fire:{limit:5,kind:"weapon",color:"#ffa177",info:rank=>tr("fireInfo",{radius:53+8*rank,damage:21+rank*8})},
 orbit:{limit:5,kind:"weapon",color:"#86eacb",info:rank=>tr("orbitInfo",{count:1+Math.ceil(rank/2),damage:8+4*rank})},
 storm:{limit:5,kind:"weapon",color:"#ccacff",info:rank=>tr("stormInfo",{count:2+rank,damage:13+5*rank})},
 pull:{limit:4,kind:"passive",color:"#8be7cd",info:rank=>tr("pullInfo",{radius:76+rank*34})},
 speed:{limit:4,kind:"passive",color:"#99d3ed",info:rank=>tr("speedInfo",{percent:rank*12})},
 heart:{limit:4,kind:"passive",color:"#f59f9a",info:()=>tr("heartInfo")},
 focus:{limit:4,kind:"passive",color:"#efd18f",info:rank=>tr("focusInfo",{percent:rank*8})}
};
const foes={
 wisp:{hp:10,speed:38,touch:8,r:11,h:30,xp:1},
 zombie:{hp:23,speed:32,touch:11,r:14,h:45,xp:2},
 fox:{hp:16,speed:76,touch:8,r:12,h:36,xp:2},
 general:{hp:165,speed:39,touch:17,r:22,h:69,xp:12},
 boss:{hp:1660,speed:59,touch:22,r:34,h:104,xp:0}
};
function shuffle(items){for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
function upgradeOptions(build){
 const allowed=Object.keys(gear).filter(id=>build[id]<gear[id].limit);
 if(!allowed.length)return ["restore"];
 const random=shuffle([...allowed]);
 const weapon=random.find(id=>gear[id].kind==="weapon");
 const list=weapon?[weapon]:[];
 const newWeapon=random.find(id=>gear[id].kind==="weapon"&&build[id]===0&&!list.includes(id));
 if(newWeapon)list.push(newWeapon);
 for(const id of random){if(list.length===3)break;if(!list.includes(id))list.push(id);}
 return shuffle(list);
}
function seededValue(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}

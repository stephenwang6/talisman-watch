"use strict";
const el=id=>document.getElementById(id);
const names=["ranger","keeper","rangerFace","keeperFace","wisp","zombie","fox","general","boss","court","lantern","maple","gate","lion"];
const icons=Object.fromEntries([...Object.keys(gear),"nova","restore"].map(id=>[id,artIcon(id)]));
const canvas=el("field"),shade=el("shade"),dialog=el("dialog");
let game,view,joy=null,held=new Set(),lastFrame=0,uiTime=0,announcementTimer,stickId=null;
let announcementKey=null,announcementValues=null,loadFailed=false;
const hudLanguage=document.querySelector("nav [data-lang-toggle]");
const recordKey="talisman-endless-record";
let best={kills:0,time:0,seals:0};try{const record=JSON.parse(localStorage.getItem(recordKey)||"null");if(record&&Object.keys(best).every(k=>Number.isFinite(record[k])))best=record;}catch{}
let audioCtx=null,soundOn=false,lastNote={};
function tone(type){
 if(!soundOn||!audioCtx||audioCtx.state!=="running")return;
 const settings={sword:[520,210,.07,.018,"triangle"],slay:[160,70,.05,.026,"sine"],pickup:[790,1240,.085,.019,"sine"],level:[460,980,.31,.065,"sine"],upgrade:[650,940,.17,.045,"triangle"],fire:[128,42,.23,.07,"triangle"],storm:[520,82,.16,.04,"sawtooth"],nova:[350,48,.43,.085,"triangle"],hit:[120,63,.16,.07,"square"],boss:[112,65,.75,.085,"triangle"]};
 const s=settings[type];if(!s)return;const t=audioCtx.currentTime;if(t-(lastNote[type]??-2)<(type==="slay"?.11:.065))return;lastNote[type]=t;
 const osc=audioCtx.createOscillator(),v=audioCtx.createGain();osc.type=s[4];osc.frequency.setValueAtTime(s[0],t);osc.frequency.exponentialRampToValueAtTime(s[1],t+s[2]);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(s[3],t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+s[2]);osc.connect(v);v.connect(audioCtx.destination);osc.start(t);osc.stop(t+s[2]+.01);osc.onended=()=>{osc.disconnect();v.disconnect();};
}
function setAudioUI(){
 const button=el("audio");
 button.setAttribute("aria-pressed",String(soundOn));
 button.title=tr(soundOn?"soundOff":"soundOn");
 button.setAttribute("aria-label",button.title);
 el("soundwave").setAttribute("d",soundOn?"M16 8q4 4 0 8m3-11q7 7 0 14":"m17 9 5 6m0-6-5 6");
}
el("audio").onclick=async()=>{
 try{
  if(!audioCtx){const Audio=window.AudioContext||window.webkitAudioContext;audioCtx=new Audio();}
  await audioCtx.resume();soundOn=!soundOn;setAudioUI();if(soundOn)tone("pickup");
 }catch{announce("noAudio");}
};
function announce(key,values){
 announcementKey=key;announcementValues=values;
 el("announcement").textContent=tr(key,values);el("announcement").classList.add("show");clearTimeout(announcementTimer);
 announcementTimer=setTimeout(()=>{el("announcement").classList.remove("show");announcementKey=null;},key==="seal"?3000:1700);
}
function releaseInput(){held.clear();if(stickId!==null&&canvas.hasPointerCapture(stickId))canvas.releasePointerCapture(stickId);joy=null;stickId=null;if(game)game.destination=null;}
function setModalOpen(open){
 shade.hidden=!open;
 document.querySelector(".hud").inert=open;
 document.querySelector("footer").inert=open;
 el("pause").setAttribute("aria-label",tr(open?"menu":"pause"));
}
function modal(html){
 const keepLanguageFocus=dialog.contains(document.activeElement)&&document.activeElement.matches("[data-lang-toggle]");
 releaseInput();dialog.innerHTML=html;
 const switcher=hudLanguage.cloneNode(true);
 switcher.classList.add("dialog-language");dialog.appendChild(switcher);
 setModalOpen(true);
 const focusTarget=keepLanguageFocus?switcher:dialog.querySelector("button");
 requestAnimationFrame(()=>{if(!shade.hidden&&focusTarget.isConnected)focusTarget.focus({preventScroll:true});});
}
function clearModal(){setModalOpen(false);dialog.replaceChildren();lastFrame=performance.now();}
function equipment(){
 const equipped=Object.keys(gear).filter(id=>game.build[id]&&gear[id].kind==="weapon");
 el("equipment").innerHTML=equipped.map(id=>{
  const rank=game.build[id];
  const label=tr("rank",{name:tr(id),rank});
  return '<span class="slot" title="'+label+'" aria-label="'+label+'"><img alt="" src="'+icons[id]+'"><b>'+rank+'</b></span>';
 }).join("");
}
function hud(){
 const g=game;const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
 set(el("health"),Math.ceil(g.p.hp)+" / "+g.p.maxHp);el("hpbar").style.transform="scaleX("+g.p.hp/g.p.maxHp+")";el("xpbar").style.transform="scaleX("+Math.min(1,g.xp/g.need)+")";
 set(el("time"),formatTime(g.time));set(el("kills"),String(g.kills));set(el("level"),"Lv."+g.level);
 set(el("charge"),g.charge>=100?tr("ready"):Math.floor(g.charge)+"%");el("nova").disabled=g.charge<100||g.state!=="play";el("pause").disabled=!["play","pause"].includes(g.state);
 set(document.querySelector(".name strong"),tr(g.hero));
 const boss=g.boss,watch=g.bosses+1;el("bossbar").hidden=!boss;
 if(boss){el("bossbar").querySelector("i").style.transform="scaleX("+Math.max(0,boss.hp/boss.maxHp)+")";set(el("bossbar").querySelector("strong"),tr("boss",{watch}));}
 set(el("objective"),tr(boss?"bossObjective":"objective",{watch,time:formatTime(Math.ceil(Math.max(0,g.nextBoss-g.time)))}));
 el("hint").style.opacity=(g.moved&&g.time>2.2)||g.time>11?"0":"1";
}
function showChoices(){
 const cards=game.options.map((id,i)=>{
  const rank=(game.build[id]||0)+1;
  const detail=id==="restore"?tr("restoreInfo"):gear[id].info(rank);
  const label=id==="restore"?tr("recover"):rank===1?tr("newSkill"):tr("upgradeTo",{rank});
  return '<button class="choice" data-up="'+id+'"><small>'+(i+1)+'</small><img alt="" src="'+icons[id]+'"><strong>'+tr(id)+'</strong><span>'+detail+'</span><em>'+label+'</em></button>';
 }).join("");
 modal('<h1 id="dialog-title">'+tr("breakthrough")+'</h1><p class="lead">'+tr("choose",{level:game.level})+'</p><div class="choices">'+cards+'</div>');
}
function showPause(){
 modal('<h1 id="dialog-title">'+tr("paused")+'</h1><p class="lead">'+tr("pausedLead")+'</p><p class="instruction">'+tr("mouseHelp")+'<br>'+tr("touchHelp")+'</p><div class="actions"><button class="action" data-action="resume">'+tr("resume")+'</button><button class="action secondary" data-action="restart">'+tr("restart")+'</button></div>');
}
function pause(){
 if(!game)return;
 if(game.state==="pause"){game.state="play";clearModal();hud();return;}
 if(game.state!=="play")return;
 game.state="pause";showPause();hud();
}
function showMilestone(){
 modal('<h1 id="dialog-title">'+tr("passed")+'</h1><p class="lead">'+tr("passLead")+'</p><div class="recap"><span>'+tr("timeStat",{time:formatTime(game.time)})+'</span><span>'+tr("killStat",{kills:game.kills})+'</span><span>'+tr("sealsStat",{count:game.bosses})+'</span></div><div class="actions"><button class="action" data-action="continue-endless">'+tr("keepPlaying")+'</button></div>');
}
function showResult(){
 const time=tr("timeStat",{time:formatTime(game.time)});
 const kills=tr("killStat",{kills:game.kills});
 const level=tr("levelStat",{level:game.level});
 const seals=tr("sealsStat",{count:game.bosses});
 const passed=game.passed30?'<span>'+tr("completedChallenge")+'</span>':"";
 modal('<h1 id="dialog-title">'+tr("loss")+'</h1><p class="lead">'+tr("lossLead",{watch:game.bosses+1})+'</p><div class="recap"><span>'+time+'</span><span>'+kills+'</span><span>'+seals+'</span><span>'+level+'</span>'+passed+'</div><p class="instruction">'+tr("best",{seals:best.seals,time:formatTime(best.time)})+'</p><div class="actions"><button class="action" data-action="restart">'+tr("again")+'</button><button class="action secondary" data-action="change-hero">'+tr("changeHero")+'</button></div>');
}
function saveRecord(){
 best={kills:Math.max(best.kills,game.kills),time:Math.max(best.time,game.time),seals:Math.max(best.seals,game.bosses)};
 try{localStorage.setItem(recordKey,JSON.stringify(best));}catch{}
}
function showLoadError(){
 modal('<h1 id="dialog-title">'+tr("loadError")+'</h1><p class="lead">'+tr("loadHelp")+'</p><button class="action" data-action="reload">'+tr("reload")+'</button>');
}
function applyLanguage(){
 document.documentElement.lang=language==="zh"?"zh-CN":"en";
 document.title=tr("pageTitle");
 document.querySelector('meta[name="description"]').content=tr("description");
 document.querySelectorAll("[data-text]").forEach(node=>{node.textContent=tr(node.dataset.text);});
 document.querySelectorAll("[data-aria]").forEach(node=>{node.setAttribute("aria-label",tr(node.dataset.aria));});
 document.querySelectorAll("[data-tooltip]").forEach(node=>{
  node.title=tr(node.dataset.tooltip);node.setAttribute("aria-label",node.title);
 });
 // Display the destination in its own language so the switch is always recognizable.
 hudLanguage.title=language==="zh"?"Switch to English":"切换到中文";
 hudLanguage.setAttribute("aria-label",hudLanguage.title);
 el("pause").title=tr("pause")+" (P)";
 el("pause").setAttribute("aria-label",tr(shade.hidden?"pause":"menu"));
 el("hint").textContent=tr(matchMedia("(pointer:coarse)").matches?"touchHint":"mouseHint");
 el("charge").textContent=tr("ready");
 if(announcementKey)el("announcement").textContent=tr(announcementKey,announcementValues);
 setAudioUI();
 if(loadFailed){showLoadError();return;}
 if(!game)return;
 equipment();hud();
 if(game.state==="pick")showChoices();
 if(game.state==="pause")showPause();
 if(game.state==="lost")showResult();
 if(game.state==="passed")showMilestone();
}
function gameEvent(type,data){
 tone(type);if(type==="level"){hud();showChoices();}
 if(type==="upgrade"){clearModal();equipment();hud();}
 if(type==="end"){saveRecord();showResult();hud();}
 if(type==="milestone"){saveRecord();tone("level");showMilestone();hud();}
 if(type==="continue"){clearModal();hud();}
 if(type==="seal"){tone("level");announce("seal",{watch:game.bosses});hud();}
 if(type==="announce")announce(data);
}
function restart(hero=game.hero){releaseInput();game.reset(hero);clearModal();clearTimeout(announcementTimer);announcementKey=null;el("announcement").classList.remove("show");equipment();hud();}
dialog.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.up)game.grantUpgrade(b.dataset.up);else if(b.dataset.action==="continue-endless")game.continueEndless();else if(b.dataset.action==="resume")pause();else if(b.dataset.action==="restart")restart();else if(b.dataset.action==="change-hero"){game.state="select";clearModal();el("arena").hidden=true;openHeroSelection();}else if(b.dataset.action==="reload")location.reload();});
document.addEventListener("click",e=>{
 const switcher=e.target.closest("[data-lang-toggle]");
 if(!switcher)return;
 setLanguage(language==="zh"?"en":"zh");applyLanguage();
 if(e.detail>0&&switcher===hudLanguage)switcher.blur();
});
el("pause").onclick=pause;
const burstButton=el("nova");
function castBurst(){if(game?.nova())hud();}
burstButton.addEventListener("pointerup",event=>{
 if(event.pointerType==="touch"&&burstButton.contains(document.elementFromPoint(event.clientX,event.clientY))){event.preventDefault();castBurst();}
});
burstButton.onclick=event=>{if(event.pointerType!=="touch"&&!event.sourceCapabilities?.firesTouchEvents)castBurst();};
const arrows=["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD"];
document.addEventListener("keydown",e=>{
 if(!game||e.ctrlKey||e.altKey||e.metaKey)return;
 if(arrows.includes(e.code)){e.preventDefault();if(game.state==="play")held.add(e.code);return;}
 if(e.repeat)return;
 if(game.state==="pick"&&/^Digit[1-3]$/.test(e.code)){e.preventDefault();game.grantUpgrade(game.options[Number(e.code.slice(-1))-1]);return;}
 if(e.code==="Escape"||e.code==="KeyP"){e.preventDefault();pause();return;}
 if(e.code==="Space"&&game.state==="play"&&!e.target.closest("button")){e.preventDefault();if(game.nova())hud();}
});
document.addEventListener("keyup",e=>held.delete(e.code));
function loseFocus(){releaseInput();if(game?.state==="play")pause();}
window.addEventListener("blur",loseFocus);document.addEventListener("visibilitychange",()=>{if(document.hidden)loseFocus();});
// Mouse: click the ground to walk there (hold to keep following the cursor). Touch: floating joystick.
function walkTo(e){
 const r=canvas.getBoundingClientRect(),s=view.s;
 game.destination={x:game.p.x+(e.clientX-r.left-r.width/2)/s,y:game.p.y+(e.clientY-r.top-r.height/2)/s};
}
function drag(e){
 if(e.pointerId!==stickId)return;
 const r=canvas.getBoundingClientRect();
 if(joy){const dx=e.clientX-r.left-joy.x,dy=e.clientY-r.top-joy.y,l=Math.max(31,Math.hypot(dx,dy));joy.dx=dx/l;joy.dy=dy/l;}
 else walkTo(e);
}
canvas.addEventListener("pointerdown",e=>{
 if(!game||game.state!=="play"||stickId!==null)return;
 if(e.pointerType==="mouse"){
  if(e.button!==0&&e.button!==2)return;
  walkTo(e);game.addFX("ring",game.destination.x,game.destination.y,{radius:16,color:"#b2e8bb",life:.28});
 }else{
  if(e.button!==0)return;
  const r=canvas.getBoundingClientRect();joy={x:e.clientX-r.left,y:e.clientY-r.top,dx:0,dy:0};
 }
 stickId=e.pointerId;canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("pointermove",drag);for(const evt of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(evt,e=>{if(stickId===e.pointerId){stickId=null;joy=null;}});
function direction(){
 const x=Number(held.has("KeyD")||held.has("ArrowRight"))-Number(held.has("KeyA")||held.has("ArrowLeft"))+(joy?.dx||0);
 const y=Number(held.has("KeyS")||held.has("ArrowDown"))-Number(held.has("KeyW")||held.has("ArrowUp"))+(joy?.dy||0);return {x,y};
}
function frame(now){
 const dt=lastFrame?Math.min(.08,Math.max(0,(now-lastFrame)/1000)):0;lastFrame=now;
 if(game.state==="select"){requestAnimationFrame(frame);return;}
 if(game.state==="play"){const move=direction();let left=dt;while(left>.00001&&game.state==="play"){const step=Math.min(left,1/60);game.tick(step,move);left-=step;}}
 view.draw(joy);if(now-uiTime>70){hud();uiTime=now;}requestAnimationFrame(frame);
}
// Fetch the artwork while the player chooses. Create the simulation only after a choice.
const images={};
for(const name of names){
 const image=new Image();
 image.src=window.gameAssets?.[name]||"assets/"+name+".webp";
 images[name]=image;
}
const intro=el("language-intro"),introChoices=el("intro-choices");
const heroIntro=el("hero-intro"),heroButtons=[...heroIntro.querySelectorAll("[data-hero]")];
for(const node of intro.querySelectorAll("[data-intro-art]")){
 node.src=images[node.dataset.introArt].src;
}

for(const node of heroIntro.querySelectorAll("[data-hero-art]"))node.src=images[node.dataset.heroArt].src;
function openHeroSelection(){
 intro.hidden=true;heroIntro.hidden=false;el("intro-status").hidden=true;
 heroButtons.forEach(b=>b.disabled=false);el("back-language").disabled=false;heroButtons[0].focus({preventScroll:true});
}
introChoices.addEventListener("click",event=>{
 const button=event.target.closest("[data-start-language]");if(!button)return;
 setLanguage(button.dataset.startLanguage);applyLanguage();openHeroSelection();
});
el("back-language").onclick=()=>{heroIntro.hidden=true;intro.hidden=false;introChoices.querySelector('[data-start-language="'+language+'"]').focus({preventScroll:true});};
heroIntro.addEventListener("click",async event=>{
 const button=event.target.closest("[data-hero]");if(!button||button.disabled)return;
 const hero=button.dataset.hero;
 heroButtons.forEach(b=>b.disabled=true);el("back-language").disabled=true;
 el("intro-status").textContent=tr("loading");
 el("intro-status").hidden=false;
 try{
  await Promise.all(Object.values(images).map(image=>image.decode()));
  heroIntro.hidden=true;
  el("arena").hidden=false;
  el("portrait").src=images[hero+"Face"].src;el("novaicon").src=icons.nova;
  if(game){restart(hero);view.resize();}
  else{
   game=new NightGame(gameEvent,hero);view=new NightView(canvas,game,images);
   new ResizeObserver(()=>{if(!el("arena").hidden)view.resize();}).observe(canvas);
   equipment();hud();requestAnimationFrame(frame);
  }
  if(document.hidden)pause();
 }catch{
  heroIntro.hidden=true;el("arena").hidden=false;
  loadFailed=true;showLoadError();
 }
});

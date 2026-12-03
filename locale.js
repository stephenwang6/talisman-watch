"use strict";
const languageKey="talisman-night-language";
let language="zh";
try{if(localStorage.getItem(languageKey)==="en")language="en";}catch{}
const copy={
 loading:["正在进入庭院…","Entering the courtyard…"],
 title:["纸符守夜","Talisman Watch"],
 pageTitle:["纸符守夜 · 无尽夜巡","Talisman Watch · Endless Night"],
 description:["选择守夜人，迎战一轮轮厉鬼与鬼王。支持鼠标、键盘和触屏的无尽像素生存游戏。","Choose your warden and face an endless succession of hordes and kings. Play with a mouse, keyboard or touchscreen."],
 chooseHero:["选择守夜人","Choose your warden"],
 heroHint:["活满 30 分钟即可通过。等级越高，怪潮越密，新怪的血量越厚。","Survive for 30 minutes to pass. At higher levels, larger hordes arrive with more health."],
 ranger:["沈青岚","Shen Qinglan"],keeper:["陆丹朱","Lu Danzhu"],
 rangerRole:["男 · 青笠剑客","Male · Jade Swordsman"],keeperRole:["女 · 朱扇符师","Female · Scarlet Talismanist"],
 backLanguage:["重新选择语言","Back to languages"],changeHero:["更换守夜人","Change warden"],
 arena:["纸符守夜游戏场地","Talisman Watch arena"],
 field:["游戏画面。鼠标点击地面移动，或用 WASD / 方向键；空格镇魂，P 暂停。","Game field. Click to move, or use WASD or the arrow keys. Space for Spirit Burst, and P to pause."],
 xp:["升级进度","Experience toward the next level"],equipment:["当前法器","Equipped weapons"],
 elapsed:["守夜时长","Time survived"],kills:["斩妖数","Enemies defeated"],
 soundOn:["开启音效","Enable sound"],soundOff:["关闭音效","Mute sound"],noAudio:["当前浏览器无法播放音效","Sound is unavailable in this browser."],
 pause:["暂停","Pause"],menu:["游戏菜单","Game menu"],ready:["已就绪","Ready"],
 burst:["镇魂","Spirit Burst"],burstLabel:["释放镇魂，空格键","Cast Spirit Burst (Space)"],space:["空格","Space"],
 boss:["第 {watch} 更 · 烬角鬼王","Watch {watch} · Cinderhorn King"],objective:["第 {watch} 更 · 鬼王将至 {time}","Watch {watch} · King in {time}"],bossObjective:["第 {watch} 更 · 击败鬼王","Watch {watch} · Defeat the king"],
 seal:["第 {watch} 更 · 已封印鬼王！攻击 +8%","Watch {watch} sealed! Attack +8%"],
 wave:["百鬼来袭","A horde approaches"],generalSpawn:["鬼将现身","A ghost general appears"],bossSpawn:["烬角鬼王降临","The Cinderhorn King has arrived"],
 mouseHint:["鼠标点击地面移动 · 自动御剑","Click the ground to move · Auto-attack"],
 touchHint:["按住地面拖动移动 · 自动御剑","Drag to move · Auto-attack"],
 breakthrough:["灵力突破","Level up"],choose:["已至 {level} 级，择一术继续守夜。","You reached level {level}. Choose an upgrade."],
 newSkill:["习得新术","New ability"],upgradeTo:["提升至 {rank} 级","Upgrade to rank {rank}"],recover:["调息","Recovery"],
 rank:["{name} {rank} 级","{name} · Rank {rank}"],
 paused:["夜巡暂停","Game paused"],pausedLead:["敌潮与你的法器已暂停。","Your watch will resume where you left off."],
 mouseHelp:["鼠标点击地面移动（也可用 WASD 或方向键），空格释放镇魂。","Click the ground to move (or use WASD or the arrow keys). Press Space for Spirit Burst."],
 touchHelp:["触屏可按住地面拖动，点右下角施法。","On touchscreens, drag to move and tap Spirit Burst to cast."],
 resume:["继续夜巡","Resume"],restart:["重新开局","Restart"],
 passed:["通过","Challenge passed"],passLead:["你守满了 30 分钟。等级和法器已保留，可以继续无尽挑战。","You survived for 30 minutes. Continue the endless run with your level and equipment."],
 keepPlaying:["继续无尽","Continue endless run"],completedChallenge:["已通过 30 分钟挑战","30-minute challenge passed"],
 loss:["符火已熄","The talisman fades"],
 lossLead:["守夜人止步第 {watch} 更。","Your vigil ended on watch {watch}."],
 timeStat:["守夜 {time}","Time {time}"],killStat:["斩妖 {kills}","Kills {kills}"],levelStat:["修为 Lv.{level}","Level {level}"],
 sealsStat:["封印鬼王 {count}","Kings sealed {count}"],
 best:["本机纪录 · 最多封印 {seals} · 最长守夜 {time}","Device records · Most kings sealed {seals} · Longest vigil {time}"],again:["再守一夜","Play again"],
 loadError:["庭院载入中断","The courtyard could not load"],loadHelp:["重新载入游戏即可再试。","Reload the game to try again."],reload:["重新载入","Reload"],
 sword:["追魂剑","Soulseeker"],fire:["爆炎符","Flame Talisman"],orbit:["玄月刃","Moon Blades"],storm:["紫霄雷","Chain Lightning"],
 pull:["引玉诀","Jade Magnet"],speed:["踏风步","Windstep"],heart:["回春诀","Rejuvenation"],focus:["凝神诀","Focus"],restore:["回灵","Restore"],
 swordInfo:["每剑伤害 {damage}，每轮射出 {count} 剑。","Fire {count} sword{s} per volley for {damage} damage each."],
 fireInfo:["点燃敌群，在 {radius} 范围内造成 {damage} 点伤害。","Deal {damage} damage to all enemies within a radius of {radius}."],
 orbitInfo:["{count} 把月刃环绕护身，每次命中造成 {damage} 点伤害。","Orbit with {count} blades. Each hit deals {damage} damage."],
 stormInfo:["闪电最多连锁 {count} 个目标，每次造成 {damage} 点伤害。","Lightning strikes up to {count} targets for {damage} damage each."],
 pullInfo:["灵玉吸取半径提升至 {radius}。","Increase the jade pickup radius to {radius}."],
 speedInfo:["移动速度提高 {percent}%。","Increase movement speed by {percent}%."],
 heartInfo:["+20 生命上限，立即回复 35 点生命。","Gain 20 max HP and immediately heal 35 HP."],
 focusInfo:["飞剑、火符与落雷的冷却缩短 {percent}%。","Reduce sword, fire and lightning cooldowns by {percent}%."],
 restoreInfo:["立即回复 35 点生命。","Immediately heal 35 HP."]
};
function tr(key,values){
 const text=copy[key][language==="en"?1:0];
 return values?text.replace(/\{(\w+)\}/g,(_,n)=>values[n]):text;
}
function setLanguage(selected){
 language=selected;
 try{localStorage.setItem(languageKey,language);}catch{}
}


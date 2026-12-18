const crypto=require('crypto');
const { RPGCharacter,RPGItem,RPGInventory,RPGQuest,EconomyAccount,EconomyLedger,sequelize }=require('../data/models');
const ITEMS=[
 ['wood_sword','Wooden Sword','A basic starter weapon.','Common','weapon',3,0,3000],
 ['iron_sword','Iron Sword','A reliable blade.','Uncommon','weapon',8,0,1800],
 ['moonfang','Moonfang','A moonlit rare blade.','Rare','weapon',18,0,650],
 ['ember_staff','Ember Staff','A volatile staff that channels old fire.','Epic','weapon',30,0,160],
 ['starbreaker','Starbreaker','The featured legendary blade of the Starfall banner.','Legendary','weapon',40,0,60],
 ['voidpiercer','Voidpiercer','A standard legendary blade forged in the rift.','Legendary','weapon',38,0,30],
 ['dawnkeeper','Dawnkeeper','A standard legendary blade blessed by dawn.','Legendary','weapon',36,0,30],
 ['cloth_armor','Cloth Armor','Simple starter protection.','Common','armor',0,2,3000],
 ['iron_armor','Iron Armor','Reinforced protection.','Uncommon','armor',0,8,1500],
 ['astral_mail','Astral Mail','Armor woven from starlight.','Epic','armor',0,22,160],
 ['enhancement_stone','Enhancement Stone','A material used for future equipment upgrades.','Common','material',0,0,1200],
 ['rift_core','Rift Core','A condensed core recovered from rift enemies.','Rare','material',0,0,500],
 ['star_fragment','Star Fragment','A fragment of concentrated star energy.','Epic','material',0,0,180]
].map(([itemId,name,description,rarity,category,attack,defense,weight])=>({itemId,name,description,rarity,category,attack,defense,weight}));
const QUESTS=[{id:'adventure_1',name:'First Steps',description:'Complete 1 adventure',goal:1,reward:300},{id:'hunt_5',name:'Monster Hunter',description:'Win 5 battles',goal:5,reward:900},{id:'summon_3',name:'Call of Fortune',description:'Summon 3 times',goal:3,reward:500}];
const ENEMIES=[{name:'Mossling',hp:14,attack:7,xp:25,reward:90},{name:'Cave Wolf',hp:18,attack:11,xp:38,reward:140},{name:'Ash Golem',hp:25,attack:15,xp:55,reward:210},{name:'Rift Stalker',hp:35,attack:20,xp:80,reward:300}];
let seedPromise=null;
async function seed(){if(!seedPromise){seedPromise=(async()=>{for(const x of ITEMS)await RPGItem.findOrCreate({where:{itemId:x.itemId},defaults:x});})().catch(error=>{seedPromise=null;throw error;});}return seedPromise;}
async function char(id,tx){await RPGCharacter.findOrCreate({where:{userId:id},defaults:{userId:id},transaction:tx});return RPGCharacter.findByPk(id,{transaction:tx,lock:tx?tx.LOCK.UPDATE:undefined});}
async function lockAccount(id,tx){await EconomyAccount.findOrCreate({where:{userId:id},defaults:{userId:id,wallet:'0',bank:'0'},transaction:tx});const a=await EconomyAccount.findByPk(id,{transaction:tx,lock:tx.LOCK.UPDATE});if(!a)throw Error('Could not load economy account.');return a;}
async function wallet(id,amount,reason,tx){const a=await lockAccount(id,tx);a.wallet=(BigInt(a.wallet)+BigInt(amount)).toString();await a.save({transaction:tx});await EconomyLedger.create({userId:id,amount:String(amount),balanceType:'wallet',balanceAfter:a.wallet,type:'rpg_reward',reason},{transaction:tx});return a.wallet;}
function xpNeed(level){return 100+(level-1)*75;}
async function addXP(c,n){let xp=BigInt(c.xp)+BigInt(n),levels=0;while(xp>=BigInt(xpNeed(c.level))){xp-=BigInt(xpNeed(c.level));c.level++;c.maxHp+=8;c.hp=c.maxHp;c.attack+=2;c.defense++;levels++;}c.xp=xp.toString();return levels;}
async function progress(id,questId,n,tx){const q=QUESTS.find(x=>x.id===questId);if(!q)return;const [r]=await RPGQuest.findOrCreate({where:{userId:id,questId},defaults:{userId:id,questId},transaction:tx});if(!r.claimed){r.progress=Math.min(q.goal,r.progress+n);await r.save({transaction:tx});}}
function rollItem(){const total=ITEMS.reduce((s,x)=>s+x.weight,0);let n=crypto.randomInt(1,total+1);for(const x of ITEMS){n-=x.weight;if(n<=0)return x;}return ITEMS[0];}
async function grant(id,item,tx){const [r]=await RPGInventory.findOrCreate({where:{userId:id,itemId:item.itemId},defaults:{userId:id,itemId:item.itemId,quantity:0},transaction:tx});r.quantity++;await r.save({transaction:tx});}
async function adventure(id,options={}){return sequelize.transaction(async tx=>{const c=await char(id,tx),now=Date.now();if(!options.ignoreCooldown&&c.lastAdventureAt&&now-new Date(c.lastAdventureAt).getTime()<1800000)throw Error('Adventure cooldown active. Try again <t:'+Math.ceil((new Date(c.lastAdventureAt).getTime()+1800000)/1000)+':R>.');if(c.hp<=0)throw Error('Your character is exhausted. Use .battle rest.');const enemy=options.enemy||ENEMIES[c.level<3?0:c.level<7?1:c.level<12?2:3];const dealt=c.attack+crypto.randomInt(0,8),won=dealt>=enemy.hp;const damage=won?Math.max(1,Math.floor(enemy.attack/2)-c.defense):Math.max(1,enemy.attack*2-c.defense);c.hp=Math.max(0,c.hp-damage);c.lastAdventureAt=new Date(now);const levels=await addXP(c,won?enemy.xp:Math.floor(enemy.xp/3));await c.save({transaction:tx});const reward=won?enemy.reward:Math.floor(enemy.reward/4);const balance=await wallet(id,reward,won?'RPG victory':'RPG retreat',tx);await progress(id,'adventure_1',1,tx);if(won)await progress(id,'hunt_5',1,tx);let drop=null;if(won&&crypto.randomInt(1,101)<=28){drop=rollItem();await grant(id,drop,tx);}return{enemy,won,reward,xp:won?enemy.xp:Math.floor(enemy.xp/3),levels,hp:c.hp,maxHp:c.maxHp,balance,drop};});}
async function rest(id){return sequelize.transaction(async tx=>{const c=await char(id,tx);c.hp=c.maxHp;await c.save({transaction:tx});return c;});}
async function summonMany(id,count=1,options={}){
 const free=options.free===true;
 if(!Number.isInteger(count)||count<1||count>10)throw Error('You can summon between 1 and 10 times.');
 await seed();
 return sequelize.transaction(async tx=>{
  const c=await char(id,tx),a=await lockAccount(id,tx);
  const totalCost=BigInt(count)*250n;
  if(!free&&BigInt(a.wallet)<totalCost)throw Error('This summon costs K'+totalCost.toString()+'. You need enough Kredits for the full pull.');
  let balance=BigInt(a.wallet);
  const results=[];
  for(let i=0;i<count;i++){
   if(!free){
    balance-=250n;
    await EconomyLedger.create({userId:id,amount:'-250',balanceType:'wallet',balanceAfter:balance.toString(),type:'rpg_summon',reason:'RPG summon '+(i+1)+'/'+count},{transaction:tx});
   }
   c.pity++;
   const hardPity=c.pity>=50;
   let item,wonFeatured=false,lostFiftyFifty=false;
   if(hardPity){
    item=ITEMS.find(x=>x.itemId==='starbreaker');
    wonFeatured=true;
    c.guaranteedFeatured=false;
    c.pity=0;
   }else{
    item=rollItem();
    if(item.rarity==='Legendary'){
     if(c.guaranteedFeatured){
      item=ITEMS.find(x=>x.itemId==='starbreaker');
      wonFeatured=true;
      c.guaranteedFeatured=false;
     }else if(crypto.randomInt(0,2)===0){
      item=ITEMS.find(x=>x.itemId==='starbreaker');
      wonFeatured=true;
     }else{
      const standard=ITEMS.filter(x=>x.rarity==='Legendary'&&x.itemId!=='starbreaker');
      item=standard[crypto.randomInt(0,standard.length)];
      c.guaranteedFeatured=true;
      lostFiftyFifty=true;
     }
     c.pity=0;
    }
   }
   await grant(id,item,tx);
   results.push({item,pity:c.pity,hardPity,wonFeatured,lostFiftyFifty,guaranteedFeatured:c.guaranteedFeatured});
  }
  if(!free){a.wallet=balance.toString();await a.save({transaction:tx});}
  await c.save({transaction:tx});
  await progress(id,'summon_3',count,tx);
  return{items:results,pity:c.pity,guaranteedFeatured:c.guaranteedFeatured,totalCost:free?'0':totalCost.toString(),walletAfter:a.wallet,free};
 });
}
async function summon(id){const result=await summonMany(id,1);return result.items[0];}
async function collection(id){const rows=await RPGInventory.findAll({where:{userId:id}}),defs=await RPGItem.findAll({where:{itemId:rows.map(x=>x.itemId)}}),map=new Map(defs.map(x=>[x.itemId,x]));return rows.map(x=>({item:map.get(x.itemId),quantity:x.quantity,equipped:x.equipped})).filter(x=>x.item);}
async function equip(id,itemId){return sequelize.transaction(async tx=>{const c=await char(id,tx);const owned=await RPGInventory.findOne({where:{userId:id,itemId},transaction:tx,lock:tx.LOCK.UPDATE});if(!owned)throw Error('You do not own that item.');const item=await RPGItem.findByPk(itemId,{transaction:tx});if(!item||!['weapon','armor'].includes(item.category))throw Error('That item cannot be equipped.');const all=await RPGInventory.findAll({where:{userId:id},transaction:tx,lock:tx.LOCK.UPDATE});for(const x of all){const d=await RPGItem.findByPk(x.itemId,{transaction:tx});if(d&&d.category===item.category&&x.equipped){x.equipped=false;await x.save({transaction:tx});}}owned.equipped=true;await owned.save({transaction:tx});const eq=await RPGInventory.findAll({where:{userId:id,equipped:true},transaction:tx}),defs=await RPGItem.findAll({where:{itemId:eq.map(x=>x.itemId)},transaction:tx});c.attack=10+(c.level-1)*2+defs.reduce((s,x)=>s+x.attack,0);c.defense=5+c.level-1+defs.reduce((s,x)=>s+x.defense,0);await c.save({transaction:tx});return{item,character:c};});}
async function quests(id){const rows=await RPGQuest.findAll({where:{userId:id}}),map=new Map(rows.map(x=>[x.questId,x]));return QUESTS.map(q=>({...q,progress:map.get(q.id)?.progress||0,claimed:map.get(q.id)?.claimed||false}));}
async function claimQuest(id,questId){const q=QUESTS.find(x=>x.id===questId);if(!q)throw Error('Unknown quest ID.');return sequelize.transaction(async tx=>{await lockAccount(id,tx);const r=await RPGQuest.findOne({where:{userId:id,questId},transaction:tx,lock:tx.LOCK.UPDATE});if(!r||r.progress<q.goal||r.claimed)throw Error('Quest is not ready to claim.');r.claimed=true;await r.save({transaction:tx});const balance=await wallet(id,q.reward,'RPG quest: '+q.name,tx);return{reward:q.reward,balance};});}
async function status(id){return char(id);}
module.exports={seed,adventure,rest,summon,summonMany,collection,equip,quests,claimQuest,status};
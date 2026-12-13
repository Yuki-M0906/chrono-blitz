// v4.0.0 • ECLIPSE CITADEL. The arenas share one screen of world coordinates.
// All seven duels use StreetActor, the normal control, damage, grapple and recovery code.
class EclipseStage {
  static roster = [
    // sheet / name / subtitle / costume height / HP / accent / move deck / intro
    ['voss','IRON VOSS','白狼の鉄拳',231,1080,'#ff804b',['rush','quake','fist','rush','core'],'白い毛皮に傷をつけるなよ。お前の最後の仕事だ。'],
    ['maw','FURNACE MAW','蒼炎の獣',271,1240,'#52dfff',['core','quake','rush','fist','quake'],'炉心温度、測定限界を突破。青い炎が床を走る！'],
    ['oswald','IRON SHOGUN','白刃の大将軍',253,1330,'#ffca52',['fist','rush','core','quake','rush'],'二度目の果たし合いだ。今度こそ、我が名を刻んでやる！'],
    ['vesper','VESPER','翡翠の女王',263,1420,'#96fc62',['core','rush','quake','fist','core'],'脱皮した女王の猛毒が、培養槽のガラスを溶かしていく。'],
    ['warden','WARDEN MALAKOV','獄紫の処刑人',244,1530,'#e18aff',['quake','core','fist','rush','core'],'この島では、俺の判決がすべてだ。'],
    ['drake','CAPTAIN DRAKE','嵐を駆る亡霊',226,1620,'#62eeff',['rush','fist','core','rush','quake'],'上空一万メートルで、決着をつけておくべきだったな。'],
    ['krauss','OTTO KRAUSS','半機神クラウス',292,3150,'#ff853e',['core','fist','rush','quake','fist','core','rush'],'ルカ、ミーシャ。夜明けを待つ愚か者に、永遠の闇をくれてやれ。']
  ];
  static stage = {
    title:'ECLIPSE CITADEL', jp:'日蝕要塞を攻略し、クラウスと双子を倒せ。',boss:'krauss',bossName:'OTTO KRAUSS',music:400,
    areas:['LAST HARBOR','BLUE FOUNDRY','HALL OF BLADES','HIVE ZERO','PANOPTICON','TEMPEST DOCK','ECLIPSE THRONE'].map((name,i)=>({
      left:0,right:1280,name:'0'+(i+1)+'  /  '+name,
      jp:['メリディアン湾','灼熱の製錬炉','白刃の大広間','異形の培養槽','監視塔・最上階','空中ドック','日蝕の玉座'][i],
      waves:[i===6?['boss','bg_luka','bg_misha']:['boss']]
    }))
  };
  static arts = [
    ['鉄槌連打','地割れ三連','紅蓮の流星群','白狼二段突進'],
    ['溶岩の爪','蒼炎噴出','蒼炎の奔流','溶鉱突進'],
    ['三日月斬り','雷神招来','白刃五連','残影居合'],
    ['毒牙連撃','腐食の巣','翡翠の毒雨','殻破り突進'],
    ['断罪の拳','電磁監獄','紫電掃射','護送列車'],
    ['烈風旋脚','落雷旋回','乱気流','急降下・反転'],
    ['鉄腕粉砕','大地崩壊','日蝕光線','暴走機関']
  ];
  // Each second form opens with a unique two-part attack, once per gate.
  static awaken = [
    ['rush','白狼・轟天破','突進の反転と落下地点に注意'],
    ['core','蒼炎地獄','火柱から離れ、炎の軸を外せ'],
    ['rush','紅葉・十文字','斬撃をかわし、落雷を避けろ'],
    ['core','女王の雨','緑の着弾点を避けて移動'],
    ['quake','封鎖命令','紫電の切れ目に移動'],
    ['rush','暴風圏','突進が折り返す。横切る風に注意'],
    ['core','皆既日蝕','上下二段の光線を順にかわせ']
  ];
  constructor(s) {
    s.intro=0;
    this.music=0; this.rounds=[]; this.scene='story'; this.age=0;
    this.enter(s,0);
    EclipseAudio.start(sound,0);
  }
  enter(s,i) {
    s.area=i; s.wave=0; s.camera=0; s.locked=true; s.backWall=53; s.gate=W-54;
    s.timer=(i===6?240:120)*60; s.hudTarget=null; s.wait=0; s.shake=s.hitstop=0;
    s.bossPhase=1; s.bossPhaseBlend=s.bossPhaseFlash=0;
    s.combo=s.comboTime=0; s.twins=[]; s.twinVolley=[]; s.twinRound=0; s.twinNext=s.tick+75;
    s.twinCallUntil=0; s.enemies=[]; s.bossBeams=[]; s.bossHazards=[]; s.bossCraters=[];
    s.heroProjectiles=[]; s.bloodMarks=[]; s.items=[]; s.props=[]; s.particles=[]; s.popups=[];
    s.lostWeapons=[]; s.shockwaves=[]; s.hitSparks=[]; s.resetDashTap();
    this.bolts=[]; this.rays=[]; this.pulses=[]; this.flash=0; this.warn=null;
    this.startTick=s.tick; this.firstDown=false; this.gateAge=0; this.pairIndex=0;
    const p=s.player;
    p.settle();p.pose('IDLE');p.facing=1;p.x=206;p.y=545;p.airX=p.airY=0;
    p.queue=0;p.chain=0;p.throwLanding=false;p.brakeTicks=0;
    const [id,name,title,h,hp,color]=EclipseStage.roster[i];
    this.color=color;
    const e=this.leader=s.spawnEnemy('boss',i===6?828:932,i===6?538:540);
    Object.assign(e,{eclipseId:id,kind:'boss',label:name,scale:id==='krauss'?1:h/188,drawHeight:h,
      hp,maxHp:hp,hudHp:hp,damage:40+2*i,value:i===6?30000:6500+950*i,speed:[3.3,2.7,3.4,3.5,3.2,4,2.65][i],
      facing:-1,cooldown:20,moveIndex:0,recoveries:0,accent:color,role:'boss'});
    if(i===6){
      this.music=1;EclipseAudio.start(sound,1);e.pose('INTRO');
      for (const [who,x,y,tint] of [['luka',548,599,'#ff526c'],['misha',1086,478,'#79b9ff']]) {
        const a=s.spawnEnemy('bg_'+who,x,y);
        Object.assign(a,{eclipseId:who,kind:'boss',label:'Ω '+who.toUpperCase(),accent:tint,
          facing:-1,drawHeight:216,hp:940,maxHp:940,hudHp:940,damage:31,value:9400,
          speed:4.05,enraged:true,cooldown:18,role:'boss'});
      }
    }
    this.members=s.enemies.slice();
  }
  intro(s) {
    this.scene='intro';this.age=0;
    const id=this.leader.eclipseId;
    if (s.area===6) EclipseAudio.fx(sound,'roar');
    else if(VOICE_PROFILES[id]?.lines?.intro && ['voss','maw','vesper','warden'].includes(id))
      s.bossVoice(id,'intro');
    else sound.playCue('enraged');
  }
  cinema(s) {
    if(!this.scene) return false;
    s.tick++;this.age++;
    for(const a of [s.player,...s.enemies]) { a.animTick++; if(a.state==='INTRO')a.f++; }
    const skip=this.age>25 && STREET.press('Enter','Space');
    if(this.scene==='story' && (skip||this.age>=270)) this.intro(s);
    else if(this.scene==='gate'){
      if(this.age===33)this.enter(s,s.area+1);
      if(this.age>=68)this.intro(s);
    } else if(this.scene==='intro' && (skip||this.age>=(s.area===6?230:140))) {
      if(skip)fighterVoice.stopAll();
      this.scene='';this.age=0;this.startTick=s.tick;s.twinNext=s.tick+54;
      this.leader.pose('IDLE');input.just={};
    }
    return true;
  }
  // A defeated lieutenant never ends the stage. The exit does not consume time.
  afterFightTick(s) {
    if(s.result||s.finale)return;
    if(this.flash>0)this.flash--;
    const p=s.player;
    if(s.alive().length){
      this.effectsTick(s);
      if(s.area===6)this.duet(s);
      return;
    }
    if (s.area===6) {
      if(!s.rising&&!s.grapple) s.beginFinale(this.last || this.members.find(a=>!a.dead) || this.leader);
      return;
    }
    if(!this.firstDown){
      this.firstDown=true; this.clearDangers(s);
      this.rounds.push({boss:this.leader.eclipseId,frames:s.tick-this.startTick,hp:p.hp});
      this.flash=10;s.shake=12;s.hitstop=8;
      this.burst(s,this.leader.x,this.leader.y,this.color,236);
      if(VOICE_PROFILES[this.leader.eclipseId]?.lines?.defeat)s.bossVoice(this.leader.eclipseId,'defeat');
      else EclipseAudio.fx(sound,'death');
    }
    if(p.dead||s.rising||s.grapple||!this.leader.dead)return;
    if(s.locked){
      if(++s.wait<37)return;
      s.locked=false;s.wait=0;s.addScore(1200);
      sound.playCue('go');
      const drop=s.area===5?'steak':s.area%2?'ramen':'food';
      s.items.push({x:STREET.clamp(p.x+116,140,1100),y:p.y,type:drop,age:0});
      s.items.push({x:976,y:p.y>522?472:588,type:['bat','overdrive','katana','crowbar','overdrive','overdrive'][s.area],age:0});
    }
    this.gateAge++;
    if(this.gateAge>18 && p.x>=1130 && !p.z && !p.dead &&
      (STREET.ready(p)||p.state==='STREET_DASH') && (this.gateAge>85||input.keys.ArrowRight||input.keys.KeyD)) {
      this.scene='gate';this.age=0;s.resetDashTap();p.pose('IDLE');
      EclipseAudio.fx(sound,'gate');fighterVoice.stopAll();
    }
  }
  clearDangers(s) {
    this.bolts=[];this.rays=[];this.pulses=[];this.warn=null;
    s.twinVolley=[];s.bossBeams=[];s.bossHazards=[];s.twinCallUntil=0;
  }
  burst(s,x,y,color,radius) {
    s.effects(x,y-24,color,19);
    s.shockwaves.push({x,y,r:12,maxR:radius,age:0,maxAge:22,color});
  }
  // Two targets can go down in the same update. Use the live roster, not the selected HUD target.
  onDefeat(s,a) {
    if(a.eclipseKO)return;
    a.eclipseKO=true;this.last=a;
    if(s.area!==6||!s.alive().length)return;
    if(a===this.leader)EclipseAudio.fx(sound,'death');else fighterVoice.play(a.twin,'defeat',1,120);
    this.burst(s,a.x,a.y,a.accent,170);s.hitstop=Math.max(6,s.hitstop);
    if(!a.twin){this.rays=[];this.warn=null;}
    s.twinNext=s.tick+64;
    s.announce(a.label+'  DOWN',a.accent);
  }
  // The first wind-up shows a committed lane. A launcher can still interrupt it.
  ai(s,e) {
    const p=s.player;
    if(e.hp<=0||e.dead||p.dead||s.finale)return;
    if(e.twin) {
      if(e.state==='TWIN_WINDUP'||e.state==='TWIN_ATTACK')return s.twinAI(e);
      if(!STREET.ready(e))return;
      const flank=e.twin==='luka'?-1:1;
      const target=STREET.clamp(p.x+flank*(e.twin==='luka'?178:265),s.backWall+34,s.gate-34);
      return this.pursue(s,e,target,p.y+flank*41);
    }
    if(e.state==='ECLIPSE')return this.moveTick(s,e);
    e.returning=false;
    if(this.warn?.move)this.warn=null;
    if(!STREET.ready(e))return;
    const awaken=!e.enraged && e.hp<=e.maxHp*(s.area===6 ? .48 : .52);
    // After two trips to the floor, leave a visible, dodgeable way out of repeated launchers.
    const counter=e.counterReady && (s.area!==6 || e.enraged);
    if(awaken) {
      e.enraged=true;s.bossPhase=2;this.flash=10;s.shake=10;
      this.burst(s,e.x,e.y,e.accent,226);
      EclipseAudio.fx(sound,'phase');
      if(s.area===6)EclipseAudio.fx(sound,'roar');
    }
    const deck=EclipseStage.roster[s.area][6], gap=Math.abs(p.x-e.x);
    const [special,title,tip]=EclipseStage.awaken[s.area];
    let move=awaken?special:deck[e.moveIndex%deck.length];
    if(gap>335&&move==='fist')move='rush';
    const close=gap<(move==='fist'?180:move==='quake'?325:850);
    if(!awaken&&!counter&&(e.cooldown>0||!close)) {
      const sign=e.x>p.x?1:-1;
      return this.pursue(s,e,p.x+sign*(move==='rush'?288:move==='core'?318:122),p.y);
    }
    e.counterReady=false;e.ultimate=awaken;
    e.moveIndex++;e.facing=p.x<e.x?-1:1;e.darkMove=move;e.darkTime=0;e.moveHit=false;
    e.duration=(s.area===6?116:95)-(e.enraged?14:0)+(move==='core'?14:0);
    if(awaken)e.duration+=26;
    if(awaken||counter)e.invuln=Math.max(e.invuln,Math.ceil(.4*e.duration)+2);
    e.darkLane=STREET.clamp(p.y,STREET.top,STREET.bottom);e.darkX=p.x;e.pose('ECLIPSE');
    const idx=['fist','quake','core','rush'].indexOf(move);
    const advice=['背後へ回れ','赤い予兆から離れろ','光の帯をかわせ','突進の軸を外せ'];
    this.warn={move:true,title:awaken?'覚醒  /  '+title:(counter?'反撃  /  ':'')+EclipseStage.arts[s.area][idx],
      detail:awaken?tip:advice[idx],until:s.tick+Math.ceil(e.duration*.68)};
    sound.playSwing(true);
  }
  pursue(s,e,x,y) {
    const v=e.speed*(e.enraged?1.2:1);
    e.facing=s.player.x>=e.x?1:-1;
    const dx=STREET.clamp(x-e.x,-v,v),dy=STREET.clamp(y-e.y,-v*.63,v*.63);
    e.walkTo(s.enemyStep(e,dx,25),STREET.clamp(e.y+dy,STREET.top,STREET.bottom),Math.abs(x-e.x)>240);
  }
  duet(s) {
    if(s.player.dead||s.tick<s.twinNext)return;
    const live=s.twins.filter(a=>a.hp>0&&!a.dead);
    if(!live.length)return;
    const free=live.filter(a=>STREET.ready(a)&&!a.cooldown);
    if(!free.length||(free.length!==live.length&&s.tick-s.twinNext<42))return;
    const turn=this.pairIndex++%4;
    const names=['紅蒼挟撃','流星輪舞','双極十字閃','零距離挟撃'];
    s.twinCall=names[turn];s.twinCallUntil=s.tick+70;
    const two=free.length===2;
    for(const a of free){
      const mode=a.twin==='luka'?(turn%2?'tonfa':'spear'):(turn%2?'parasol':'rings');
      a.eclipseTurn=turn;
      s.beginTwinAttack(a,mode,(two?42:32)+(a.twin==='misha'?8:0),turn%2);
    }
    if(two&&turn===2)s.spawnTwinEclipseCross(s.player.x,s.player.y);
    if(turn===1&&this.leader.hp<=0)s.spawnBossLightningPillars(3,s.player.x,'#e98dff',31);
    s.twinNext=s.tick+(two?157:130)-(this.leader.hp<=0?12:0);
    fighterVoice.play(free[turn%free.length].twin,'combo',1,84);
  }
  moveTick(s,e) {
    const p=s.player,move=e.darkMove;
    const impact=Math.ceil(.4*e.duration),end=Math.floor(.68*e.duration);
    const f=e.f-impact, dir=e.facing, i=s.area;
    e.darkTime=Math.min(1,e.f/e.duration);
    if(f<0) {
      if(f<-17) e.y=STREET.clamp(e.y+STREET.clamp(e.darkLane-e.y,-3.3,3.3),STREET.top,STREET.bottom);
      if(f===-12)s.effects(e.x,e.y-112,e.accent,6);
      return;
    }
    if(!f) {
      s.shake=Math.max(s.shake,move==='quake'?14:7);
      EclipseAudio.fx(sound,move);this.attack(s,e,i);
    }
    if(e.f<=end){
      if(move==='rush') {
        const phase=f/(end-impact);
        const v=(i===5?27:i===6?22:23)*(0.48+Math.sin(Math.PI*phase)*.79);
        e.x=s.enemyStep(e,dir*v,32);
        if(f%3===0)s.effects(e.x-dir*52,e.y-12,e.accent,5);
      }
      if(move==='fist'&&f<7)e.x=s.enemyStep(e,dir*6,34);
      const dx=(p.x-e.x)*dir,dy=Math.abs(p.y-e.y);
      const strike=move==='fist'&&f<=10&&dx>-40&&dx<(i===6?217:193)&&dy<42;
      const dash=move==='rush'&&dx>-45&&dx<(i===6?158:118)&&dy<34;
      if((strike||dash)&&!e.moveHit&&p.z<106)
        this.connect(s,e,dir,e.damage+(i===6?12:0),dash?'charge':'boss');
    }
    // A return pass must telegraph again, even when a charge stopped against a wall.
    if(e.f>=e.duration) {
      if(move==='rush' && !e.returning && (i===5||e.enraged&&[0,2,6].includes(i))) {
        e.returning=true;e.facing=p.x>e.x?1:-1;e.darkLane=p.y;e.moveHit=false;
        e.darkTime=0;e.duration=76;e.pose('ECLIPSE');return;
      }
      e.returning=false;e.cooldown=e.ultimate?32:e.enraged?14:25;e.ultimate=false;e.pose('IDLE');
    }
  }
  connect(s,source,dir,damage,type='boss'){
    if(!s.player.dead&&s.hurt(s.player,damage,dir,true,type)){
      source.moveHit=true;s.hitstop=5;s.shake=11;sound.playHit('heavy');return true;
    }
    return false;
  }
  attack(s,e,i) {
    const d=e.facing,x=e.x,y=e.y,tx=e.darkX,ty=e.darkLane,col=e.accent,m=e.darkMove;
    const strong=e.enraged, dmg=e.damage-(i===6?7:4);
    if(e.ultimate&&!e.returning) {
      if(i===0)s.spawnBossMeteorBarrage(0,4,tx,ty,col,34);
      if(i===1) s.spawnBossQuakeTriple(x,y,d,33);
      if(i===2)s.spawnBossLightningPillars(4,tx,col,34);
      if(i===3)s.spawnBossGeysers(x,y,d,4,31);
      if(i===4)for(const off of [-40,0,40])s.spawnBossCrescentFan(x,y+off,d,1,28);
      if(i===5)s.spawnBossTsunami(ty,-d,33);
      if(i===6&&s.twins.some(a=>a.hp>0))s.twinNext=Math.min(s.twinNext,s.tick+5);
    }
    const bolt=(off,vy,v=11,delay=0,kind='spark')=>this.bolts.push({
      x:x+d*65,y:STREET.clamp(y+off,STREET.top+6,STREET.bottom-6),dir:d,vx:v*d,vy,
      age:-delay,col,damage:dmg,kind});
    const beam=(off,color,delay,len)=>this.rays.push({x:x+d*(i===6?69:61),
      y:STREET.clamp(y+off,STREET.top+10,STREET.bottom-10),dir:d,height:i===6?171:i===1?170:125,
      age:-delay,life:len,col:color,damage:i===6?64:46});
    if(m==='core'){
      if(i===0)s.spawnBossMeteorBarrage(0,strong?7:5,tx,ty,col,dmg);
      if(i===1){
        beam(0,col,0,25);s.spawnBossGeysers(x,y,d,strong?6:4,34);
      }
      if(i===2){
        s.spawnBossCrescentFan(x,y,d,5,dmg);
        if(strong)s.spawnBossLightningPillars(2,tx,col,32);
      }
      if(i===3){
        s.spawnBossMeteorBarrage(1,strong?7:5,tx,ty,col,dmg,true);
        for(let j=-1;j<=1;j++)bolt(18*j,j*1.5,9,0,'acid');
      }
      if(i===4)for(let j=0;j<(strong?7:5);j++)bolt(0,Math.sin(j*1.7)*1.8,13,j*5,'plasma');
      if(i===5){
        for(let j=-1;j<=1;j++)bolt(j*28,j*1.4,12,0,'wind');
        s.spawnBossLightningPillars(strong?4:2,tx,col,dmg);
      }
      if(i===6) {
        beam(0,col,0,27);
        if(strong)beam(y>535?-83:83,'#ff3755',29,17);
      }
    } else if(m==='quake'){
      const cx=STREET.clamp(x+d*84,50,W-50);
      this.burst(s,cx,y,col,268);s.addBossCrater(cx,y,.86);
      this.pulses.push({x:cx,y,col,age:0,damage:dmg+6});
      if(i===0||i===6) s.spawnBossQuakeTriple(cx,y,d,34);
      if(i===1)s.spawnBossGeysers(cx,y,d,6,dmg);
      if(i===2||i===5)s.spawnBossLightningPillars(strong?6:4,tx,col,dmg);
      if(i===3)s.spawnBossMeteorBarrage(1,4,tx,ty,col,dmg,true);
      if(i===4) {
        for(const dx of [-165,0,165])for(const dy of [-58,58])s.bossHazards.push({
          kind:'lightning',x:STREET.clamp(tx+dx,65,1215),y:STREET.clamp(ty+dy,451,618),
          age:-Math.abs(dx)/15,warn:34,active:13,end:60,r:51,damage:dmg,hit:false,color:col});
      }
      if(i===6&&strong)s.spawnBossMeteorBarrage(0,4,tx,ty,'#ffa638',34);
    } else if(m==='rush') {
      if(i===1||i===3)s.spawnBossMeteorBarrage(i===3?1:0,3,x,y,col,33,i===3);
      if(i===2||i===5)s.spawnBossCrescentFan(x,y,d,1,32);
      if(i===4||i===6)s.spawnBossLightningPillars(2,x,col,31);
    } else {
      if(i===2)s.spawnBossCrescentFan(x,y,d,3,34);
      else if(i===1)s.spawnBossGeysers(x,y,d,3,32);
      else if(i===6||i===0)s.spawnBossQuakeTriple(x,y,d,31);
      else bolt(0,0,14,4,i===3?'acid':i===4?'plasma':'wind');
    }
  }
  effectsTick(s){
    const p=s.player;
    for(const b of this.bolts){
      if(++b.age<0)continue;
      b.x+=b.vx;b.y+=b.vy;
      if(b.y<STREET.top||b.y>STREET.bottom)b.vy*=-1;
      if(!b.moveHit&&Math.abs(b.x-p.x)<39&&Math.abs(b.y-p.y)<22&&p.z<76)
        this.connect(s,b,b.dir,b.damage,b.kind==='acid'?'alienAcid':'twinRing');
    }
    for(const b of this.rays){
      if(++b.age<0)continue;
      if(b.age===1)sound.playHit('heavy');
      if(!b.moveHit&&(p.x-b.x)*b.dir>=-16&&Math.abs(b.y-p.y)<32&&p.z<118)
        this.connect(s,b,b.dir,b.damage);
    }
    for(const h of this.pulses){
      h.age++;
      const dist=Math.hypot(p.x-h.x,(p.y-h.y)*2.55);
      if(!h.moveHit&&Math.abs(dist-h.age*14)<33&&p.z<32)this.connect(s,h,p.x>h.x?1:-1,h.damage);
    }
    this.pulses=this.pulses.filter(h=>h.age<18);
    this.rays=this.rays.filter(h=>h.age<h.life);
    this.bolts=this.bolts.filter(b=>!b.moveHit&&b.age<135&&b.x>0&&b.x<W);
  }
  // Measured alpha bounds. The prone and airborne poses cross the nominal grid in several sheets.
  static cels = {
    voss: [
      [20,18,263,287],[347,14,184,291],[646,18,265,286],[995,14,159,291],
      [12,334,275,285],[326,371,257,249],[639,341,269,278],[949,378,296,241],
      [15,632,270,301],[316,746,287,187],[636,699,290,233],[957,645,282,288],
      [29,961,262,277],[315,984,286,211],[599,1158,328,80],[953,1032,285,206]
    ],
    maw: [
      [20,26,255,262],[380,27,182,261],[665,31,242,257],[1015,25,173,263],
      [10,346,284,256],[326,370,280,232],[632,342,295,259],[941,369,307,229],
      [35,632,251,299],[318,711,296,216],[632,684,297,240],[952,645,299,286],
      [13,976,290,260],[318,966,291,221],[600,1118,328,119],[951,1008,291,228]
    ],
    oswald: [
      [43,7,251,300],[396,7,162,301],[681,8,245,299],[1024,7,157,300],
      [23,325,269,295],[339,355,270,265],[627,327,302,292],[928,369,321,251],
      [33,629,262,307],[331,694,282,242],[635,667,294,267],[974,634,267,302],
      [10,963,295,279],[319,974,284,198],[622,1127,318,110],[976,1016,257,216]
    ],
    vesper: [
      [51,19,243,285],[369,19,183,283],[664,22,262,280],[999,18,180,282],
      [34,333,240,279],[339,338,254,274],[644,329,271,283],[944,341,310,271],
      [31,628,242,299],[331,676,279,249],[644,671,276,245],[952,641,286,290],
      [12,966,272,257],[318,966,281,194],[628,1114,305,109],[986,996,236,233]
    ],
    warden: [
      [20,22,270,283],[388,17,164,288],[663,25,253,280],[1008,16,164,289],
      [38,336,238,282],[341,368,256,250],[645,343,271,275],[953,369,300,249],
      [15,632,272,298],[321,732,288,198],[641,682,280,249],[956,634,283,296],
      [19,971,281,265],[342,981,247,209],[628,1141,301,91],[955,1033,277,198]
    ],
    drake: [
      [35,9,266,300],[373,9,167,300],[671,13,253,296],[1002,9,167,300],
      [34,335,247,278],[345,377,240,235],[646,340,262,272],[945,384,302,227],
      [36,630,245,301],[333,713,271,217],[637,672,275,258],[962,631,277,299],
      [12,970,282,264],[318,985,288,222],[610,1148,319,87],[959,1045,261,187]
    ]
  };
  static frame(a) {
    const f=a.f;
    if(a.dead||a.state==='KNOCKDOWN')return 14;
    switch(a.state){
      case 'WALK_F': {
        const step=Math.floor((a.gait||0)*a.speed/28)%4;
        return a.walkBack?(4-step)%4:step;
      }
      case 'HIT_AIR':return f<4?12:f<16||a.z>36?13:14;
      case 'HIT_STAND': case 'GRABBED': return 12;
      case 'WAKEUP':return f<3?14:f<10?15:5;
      case 'ECLIPSE': {
        const t=a.darkTime;
        if(t<.12||t>.89)return 5;
        if(t>.72)return a.darkMove==='quake'?15:5;
        if(a.darkMove==='quake')return t<.4?8:9;
        if(a.darkMove==='rush')return t<.4?5:10;
        if(a.darkMove==='core')return t<.4?6:11;
        return t<.4?6:7;
      }
      default:return 4;
    }
  }
  static body(a,c) {
    if(a.twin)return EclipseTwins.draw(a,c);
    if(a.eclipseId==='krauss')return Krauss.draw(a,c);
    const cells=this.cels[a.eclipseId],img=BeltArt.images.get('eclipse-'+a.eclipseId);
    if(!cells||!img)return false;
    const i=this.frame(a), [x,y,w,h]=cells[i];
    const ref=i<4?h:cells[4][3], k=a.drawHeight/ref;
    const floor=i===14?6:0;
    // Original walk frames include a trailing coat and some extended heels. Anchor on the pelvis.
    const walkPivot={voss:[.57,.62,.59,.59],maw:[.48,.47,.49,.48],oswald:[.5,.52,.5,.5],
      vesper:[.5,.55,.5,.56],warden:[.56,.58,.56,.58],drake:[.56,.6,.55,.6]};
    const centre=i<4?walkPivot[a.eclipseId][i]:i===7?.39:i===10?.54:.5;
    const lift=i===13?Math.min(28,a.z*.55):i===14?Math.min(54,a.z*1.45):0;
    c.save();c.scale(a.facing/a.scale,1/a.scale);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    if(a.flashTimer>0)c.filter='brightness(1.75)';
    else if(a.blueBurnTicks>0)c.filter='saturate(1.5) hue-rotate(190deg)';
    else if(a.burnTicks>0)c.filter='sepia(.85) saturate(2)';
    const pose=offset=>c.drawImage(img,x,y,w,h,-w*centre*k+offset,-h*k+floor-lift,w*k,h*k);
    if(i===10&&a.darkTime<.68){
      c.save();c.globalAlpha*=.15;pose(-106);c.globalAlpha*=1.8;pose(-52);c.restore();
    }
    pose(0);c.filter='none';
    if(a.enraged&&!a.dead&&!a.z&&i!==14){
      c.save();c.globalCompositeOperation='lighter';
      for(let j=0;j<11;j++){
        const u=((a.animTick+j*17)%52)/52;
        c.fillStyle=a.accent;c.globalAlpha=.78*Math.sin(u*Math.PI);
        c.fillRect((j%2?1:-1)*(64+Math.sin(j*7+u*4)*25),-u*176,2,4+u*7);
      }
      c.restore();
    }
    c.restore();return true;
  }
  static halo(c,x,y,r,col,alpha=.76){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col+'00');
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  background(s,c){
    const t=s.tick,i=s.area,scene=BeltArt.images.get('eclipse-scene-'+(i+1));
    c.save();c.fillStyle='#0c0f17';c.fillRect(0,0,W,720);
    // Calibrate the rear lip of every slab to y=410. Only the empty floor is foreshortened.
    if(scene){
      const h=Math.round(scene.height*[.605,.665,.63,.63,.64,.63,.66][i]);
      c.drawImage(scene,0,0,scene.width,h,0,0,W,411);
      c.drawImage(scene,0,h,scene.width,scene.height-h,0,410,W,232);
    }
    const g=c.createLinearGradient(0,180,0,640);
    g.addColorStop(0,'#0709130c');g.addColorStop(.65,'#07091350');g.addColorStop(1,'#07091320');
    c.fillStyle=g;c.fillRect(0,0,W,642);
    if(i===1){
      for(const x of [520,750,948]){
        EclipseStage.halo(c,x,345,115,'#ff7816',.3+.14*Math.sin(t*.12+x));
      }
    }
    if(i===0||i===5){
      const storm=t%251;
      if(storm<9||storm>15&&storm<19){
        c.fillStyle='#b5cfff30';c.fillRect(0,0,W,642);
        c.strokeStyle='#d6f6ff';c.lineWidth=2;c.beginPath();
        for(let j=0;j<10;j++)c.lineTo(800+Math.sin(j*17+Math.floor(t/250))*24+j*9,j*29);
        c.stroke();
      }
    }
    if(i===4){
      for(let j=0;j<2;j++){
        c.fillStyle='#ffe4b216';const x=j?1150:130;
        const dx=580+Math.sin(t*.021+j*2.3)*475;
        c.beginPath();c.moveTo(x,85);c.lineTo(dx+72,429);c.lineTo(dx-72,429);c.fill();
      }
    }
    if(i===6){
      c.save();c.translate(640,94);c.rotate(t*.003);c.globalCompositeOperation='lighter';
      for(let j=0;j<42;j++){
        c.rotate(Math.PI/21);c.fillStyle='#ffaf4031';c.beginPath();
        c.moveTo(83,-2);c.lineTo(121+29*Math.sin(j*12+t*.05),0);c.lineTo(83,2);c.fill();
      }
      c.restore();
    }
    const rain=i===0||i===5;
    for(let j=0;j<76;j++){
      const v=(j*17%11+6)*.12;
      const y=(j*97+((rain?6:i===2?1:-1)*t*v)%490+490)%490;
      const x=(j*227+Math.sin(t*.015+j)*29+t*(rain?-1.15:.24)+1280*1000)%1280;
      c.globalAlpha=(.25+.3*Math.sin(j*31+t*.024)**2)*(y>380?.55:1);
      c.strokeStyle=c.fillStyle=rain?'#c0deff':['','#ffb856','#f95033','#beff80','#ff6458','','#ffd680'][i];
      if(i===3){c.beginPath();c.arc(x,y,v*2,0,Math.PI*2);c.stroke();}
      else if(rain){c.beginPath();c.moveTo(x,y);c.lineTo(x-4,y+12*v);c.stroke();}
      else {c.save();c.translate(x,y);c.rotate(t*.04+j);c.fillRect(0,0,v*2,v*(i===2?6:3));c.restore();}
    }
    c.restore();
  }
  floor(s,c) {
    c.save();
    const e=this.leader,t=s.tick;
    if(e.state==='ECLIPSE'&&e.darkTime<.4&&e.hp>0) {
      if(e.invuln>0) {
        c.strokeStyle='#ffd080';c.lineWidth=3;c.beginPath();
        c.ellipse(e.x,e.y,89,19,0,0,Math.PI*2);c.stroke();
        c.setLineDash([16,11]);c.lineDashOffset=-t*3;c.beginPath();c.ellipse(e.x,e.y,97,24,0,0,Math.PI*2);c.stroke();c.setLineDash([]);
      }
      const m=e.darkMove,d=e.facing;
      const w=m==='fist'?228:m==='rush'?820:1240;
      const h=m==='rush'?34:m==='fist'?42:32;
      c.fillStyle='#ff3c522d';c.lineWidth=2;c.strokeStyle='#ff686b';
      if(m==='quake'){
        for(let k=0;k<2;k++){
          c.beginPath();const r=k?242:32+e.darkTime*512;
          c.ellipse(e.x+d*84,e.y,r,r/2.55,0,0,Math.PI*2);if(k)c.fill();c.stroke();
        }
      }else{
        c.fillRect(e.x,e.y-h,w*d,h*2);c.strokeRect(e.x,e.y-h,w*d,h*2);
        c.beginPath();
        for(let j=0;j<w-42;j+=64){
          const x=e.x+d*(j+t%16*4);
          c.moveTo(x,e.y-12);c.lineTo(x+d*14,e.y);c.lineTo(x,e.y+12);
        }c.stroke();
      }
    }
    for(const b of this.rays)if(b.age<0){
      c.fillStyle='#ff524335';c.strokeStyle=b.col;
      c.fillRect(b.x,b.y-32,b.dir*W,64);c.strokeRect(b.x,b.y-32,b.dir*W,64);
    }
    for(const h of this.pulses){
      c.globalAlpha=1-h.age/18;c.lineWidth=8;c.strokeStyle=h.col;c.beginPath();
      c.ellipse(h.x,h.y,14*h.age,5.5*h.age,0,0,Math.PI*2);c.stroke();
    }
    c.restore();
  }
  foreground(s,c){
    const e=this.leader;
    c.save();c.globalCompositeOperation='lighter';
    if (e.state==='ECLIPSE'&&e.darkTime<.4&&e.hp>0) {
      const x=e.x+e.facing*45,y=e.y-e.drawHeight*.56;
      EclipseStage.halo(c,x,y,24+e.darkTime*144,this.color);
      for(let j=0;j<8;j++){
        const a=j*Math.PI*.25+s.tick*.06,r=126-e.darkTime*245;
        c.strokeStyle=this.color;c.lineWidth=2;c.beginPath();
        c.moveTo(x+r*Math.cos(a),y+r*Math.sin(a));c.lineTo(x+(r+24)*Math.cos(a),y+(r+24)*Math.sin(a));c.stroke();
      }
    }
    for(const b of this.bolts)if(b.age>0){
      c.save();c.translate(b.x,b.y-74);c.scale(b.dir,1);
      EclipseStage.halo(c,0,0,44,b.col);
      c.fillStyle=b.col;c.beginPath();c.moveTo(-80,0);c.lineTo(-6,-13);c.lineTo(15,0);c.lineTo(-6,13);c.fill();
      c.fillStyle='#fff5cd';c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill();c.restore();
    }
    for(const b of this.rays)if(b.age>=0){
      const w=32*Math.min(1,(b.age+1)/4,(b.life-b.age)/6);
      c.save();c.translate(b.x,b.y-b.height);c.scale(b.dir,1);
      for(const [sz,col] of [[2.5,b.col+'40'],[1,b.col],[.45,'#fff1cb']]){
        const v=sz*w;c.fillStyle=col;
        c.beginPath();c.moveTo(0,-v*.36);c.lineTo(W,-v*1.45);c.lineTo(W,v*1.45);c.lineTo(0,v*.36);c.fill();
      }
      EclipseStage.halo(c,0,0,w*2.2,b.col);
      c.lineWidth=2;c.strokeStyle='#ffeebb';
      for(let i=0;i<8;i++){
        const x=(b.age*35+i*133)%1200;c.beginPath();c.ellipse(x,0,10,15+x*.035,0,0,Math.PI*2);c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  hud(s,c) {
    const text=(v,x,y,size,color,align='center')=>STREET.text(c,v,x,y,size,color,align,'900',true);
    const t=s.tick;
    if(this.scene){this.card(s,c,text);return;}
    if(this.flash&&!s.finale){
      c.save();c.globalAlpha=this.flash*.032;c.fillStyle=this.color;c.fillRect(0,0,W,641);c.restore();
    }
    c.save();
    for(let j=0;j<7;j++){
      c.fillStyle=j<s.area?'#8ee5ce':j===s.area?this.color:'#354355';
      c.fillRect(919+j*46,96,40,6);
    }
    text(s.area===6?'FINAL BATTLE   /   残り '+s.alive().length+' 人':'BOSS RUSH     '+(s.area+1)+' / 7',918,120,12,'#dfedf6','left');
    if(!s.finale&&this.warn&&this.warn.until>t&&(!this.warn.move||this.leader.state==='ECLIPSE')){
      s.hudPanel(c,905,139,345,61,this.color);
      text(this.warn.title,922,165,18,this.color,'left');text(this.warn.detail,922,186,13,'#ffeac8','left');
    }
    if(!s.locked&&!this.scene){
      s.hudPanel(c,470,212,340,75,'#8de8c6');
      text('BREAK   /   '+this.leader.label+'   K.O.',640,243,18,'#9bf7e4');
      text('回復して右端へ進め',640,268,16,'#ffffff');
      text('GO  ▶',1180+8*Math.sin(t*.15),390,28,'#ffdf81');
    }
    c.restore();
  }
  clock(s,c) {
    const final=s.area===6, y=final?94:76;
    c.save();c.translate(640,y);
    const ink=s.timer<1800?'#ff6143':'#ffd695';
    c.fillStyle='#0a0710e0';c.strokeStyle='#935c36';c.lineWidth=2;
    c.beginPath();c.arc(0,0,53,0,2*Math.PI);c.fill();c.stroke();
    c.lineWidth=3;c.strokeStyle=ink;
    c.beginPath();c.arc(0,0,57,-Math.PI/2,-Math.PI/2+2*Math.PI*STREET.clamp(s.timer/((final?240:120)*60),0,1));c.stroke(); // v4.0.1 [FIX-425] empty at 000
    STREET.text(c,'TIME',0,-14,11,ink,'center','900');
    STREET.text(c,String(Math.max(0,Math.ceil(s.timer/60))).padStart(3,'0'),0,21,34,ink,'center','900');
    c.restore();
    s.hudPanel(c,900,20,356,108,this.color);
    STREET.text(c,s.areaData().name,918,49,18,'#ffe0af','left','800');
    STREET.text(c,s.areaData().jp+'  /  '+(s.locked?'敵を一掃せよ':'先へ進め →'),918,76,14,'#c6d2da');
  }
  bars(s,c){
    this.members.forEach((a,i)=>{
      const x=i===2?252:44, y=i?173:136, w=i?192:400;
      STREET.text(c,a.label,x,y,13,a.accent,'left','900');
      STREET.text(c,a.hp<=0?'K.O.':(a.enraged?'RAGE   ':'')+Math.ceil(a.hp)+' / '+a.maxHp,x+w,y,11,'#fce6c6','right','800');
      s.drawHealth(c,a,x,y+5,w,12,a.accent);
    });
  }
  card(s,c,text){
    const age=this.age, i=s.area, row=EclipseStage.roster[i], tr=i===6;
    c.save();
    if(this.scene==='gate'){
      // Close both halves completely before changing the arena, then reveal the new floor.
      const u=Math.min(1,age/27,(68-age)/29),z=u*u*(3-2*u);
      for(const d of [-1,1]){
        c.save();c.translate(640+d*(1-z)*728,0);c.scale(d,1);
        c.fillStyle='#0c131f';c.beginPath();c.moveTo(d*69-1,-12);c.lineTo(760,-12);c.lineTo(760,730);c.lineTo(-d*79-1,730);c.fill();
        c.strokeStyle=this.color;c.lineWidth=4;c.beginPath();c.moveTo(d*69,-12);c.lineTo(-d*79,730);c.stroke();
        c.restore();
      }
      if(u>.88)text('E C L I P S E     /     0'+(age<33?i+2:i+1),640,363,24,'#ffe6ba');
    }else if(this.scene==='story'){
      const ch=STREET.story[7];
      // v4.0.1 [FIX-425] A picture that failed to load must not stop the frame loop.
      const cover=BeltArt.images.get('eclipse-scene-1');
      if(cover)c.drawImage(cover,0,0,W,641);else{c.fillStyle='#0c0f17';c.fillRect(0,0,W,641);}
      const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#070a13fa');g.addColorStop(.54,'#070a13c4');g.addColorStop(1,'#070a1311');
      c.fillStyle=g;c.fillRect(0,0,W,641);
      c.fillStyle='#070b14';c.fillRect(0,0,W,47);c.fillRect(0,600,W,120);
      const x=65-128*Math.pow(Math.max(0,1-age/28),3);
      text('08     /     FINAL CHAPTER',x,152,19,'#ffb679','left');
      text('ECLIPSE',x,236,82,'#ffebc7','left');text('CITADEL',x,312,82,'#ffffff','left');
      c.fillStyle='#de7145';c.fillRect(x,337,435*Math.min(1,age/32),3);
      ch.briefing.split('。').filter(Boolean).forEach((line,j)=>text(line+'。',x,385+34*j,19,'#f1ece7','left'));
      text(s.player.data.name+'    「'+ch.quotes[s.player.data.id]+'」',x,538,20,s.player.data.color,'left');
      text('日蝕要塞に突入し、歴代の首領と最後の3人を倒せ。',640,633,17,'#e5c18c');
    } else {
      const life=tr?230:140, u=age/life;
      const slide=1100*(Math.max(0,1-age/17)**3-Math.max(0,1-(life-age)/17)**3);
      const im=BeltArt.images.get('eclipse-'+(tr?'trinity':i<3?'plates-a':'plates-b'));
      c.fillStyle='rgba(1,4,12,.62)';c.fillRect(0,0,W,641);
      c.save();c.translate(slide,0);
      const y=tr?32:167,h=tr?552:238;
      c.beginPath();c.moveTo(0,y+23);c.lineTo(W,y);c.lineTo(W,y+h-18);c.lineTo(0,y+h+8);c.clip();
      const z=1.05+u*.06;
      if(im){const w=im.width,sh=tr?im.height:im.height/3;c.drawImage(im,0,tr?0:(i%3)*sh+3,w,sh-6,-(z-1)*740,y-(z-1)*h/2,W*z,h*z+10);}
      else{c.fillStyle='#10131d';c.fillRect(0,y,W,h+9);}
      const g=c.createLinearGradient(0,0,tr?350:730,0);g.addColorStop(0,'#030711fa');g.addColorStop(1,'#03071100');
      c.fillStyle=g;c.fillRect(0,y,W,h+9);
      c.restore();
      c.fillStyle=row[5];c.fillRect(0,y-4,Math.min(1,age/18)*W,3);
      const x=56-slide*.32;
      if(tr){
        text('FINAL BOSS    /    日蝕の玉座',x,85,20,'#ffca91','left');
        text('OTTO KRAUSS',640,508,54,'#fff4d4');
        text('Ω LUKA    +    Ω MISHA',640,546,24,'#fcbe90');
      }else{
        text('GATE  0'+(i+1)+'    /    '+row[2],x,242,21,row[5],'left');
        text(row[1],x,311,i===4?44:51,'#ffefdf','left');
        text('OVERDRIVE     '+String(i+1).padStart(2,'0'),x,361,17,row[5],'left');
      }
      c.fillStyle='rgba(4,8,18,.92)';c.fillRect(0,579,W,141);
      text(row[7],640,622,21,'#ffdfb5');
    }
    if(this.scene!=='gate')text('ENTER  /  SPACE   スキップ',1215,686,13,'#b0c1d4','right');
    c.restore();
  }
  ending(s,c){
    const t=s.resultTick;
    c.save();
    c.fillStyle='#080f1c';c.fillRect(0,0,W,H);
    const image=BeltArt.images.get('eclipse-scene-8');
    const z=1+.095*Math.max(0,1-t/420)**2;
    c.save();c.beginPath();c.rect(0,32,W,641);c.clip();
    if(image)c.drawImage(image,-(z-1)*640,32-(z-1)*300,W*z,641*z);c.restore();
    const shade=c.createLinearGradient(0,0,930,0);
    shade.addColorStop(0,'#070b16fa');shade.addColorStop(.45,'#060c1ae3');shade.addColorStop(1,'#05102000');
    c.fillStyle=shade;c.fillRect(0,32,W,641);
    for(let j=0;j<42;j++){
      c.fillStyle='rgba(255,242,189,.7)';
      c.fillRect((j*259+t*.62)%1280,665-(j*123+t*(.3+j%7*.08))%615,2+j%3,2);
    }
    c.save();c.translate(956-s.player.x,586-s.player.displayY());s.player.render(c);c.restore();
    const text=(v,x,y,size,col)=>STREET.text(c,v,x,y,size,col,'left','900',true);
    text('08    /    DAYBREAK     •     '+s.player.data.name,74,124,20,'#ffd397');
    text('ALL STAGES',70,211,74,'#f5eedc');text('CLEAR',70,286,78,'#ffbb61');
    c.fillStyle='#ec995f';c.fillRect(74,311,Math.min(475,t*7),3);
    text('クラウスの炉心が砕け、要塞は沈黙した。',75,360,21,'#ffe8c6');
    text('メリディアン湾に、街の灯りがひとつずつ戻っていく。',75,397,20,'#fff4e5');
    text('「'+STREET.story[7].ending[s.player.data.id]+'」',75,452,21,'#96f4ec');
    text('SCORE    '+s.score.toLocaleString(),74,542,29,'#ffffff');
    text('K.O.   '+s.kills+'        LIFE   × '+s.lives+'        BEST    '+s.bestScore.toLocaleString(),75,580,17,'#e4d4be');
    if(t>45)text('ENTER  /  SPACE    ゲーム選択へ',74,704,15,'#dce8ec');
    text('NEON UPRISING   /   END',995,704,15,'#f7d596');
    if(t<47){c.globalAlpha=(1-t/47)**2;c.fillStyle='#fff2ce';c.fillRect(0,0,W,H);}
    c.restore();
  }
}

// Version 4.1.0. The Last Parade, the audience, three acts and the control link.
// Keep area 6 as the throne for save/debug compatibility. The three reactor waves
// use 7..9. Combat, hitstop and interludes all use the game's fixed 60 Hz clock.
class LastAct extends Requiem {
  static pairs=[[0,5],[2,4],[1,3]];
  static floor=[0,1574,850,315,1,0];
  static creditsEnd=FirstLight.relics;
  static endingReady=FirstLight.ready;
  static times={parade:167,blast:142,gallery:324,audience:1032,overheat:184,lift:323,last:174,undead:242};
  static phrases={
    audience:[[188,'frail'],[363,'death'],[552,'experiment'],[778,'rageL'],[901,'rageM']],
    overheat:[[12,'heat']],last:[[4,'last']]
  };
  musicAt(n) {
    this.music=n;
    if(n<0)sound.stopBGM();else EclipseAudio.start(sound,n);
  }
  change(scene){
    this.scene=scene;this.age=0;
    if(scene==='undead'||scene==='blast'||scene==='gallery'||scene==='audience')this.musicAt(-1);
    if(scene==='lift')EclipseAudio.fx(sound,'phase');
    if(scene==='last'||scene==='overheat')EclipseAudio.fx(sound,'roar');
    if(scene==='blast')EclipseAudio.fx(sound,'death');
  }
  static speak(line,ch=1){fighterVoice.play('sun',line,ch,192);}
  cast(s,i,x,y,copy=false) {
    const [id,name,,height,life,accent]=EclipseStage.roster[i], hp=copy?Math.round(life*.30):life;
    const a=s.spawnEnemy('boss',x,y);
    Object.assign(a,{eclipseId:id,gateId:i,copy,role:'boss',label:name,drawHeight:height,
      scale:i===6?1:height/188,hp,maxHp:hp,hudHp:hp,damage:copy?62:i===6?52:51+2*i,
      value:copy?3100:i===6?30000:6500+950*i,speed:[3.3,2.7,3.4,3.5,3.2,4,3.1][i]*(copy?1.67:i===6?1:1.43),
      facing:x<s.player.x?1:-1,cooldown:i===6?20:5,moveIndex:0,recoveries:0,accent,
      enraged:copy,act:1,evades:0});
    return a;
  }
  populate(s,i){
    const p=s.player;
    this.link=null;this.parade=i>6;this.phase=1;this.finishTick=0;this.pattern=null;this.broken=false;
    this.echoes=[];this.startFight=s.tick;this.route=i===6?9:i<6?i:i-1;
    this.hazards=[];this.chorus=0;
    if(this.parade){
      const [first,second]=LastAct.pairs[i-7];
      p.x=608;
      this.leader=this.cast(s,first,172,522,true);
      const b=this.cast(s,second,1100,554,true);b.cooldown=5;
      this.leader.moveIndex=EclipseStage.roster[first][6].indexOf('rush');
      b.moveIndex=EclipseStage.roster[second][6].indexOf('core');
    }else this.leader=this.cast(s,i,i===6?875:932,i===6?550:540);
    this.color=this.parade?'#65fbea':this.leader.accent;
    if(i===6){
      this.leader.pose('INTRO');
      for (const [who,x,y,accent] of [['luka',530,597,'#ff4451'],['misha',1104,476,'#69beff']]){
        const a=s.spawnEnemy('bg_'+who,x,y);
        Object.assign(a,{eclipseId:who,kind:'boss',role:'boss',label:who.toUpperCase(),accent,
          facing:-1,drawHeight:216,hp:940,maxHp:940,hudHp:940,damage:29,value:0,
          speed:who==='luka'?6.45:5.25,enraged:true,cooldown:18,act:1,hover:0});
      }
    }
    this.members=s.enemies.slice();
  }
  // The three damage routes (normal, held, throw) must all observe the same
  // thresholds. A knock-out can never skip the falling floor or the 10% cry.
  remaining(a,hp){
    if(a!==this.leader||a.gateId!==6)return hp;
    return Math.max(LastAct.floor[this.phase],hp);
  }
  startBattle(s) {
    this.scene='';this.age=0;this.startTick=s.tick;this.startFight=s.tick;
    this.leader.pose('IDLE');input.just={};s.resetDashTap();
    if(this.parade)this.linkStart(s);
    if(s.area===6){
      this.musicAt(1);this.nextDuo=s.tick+185;this.nextStrike=s.tick+410;
      this.beginPattern(s,'trinity');
    }
  }
  interlude(s,skip) {
    const scene=this.scene,t=this.age,p=s.player;
    if(!LastAct.times[scene])return false;
    for(const [at,key] of LastAct.phrases[scene]||[])if(t===at)LastAct.speak(key);
    if(scene==='undead'){
      if(t===1||t===38)SunriseFilm.beep('beat',1);
      if(t===67)EclipseAudio.fx(sound,'roar');
      if(t===88)Requiem.say('corpse');
      if(t===173)SunriseFilm.beep('impact',.7);
    }
    if(scene==='gallery'){
      if(t===1){p.pose('WALK_F');p.facing=1;p.gait=0;}
      p.gait+=.85;
      if(t%83===1)SunriseFilm.beep('alarm',1);
    }
    if(scene==='audience'){
      if(t<185){p.gait+=.65;if(t%44===1)SunriseFilm.beep('beat',.14+.86*t/185);}
      if([98,138,166,340,373,403,427,445].includes(t))SunriseFilm.beep('servo',t<160?.4:1);
      if(t===116||t===732||t===755)EclipseAudio.fx(sound,t===116?'gate':'quake');
    }
    if(scene==='blast'&&[12,34,70,98].includes(t))EclipseAudio.fx(sound,'quake');
    if(scene==='parade'&&t%24===6)SunriseFilm.beep('servo',.75);
    if(scene==='lift'){
      if(t===12||t===54)EclipseAudio.fx(sound,'quake');
      if(t>65&&t<251&&t%39===0)SunriseFilm.beep('servo',1);
      if(t===241)EclipseAudio.fx(sound,'gate');
    }
    if(t<LastAct.times[scene]&&!skip)return true;
    if(skip)fighterVoice.stopAll();
    switch(scene){
      case 'parade':this.startBattle(s);break;
      case 'blast':this.change('gallery');break;
      case 'gallery':this.enter(s,6);this.change('audience');break;
      case 'audience':p.pose('IDLE');this.intro(s);break;
      case 'overheat':this.beginAct(s,2);break;
      case 'lift':this.beginAct(s,3);break;
      case 'last':this.beginAct(s,4);break;
      case 'undead':this.beginAct(s,5);break;
    }
    input.just={};return true;
  }
  nextWave(s){
    if(s.player.dead||s.rising||s.grapple||this.members.some(a=>!a.dead))return;
    if(++s.wait===1){this.clearDangers(s);this.hazards=[];s.addScore(1500);s.shake=12;
      this.rounds.push({boss:'clone'+(s.area-6),frames:s.tick-this.startTick,hp:s.player.hp});
      this.heal(s,95);EclipseAudio.fx(sound,'gate');
    }
    if(s.wait<62)return;
    if(s.area<9){this.enter(s,s.area+1);this.change('parade');}
    else {this.heal(s,190);this.change('blast');}
  }
  heal(s,n){
    const p=s.player;p.hp=Math.min(p.maxHp,p.hp+n);p.hudHp=p.hp;s.effects(p.x,p.y-74,'#68ffe6',16);
  }
  beginAct(s,n){
    this.phase=n;this.scene='';this.age=0;this.warn=null;s.bossPhase=2;
    this.clearDangers(s);this.hazards=[];s.bossCraters=[];this.pattern=null;
    this.startFight=s.tick;const e=this.leader;
    e.act=n;e.enraged=true;e.ultimate=false;e.cooldown=2;e.returning=false;e.moveIndex=0;
    e.settle();e.pose('IDLE');e.facing=-1;e.x=900;e.y=540;e.invuln=0;
    const p=s.player;
    p.settle();p.pose('IDLE');p.x=267;p.y=540;p.facing=1;p.invuln=38;p.attack=null;p.airX=p.airY=0;p.queue=0;
    s.resetDashTap();s.shake=14;
    if(n===2){
      for(const a of s.twins){
        a.act=2;a.dead=false;a.eclipseKO=false;a.hp=a.hudHp=Math.max(395,a.hp);
        a.pose('IDLE');a.settle();a.cooldown=0;a.facing=-1;a.speed*=1.17;a.x=a.twin==='luka'?584:1114;
        if(!s.enemies.includes(a))s.enemies.push(a);
      }
      this.nextDuo=s.tick+160;this.nextStrike=s.tick+355;
      this.beginPattern(s,'press');
    }else{
      s.enemies=[e];s.twins=[];s.twinCallUntil=0;this.members.slice(1).forEach(a=>{a.dead=true;a.hp=a.hudHp=0;});
      this.nextStrike=s.tick+(n===3?230:138);
      if(n===3){this.musicAt(3);this.heal(s,105);this.beginPattern(s,'dive');}
      else if(n===4){e.speed=5.55;this.beginPattern(s,'storm');}
      else {
        Object.assign(e,{undead:true,label:'EISENWALD • REVENANT',hp:1260,maxHp:1260,hudHp:1260,
          hudHold:0,damage:80,speed:6.7,drawHeight:380,accent:'#b6ff51',counterReady:false,
          recoveries:0,arcLift:0,blueBurnTicks:0,burnTicks:0,flashTimer:0});
        this.nextStrike=s.tick+192;this.chorus=0;this.color=e.accent;this.musicAt(4);
        this.beginPattern(s,'feral');
      }
    }
  }
  finalTick(s){
    const e=this.leader,p=s.player, f=s.tick-this.startFight;
    if(p.dead)return;
    if(this.pattern)this.advancePattern(s);
    if(s.rising||s.grapple||e.hp<=0)return;
    if(this.phase<5&&e.hp<=LastAct.floor[this.phase]&&!this.pattern){
      this.clearDangers(s);s.heroProjectiles=[];this.hazards=[];this.warn=null;this.flash=0;
      s.twinCallUntil=0;s.shake=0;this.change(['','overheat','lift','last','undead'][this.phase]);return;
    }
    if(this.pattern)return;
    if(this.phase>=3&&f%72===0)SunriseFilm.beep('beat',this.phase>=4?1:.45);
    if(s.tick>=this.nextStrike && STREET.ready(e) && (this.phase!==1||
      s.twins.length===2&&s.twins.every(a=>a.hp>0&&!a.dead&&STREET.ready(a)))){
      const n=this.chorus++;
      this.beginPattern(s,this.phase===5?(n%2?'feral':'grave'):this.phase===1?'trinity':['press','dive','storm'][n%3]);
      this.nextStrike=s.tick+(this.phase===5?173:this.phase===4?145:this.phase===3?265:390);
      return;
    }
    if(this.phase<3)this.duet(s);
  }
  // One common timeline for both sprites and damage. The target locks on cue.
  beginPattern(s,id) {
    const e=this.leader, p=s.player;
    const [name,tip,total]={
      trinity:['TRINITY EXTINCTION','中央の光から上下に離れろ',143],
      press:['IRON CATHEDRAL','鉄腕と噴き上がる光柱を避けろ',193],
      dive:['ORBITAL FALL','落下地点から離れ、着地の波を跳べ',113],
      feral:['DEAD RECKONING','三連跳躍の着地点を外せ。最後は地震だ',147],
      grave:['GRAVE TIDE','緑の刻印を避けろ。命中すると体力を奪われる',93],
      storm:['LAST HEARTBEAT','光柱、次に心臓の光線を避けろ',112]
    }[id];
    this.pattern={id,t:0,x:STREET.clamp(p.x,215,1065),y:p.y,total,name,tip};
    e.pose('CROWN');e.royal=id;e.facing=p.x>e.x?1:-1;e.royalFrame=0;e.z=0;
    this.warn={title:name,detail:tip,until:s.tick+total};
    this.nextDuo=s.tick+total+4;
    if(id==='trinity'){LastAct.speak('wrath');s.twinCallUntil=0;}
    if(id==='trinity'||id==='press'){
      for(const a of s.twins)if(a.hp>0&& !a.dead){
        a.settle();a.pose('CHOIR');a.royal=id;a.royalFrame=0;a.fromX=a.x;a.fromY=a.y;a.cooldown=0;
      }
    }
    if(e.undead){
      e.cuePose=4;this.pattern.x=p.x;this.pattern.y=p.y;
      if(id==='grave')Requiem.say('feed');
    }
    if(id==='dive'){e.fromX=e.x;e.fromY=e.y;}
    this.charge(s,e);
    SunriseFilm.beep('servo',1);
  }
  charge(s,e){s.effects(e.x,e.y-168,e.accent,10);this.flash=6;}
  advancePattern(s) {
    const b=this.pattern,t=++b.t,e=this.leader,p=s.player,{id,x,y}=b;
    if(!e.hp)return;
    const choir=s.twins.filter(a=>a.hp>0&&a.state==='CHOIR');
    const lock=e.undead?(id==='grave'?37:21):id==='trinity'?89:id==='dive'?64:id==='press'?54:36;
    e.royalFrame=t;
    const lerp=(a,z,k)=>a+(z-a)*STREET.clamp(k,0,1);
    // A hit after the cue can stagger the caster. The summoned arm and columns
    // persist, but never drag a launched / held body through a scripted jump.
    if(t<lock+3&&e.state==='CROWN')e.invuln=Math.max(e.invuln,2);
    if(e.state!=='CROWN')b.interrupted=true;
    if(e.undead)this.revenantTick(s,b);
    else if(id==='trinity'||id==='press'){
      for(const a of choir){
        const d=a.twin==='luka'?-1:1;
        a.facing=-d;a.royalFrame=t;a.invuln=2;
        a.x=lerp(a.fromX,x+186*d,t/42);a.y=lerp(a.fromY,y,t/42);
        a.hover=Math.sin(Math.min(1,t/b.total)*Math.PI)*(id==='press'?122:d===1?95:26);
        if(id==='press'&&t>=68&&t<141){
          const u=(t-68)/72;
          a.x=x+186*d*Math.cos(u*Math.PI*2);a.facing=u<.5?-d:d;
          a.hover=124*Math.abs(Math.cos(u*Math.PI*2));
          if(t===86||t===122)this.strikeZone(s,x,y,132,38,32);
        }
      }
      if(id==='trinity'&&t===89){
        this.broken=true;this.strikeZone(s,x,y,220,58,80);this.crash(s,x,y);
      }
      if(id==='press'){
        if(t===54){this.strikeZone(s,x,y,154,48,62);this.crash(s,x,y);}
        if(t===65)this.columns(s,x,y);
        if(t===113){e.fromX=e.x;e.fromY=e.y;}
        if(t>=113&&!b.interrupted)this.dive(s,e,b,t-113);
      }
    }else if(id==='dive'){if(!b.interrupted)this.dive(s,e,b,t);}
    else{
      if(t===2)this.columns(s,x,y);
      if(!b.interrupted&&(t===56||t===87)){
        const lane=t===56?y:y>535?y-79:y+79;
        this.rays.push({x:e.x+e.facing*67,y:lane,dir:e.facing,height:204,age:-14,life:16,col:t===56?'#ff6828':'#ffa1be',damage:53});
        EclipseAudio.fx(sound,'core');
      }
    }
    if(t>=b.total){
      for(const a of [e,...choir]){
        if(a.state==='CROWN'||a.state==='CHOIR'){a.pose('IDLE');a.z=0;a.hover=0;a.arcLift=0;a.cooldown=6;a.invuln=0;}
        a.royal='';
      }
      this.pattern=null;this.warn=null;
    }
  }
  columns(s,x,y){
    for(const offset of [-194,0,194]){
      s.bossHazards.push({kind:'lightning',x:x+offset,y,age:-Math.round(Math.abs(offset)/18),warn:36,active:13,end:59,r:64,damage:40,hit:false,color:'#ff5445'});
    }
  }
  dive(s,e,b,t){
    if(t<=64){
      const u=t/64;
      e.z=790*4*u*(1-u);e.x=e.fromX+(b.x-e.fromX)*u;e.y=e.fromY+(b.y-e.fromY)*u;
      e.invuln=2;
      if(t===64){
        this.strikeZone(s,b.x,b.y,142,50,59);this.crash(s,b.x,b.y);
        this.pulses.push({x:b.x,y:b.y,age:0,damage:34});
      }
    }
  }
  strikeZone(s,x,y,w,d,damage){
    const p=s.player;
    if(Math.abs(x-p.x)<w&&Math.abs(p.y-y)<d&&p.z<120)
      this.connect(s,{},Math.sign(p.x-x)||1,damage);
  }
  crash(s,x,y){
    this.flash=12;s.shake=22;this.burst(s,x,y,'#ffb056',365);
    s.addBossCrater(x,y,1.38);EclipseAudio.fx(sound,'quake');
  }
  // Paired moves are scheduled only if BOTH sisters can join. A solo
  // follow-up has its own label, latency and target. No phantom pair calls.
  duet(s){
    if(s.tick<this.nextDuo||this.pattern||s.player.dead)return;
    const live=s.twins.filter(a=>a.hp>0&&!a.dead);
    if(!live.length||live.some(a=>!STREET.ready(a)))return;
    const pair=live.length===2,n=pair?this.pairIndex++%4:3;
    const titles=['紅蒼挟撃','流星輪舞','双極十字閃','零距離挟撃'];
    const p=s.player;
    s.twinCall=pair?titles[n]:live[0].twin==='luka'?'紅蓮脚':'凍雷';
    s.twinCallUntil=s.tick+86;
    for(const a of live){
      a.planN=n;a.flying=true;a.duo=pair;a.origin=[a.x,a.y];a.aim=[p.x,p.y];a.did=0;
      a.invuln=this.phase===2?33:24;a.pose('SERAPH');
    }
    if(pair&&n===2)this.hazard('cross',p.x,p.y,0,0,'#bc84ff',42,32);
    fighterVoice.play(live[n%live.length].twin,'combo',1,92);
    this.nextDuo=s.tick+(pair?139:109)-(this.phase>1?24:0);
  }
  seraph(s,a){
    const m=a.twin==='misha',d=m?1:-1,p=s.player,t=a.f,n=a.planN;
    if(a.state!=='SERAPH'){
      a.hover=m&&STREET.ready(a)?54+9*Math.sin(a.animTick*.09):0;
      if(STREET.ready(a)){
        const radius=m?280:137;
        this.pursue(s,a,STREET.clamp(p.x+d*radius,108,1168),p.y+d*39);
      }
      return;
    }
    const [x,y]=a.aim,[ox,oy]=a.origin,u=Math.min(1,t/29),side=x+d*[245,164,184,84][n];
    const lerp=(a,b,u)=>a+(b-a)*u, lane=Math.max(449,Math.min(618,y));
    a.x=lerp(ox,side,u);a.y=lerp(oy,lane,u);
    a.hover=m?72+56*Math.sin(Math.PI*u):0;
    if(t>=29){
      const k=STREET.clamp((t-29)/30,0,1);
      if(n===0&&!m)a.x=lerp(side,x+173,k);
      if(n===1){
        a.x=x+d*164*Math.cos(k*Math.PI*2);
        a.hover=126*Math.abs(Math.cos(k*Math.PI*2));a.y=lane+d*19*Math.sin(k*Math.PI*2);
      }
      if(n===2){
        a.x=lerp(side,x-d*184,k);a.y=STREET.clamp(y+d*(k-.5)*94,440,626);
        a.hover=96*Math.abs(Math.cos(Math.PI*k));
      }
      if(n===3){a.x=lerp(side,x+d*37,k);a.hover=m?95*(1-k):0;}
    }
    a.x=STREET.clamp(a.x,80,1200);a.facing=x>=a.x?1:-1;
    if(n===0&&m&&[32,43,54].includes(t)){
      this.bolts.push({x:a.x,y:STREET.clamp(y+(t-43)*3,443,622),dir:a.facing,vx:a.facing*12,vy:0,
        age:0,col:'#82edff',damage:29,kind:'ice'});
    }
    if(n===1&&t===28&&m)this.hazard('ice',x,y,74,39,a.accent,29,31);
    if(n===3&&t===22)this.hazard(m?'ice':'fire',x+d*34,y,89,37,a.accent,m?39:28,32);
    if(!m&&n===0&&t===36)this.hazard('fire',x,y,81,34,a.accent,26,32);
    if(t>=32&&t<62&&!(n===0&&m)&&a.hover<51&&a.did!==(t<46?1:2)){
      if(Math.abs(a.x-p.x)<88&&Math.abs(a.y-p.y)<36&&p.z<86&&s.hurt(p,a.damage,a.facing,true,'twin')){
        a.did=t<46?1:2;sound.playHit('heavy');s.shake=7;
      }
    }
    if(t>=78){a.pose('IDLE');a.hover=0;a.flying=false;a.cooldown=0;}
  }
  hazard(type,x,y,w,d,col,delay,damage,owner=null){
    this.hazards.push({type,x,y,w,d,col,t:-delay,damage,owner});
  }
  // A clone's own attack cannot hurt it. The same space and time tests are
  // applied to the other clone, including shock waves and delayed projectiles.
  collateral(s,o,test){
    if(!this.parade||!o.owner||o.clipped)return;
    const a=this.members.find(v=>v!==o.owner);
    if(!a||a.dead||a.hp<=0||!test(a))return;
    if(s.hurt(a,Math.round((o.damage||40)*1.35),a.x>=o.owner.x?1:-1,true,'body',o.owner)){
      o.clipped=true;this.crossfire=(this.crossfire||0)+1;
      s.announce('CROSS FIRE   +500','#ffd561');s.addScore(500);s.shake=9;sound.playHit('heavy');
    }
  }
  extraTick(s){
    for(const q of this.hazards){
      if(++q.t<0)continue;
      const strike=p=>q.type==='cross'
        ? Math.abs(Math.abs(p.y-q.y)-Math.abs(p.x-q.x)*.205)<24&&p.z<105
        :Math.abs(p.x-q.x)<q.w&&Math.abs(p.y-q.y)<q.d&&p.z<91;
      if(q.t===0){
        s.shake=8;this.burst(s,q.x,q.y,q.col,131);
        if(q.type==='fire')sound.playFlame('hit');else sound.playHit('heavy');
      }
      if(q.t<=9){
        if(!q.moveHit&&strike(s.player))this.connect(s,q,q.x<s.player.x?1:-1,q.damage);
        this.collateral(s,q,strike);
      }
    }
    this.hazards=this.hazards.filter(q=>q.t<21);
    if(this.parade)for(const h of s.bossHazards){
      if(h.age<0)continue;
      this.collateral(s,h,a=>{
        const dx=Math.abs(a.x-h.x),dy=Math.abs(a.y-h.y);
        switch(h.kind){
          case 'meteor':return h.age>=h.warn+h.fall&&h.age<=h.warn+h.fall+6&&dx<68&&dy<34&&a.z<92;
          case 'lightning':case 'geyser':return h.age>=h.warn&&h.age<=h.warn+h.active&&dx<h.r&&dy<32&&a.z<165;
          case 'crescent':return dx<46&&dy<30&&a.z<115;
          case 'tsunami':return h.age>=h.warn&&dx<62&&dy<36&&a.z<92;
          case 'quake':return dx<42&&dy<34&&a.z<46;
          default:return false;
        }
      });
    }
    if(this.focus>0)this.focus--;
  }
  // Different continuations and movement, with the first target fixed before impact.
  follow(s,e,i,f){
    const sign=e.facing,x=e.darkX,y=e.darkLane,k=e.darkMove;
    if(f===0&&!e.returning){
      if(i<6||e.undead)this.fury(s,e,i,x,y);
      if(i===0&&k==='fist'){
        for(let j=1;j<=2;j++)this.hazard('jab',e.x+sign*(88+j*22),y,88,40,e.accent,j*10,25,e);
      }
      if(i===1&&k==='core'){
        for(const off of [-46,46])this.hazard('fire',x,STREET.clamp(y+off,450,615),78,26,e.accent,28,31,e);
      }
      if(i===2&&k==='rush')this.hazard('cross',x,y,0,0,e.accent,41,31,e);
      if(i===3&&k==='fist')for(let j=0;j<3;j++)this.hazard('acid',e.x+sign*(96+97*j),y,57,29,e.accent,14+9*j,30,e);
      if(i===4&&k==='rush')for(const d of [-1,1])this.hazard('arc',x+d*88,y,72,52,e.accent,42,34,e);
      if(i===5&&k==='quake')this.hazard('wind',x,y,135,34,e.accent,22,34,e);
      if(i===6&&e.act===4)for(const d of [-1,1])this.hazard('fire',x+115*d,y,74,41,e.accent,31,32,e);
    }
    if(i===5&&k==='quake'&&f>=-27&&f<0)e.arcLift=-Math.sin(f*Math.PI/27)*125;
    else if(i===3&&k==='rush'&&f>=0&&f<21)e.arcLift=Math.sin(f*Math.PI/21)*63;
    else e.arcLift=0;
  }
  endingTick(s){return FirstLight.tick(this,s);}
}

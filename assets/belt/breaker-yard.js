class BreakerYard {
  static salvage={
    hood:[516,1173,273,169,116],
    door:[782,1167,216,207,92],
    wheel:[534,1350,165,173,62],
    glass:[703,1374,304,134,94]
  };
  // v3.40.0 Hand-painted extra wreckage parts & mook owner comedy props (assets/belt/art/breaker-v3400/yard-debris.png)
  static extraSalvage={
    bumper:[13,78,289,159,122],
    intercooler:[347,57,269,187,92],
    spoiler:[662,76,280,167,108],
    headlamp:[33,401,241,152,66],
    exhaust:[338,339,285,270,96],
    coffee:[705,450,77,126,28],
    bag:[780,357,122,228,44],
    keyfob:[793,570,105,35,34]
  };
  static ssCriticals=12;
  static sCriticals=5;
  static stage={title:'BREAKER YARD',music:2,areas:[{left:0,right:1280,name:'BREAKER YARD'}]};
  static labels=[
    ['','SPLITTER RIPPED','HEADLAMPS SMASHED','INTERCOOLER TORN','ENGINE EXPOSED','FRONT CRUSHED','FRONT TOTALED'],
    ['','FENDER BUCKLED','WINDSHIELD SHATTERED','DOOR #07 TORN OFF','SPOILER & CAGE WRECKED','ROOF COLLAPSED','REAR TOTALED']
  ];
  // Weak-point target coordinates (relative to car anchor 640,554) and preferred move hint per stage
  static targets=[
    [
      {x:-162,y:-34,name:'SPLITTER',pref:'low'},
      {x:-188,y:-94,name:'HEADLAMP',pref:'mid'},
      {x:-108,y:-58,name:'INTERCOOLER',pref:'mid'},
      {x:-84,y:-126,name:'HOOD / TURBO',pref:'high'},
      {x:-122,y:-82,name:'ENGINE BLOCK',pref:'heavy'},
      {x:-96,y:-56,name:'FRONT CHASSIS',pref:'heavy'}
    ],
    [
      {x:142,y:-76,name:'FENDER',pref:'mid'},
      {x:38,y:-176,name:'WINDSHIELD',pref:'high'},
      {x:152,y:-118,name:'DOOR #07',pref:'mid'},
      {x:208,y:-166,name:'REAR WING',pref:'high'},
      {x:64,y:-196,name:'ROOF PILLAR',pref:'high'},
      {x:148,y:-84,name:'REAR AXLE',pref:'heavy'}
    ]
  ];
  constructor(){
    // v3.41.1 [BONUS-326] 2160 (was 1080): an average blow is 54, so each of the 24 damage steps (90 each) is seen.
    this.max=2160;this.hp=this.max;this.level=0;this.elapsed=0;this.hits=0;this.flash=0;
    this.sideMax=this.max/2;this.integrity=[this.sideMax,this.sideMax];this.stages=[0,0];
    this.subStages=[0,0];
    this.pieces=[];this.settled=[];this.blasts=[];this.sparks=[];this.popups=[];this.smoke=[];
    this.message=0;this.finish=0;this.award=0;this.notice='';
    // Gameplay depth: Wreck Combo, Demolition Fury / Overdrive, Style Bonus, Rank
    this.combo=0;this.comboTimer=0;this.maxCombo=0;
    this.fury=0;this.overdrive=0;this.styleBonus=0;this.critCount=0;
    this.lastSide=-1;this.sideClearedAt=[-999,-999];this.flankAwarded=false;
    // Physical spring-damper chassis suspension + environmental dynamics
    this.bodySquash=0;this.bodySquashV=0;
    this.bodyTilt=0;this.bodyTiltV=0;
    this.bodyShiftX=0;this.bodyShiftVX=0;
    this.craneAngle=0;this.craneVel=0;
    this.alarmTimer=0;this.alarmPulse=0;this.skidAlpha=0;
    this.impactX=640;this.impactY=460;this.direction=1;this.screenFlash=0;
    this.hitPulse=0;this.lastRank='B';
    // Post-destruction comedy epilogue state (Hero leaves -> Mook Owner returns -> "OH MY GOD!!!!!!")
    this.epilogue=null;
  }
  attackSkipReady(){const ep=this.epilogue;return !!ep&&(ep.phase==='despair'||(ep.phase==='scream'&&ep.screamSpoken&&(ep.screamAge||0)>=45));}
  getRank(){
    const sec=this.elapsed/60;
    // v3.41.1 [BONUS-326] Times scaled to the doubled car, the chain counts for less (mashing alone builds it), and
    // SS asks for twelve real criticals.
    const pts=this.styleBonus+(sec<24?4500:sec<36?2800:sec<50?1400:0)+Math.min(40,this.maxCombo)*30;
    if(pts>=7200&&this.critCount>=BreakerYard.ssCriticals)return 'SS';
    if(pts>=4800&&this.critCount>=BreakerYard.sCriticals)return 'S';
    if(pts>=2800)return 'A';
    if(pts>=1400)return 'B';
    return 'C';
  }
  addPopup(text,x,y,color='#ffe47a',size=20){
    // v3.41.1 [BONUS-327] One copy of a callout at a time: a repeat keeps the one on screen alive instead of
    // stacking a second one on top of it.
    const same=this.popups.find(p=>p.text===text);
    if(same){same.age=Math.min(same.age,8);return;}
    let py=y;
    for(const p of this.popups)if(Math.abs(p.x-x)<140&&Math.abs(p.y-py)<26)py-=28;
    this.popups.push({text,x,y:py,vy:-1.55,color,size,age:0,maxAge:44});
  }
  strike(street,actor,attack){
    if(!this.hp||attack.carHit||!attack.damage||street.intro)return;
    const contact=STREET.clamp(actor.x,400,880),gap=contact-actor.x;
    if(Math.abs(gap)>attack.reach||
       Math.abs(actor.y-547)>30+attack.depth||actor.z>172)return;
    if(Math.abs(actor.x-640)<52){this.notice='左右の端から狙え';this.message=45;return;}
    const side=actor.x<640?0:1,inward=side===0?1:-1;
    if(!attack.radial&&actor.facing!==inward)return;
    if(!this.integrity[side]){
      this.notice=side===0?'右側へ回り込め  →':'←  左側へ回り込め';this.message=78;return;
    }
    attack.carHit=true;actor.chainHit=true;
    this.hits++;

    // Gameplay depth: combo chain, flanking bonus, weak-point criticals & overdrive smash!
    this.combo++;this.comboTimer=135;
    if(this.combo>this.maxCombo)this.maxCombo=this.combo;
    const target=BreakerYard.targets[side][Math.min(5,this.stages[side])];
    const isAir=actor.z>12;
    const isHeavy=attack.damage>=35||Boolean(attack.radial)||actor.state==='DASH_ATTACK'||actor.state==='RISING';
    const isOverdrive=this.overdrive>0;
    // v3.41.1 [BONUS-326] The reticle now means something: a high weak point takes a jump attack, any other a
    // grounded dash attack or special. Only such a matching blow is a CRITICAL (overdrive still hits harder, but no
    // longer turns every jab into one).
    const powerMove=Boolean(attack.radial)||actor.state==='DASH_ATTACK'||actor.state==='RISING';
    const matched=target.pref==='high'?isAir:(powerMove&&!isAir);
    const hitWeak=matched||isOverdrive;
    // Preserve exact damage on basic light test swings (damage<=24, grounded, no overdrive)
    let mult=1;
    if(isOverdrive)mult*=1.28;
    if(matched&&!isOverdrive)mult*=1.22;

    const old=this.stages[side];
    const oldSub=this.subStages[side];
    const rawDamage=Math.round(attack.damage*mult);
    const damage=Math.min(this.integrity[side],rawDamage);
    this.integrity[side]-=damage;
    this.hp=this.integrity[0]+this.integrity[1];
    const stage=this.stages[side]=Math.floor((this.sideMax-this.integrity[side])*6/this.sideMax);
    const sub=this.subStages[side]=Math.floor((this.sideMax-this.integrity[side])*12/this.sideMax);
    this.level=this.stages[0]+this.stages[1];
    const broke=stage>old;
    const subBroke=sub>oldSub;

    // Style & skill bonuses (accumulated in this.styleBonus and folded into this.award on finish!)
    if(!this.flankAwarded&&this.lastSide!==-1&&this.lastSide!==side&&!this.integrity[1-side]&&(this.elapsed-this.sideClearedAt[1-side])<210){
      this.flankAwarded=true;
      this.styleBonus+=1000;
      this.addPopup('FLANK SWITCH! +1000',640,320,'#6ef7ff',22);
    }
    this.lastSide=side;

    // Compute physically accurate impact anchor on the struck car surface
    const tgtX=640+target.x, tgtY=554+target.y;
    const baseImpX=STREET.clamp(actor.x+inward*68,412,868);
    const baseImpY=STREET.clamp(actor.y-88-actor.z,368,518);
    this.impactX=broke?tgtX:(baseImpX*.55+tgtX*.45);
    this.impactY=broke?tgtY:(baseImpY*.55+tgtY*.45);
    this.direction=inward;
    this.flash=broke?15:hitWeak?11:8;
    this.hitPulse=1;

    // Demolition Fury meter & auto-Overdrive trigger
    if(!isOverdrive){
      this.fury=Math.min(100,this.fury+(broke?20:hitWeak?12:7));
      if(this.fury>=100&&this.hp>0){
        this.fury=0;this.overdrive=300;
        this.styleBonus+=800;this.screenFlash=8;
        this.addPopup('OVERDRIVE SMASH!!',640,284,'#ffdc52',30);
        sound.playSuper();
      }
    }

    if(matched){
      this.critCount++;
      const label=isAir?'AIR CRUSH!':actor.state==='DASH_ATTACK'?'BLITZ SMASH!':actor.state==='RISING'?'UPPER BREAK!':'CRITICAL!';
      this.styleBonus+=isAir?250:180;
      this.addPopup(label,this.impactX,this.impactY-36,isOverdrive?'#ffef75':'#72f7ff',broke?23:18);
    }

    // Real 2D suspension spring-damper physics impulse!
    const power=broke?1.75:hitWeak?1.25:0.85;
    this.bodySquashV+=((isAir?0.12:0.06)*power);
    this.bodyTiltV+=(inward*(broke?0.052:0.026)*power);
    this.bodyShiftVX+=(inward*(broke?7.8:3.8)*power);
    this.craneVel+=(inward*(broke?0.045:0.015));
    if(broke||hitWeak)this.skidAlpha=Math.min(0.55,this.skidAlpha+0.09);

    // Car alarm trigger on early stages, short-circuit sputter on mid stages
    if(this.hits===1&&this.level<4){this.alarmTimer=150;sound.playCarAlarm('alarm');}
    else if(broke&&stage<=3){this.alarmTimer=Math.max(this.alarmTimer,90);sound.playCarAlarm(stage>=2?'short':'alarm');}

    street.hitstop=broke?8:hitWeak?5:3;
    street.shake=broke?14:hitWeak?7:4.5;
    if(broke)this.screenFlash=Math.max(this.screenFlash,6);

    // Exact score formula preserved for verify-breaker-yard.cjs compatibility!
    street.addScore(damage*5+(stage-old)*250);
    sound.playWreck(side,stage,broke,!this.hp,{critical:hitWeak,overdrive:isOverdrive,combo:this.combo});

    // Sparks, tempered glass shards, and directional metal debris
    const glassy=(stage===2||old===1||sub===3||sub===4);
    this.scatter(this.impactX,this.impactY,broke?38:subBroke?20:13,glassy?'#c4f6ff':isOverdrive?'#ffea75':'#ffd460',inward,glassy);

    if(subBroke&&!broke){
      // Intermediate half-stage mini-crack burst (gives tangible feedback every ~45 dmg!)
      this.blasts.push({x:this.impactX,y:this.impactY,age:0,size:48,color:glassy?'#9ceeff':'#ffb84d'});
      this.spawnSparks(this.impactX,this.impactY,14,inward,glassy?'#c8f8ff':'#ffe488');
    }

    if(broke){
      if(!this.integrity[side])this.sideClearedAt[side]=this.elapsed;
      // Launch unique hand-painted car parts for ALL 12 break stages!
      const parts=side
        ? ['','trim','glass','door','spoiler','exhaust','wheel']
        : ['','bumper','headlamp','intercooler','hood','exhaust','wheel'];
      const offsets=[0,164,88,154,84,74,162];
      const heights=[0,492,366,442,418,376,498];
      for(let n=old+1;n<=stage;n++){
        this.eject(parts[n],640-inward*offsets[n],heights[n],inward);
      }
      this.blasts.push({x:this.impactX,y:this.impactY,age:0,size:96,color:glassy?'#a8f4ff':'#ffaa3b'});
      this.spawnSparks(this.impactX,this.impactY,28,inward,glassy?'#d4fbff':'#fff09a');
      // Turbo / fuel secondary backfire blast on engine exposure & heavy crush!
      if((side===0&&stage>=4)||(side===1&&stage>=5)){
        this.blasts.push({x:560,y:444,age:0,size:112,color:'#ff782b'});
        this.addPopup(side===0&&stage===4?'TURBO BACKFIRE!':'STRUCTURAL COLLAPSE!',640,348,'#ff9b4a',22);
      }
      this.notice=this.integrity[side]
        ?(side===0?'LEFT':'RIGHT')+'  /  '+BreakerYard.labels[side][stage]
        :(side===0?'右側へ回り込め  →':'←  左側へ回り込め');
      this.message=this.integrity[side]?64:120;
    }

    if(!this.hp){
      const timeBonus=Math.max(0,60-Math.ceil(this.elapsed/60))*150;
      const comboBonus=this.maxCombo*40;
      this.styleBonus+=comboBonus;
      this.lastRank=this.getRank();
      const rankBonus={SS:3000,S:2000,A:1200,B:600,C:0}[this.lastRank]||0;
      this.styleBonus+=rankBonus;
      this.award=10000+timeBonus+this.styleBonus;
      street.addScore(this.award);
      this.finish=1;this.alarmTimer=0;
      street.hitstop=12;this.screenFlash=14;
      this.scatter(640,466,68,'#fff3bd',0,false);
      this.spawnSparks(640,476,42,0,'#fff0a8');
      this.eject('wheel',786,494,1);
      this.eject('hood',568,412,-1);
      this.blasts.push({x:640,y:486,age:0,size:215,color:'#ffbb47'});
      street.shake=22;
      this.bodySquashV+=0.34;
    }
  }
  spawnSparks(x,y,count,dir=0,color='#ffe88a'){
    for(let i=0;i<count;i++){
      const a=(dir?((dir>0?Math.PI:0)+(Math.random()-.5)*2.1):(Math.random()*Math.PI*2));
      const spd=5+Math.random()*13;
      this.sparks.push({
        x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-4.5,
        groundY:536+Math.random()*66,life:18+Math.floor(Math.random()*18),maxLife:36,color
      });
    }
  }
  scatter(x,y,count,color,dir=0,glassy=false){
    for(let index=0;index<count;index++){
      const seed=this.hits*41+index*17;
      const angle=seed*2.39996;
      const speed=3.5+(seed%12);
      const groundY=532+(seed%78);
      const z=Math.max(8,groundY-y);
      const vx=Math.cos(angle)*speed+(dir?-dir*2.2:0);
      this.pieces.push({
        x,groundY,z,
        vx,vy:(seed%9-4)*0.32,vz:4.2+Math.abs(Math.sin(angle))*speed*0.92,
        spin:Math.sin(seed)*.28,angle,
        life:64+seed%36,maxLife:100,
        size:2.5+seed%5,
        color:glassy?(index%2?'#d6fbff':'#7de0f5'):(index%3?color:index%5?'#c8d4dc':'#dc3b3e'),
        glassy,bounces:0,persist:index%3===0
      });
    }
  }
  eject(part,x,y,inward=0){
    const outDir=inward?-inward:(x<640?-1:1);
    const groundY=536+((this.hits*29+x)%68);
    const z=Math.max(24,groundY-y);
    this.pieces.push({
      part,x,groundY,z,
      vx:outDir*(5.5+(this.hits%4)*1.3),
      vy:((this.hits%5)-2)*0.45,
      vz:11.8+(this.hits%3)*1.6,
      angle:0,spin:outDir*(0.11+(this.hits%3)*0.03),
      life:240,maxLife:240,bounces:0,persist:true
    });
  }
  initEpilogue(){
    // Spawn real RAZOR mook (outside street.enemies so !street.enemies.length stays true!)
    let actor=null;
    try{
      const spec=STREET.enemies.punk;
      actor=new StreetActor(CHARACTERS[spec.char],-76,562,1,9001,'punk');
      actor.facing=1;actor.state='IDLE';actor.hp=actor.maxHp;actor.animTick=0;
    }catch(e){actor=null;}
    this.epilogue={
      actor,
      phase:'victory', // victory -> hero_exit -> owner_walk -> key_click -> double_take -> scream -> despair
      tick:0,
      ownerX:-76,ownerY:562,ownerZ:0,ownerVZ:0,
      gait:0,
      heroExitStarted:false,
      notes:[],
      droppedProps:[],
      screamSpoken:false,
      screamShake:0,
      fobRing:0,
      tears:[]
    };
  }
  updateEpilogue(street){
    if(!this.epilogue)this.initEpilogue();
    const ep=this.epilogue, hero=street.player;
    ep.tick++;
    if(ep.screamSpoken)ep.screamAge=(ep.screamAge||0)+1;
    ep.screamShake*=0.88;
    if(ep.fobRing>0)ep.fobRing++;

    // Advance dropped comedy props (coffee cup, takeout bag, car key fob)
    for(const p of ep.droppedProps){
      p.x+=p.vx;p.z+=p.vz;p.vz-=0.62;p.angle+=p.spin;
      if(p.z<0){p.z=0;if(Math.abs(p.vz)>2.2){p.vz*=-0.38;p.vx*=0.66;p.spin*=0.55;}else{p.vz=0;p.vx*=0.82;p.spin=0;}}
    }
    // Floating whistle notes while RAZOR walks in happily
    for(const n of ep.notes){n.y-=0.65;n.x+=Math.sin(n.age*0.14)*0.45;n.age++;}
    ep.notes=ep.notes.filter(n=>n.age<52);
    // Cartoon waterfall tears during despair
    for(const tr of ep.tears){tr.x+=tr.vx;tr.y+=tr.vy;tr.vy+=0.34;tr.age++;}
    ep.tears=ep.tears.filter(tr=>tr.age<38);

    // Phase 1 (finish 22..66): Hero holds victory pose proudly
    if(this.finish<68){
      ep.phase='victory';
      hero.f++;hero.animTick++;
      return;
    }
    // Phase 2 (finish 68..118): Hero coolly turns right and strides OFF-SCREEN!
    if(this.finish<120){
      ep.phase='hero_exit';
      if(!ep.heroExitStarted){
        // The old exit advanced x twice per walk step, then cut away even
        // with the hero still in view after a finish on the left flank.
        ep.heroExitStarted=true;
        ep.exitPace=Math.max(9,(W+146-hero.x)/49);
        ep.exitLane=hero.y<547?Math.min(505,hero.y):Math.max(582,hero.y);
        hero.facing=1;hero.settle();hero.pose('STREET_DASH');
      }
      if(hero.x<W+146){
        const step=ep.exitPace*Math.min(1,(this.finish-67)/7);
        hero.runTo(hero.x+step,hero.y+(ep.exitLane-hero.y)*.31);
        hero.f++;hero.animTick++;
      }
      return;
    }
    // Ensure hero is fully offscreen once owner arrives
    hero.x=Math.max(hero.x,W+160);

    const owner=ep.actor;
    // Phase 3 (finish 120..164): Mook owner RAZOR strolls in from the left carrying coffee & takeout bag!
    if(this.finish<164){
      ep.phase='owner_walk';
      const targetX=318;
      if(ep.ownerX<targetX){
        // Settle into the key-click pose over the last six steps.
        const step=Math.min(9.5,targetX-ep.ownerX)*(this.finish<158?1:(165-this.finish)/7);
        ep.ownerX+=step;
        ep.gait+=step/2.45;
      }
      if(owner){
        owner.x=ep.ownerX;owner.y=ep.ownerY;owner.z=0;owner.facing=1;
        owner.state=ep.ownerX<targetX?'WALK_F':'IDLE';owner.walkBack=false;owner.gait=ep.gait;owner.animTick++;
      }
      if(this.finish%14===0&&ep.ownerX>10){
        ep.notes.push({x:ep.ownerX+22,y:ep.ownerY-148,sym:this.finish%28===0?'♪':'♫',age:0});
      }
      return;
    }

    // Phase 4 (finish 164..180): RAZOR clicks his key fob -> pathetic dying car alarm & puff of smoke!
    if(this.finish<180){
      ep.phase='key_click';
      if(owner){owner.x=ep.ownerX;owner.y=ep.ownerY;owner.z=0;owner.facing=1;owner.state='IDLE';owner.animTick++;}
      if(this.finish===164){
        ep.fobRing=1;
        sound.playCarAlarm('fob');
      }
      if(this.finish===172){
        sound.playCarAlarm('dying');
        this.bodySquashV+=0.08;
        this.eject('headlamp',468,512,-1);
        this.smoke.push({x:560,y:472,vx:0.6,vy:-1.5,r:18,age:0,max:65,dark:true});
        this.smoke.push({x:585,y:468,vx:-0.4,vy:-1.8,r:22,age:0,max:70,dark:true});
      }
      return;
    }

    // Phase 5 (finish 180..196): Double-take freeze! Coffee cup, takeout bag & keys fly into the air!
    if(this.finish<196){
      ep.phase='double_take';
      if(owner){
        owner.x=ep.ownerX;owner.y=ep.ownerY;owner.z=0;owner.facing=1;
        owner.state=this.finish<191?'HIT_STAND':'CROUCH';owner.f=2;owner.animTick++;
      }
      if(this.finish===180){
        ep.droppedProps.push(
          {part:'coffee',x:ep.ownerX+26,groundY:ep.ownerY+8,z:84,vx:-2.4,vz:10.5,angle:0,spin:-0.26},
          {part:'bag',x:ep.ownerX-22,groundY:ep.ownerY+4,z:78,vx:-3.6,vz:9.2,angle:0,spin:0.18},
          {part:'keyfob',x:ep.ownerX+34,groundY:ep.ownerY+12,z:72,vx:1.8,vz:11.6,angle:0,spin:0.34}
        );
        sound.playUI('cursor');
      }
      return;
    }

    // Phase 6 (finish 196..258): "OH MY GOD!!!!!!" screaming leap + real voice + giant comic bubble!
    if(this.finish<258){
      ep.phase='scream';
      if(this.finish===196){
        ep.ownerVZ=13.4;
        ep.screamShake=18;
        street.shake=11;
        if(!ep.screamSpoken){
          ep.screamSpoken=true;
          fighterVoice.play('yard_owner','ohmygod',-0.25,100);
        }
      }
      ep.ownerZ=Math.max(0,ep.ownerZ+ep.ownerVZ);
      ep.ownerVZ=ep.ownerZ>0?ep.ownerVZ-.76:0;
      if(owner){
        // RAZOR has complete upright shock, airborne recoil and fall art.
        // Reserve the horizontal collapse for the end of the scream.
        const f=this.finish;
        owner.x=ep.ownerX;owner.y=ep.ownerY;owner.z=ep.ownerZ;owner.facing=1;
        if(ep.ownerZ>0||f>=246){
          owner.state='GRABBED';
          owner.throwFrame=f<200?61:f<209?62:f<220?66:f<228?62:f<237?61:f<250?60:f<254?67:68;
        }else{
          owner.state=f<237?'CROUCH':'HIT_STAND';owner.f=2;owner.throwFrame=null;
        }
        owner.animTick++;
      }
      if(this.finish%4===0){
        ep.tears.push({x:ep.ownerX+14,y:ep.ownerY-ep.ownerZ-128,vx:-2.5-Math.random()*2.5,vy:-3-Math.random()*2.5,age:0});
        ep.tears.push({x:ep.ownerX+22,y:ep.ownerY-ep.ownerZ-124,vx:2.2+Math.random()*2.5,vy:-3.5-Math.random()*2,age:0});
      }
      return;
    }

    // Phase 7 (finish 258+): Collapsed in utter despair beside his flattened GT #07!
    ep.phase='despair';
    ep.ownerZ=0;
    if(owner){
      owner.x=ep.ownerX;owner.y=ep.ownerY;owner.z=0;owner.facing=1;
      owner.throwFrame=null;owner.throwLanding=true;owner.state='KNOCKDOWN';owner.f=12;owner.animTick++;
    }
    if(this.finish%8===0){
      ep.tears.push({x:ep.ownerX-6,y:ep.ownerY-34,vx:(Math.random()-.5)*4.5,vy:-4.2-Math.random()*2,age:0});
    }
  }
  update(street){
    street.tick++;
    if(street.intro){street.intro--;if(street.intro===1)sound.playCue('start');return;}
    if(street.hitstop){street.hitstop--;return;}
    street.shake*=.84;
    this.flash=Math.max(0,this.flash-1);
    this.message=Math.max(0,this.message-1);
    this.screenFlash=Math.max(0,this.screenFlash-1);
    this.hitPulse*=0.84;

    // Combo decay & Overdrive timer
    if(this.comboTimer>0&&!this.finish){
      this.comboTimer--;
      if(this.comboTimer===0)this.combo=0;
    }
    if(this.overdrive>0&&!this.finish){
      this.overdrive--;
      if(street.tick%4===0){
        const h=street.player;
        this.sparks.push({x:h.x+(Math.random()-.5)*36,y:h.y-55-h.z+(Math.random()-.5)*48,vx:(Math.random()-.5)*2.2,vy:-2.8-Math.random()*2,groundY:h.y,life:16,maxLife:16,color:'#ffe46b'});
      }
    }

    // 2D chassis suspension spring-damper physics + crane sway
    this.bodySquashV+=(-this.bodySquash*0.32-this.bodySquashV*0.28);
    this.bodySquash+=this.bodySquashV;
    this.bodyTiltV+=(-this.bodyTilt*0.26-this.bodyTiltV*0.24);
    this.bodyTilt+=this.bodyTiltV;
    this.bodyShiftVX+=(-this.bodyShiftX*0.24-this.bodyShiftVX*0.26);
    this.bodyShiftX+=this.bodyShiftVX;
    this.craneVel+=(-this.craneAngle*0.025-this.craneVel*0.04);
    this.craneAngle+=this.craneVel;

    // Car alarm rhythm pulse
    if(this.alarmTimer>0){
      this.alarmTimer--;
      this.alarmPulse=(this.alarmTimer%26)<12?1:0;
      if(this.alarmTimer%26===25&&!this.finish&&this.level<6)sound.playCarAlarm(this.level>=3?'short':'alarm');
    }else this.alarmPulse=0;

    // Ambient smoke, steam & electrical spark emission from damaged car
    if(this.stages[0]>=3||this.stages[1]>=4||this.finish){
      if(street.tick%4===0){
        const dark=this.stages[0]>=4||this.stages[1]>=5||Boolean(this.finish);
        const sx=this.stages[0]>=3?548+(Math.random()-.5)*72:690+(Math.random()-.5)*65;
        const sy=this.finish?482:(this.stages[0]>=5?440:412);
        this.smoke.push({x:sx,y:sy,vx:0.35+Math.random()*0.6,vy:-1.25-Math.random()*0.9,r:10+Math.random()*10,age:0,max:58+Math.floor(Math.random()*28),dark});
      }
    }
    for(const sm of this.smoke){sm.x+=sm.vx+Math.sin(sm.age*0.07)*0.3;sm.y+=sm.vy;sm.r+=0.38;sm.age++;}
    this.smoke=this.smoke.filter(sm=>sm.age<sm.max);

    // 3D Physics for flying debris & persistent garage floor wreckage!
    for(const piece of this.pieces){
      piece.x+=piece.vx;
      piece.groundY=STREET.clamp(piece.groundY+(piece.vy||0),522,616);
      piece.z+=piece.vz;
      piece.vz-=0.64;
      piece.angle+=piece.spin;
      if(piece.z<=0){
        piece.z=0;
        if(Math.abs(piece.vz)>2.2){
          piece.vz*=-0.38;piece.vx*=0.72;piece.vy=(piece.vy||0)*0.5;piece.spin*=0.62;piece.bounces++;
        }else{
          piece.vz=0;piece.vx*=0.76;piece.vy=0;piece.spin*=0.6;
          if(piece.persist&&Math.abs(piece.vx)<0.28&&piece.x>40&&piece.x<W-40){
            piece.life=0;
            this.settled.push({
              part:piece.part,x:piece.x,groundY:piece.groundY,
              angle:piece.part?((piece.angle%0.7)-0.35):piece.angle,
              size:piece.size,color:piece.color,glassy:piece.glassy
            });
            if(this.settled.length>78){
              const dropIdx=this.settled.findIndex(s=>!s.part);
              this.settled.splice(dropIdx>=0?dropIdx:0,1);
            }
            continue;
          }
        }
      }
      piece.life--;
    }
    this.pieces=this.pieces.filter(piece=>piece.life>0);

    for(const sp of this.sparks){
      sp.x+=sp.vx;sp.y+=sp.vy;sp.vy+=0.48;
      if(sp.y>sp.groundY){sp.y=sp.groundY;sp.vy*=-0.42;sp.vx*=0.74;}
      sp.life--;
    }
    this.sparks=this.sparks.filter(sp=>sp.life>0);

    for(const blast of this.blasts)blast.age++;
    this.blasts=this.blasts.filter(blast=>blast.age<30);

    for(const pop of this.popups){pop.y+=pop.vy;pop.vy*=0.94;pop.age++;}
    this.popups=this.popups.filter(pop=>pop.age<pop.maxAge);

    if(this.finish){
      this.finish++;
      const hero=street.player;
      if(this.finish<22&&hero.z>0){
        // Complete an airborne finisher before the existing victory cue. Use
        // the current velocity and a constant acceleration to reach z=0.
        const remaining=22-this.finish;
        hero.vz-=Math.max(.72,2*(hero.z+remaining*hero.vz)/(remaining*(remaining+1)));
        hero.z=Math.max(0,hero.z+hero.vz);hero.vy=-hero.vz;hero.animTick++;hero.f++;
        if(hero.z<.001)hero.land();
      }
      if(this.finish===7||this.finish===15){
        const x=this.finish===7?524:754;
        this.scatter(x,490,32,'#ffc47b',0,this.finish===15);
        this.spawnSparks(x,486,26,0,'#fff1a0');
        this.blasts.push({x,y:484,age:0,size:138,color:'#ff9c38'});
        street.shake=12;this.screenFlash=7;this.bodySquashV+=0.18;
      }
      if(this.finish===22){
        StreetPrep.prepare(4);
        street.result='perfect';
        street.saveBest();
        hero.settle();hero.pose('VICTORY');
        hero.speak('win',100);
        sound.playBGM(7);sound.playCue('clear');
        this.initEpilogue();
      }
      if(this.finish>22)this.updateEpilogue(street);
      // v3.41.1 [BONUS-328] The attack button is still being mashed when the car falls apart, and it used to skip the
      // owner's return three frames after the prompt appeared. Enter / Space skip as before; J / Z only once the
      // owner has screamed.
      if(this.finish>82&&(STREET.press('Enter','Space')||(this.attackSkipReady()&&STREET.press('KeyJ','KeyZ'))))street.owner.startStreet(street.character,4,street);
      return;
    }

    this.elapsed++;
    const hero=street.player,lastX=hero.x,lastY=hero.y;
    street.updateActor(hero);if(!this.finish)street.playerInput();
    if(street.heroProjectiles.length)street.updateHeroProjectiles();
    street.ageImpactEffects();street.ageParticles();
    if(hero.z<95&&hero.x>392&&hero.x<888&&hero.y>511&&hero.y<571){
      if(lastX<=392)hero.x=392;else if(lastX>=888)hero.x=888;
      else if(lastY<=511)hero.y=511;else if(lastY>=571)hero.y=571;
      else hero.y=hero.y<541?511:571;
    }
  }
  draw(street,ctx){
    const text=(label,x,y,size,color='#fff',align='center')=>STREET.text(ctx,label,x,y,size,color,align,'900');
    ctx.save();ctx.fillStyle='#101822';ctx.fillRect(0,0,W,H);
    ctx.save();

    // Camera impact shake + subtle dramatic micro-zoom during owner scream!
    const ep=this.epilogue;
    const punch=ep&&ep.phase==='scream'?Math.min(1,(this.finish-195)/6,(258-this.finish)/10):0;
    const epZoom=1+.055*Math.max(0,punch);
    const shakeMag=street.shake+(ep?ep.screamShake*0.4:0);
    if(shakeMag>.2||epZoom>1){
      const sx=shakeMag>.2?Math.sin(street.tick*2.1)*shakeMag:0;
      const sy=shakeMag>.2?Math.cos(street.tick*2.8)*shakeMag*.48:0;
      const z=Math.max(epZoom,1+Math.min(.048,shakeMag*.0032));
      const cx=ep&&ep.phase==='scream'?460:W/2;
      // Use only the overscan available on each side of the focal point.
      ctx.translate(cx+STREET.clamp(sx,-(W-cx)*(z-1),cx*(z-1)),340+STREET.clamp(sy,-301*(z-1),340*(z-1)));
      ctx.scale(z,z);ctx.translate(-cx,-340);
    }

    const yard=BeltArt.factoryBoards.get(0);
    if(yard)ctx.drawImage(yard,0,0,1280,641,0,0,1280,641);
    ctx.fillStyle='rgba(7,17,28,.34)';ctx.fillRect(0,0,W,641);
    this.drawBayLighting(ctx,street.tick);

    // Overhead Bay Sign mounted cleanly high on the steel girder (hides cleanly during compact epilogue banner!)
    if(this.finish<118){
      ctx.fillStyle='#0d161f';ctx.fillRect(508,108,264,52);
      ctx.strokeStyle='#c99d59';ctx.lineWidth=2;ctx.strokeRect(511,111,258,46);
      text('B R E A K E R   Y A R D',640,134,16,'#ffdc96');
      text('SALVAGE DIVISION   /   BAY 07',640,150,9.5,'#9fb2b8');
    }

    // Physically perspective-accurate garage floor bay markings, oil slicks & reflections!
    this.drawGarageFloor(ctx,street.tick);

    // Draw settled floor debris behind the car first
    for(const item of this.settled)if(item.groundY<546)this.drawSalvageItem(ctx,item.part,item.x,item.groundY,0,item.angle,1,item.size,item.color,item.glassy);

    // Depth-sorted actors behind car
    if(street.player.y<547&&street.player.x<W+130)street.player.render(ctx);

    // Physically accurate 3/4 car ground shadow + suspension-driven car body + live effects!
    const pose=this.carPose();
    this.drawCar(ctx,street.tick,pose);

    // Weak-point target reticle pulsing on active car side(s) during gameplay
    if(!this.finish&&!street.intro)this.drawWeakPoints(ctx,street.tick,pose);

    // Settled floor debris in front of car
    for(const item of this.settled)if(item.groundY>=546)this.drawSalvageItem(ctx,item.part,item.x,item.groundY,0,item.angle,1,item.size,item.color,item.glassy);

    // Depth-sorted hero in front of car (with Overdrive aura!)
    if(street.player.y>=547&&street.player.x<W+130){
      if(this.overdrive>0&&!this.finish){
        ctx.save();
        const g=ctx.createRadialGradient(street.player.x,street.player.y-64-street.player.z,8,street.player.x,street.player.y-64-street.player.z,82);
        g.addColorStop(0,'rgba(255,232,102,.32)');g.addColorStop(1,'rgba(255,150,30,0)');
        ctx.fillStyle=g;ctx.fillRect(street.player.x-84,street.player.y-150-street.player.z,168,168);
        ctx.restore();
      }
      street.player.render(ctx);
    }

    // Post-destruction epilogue: RAZOR mook owner, coffee/bag/keys, and "OH MY GOD!!!!!!" comic gag!
    if(ep&&this.finish>=120)this.drawEpilogueOwner(ctx,street.tick);

    street.drawShockwaves(ctx);
    for(const shot of street.heroProjectiles)street.drawHeroProj(ctx,shot);
    for(const spark of street.hitSparks)street.drawHitSpark(ctx,spark);

    // 3D airborne flying parts & shards WITH real ground shadows!
    for(const piece of this.pieces){
      const alpha=Math.min(1,piece.life/14);
      this.drawSalvageItem(ctx,piece.part,piece.x,piece.groundY,piece.z,piece.angle,alpha,piece.size,piece.color,piece.glassy);
    }

    // Hot directional metal sparks with glowing streaks
    ctx.save();
    for(const sp of this.sparks){
      const a=Math.min(1,sp.life/12);
      ctx.strokeStyle=sp.color;ctx.globalAlpha=a;ctx.lineWidth=2.4;
      ctx.beginPath();ctx.moveTo(sp.x,sp.y);ctx.lineTo(sp.x-sp.vx*1.7,sp.y-sp.vy*1.7);ctx.stroke();
    }
    ctx.restore();

    // Multi-layered impact blasts & shockwave rings
    for(const blast of this.blasts){
      const t=blast.age/30,radius=blast.size*(.16+.84*Math.sqrt(t));
      ctx.save();ctx.translate(blast.x,blast.y);
      const glow=ctx.createRadialGradient(0,0,0,0,0,radius);
      glow.addColorStop(0,'rgba(255,250,214,'+.78*(1-t)**1.8+')');
      glow.addColorStop(.42,'rgba(255,148,46,'+.42*(1-t)**1.8+')');
      glow.addColorStop(1,'rgba(240,68,20,0)');
      ctx.fillStyle=glow;ctx.fillRect(-radius,-radius,2*radius,2*radius);
      ctx.strokeStyle=blast.color||'rgba(255,232,165,.8)';
      ctx.globalAlpha=(1-t)**1.5;ctx.lineWidth=2+5*(1-t);
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*.56,-.12,0,2*Math.PI);ctx.stroke();
      ctx.strokeStyle='#ffffff';ctx.lineWidth=1+2.5*(1-t);
      ctx.beginPath();ctx.arc(0,0,radius*.48,0,2*Math.PI);ctx.stroke();
      ctx.restore();
    }

    // Crisp multi-ring comic-arcade hit flash (replaces flat single polygon)
    if(this.flash>2){
      const f=Math.min(1,this.flash/9);
      ctx.save();ctx.translate(this.impactX,this.impactY);
      const rg=ctx.createRadialGradient(0,0,2,0,0,58*f);
      rg.addColorStop(0,'rgba(255,255,240,'+(.92*f)+')');
      rg.addColorStop(.45,'rgba(255,196,64,'+(.58*f)+')');
      rg.addColorStop(1,'rgba(255,96,24,0)');
      ctx.fillStyle=rg;ctx.fillRect(-62,-62,124,124);
      ctx.scale(this.direction,1);ctx.globalAlpha=f;
      this.poly(ctx,[[-22,3],[-6,-5],[-16,-30],[4,-11],[20,-44],[11,-8],[46,-15],[18,2],[40,12],[9,7],[8,26],[-2,9]],'#fffce0','#ff9224',2.5);
      ctx.restore();
    }

    // Floating gameplay callout popups (CRITICAL!, AIR CRUSH!, FLANK SWITCH!, OVERDRIVE!)
    for(const pop of this.popups){
      const a=pop.age>pop.maxAge-12?Math.max(0,(pop.maxAge-pop.age)/12):1;
      ctx.save();ctx.globalAlpha=a;
      STREET.text(ctx,pop.text,pop.x,pop.y,pop.size,pop.color,'center','900');
      ctx.restore();
    }

    // Screen impact flash on big fractures / overdrive / final blast
    if(this.screenFlash>0){
      ctx.fillStyle='rgba(255,244,208,'+(this.screenFlash/14*0.26)+')';
      ctx.fillRect(0,0,W,641);
    }

    // Dramatic manga speedlines around frame edges during owner's "OH MY GOD!!!!!!" scream!
    if(ep&&ep.phase==='scream'){
      ctx.save();
      const sAlpha=Math.min(0.62,(258-this.finish)/28);
      ctx.strokeStyle='rgba(255,255,255,'+sAlpha+')';
      for(let i=0;i<36;i++){
        const a=(i/36)*Math.PI*2+(street.tick*0.03);
        const r1=310+(i%3)*35,r2=760;
        ctx.lineWidth=1.5+(i%3)*1.4;
        ctx.beginPath();ctx.moveTo(460+Math.cos(a)*r1,370+Math.sin(a)*r1);ctx.lineTo(460+Math.cos(a)*r2,370+Math.sin(a)*r2);ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();

    // ===================== TOP HUD PANEL =====================
    STREET.panel(ctx,25,16,1230,82,'rgba(7,16,25,.95)',this.overdrive>0?'#ffdd57':'#b59155');
    text('BONUS  /  BREAKER YARD',45,44,21,'#ffd68a','left');
    text(street.player.data.name+'   /   SCORE  '+street.score,45,70,15,'#e6eceb','left');
    // Fury / Overdrive gauge bar under player name
    const fFrac=this.overdrive>0?(this.overdrive/300):(this.fury/100);
    ctx.fillStyle='#242f3b';ctx.fillRect(45,78,210,8);
    ctx.fillStyle=this.overdrive>0?(street.tick%8<4?'#fff59d':'#ffae2b'):'#4ce0ff';
    ctx.fillRect(45,78,Math.round(210*fFrac),8);
    text(this.overdrive>0?'OVERDRIVE SMASH!':'FURY '+Math.round(this.fury)+'%',264,86,10.5,this.overdrive>0?'#ffea70':'#8de9ff','left');

    for(let side=0;side<2;side++){
      const x=416+side*196,hp=this.integrity[side],tone=side?'#91dce1':'#ffd085';
      text((side?'RIGHT  /  右':'LEFT  /  左')+(hp?'':'   CLEAR'),x,43,14,hp?tone:'#b5b9ae','left');
      for(let n=0;n<6;n++){
        const bx=x+29*n;
        ctx.fillStyle='#343d46';ctx.fillRect(bx,53,25,13);
        ctx.fillStyle=tone;ctx.fillRect(bx,53,25*STREET.clamp(hp/(this.sideMax/6)-n,0,1),13);
      }
      const nextPart=hp?BreakerYard.targets[side][Math.min(5,this.stages[side])].name:'WRECKED';
      text(nextPart,x,82,10,hp?'#b4c5ce':'#7e8c96','left');
    }

    // Combo & Rank display
    const rank=this.finish?this.lastRank:this.getRank();
    const rankColor={SS:'#ffeb6b',S:'#ff9f43',A:'#72f0ff',B:'#b8e994',C:'#ced6e0'}[rank];
    text(this.combo>1?this.combo+' CHAIN':this.hits+' HITS',902,52,22,this.combo>=8?'#ffe066':'#e7f2f4');
    if(this.comboTimer>0&&!this.finish){
      ctx.fillStyle='#2a333c';ctx.fillRect(850,61,104,5);
      ctx.fillStyle='#ffd25a';ctx.fillRect(850,61,Math.round(104*(this.comboTimer/135)),5);
    }
    text('RANK',998,42,10,'#9cb0bc');
    text(rank,998,74,30,rankColor);

    const sec=this.elapsed/60,bonusLeft=STREET.clamp(1-sec/60,0,1);
    text(sec.toFixed(1)+' s',1228,51,23,bonusLeft<.2?'#ff7354':'#ffda95','right');
    ctx.fillStyle='#2a333c';ctx.fillRect(1086,61,142,9);
    ctx.fillStyle=bonusLeft>.25?'#ffd066':'#ff7354';ctx.fillRect(1086,61,Math.round(142*bonusLeft),9);
    text(bonusLeft>0?'TIME BONUS':'TIME UP',1228,84,10,bonusLeft>0?'#dfcfa6':'#8d9aa4','right');

    if(this.message&&!this.finish)text(this.notice,640,192,25,'#ffe5a4');

    // Bottom control strip
    ctx.fillStyle='#101923';ctx.fillRect(0,641,W,H-641);
    text('J / Z 攻撃　▲ の弱点はジャンプ攻撃、◆ の弱点はダッシュ攻撃か必殺で CRITICAL！　FURY 100% で OVERDRIVE　60秒以内タイム加点',640,659,14,'#e0cfad');

    if(street.intro)street.overlay(ctx,'BONUS STAGE','BREAKER YARD','左右の弱点を叩き潰せ！　両側の完全破壊で PERFECT');

    // Victory banner: full size during finish 22..116, then sleek compact top banner so the owner epilogue has center stage!
    if(this.finish>=22){
      if(this.finish<118){
        STREET.panel(ctx,280,164,720,136,'rgba(11,18,26,.94)','#d8ae63');
        text('P E R F E C T   /   RANK  '+this.lastRank,640,224,48,'#ffda74');
        text('完全破壊！  BONUS +'+this.award+' (STYLE +'+this.styleBonus+')  /  TOTAL '+street.score,640,260,18,'#faf1d4');
        text('MAX CHAIN '+this.maxCombo+'   /   CRITICALS '+this.critCount+'   /   TIME '+sec.toFixed(1)+'s',640,284,13,'#9fdce8');
      }else{
        STREET.panel(ctx,330,108,620,56,'rgba(11,18,26,.90)','#d8ae63');
        text('PERFECT  RANK '+this.lastRank+'   /   BONUS +'+this.award+'   /   TOTAL '+street.score,640,143,17,'#ffdf80');
      }
      if(this.finish>82){
        const blink=street.tick%34<24;
        if(blink)text('NEXT  /  SKYHOOK ASCENT   　'+(this.attackSkipReady()?'ENTER / J':'ENTER')+'：ステージ5へ',640,624,18,'#fff4d0');
      }
    }
    if(street.owner.paused)street.overlay(ctx,'PAUSED','BREAKER YARD','ESC：再開　 Q：ゲーム選択');
    ctx.restore();
  }
  drawBayLighting(ctx,tick){
    ctx.save();ctx.globalCompositeOperation='lighter';
    // Overhead work lights. Reuse
    // the crane's damped impulse so it reacts to real impacts and hit stop.
    const sway=STREET.clamp(this.craneAngle,-.36,.36);
    const lampX=76-210*Math.sin(sway),lampY=112;
    const warm=ctx.createLinearGradient(0,lampY,0,576);
    warm.addColorStop(0,'#ffbc5842');warm.addColorStop(.39,'#ffac4011');warm.addColorStop(1,'#ffa14d00');
    ctx.fillStyle=warm;ctx.beginPath();ctx.moveTo(57,lampY);ctx.lineTo(95,lampY);
    ctx.lineTo(lampX+427,562);ctx.lineTo(lampX-17,562);ctx.fill();
    for(let k=0;k<39;k++){
      const u=(k*.618+tick*(.0013+k%4*.00041))%1;
      const x=75+u*(k*113%354+lampX-75)+Math.sin(.034*tick+k)*5;
      ctx.globalAlpha=.44*Math.sin(u*Math.PI);
      ctx.fillStyle='#ffdca4';ctx.fillRect(x,121+362*u,1+k%2,1.4);
    }
    for(const x of [565,956]){
      const pulse=.63+.17*Math.sin(tick*.06+x)+.2*this.alarmPulse;
      ctx.globalAlpha=pulse;
      const beam=ctx.createRadialGradient(x,302,2,x,302,81);
      beam.addColorStop(0,'#8ddcffb2');beam.addColorStop(.36,'#35a6ff32');beam.addColorStop(1,'#118aff00');
      ctx.fillStyle=beam;ctx.fillRect(x-81,221,162,162);
      ctx.save();ctx.translate(x,491);ctx.scale(.68,1.7);ctx.fillStyle=beam;
      ctx.globalAlpha*=.46;ctx.translate(-x,-302);ctx.fillRect(x-81,268,162,115);ctx.restore();
    }
    // A fracture throws a bounce of light over the concrete before the
    // pieces leave the chassis. Keep the weak-point text above this layer.
    for(const blast of this.blasts){
      const u=blast.age/30;
      ctx.save();ctx.globalAlpha=.72*(1-u)**2;
      ctx.translate(blast.x,549);ctx.scale(1,.31);
      const r=blast.size*2.6;
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,blast.color||'#ffc278');g.addColorStop(1,'#ff814200');
      ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
    }
    ctx.restore();
  }
  drawGarageFloor(ctx,tick){
    ctx.save();
    // True perspective-matched concrete bay markings (vanishing point aligned to factory-0 floor!)
    ctx.strokeStyle='rgba(255,204,96,.48)';ctx.lineWidth=3;ctx.setLineDash([22,12]);
    ctx.beginPath();
    ctx.moveTo(418,476);ctx.lineTo(896,476);
    ctx.lineTo(962,584);ctx.lineTo(324,584);ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    // Corner anchor L-brackets on floor
    ctx.strokeStyle='rgba(255,214,120,.65)';ctx.lineWidth=3;
    for(const [x,y,dx,dy] of [[324,584,26,-16],[962,584,-26,-16],[418,476,22,12],[896,476,-22,12]]){
      ctx.beginPath();ctx.moveTo(x+dx,y);ctx.lineTo(x,y);ctx.lineTo(x,y+dy);ctx.stroke();
    }
    // Tire rubber skid marks left on concrete as impacts shove the car
    if(this.skidAlpha>0.02){
      ctx.fillStyle='rgba(12,14,18,'+this.skidAlpha+')';
      ctx.beginPath();ctx.ellipse(790,547,36,7,-0.08,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(872,491,26,5,-0.08,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(445,546,32,6,-0.04,0,Math.PI*2);ctx.fill();
    }
    // Leaking coolant (stage >= 2) & expanding iridescent engine oil puddle (stage >= 4)
    if(this.stages[0]>=2){
      const r=Math.min(68,26+(this.stages[0]-1)*12);
      const cool=ctx.createRadialGradient(488,560,4,488,560,r);
      cool.addColorStop(0,'rgba(52,196,178,.42)');cool.addColorStop(.65,'rgba(26,120,118,.24)');cool.addColorStop(1,'rgba(16,60,64,0)');
      ctx.fillStyle=cool;ctx.beginPath();ctx.ellipse(488,560,r,r*.24,0,0,Math.PI*2);ctx.fill();
    }
    if(this.stages[0]>=4||this.stages[1]>=5){
      const r=Math.min(138,56+this.level*7);
      const oil=ctx.createRadialGradient(596,554,8,596,554,r);
      oil.addColorStop(0,'rgba(8,10,16,.72)');oil.addColorStop(.55,'rgba(32,20,44,.48)');oil.addColorStop(.82,'rgba(24,52,66,.26)');oil.addColorStop(1,'rgba(10,14,20,0)');
      ctx.fillStyle=oil;ctx.beginPath();ctx.ellipse(596,554,r,r*.22,-0.05,0,Math.PI*2);ctx.fill();
    }
    // Physically grounded headlight beams on floor (active stages 0-1, flickering stage 1, dead stage 2+)
    if(this.stages[0]<2){
      const flick=this.stages[0]===1?((tick%11<6)?0.42:0.08):0.78;
      ctx.save();
      const beam=ctx.createLinearGradient(420,510,205,595);
      beam.addColorStop(0,'rgba(255,244,198,'+(0.34*flick)+')');
      beam.addColorStop(1,'rgba(255,236,165,0)');
      ctx.fillStyle=beam;
      ctx.beginPath();
      ctx.moveTo(418,476);ctx.lineTo(205,548);ctx.lineTo(275,612);ctx.lineTo(548,546);ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Pulsing amber car-alarm hazard reflection on concrete floor!
    if(this.alarmPulse>0&&this.level<10){
      const hg=ctx.createRadialGradient(418,544,6,418,544,94);
      hg.addColorStop(0,'rgba(255,155,34,.36)');hg.addColorStop(1,'rgba(255,120,20,0)');
      ctx.fillStyle=hg;ctx.beginPath();ctx.ellipse(418,544,94,30,0,0,Math.PI*2);ctx.fill();
      const hg2=ctx.createRadialGradient(785,542,6,785,542,76);
      hg2.addColorStop(0,'rgba(255,155,34,.32)');hg2.addColorStop(1,'rgba(255,120,20,0)');
      ctx.fillStyle=hg2;ctx.beginPath();ctx.ellipse(785,542,76,24,0,0,Math.PI*2);ctx.fill();
    }
    // Flickering engine fire glow cast onto concrete floor!
    if((this.stages[0]>=4||this.stages[1]>=5)&&!this.finish){
      const fl=0.22+Math.sin(tick*0.42)*0.07;
      const fg=ctx.createRadialGradient(562,550,12,562,550,165);
      fg.addColorStop(0,'rgba(255,128,36,'+fl+')');fg.addColorStop(1,'rgba(255,70,15,0)');
      ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(562,550,165,44,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  drawWeakPoints(ctx,tick,pose=this.carPose()){
    const pulse=0.65+0.35*Math.sin(tick*0.18);
    for(let side=0;side<2;side++){
      if(!this.integrity[side])continue;
      const t=BreakerYard.targets[side][Math.min(5,this.stages[side])];
      const cx=640+pose.x+pose.a*t.x+pose.c*t.y,cy=554+pose.y+pose.b*t.x+pose.d*t.y;
      const col=side?'#79f3ff':'#ffd666';
      ctx.save();ctx.translate(cx,cy);
      ctx.strokeStyle=col;ctx.globalAlpha=0.45+0.4*pulse;ctx.lineWidth=2.2;
      const r=15+pulse*5;
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r-6,0);ctx.lineTo(-r+4,0);ctx.moveTo(r-4,0);ctx.lineTo(r+6,0);
      ctx.moveTo(0,-r-6);ctx.lineTo(0,-r+4);ctx.moveTo(0,r-4);ctx.lineTo(0,r+6);
      ctx.stroke();
      ctx.globalAlpha=0.88;
      STREET.text(ctx,(t.pref==='high'?'▲ ':'◆ ')+t.name,0,-r-8,10,col,'center','900');
      STREET.text(ctx,t.pref==='high'?'JUMP ATTACK':'DASH / SPECIAL',0,r+17,9,'#f3f7f8','center','900');
      ctx.restore();
    }
  }
  drawSalvageItem(ctx,part,x,groundY,z,angle,alpha,size,color,glassy){
    ctx.save();
    // Physically accurate ground contact shadow directly below every airborne & settled item!
    const hFactor=STREET.clamp(1-z/260,0.22,1);
    const baseRad=part?34:Math.max(4,(size||3)*1.8);
    ctx.fillStyle='rgba(4,8,14,'+(0.52*hFactor*alpha)+')';
    ctx.beginPath();
    ctx.ellipse(x,groundY+2,baseRad*hFactor,Math.max(2.5,baseRad*0.26*hFactor),0,0,Math.PI*2);
    ctx.fill();

    // Draw the object itself at elevated screen Y = groundY - z
    ctx.translate(x,groundY-z);
    ctx.rotate(angle);
    ctx.globalAlpha=alpha;
    const extra=BeltArt.images.get('yard-debris');
    const extraClip=part&&BreakerYard.extraSalvage[part];
    const atlas=BeltArt.images.get('yard-gt');
    const clip=part&&BreakerYard.salvage[part];
    if(extraClip&&extra){
      const [sx,sy,sw,sh,w]=extraClip, h=w*sh/sw;
      ctx.drawImage(extra,sx,sy,sw,sh,-w/2,-h/2,w,h);
    }else if(clip&&atlas){
      const [sx,sy,sw,sh,w]=clip, h=w*sh/sw;
      ctx.drawImage(atlas,sx,sy,sw,sh,-w/2,-h/2,w,h);
    }else if(part==='wheel'){
      this.wheel(ctx,0,0,28);
    }else if(part){
      const shapes={
        door:[[-43,-17],[39,-15],[28,22],[-36,17]],
        hood:[[-59,-10],[34,-12],[57,3],[-38,12]],
        glass:[[-21,14],[-5,-21],[20,-15],[9,13]],
        rail:[[-59,-3],[12,-10],[48,4],[0,0]],
        trim:[[-34,-5],[36,-5],[26,6],[-28,6]],
        bumper:[[-54,-8],[54,-8],[44,11],[-46,11]],
        intercooler:[[-38,-15],[38,-15],[34,15],[-34,15]],
        spoiler:[[-52,-7],[52,-7],[42,7],[-42,7]],
        headlamp:[[-24,-14],[24,-14],[20,14],[-20,14]],
        exhaust:[[-42,-7],[42,-7],[38,7],[-38,7]]
      };
      this.poly(ctx,shapes[part]||shapes.trim,part==='glass'?'#9ddbe5':part==='trim'?'#c5d4da':'#b62f33','#222633',2.5);
    }else if(glassy){
      // Glittering tempered-glass triangular shards
      const s=size||3.5;
      ctx.fillStyle=color||'#c4f6ff';
      ctx.beginPath();ctx.moveTo(-s,s*.6);ctx.lineTo(0,-s*1.2);ctx.lineTo(s*1.1,s*.5);ctx.closePath();ctx.fill();
    }else{
      const s=size||3;
      ctx.fillStyle=color||'#ffd460';
      ctx.fillRect(-s,-s*.45,s*2.1,s*.9);
    }
    ctx.restore();
  }
  drawEpilogueOwner(ctx,tick){
    const ep=this.epilogue;
    if(!ep)return;
    // Draw RAZOR using his real mook-punk-m sprite sheet!
    if(ep.actor){
      ctx.save();
      if(ep.phase==='despair'){
        // Trembling despair wobble while collapsed on floor
        ctx.translate(Math.sin(tick*1.8)*2.2,0);
      }
      ep.actor.render(ctx);
      ctx.restore();
    }
    // While strolling in happily, show coffee cup & takeout bag in hand + floating musical notes!
    if(ep.phase==='owner_walk'||ep.phase==='key_click'){
      const bob=ep.phase==='owner_walk'?Math.abs(Math.sin(ep.gait*0.26))*4:0;
      const hx=ep.ownerX, hy=ep.ownerY-bob;
      const extra=BeltArt.images.get('yard-debris');
      if(extra){
        const [bx,by,bw,bh]=BreakerYard.extraSalvage.bag;
        ctx.drawImage(extra,bx,by,bw,bh,hx-36,hy-92,36,36*bh/bw);
        const [cx,cy,cw,ch]=BreakerYard.extraSalvage.coffee;
        ctx.drawImage(extra,cx,cy,cw,ch,hx+14,hy-96,22,22*ch/cw);
        if(ep.phase==='key_click'){
          const [kx,ky,kw,kh]=BreakerYard.extraSalvage.keyfob;
          ctx.drawImage(extra,kx,ky,kw,kh,hx+26,hy-84,26,26*kh/kw);
        }
      }
      // Key fob radio wave rings
      if(ep.fobRing>0&&ep.fobRing<24){
        ctx.save();
        const r=8+ep.fobRing*3.6;
        ctx.strokeStyle='rgba(116,255,190,'+(1-ep.fobRing/24)+')';ctx.lineWidth=2.5;
        ctx.beginPath();ctx.arc(hx+42,hy-78,r,-0.6,0.6);ctx.stroke();
        ctx.beginPath();ctx.arc(hx+42,hy-78,r*0.6,-0.6,0.6);ctx.stroke();
        ctx.restore();
      }
      for(const n of ep.notes){
        ctx.save();ctx.globalAlpha=Math.min(1,(52-n.age)/16);
        STREET.text(ctx,n.sym,n.x,n.y,22,'#aef8ff','center','900');
        ctx.restore();
      }
    }
    // Dropped flying coffee cup, bag & keys with real ground shadows!
    for(const p of ep.droppedProps){
      this.drawSalvageItem(ctx,p.part,p.x,p.groundY,p.z,p.angle,1);
    }
    // Cartoon tears & sweat drops
    ctx.save();ctx.fillStyle='#8cecff';
    for(const tr of ep.tears){
      ctx.globalAlpha=Math.max(0,1-tr.age/38);
      ctx.beginPath();ctx.ellipse(tr.x,tr.y,4.2,2.8,Math.atan2(tr.vy,tr.vx),0,Math.PI*2);ctx.fill();
    }
    ctx.restore();

    // Double-take "! ?" shock markers
    if(ep.phase==='double_take'){
      const pop=Math.min(1,(this.finish-179)/6);
      ctx.save();ctx.translate(ep.ownerX+10,ep.ownerY-172);ctx.scale(pop,pop);
      STREET.text(ctx,'! ?',0,0,46,'#ffec6b','center','900');
      ctx.restore();
    }

    // MASSIVE JAGGED COMIC SPEECH BUBBLE: "OH MY GOD!!!!!!"
    if(ep.phase==='scream'){
      const t=Math.min(1,(this.finish-195)/7);
      const jx=Math.sin(tick*3.4)*4.5, jy=Math.cos(tick*4.1)*3.2;
      const bx=ep.ownerX+193+jx, by=Math.max(263,ep.ownerY-ep.ownerZ-235+jy);
      ctx.save();ctx.translate(bx,by);ctx.scale(0.4+0.6*t,0.4+0.6*t);
      // Jagged burst comic balloon
      ctx.beginPath();
      const spikes=22;
      for(let i=0;i<spikes*2;i++){
        const a=(i/(spikes*2))*Math.PI*2;
        const rx=(i%2===0?238:198), ry=(i%2===0?76:54);
        const px=Math.cos(a)*rx, py=Math.sin(a)*ry;
        i?ctx.lineTo(px,py):ctx.moveTo(px,py);
      }
      ctx.closePath();
      ctx.fillStyle='#fffbe8';ctx.fill();
      ctx.lineWidth=5;ctx.strokeStyle='#151822';ctx.stroke();
      // Speech tail pointing down-left toward RAZOR's screaming mouth
      ctx.beginPath();ctx.moveTo(-125,42);ctx.lineTo(-162,102);ctx.lineTo(-82,52);ctx.closePath();
      ctx.fillStyle='#fffbe8';ctx.fill();ctx.stroke();
      // Shaking huge bold typography
      STREET.text(ctx,'OH MY GOD!!!!!!',0,8,40,'#e81c38','center','900');
      STREET.text(ctx,'「お、俺の愛車がぁぁぁ！！」',0,38,16,'#1c2330','center','900');
      ctx.restore();
    }

    // Sobbing despair speech caption once collapsed on floor
    if(ep.phase==='despair'){
      const bob=Math.sin(tick*0.18)*3;
      const bx=ep.ownerX+105, by=ep.ownerY-124+bob;
      ctx.save();
      ctx.fillStyle='rgba(12,18,28,.88)';ctx.strokeStyle='#7bd4ff';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.roundRect(bx-145,by-38,290,56,12);ctx.fill();ctx.stroke();
      STREET.text(ctx,'OH MY GOD... MY CAR!!',bx,by-14,17,'#ff8c9a','center','900');
      STREET.text(ctx,'「まだ 36 回ローンが残ってるのに…」',bx,by+10,12.5,'#cfe9ff','center','900');
      ctx.restore();
    }
  }
  poly(ctx,points,fill,stroke='#19232e',width=3){
    ctx.beginPath();points.forEach(([x,y],index)=>index?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  wheel(ctx,x,y,r){
    ctx.save();ctx.translate(x,y);
    for(const [scale,color] of [[1,'#10131b'],[.94,'#373e4a'],[.82,'#171d28'],[.70,'#b8c7c9'],[.60,'#37424d']]){
      ctx.beginPath();ctx.arc(0,0,r*scale,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
    for(let index=0;index<6;index++){
      ctx.rotate(Math.PI/3);this.poly(ctx,[[-4,-4],[-1,-r*.64],[6,-r*.54],[4,-3]],'#a9bbc4',null);
    }ctx.fillStyle='#efdabc';ctx.fillRect(-4,-4,8,8);ctx.restore();
  }
  // v3.40.0 Zero-distortion 24-stage progressive regional composite (NO roof stretching, NO 'lighter' seam!)
  damagedBody(atlas){
    const sl=this.subStages[0], sr=this.subStages[1];
    const [left,right]=this.stages;
    const key=sl*169+sr*13+left*7+right;
    if(this.bodyKey===key)return this.body;
    const body=this.body??document.createElement('canvas');
    body.width=512;body.height=384;
    const g=body.getContext('2d');
    g.clearRect(0,0,512,384);

    const drawCell=(cellIdx,clipFn)=>{
      g.save();
      if(clipFn){clipFn(g);g.clip();}
      g.drawImage(atlas,(cellIdx%2)*512,Math.floor(cellIdx/2)*384,512,384,0,0,512,384);
      g.restore();
    };

    if(left===6&&right===6){
      // Total flattened pancake wreck (Cell 6 at 100% fidelity + heat scorch)
      drawCell(6);
      g.save();g.globalCompositeOperation='source-atop';
      const scorch=g.createRadialGradient(210,248,18,210,248,155);
      scorch.addColorStop(0,'rgba(12,10,14,.52)');scorch.addColorStop(1,'rgba(12,10,14,0)');
      g.fillStyle=scorch;g.fillRect(0,140,512,244);
      g.restore();
      this.body=body;this.bodyKey=key;return body;
    }

    // 1. Structural pixel-locked base from right/cabin progression (Cells 0,1,2,3,5 share exact perspective!)
    //    Cell 0=pristine, 1=fender crushed, 2=windshield hole, 3=door #07 gone, 5=roof collapsed & wheel bent
    const rightBase=right>=5?5:right>=3?3:right>=2?2:right>=1?1:0;
    drawCell(rightBase);

    // 2. When LEFT side rips the hood off (left >= 4), cleanly overlay Cell 4's real painted exposed twin-turbo engine!
    if(left>=4&&rightBase<5){
      drawCell(4,c=>{
        c.beginPath();
        c.moveTo(46,166);c.lineTo(132,108);c.lineTo(342,108);c.lineTo(318,186);c.lineTo(260,214);c.lineTo(66,204);
        c.closePath();
      });
    }

    // 3. When LEFT side is crushed (left >= 5) while right cabin is still standing, overlay Cell 6's crumpled front clip
    //    directly over the lower nose (keeping Cell 4's engine bay solid above it so there is ZERO transparent gap!).
    if(left>=5&&rightBase<5){
      drawCell(6,c=>{
        c.beginPath();c.moveTo(0,192);c.lineTo(272,192);c.lineTo(256,356);c.lineTo(0,356);c.closePath();
      });
    }

    // 4. Granular 24-stage surface damage details clipped cleanly inside the car silhouette!
    g.save();g.globalCompositeOperation='source-atop';

    // --- LEFT SIDE (Front bumper, twin left headlamps, grille/intercooler, hood, engine) ---
    // Sub 1+: Paint scuffs & chin splitter gouges
    if(sl>=1){
      this.poly(g,[[18,308],[108,316],[122,326],[24,322]],'rgba(28,24,30,.72)',null);
      for(let i=0;i<3;i++)this.poly(g,[[28+i*30,278+i*4],[58+i*30,272+i*3],[52+i*30,280+i*4]],'#c7b9b0',null);
    }
    // Sub 2+ (Stage 1): Buckled front-left bumper & cracked outer headlamp
    if(sl>=2&&left<5){
      this.poly(g,[[16,288],[96,298],[118,324],[24,319]],'#241e25','#7a595c',2);
      this.poly(g,[[36,210],[54,198],[68,214],[46,222]],'rgba(220,242,248,.65)','#2c343d',1.5);
    }
    // Sub 3+: Sagging front splitter & deep bumper crack
    if(sl>=3&&left<5){
      this.poly(g,[[22,258],[88,266],[106,284],[30,276]],'#291f28','#9c857d',2);
      g.strokeStyle='#18141c';g.lineWidth=3;
      g.beginPath();g.moveTo(58,236);g.lineTo(74,268);g.lineTo(64,308);g.stroke();
    }
    // Sub 4+ (Stage 2): BOTH left headlamps smashed into dark shattered glass sockets!
    if(sl>=4&&left<5){
      for(const [lx,ly,rx,ry] of [[52,208,17,15],[84,210,16,15]]){
        const lens=g.createRadialGradient(lx-3,ly-4,2,lx,ly,rx+2);
        lens.addColorStop(0,'#4e5058');lens.addColorStop(.55,'#232028');lens.addColorStop(1,'#0d1118');
        g.fillStyle=lens;g.beginPath();g.ellipse(lx,ly,rx,ry,.18,0,Math.PI*2);g.fill();
        this.poly(g,[[lx-13,ly-4],[lx-6,ly-13],[lx+2,ly-9],[lx-5,ly-2]],'#c4dfe6',null);
        this.poly(g,[[lx+4,ly+3],[lx+14,ly-2],[lx+11,ly+10],[lx+1,ly+11]],'#90adb8',null);
      }
    }
    // Sub 5+: Grille mesh bent & torn
    if(sl>=5&&left<5){
      this.poly(g,[[110,242],[242,246],[236,296],[112,292]],'#1a1c22','#5d4e50',2);
      for(let i=0;i<6;i++){
        const y=250+i*7;
        g.strokeStyle=i%2?'#889098':'#5c646d';g.lineWidth=2;
        g.beginPath();g.moveTo(116,y);g.lineTo(174,y+(i%3-1)*4);g.lineTo(232,y+2);g.stroke();
      }
    }
    // Sub 6+ (Stage 3): Intercooler ripped open with jagged twisted turbo pipes!
    if(sl>=6&&left<5){
      this.poly(g,[[104,244],[248,244],[242,306],[108,302]],'#15161c','#6e5858',2);
      for(let i=0;i<5;i++){
        const y=254+i*9;
        this.poly(g,[[114,y],[158,y+5],[218,y-2],[214,y+4],[156,y+10],[114,y+5]],'#9aa3aa',null);
      }
      this.poly(g,[[142,272],[188,256],[206,274],[170,294]],'#607284','#232934',2);
    }
    // Sub 7+: Hood popped ajar with dark seam & soot before full rip-off
    if(sl===7){
      this.poly(g,[[64,178],[274,182],[266,198],[56,192]],'#14151c','#8e7c75',2);
    }
    // Sub 8+ (Stage 4+): Scorched charred engine bay soot & bent steel framing
    if(sl>=8){
      const soot=g.createRadialGradient(184,162,14,184,162,102);
      soot.addColorStop(0,'rgba(12,12,16,.66)');soot.addColorStop(1,'rgba(12,12,16,0)');
      g.fillStyle=soot;g.fillRect(68,94,240,148);
    }

    // --- RIGHT SIDE (Fender, windshield, door #07, rear wing, roof, rear wheel) ---
    // Sub 1+: Door #07 & right fender scuff scratches
    if(sr>=1&&right<3){
      for(let i=0;i<3;i++)this.poly(g,[[364+i*16,204+i*18],[402+i*12,190+i*16],[398+i*12,197+i*16]],'#cfc2b8',null);
    }
    // Sub 3+: Spiderweb windshield fracture even before Stage 2 full hole
    if(sr===3){
      g.strokeStyle='rgba(220,248,255,.78)';g.lineWidth=1.8;
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4;
        g.beginPath();g.moveTo(298,108);g.lineTo(298+Math.cos(a)*46,108+Math.sin(a)*28);g.stroke();
      }
    }
    // Sub 5+: Door #07 sagging open with dark hinge gap before tearing off
    if(sr===5){
      this.poly(g,[[402,162],[416,158],[414,264],[398,268]],'#12141a','#99857d',2);
    }
    // Sub 7+ (Stage 4+): Rear wing spoiler torn/damaged & cabin smoke scorch
    if(sr>=7&&right<5){
      g.save();g.globalCompositeOperation='destination-out';
      g.fillRect(422,52,72,44); // Cleanly removes intact rear wing once spoiler launches off!
      g.restore();
      g.globalCompositeOperation='source-atop';
      const cabSoot=g.createRadialGradient(356,144,12,356,144,82);
      cabSoot.addColorStop(0,'rgba(14,14,18,.58)');cabSoot.addColorStop(1,'rgba(14,14,18,0)');
      g.fillStyle=cabSoot;g.fillRect(272,72,184,158);
    }
    // Sub 9+: Deep roof buckle creases before full Stage 5 cave-in
    if(sr===9){
      this.poly(g,[[222,56],[344,50],[366,68],[242,74]],'#3c1a24','#b79f96',2);
    }
    // Sub 11+ (Stage 6 right while left < 6): Rear quarter crushed & scorched
    if(right===6){
      const rearChar=g.createRadialGradient(392,216,14,392,216,108);
      rearChar.addColorStop(0,'rgba(14,12,16,.64)');rearChar.addColorStop(1,'rgba(14,12,16,0)');
      g.fillStyle=rearChar;g.fillRect(280,108,232,216);
    }
    g.restore();

    this.body=body;this.bodyKey=key;return body;
  }
  // v3.40.0 Physically accurate 3/4-perspective car ground shadow (matches exact gt-atlas tire & bumper contact points!)
  drawCarShadow(ctx){
    const totalWreck=(this.stages[0]===6&&this.stages[1]===6)?1:0;
    const rearDrop=totalWreck?26:(this.stages[1]>=5?8:0);
    const squashTight=1+Math.max(-0.04,Math.min(0.06,this.bodySquash*0.35));

    ctx.save();
    // 1. Soft outer ambient penumbra following the true 3/4 diagonal car footprint!
    ctx.fillStyle='rgba(4,8,14,.38)';
    ctx.beginPath();
    ctx.moveTo(-252*squashTight,-12);
    ctx.lineTo(-96,12*squashTight);
    ctx.lineTo(164*squashTight,3);
    ctx.lineTo(250,-66+rearDrop);
    ctx.lineTo(106,-86+rearDrop*0.8);
    ctx.lineTo(-176,-48);
    ctx.closePath();
    ctx.fill();

    // 2. Dark core underbody cast shadow directly beneath chassis sill & splitter
    ctx.fillStyle='rgba(2,5,10,.70)';
    ctx.beginPath();
    ctx.moveTo(-234,-12);
    ctx.lineTo(-76,5);
    ctx.lineTo(154,-5);
    ctx.lineTo(238,-62+rearDrop);
    ctx.lineTo(94,-76+rearDrop*0.8);
    ctx.lineTo(-162,-42);
    ctx.closePath();
    ctx.fill();

    // 3. Crisp wheel-to-concrete ambient occlusion contact patches (exact tire contact coordinates!)
    ctx.fillStyle='rgba(0,2,6,.86)';
    // Front-right wheel contact (x = 148, y = -9)
    ctx.beginPath();ctx.ellipse(148,-8,34,8.5,-0.14,0,Math.PI*2);ctx.fill();
    // Rear-right wheel contact (x = 228, y = -63 + rearDrop)
    ctx.beginPath();ctx.ellipse(226,-63+rearDrop,25,6.5,-0.12,0,Math.PI*2);ctx.fill();
    // Front-left hidden tire & chin splitter contact (x = -182, y = -11)
    ctx.beginPath();ctx.ellipse(-182,-11,48,8.5,0.06,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  // One chassis transform drives both the painted body and the reticles.
  // Keep the lowest loaded tyre on its own contact plane. A hard hit may
  // unload the opposite wheel, but can never tip a tyre through the floor.
  carPose(){
    const flat=this.stages[0]===6&&this.stages[1]===6;
    const drop=flat?8:this.stages[1]>=5?5:0;
    const angle=(flat?.024:.065)*Math.tanh(this.bodyTilt*8);
    const sy=1-STREET.clamp(this.bodySquash*.24,-.06,.12),sx=1+STREET.clamp(this.bodySquash*.1,-.03,.06);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const a=sx*cos,b=sx*sin,c=-sy*sin,d=sy*cos;
    const sink=Math.max(-182*b-11*(d-1),148*b-8*(d-1),226*b-63*(d-1));
    return {a,b,c,d,x:this.bodyShiftX,y:drop-sink};
  }
  drawCar(ctx,tick,pose=this.carPose()){
    ctx.save();ctx.translate(640,554);ctx.lineJoin='round';

    // Physically grounded 3/4 shadow stays LOCKED to the concrete floor!
    ctx.save();ctx.translate(pose.x,0);this.drawCarShadow(ctx);ctx.restore();

    const atlas=BeltArt.images.get('yard-gt');
    if(atlas){
      ctx.save();
      ctx.transform(pose.a,pose.b,pose.c,pose.d,pose.x,pose.y);
      ctx.drawImage(this.damagedBody(atlas),-256,-276,512,316);

      // Live glowing headlights (stages 0-1) & flickering amber alarm blinkers
      if(this.stages[0]<2){
        const flick=this.stages[0]===1?((tick%11<6)?0.55:0.1):0.92;
        for(const [lx,ly] of [[-202,-104],[-171,-102]]){
          const lg=ctx.createRadialGradient(lx,ly,2,lx,ly,22);
          lg.addColorStop(0,'rgba(255,252,226,'+flick+')');lg.addColorStop(1,'rgba(255,230,140,0)');
          ctx.fillStyle=lg;ctx.fillRect(lx-24,ly-24,48,48);
        }
      }
      if(this.alarmPulse>0&&this.level<10){
        for(const [bx,by] of [[-228,-82],[122,-80]]){
          const ag=ctx.createRadialGradient(bx,by,2,bx,by,18);
          ag.addColorStop(0,'rgba(255,178,42,.95)');ag.addColorStop(1,'rgba(255,112,18,0)');
          ctx.fillStyle=ag;ctx.fillRect(bx-20,by-20,40,40);
        }
      }

      // Live flickering engine flames & blue-white short-circuit electric arcs on exposed engine!
      if(this.stages[0]>=4&&!(this.stages[0]===6&&this.stages[1]===6)){
        for(let f=0;f<4;f++){
          const ph=(tick*0.28+f*1.7);
          const fx=-102+f*26+Math.sin(ph)*6, fy=-132-Math.abs(Math.cos(ph*1.3))*14;
          const fh=18+Math.sin(ph*2.1)*9;
          const fg=ctx.createRadialGradient(fx,fy,2,fx,fy-fh*.3,fh);
          fg.addColorStop(0,'rgba(255,250,190,.88)');fg.addColorStop(.48,'rgba(255,126,32,.66)');fg.addColorStop(1,'rgba(220,40,12,0)');
          ctx.fillStyle=fg;ctx.beginPath();ctx.arc(fx,fy,fh,0,Math.PI*2);ctx.fill();
        }
      }
      // Electrical wiring arcs flickering across broken headlamp / exposed turbo
      if((this.stages[0]>=2&&this.stages[0]<6)&&(tick%19<4)){
        ctx.strokeStyle='#b8f7ff';ctx.lineWidth=2;
        const ax=this.stages[0]>=4?-78:-194, ay=this.stages[0]>=4?-126:-104;
        ctx.beginPath();ctx.moveTo(ax,ay);
        ctx.lineTo(ax+(tick%3-1)*12,ay-14);ctx.lineTo(ax+(tick%5-2)*10,ay-28);
        ctx.stroke();
      }
      ctx.restore();

      // Rising ambient radiator steam & dark engine smoke plumes (world-space above car!)
      for(const sm of this.smoke){
        const u=sm.age/sm.max, a=(sm.dark?0.42:0.32)*(1-u);
        const rx=sm.x-640, ry=sm.y-554;
        const g=ctx.createRadialGradient(rx,ry,0,rx,ry,sm.r);
        if(sm.dark){
          g.addColorStop(0,'rgba(36,40,48,'+a+')');g.addColorStop(.6,'rgba(72,78,86,'+(a*.65)+')');g.addColorStop(1,'rgba(50,54,60,0)');
        }else{
          g.addColorStop(0,'rgba(218,236,244,'+a+')');g.addColorStop(1,'rgba(170,194,208,0)');
        }
        ctx.fillStyle=g;ctx.fillRect(rx-sm.r,ry-sm.r,sm.r*2,sm.r*2);
      }

      ctx.restore();return;
    }

    const bounce=this.flash*Math.sin(tick*1.9)*.31;
    for(let side=0;side<2;side++){
      ctx.save();ctx.beginPath();ctx.rect(side?0:-260,-300,260,370);ctx.clip();
      this.drawFallback(ctx,bounce,this.stages[side],tick);ctx.restore();
    }
    ctx.restore();
  }
  drawFallback(ctx,bounce,level,tick){
    ctx.translate(bounce,level>=5?11:0);
    const poly=(points,fill,stroke,width)=>this.poly(ctx,points,fill,stroke,width);
    const paint=ctx.createLinearGradient(0,-117,0,-21);
    for(const [offset,color] of [[0,'#ffaba0'],[.14,'#f44546'],[.38,'#dc343a'],[.48,'#a62033'],[.7,'#a72637'],[1,'#511c2e']])paint.addColorStop(offset,color);
    const glass=ctx.createLinearGradient(0,-170,0,-90);glass.addColorStop(0,'#abcbd9');glass.addColorStop(.36,'#49738b');glass.addColorStop(1,'#172b40');
    poly([[-225,-48],[-196,-72],[201,-72],[234,-48],[212,-19],[-213,-19]],'#232c35');
    if(level<6){
      this.wheel(ctx,-155,-32,38);this.wheel(ctx,151,-32,38);
      ctx.save();ctx.translate(0,bounce*.6);
      if(level<5){
        poly([[-155,-98],[-104,-153],[-76,-170],[15,-174],[49,-168],[119,-109],[153,-99]],paint);
        poly([[-138,-107],[-94,-153],[-76,-159],[-55,-159],[-65,-110]],level<2?glass:'#182333');
        poly([[-55,-110],[-45,-160],[13,-162],[36,-157],[89,-113]],level<2?glass:'#1b2936');
        poly([[46,-157],[59,-151],[117,-110],[100,-113]],level<2?'#8cabb5':'#283444');
      }else poly([[-125,-95],[-90,-122],[-15,-110],[27,-125],[68,-111],[117,-94]],'#86414c');
      const nose=level>=1?-83:-96;
      poly([[-235,-91],[-206,-102],[-148,-106],[47,-114],[106,-111],[level>=4?144:183,level>=4?-87:-107],[224,nose],[242,-79],[243,-47],[226,-34],[197,-31],[190,-59],[177,-73],[156,-78],[134,-74],[119,-59],[111,-32],[-112,-30],[-117,-54],[-130,-70],[-153,-77],[-176,-72],[-189,-58],[-197,-30],[-230,-36],[-241,-53]],paint);
      ctx.restore();
    }else{
      this.wheel(ctx,-154,-20,22);
      poly([[-227,-28],[-207,-55],[-164,-44],[-121,-63],[-74,-54],[-46,-78],[9,-60],[54,-73],[102,-43],[153,-57],[212,-38],[232,-20],[193,-10],[-192,-13]],paint);
    }
  }
}

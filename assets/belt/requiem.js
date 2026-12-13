// v4.2.0 • REQUIEM. Only instantiated by stage 8. Physics, warnings, voices
// and scene transitions share the fixed combat clock. No deferred callbacks.
class Requiem {
  static say(id){fighterVoice.play('rq',id,1,192);}
  static links=[
    ['狼牙・墜天撃','横突進を上下にかわし、落下点を離れろ'],
    ['獄雷十字陣','斜線を避け、電撃の隙間へ'],
    ['煉獄の毒雨','蒼炎と酸の着弾点から離れろ']
  ];
  // A ready pair can reserve a short rendezvous. Never force a character out
  // of hitstun, wakeup, a throw or a launcher to satisfy a scheduled move.
  waiting(s,e){
    return this.parade && s.tick>=this.nextLink && s.tick<this.nextLink+48 &&
      this.members.every(a=>!a.dead&&a.hp>0) && STREET.ready(e);
  }
  linkStart(s){
    const p=s.player,k=s.area-7;
    const [title,detail]=Requiem.links[k];
    this.link={k,t:0,flank:STREET.clamp(p.y+(p.y>530?-78:78),448,620),x:STREET.clamp(p.x,125,1155),y:p.y,title,detail,until:s.tick+101};
    for(const a of this.members){
      a.pose('PACT');a.cueX=a.x;a.cueY=a.y;a.cuePose=8;a.arcLift=0;
      a.invuln=s.debugMode?0:Math.max(a.invuln,27);a.warn=null;a.returning=false;a.moveHit=false;a.copyZone=null;
    }
    this.warn=null;this.flash=8;EclipseAudio.fx(sound,'phase');
  }
  linkTick(s){
    const pair=this.members,live=pair.filter(a=>a.hp>0&&!a.dead),p=s.player;
    if(live.length===1&&!live[0].avenging){
      const a=live[0];a.avenging=true;a.speed*=1.25;a.damage+=13;a.counterReady=true;
      this.burst(s,a.x,a.y,a.accent,204);s.announce('REVENGE  /  '+a.label,a.accent);
    }
    if(!this.link){
      if(s.tick>=this.nextLink&&!p.dead&&live.length===2){
        if(pair.every(STREET.ready))this.linkStart(s);
        else if(s.tick>=this.nextLink+48)this.nextLink=s.tick+52;
      }
      return;
    }
    const q=this.link,{k,x,y}=q,t=++q.t,[left,right]=pair;
    if(live.length<2||p.dead||pair.some(a=>a.state!=='PACT')||t>100){
      for(const a of pair)if(a.state==='PACT'){
        a.arcLift=0;a.pose('IDLE');a.invuln=0;a.cooldown=2;
      }
      this.nextLink=s.tick+156;this.link=null;return;
    }
    const u=Math.min(1,t/29),ease=u*(2-u);
    for(const a of pair){
      const d=a===left?1:-1;
      const lane=k===2&&d<0?q.flank:y;
      a.facing=d;a.cuePose=t<15?1:t<24?4:8;
      a.x=a.cueX+(STREET.clamp(x-365*d,80,1200)-a.cueX)*ease;
      a.y=a.cueY+(lane-a.cueY)*ease;
      if(t===29)a.launch=a.x;
      if(t<29)continue;
      if(k===0||k===1&&d===1||k===2&&d===-1){
        const fly=k!==1&&d===-1,span=fly?42:27;
        const v=STREET.clamp((t-(fly?32:35))/span,0,1);
        const end=STREET.clamp(x+(fly?0:252)*d,80,1200);
        a.x=a.launch+(end-a.launch)*v;
        a.arcLift=fly?Math.min(196,a.y-a.drawHeight-22)*4*v*(1-v):0;
        a.cuePose=v===0?8:v===1?7:fly&&v<.74?3:6;
        if(v===1)a.facing=-d;
        if(!fly&&v>0&&v<1){
          if(t%3===0)s.effects(a.x,a.y-51,a.accent,5);
          if(!a.moveHit&&Math.abs(a.x-p.x)<115&&Math.abs(a.y-p.y)<37&&p.z<100)this.connect(s,a,d,71,'charge');
        }
        if(fly&&t===74){
          this.crash(s,a.x,a.y);
          this.pulses.push({owner:a,x:a.x,y:a.y,col:a.accent,age:0,damage:56});
        }
      }else a.cuePose=t<36?10:t<76?5:11;
    }
    if(t===8){
      if(k===0){
        this.hazard('wind',x,y,142,48,right.accent,65,68,right);
        for(const d of [-1,1])this.hazard('fire',x+d*214,y,91,49,left.accent,41,62,left);
      }else if(k===1){
        this.hazard('cross',x,y,0,0,left.accent,37,69,left);
        for(const d of [-2,-1,0,1,2])this.hazard('arc',x+d*163,y,57,61,right.accent,51+9*Math.abs(d),66,right);
      }else{
        for(let j=-2;j<=2;j++)this.hazard('acid',x+138*j,q.flank,69,38,right.accent,32+(j+2)*9,63,right);
      }
    }
    if(t===29){
      EclipseAudio.fx(sound,k===2?'core':'rush');
      if(k===2)for(const j of [0,1])this.rays.push({owner:left,x:left.x+62,y:j?right.y:left.y,dir:1,height:170,age:-10-40*j,life:19,col:left.accent,damage:73});
    }
    if(k===1&&t===60)this.volley(right,3,16,55);
  }
  volley(a,count,speed,damage){
    for(let j=0;j<count;j++){
      const k=j-(count-1)/2;
      this.bolts.push({owner:a,x:a.x+a.facing*68,y:a.y,dir:a.facing,vx:a.facing*speed,
        vy:k*2.2,age:-Math.abs(k)*3,col:a.accent,damage,kind:a.undead?'acid':'plasma'});
    }
  }
  // Each lieutenant leaves a second danger behind the primary attack. Base
  // position is captured at the original cue and never tracks during wind-up.
  fury(s,e,i,x,y){
    const col=e.accent,d=e.facing,strong=e.enraged,force=e.copy?56:strong?47:39;
    const mark=(type,dx,dy,w,h,t)=>this.hazard(type,STREET.clamp(x+dx,48,1232),STREET.clamp(y+dy,445,620),w,h,col,t,force,e);
    switch(i){
      case 0:
        for(let j=0;j<(strong?3:2);j++)mark('jab',(j-1)*d*129,0,79,44,14+j*11);
        break;
      case 1:
        for(const dx of strong?[-172,0,172]:[-110,110])mark('fire',dx,0,90,43,Math.round(18+Math.abs(dx)/10));
        break;
      case 2:
        mark('cross',0,0,0,0,26);if(strong)mark('jab',0,0,102,42,45);
        break;
      case 3:
        for(let j=0;j<(strong?5:3);j++)mark('acid',d*(j-2)*107,j%2?38:-29,64,33,14+8*j);
        break;
      case 4:
        this.volley(e,strong?5:3,15,force);mark('arc',0,0,83,40,35);
        break;
      case 5:
        mark('wind',0,0,189,31,15);
        if(strong)mark('wind',0,y>535?-74:74,167,34,35);
        break;
      case 6:
        mark('acid',0,0,125,53,19);this.volley(e,5,17,68);
    }
  }
  // No invisible HP regeneration. Only the two marked siphons heal, only when
  // hurt() accepts the hit. Leap destinations lock separately before takeoff.
  revenantTick(s,b){
    const e=this.leader,p=s.player,t=b.t;
    if(b.interrupted)return;
    if(b.id==='feral'){
      const j=(t-1)%43;
      if(j===0){
        b.x=STREET.clamp(p.x,84,1196);b.y=p.y;e.fromX=e.x;e.fromY=e.y;
        e.facing=p.x>=e.x?1:-1;this.charge(s,e);
      }
      if(t>129){e.cuePose=15;return;}
      e.cuePose=j<15?4:j<25?3:j<33?6:11;
      if(j>=15&&j<=33){
        e.invuln=2;
        const v=(j-15)/18;e.arcLift=155*4*v*(1-v);
        e.x=e.fromX+(b.x-e.fromX)*v;e.y=e.fromY+(b.y-e.fromY)*v;
      }
      if(j===33){
        this.crash(s,e.x,e.y);this.strikeZone(s,e.x,e.y,146,47,83);
        if(t>100)this.pulses.push({x:e.x,y:e.y,col:e.accent,age:0,damage:64});
      }
    }else{
      // v4.2.1 [FAIR-445] Mark at 1 and 45, drain at 37 and 81: 36 frames to leave the mark (it was 20, which TITAN
      // could not walk out of at all). SunriseFilm.danger / power, LastAct.advancePattern and the pattern length follow.
      e.cuePose=t<35?10:t<45?5:t<86?9:7;
      if(t===1||t===45){
        b.x=p.x;b.y=p.y;e.facing=p.x>=e.x?1:-1;
        for(const d of [-1,1])this.hazard('acid',b.x+218*d,b.y,74,44,e.accent,47,63,e);
      }
      if(t===37||t===81){
        const dx=Math.abs(p.x-b.x),dy=Math.abs(p.y-b.y);
        if(dx<118&&dy<43&&p.z<94&&this.connect(s,{},e.facing,79)){
          e.hp=Math.min(e.hp+92,e.maxHp);e.hudHp=Math.max(e.hudHp,e.hp);
          s.announce('DRAIN   +92',e.accent);
          b.drain=t;
        }
        this.burst(s,b.x,b.y,e.accent,210);this.volley(e,5,16,58);EclipseAudio.fx(sound,'core');
      }
    }
  }
}

// Measured connected alpha bounds, in gate order. Some extended claws and
// horizontal KO poses reach across the nominal 4×4 grid. Prepare once on
// image decode so neither haze nor fragments from adjacent cels are drawn.
const RequiemArt={
  cells:{
    voss:[[16,19,264,289],[318,24,289,283],[650,23,276,288],[968,3,268,308],[11,351,271,267],[309,321,307,300],[629,338,342,272],[952,372,291,249],[17,656,247,274],[317,655,293,272],[640,632,278,291],[953,677,297,239],[17,970,259,267],[292,945,326,255],[593,1053,362,141],[963,996,276,241]],
    maw:[[23,15,252,295],[334,19,273,288],[645,24,273,282],[974,6,258,309],[10,357,276,257],[310,319,301,302],[628,329,317,270],[952,364,292,252],[9,655,277,277],[324,647,287,284],[642,629,276,303],[949,678,297,248],[7,968,294,277],[316,961,305,232],[586,1079,352,154],[956,993,286,250]],
    shogun:[[20,0,276,310],[324,4,287,306],[645,2,276,307],[962,4,281,306],[4,331,285,283],[311,316,313,302],[633,318,355,301],[941,341,305,275],[7,625,290,305],[312,630,303,301],[631,627,296,303],[949,648,298,278],[8,953,284,290],[294,952,333,238],[582,1092,368,135],[961,984,287,255]],
    vesper:[[38,6,256,299],[348,7,262,294],[650,8,272,292],[965,5,276,296],[11,325,294,283],[320,319,301,289],[622,317,344,276],[952,332,285,277],[19,630,277,291],[320,631,294,289],[646,618,268,307],[955,637,293,280],[9,948,296,289],[321,946,301,234],[603,1034,335,192],[962,969,282,265]],
    warden:[[19,13,257,292],[324,28,282,277],[634,38,293,268],[953,5,282,306],[9,350,278,267],[314,318,294,298],[628,335,345,269],[923,376,319,240],[16,644,277,277],[318,653,295,267],[637,634,295,289],[947,692,300,229],[11,971,293,269],[321,948,289,277],[610,1100,318,138],[956,1010,282,228]],
    drake:[[17,8,263,298],[320,14,289,292],[645,13,273,293],[961,4,277,298],[7,339,274,278],[315,319,300,298],[627,319,355,286],[945,361,303,259],[7,648,289,279],[317,651,299,280],[638,633,295,294],[941,655,307,271],[7,964,300,272],[308,948,300,257],[542,1109,393,130],[948,1003,292,240]],
    revenant:[[1,8,300,290],[324,12,294,288],[638,7,294,298],[959,10,290,295],[6,385,309,214],[311,321,311,298],[629,340,316,217],[943,350,308,247],[5,637,297,296],[315,685,318,249],[638,626,285,312],[948,667,302,260],[3,949,312,301],[324,947,297,298],[605,1033,329,214],[944,981,307,261]]
  },
  atlas:new Map(),
  prepare(key,img){
    const rects=this.cells[key];
    if(!rects)return;
    const raw=document.createElement('canvas');raw.width=img.width;raw.height=img.height;
    const g=raw.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
    const min=key==='revenant'?156:79;
    const frames=rects.map(([x,y,w,h])=>{
      const src=g.getImageData(x,y,w,h),rgba=src.data;
      const stack=new Int32Array(w*h),visited=new Uint8Array(w*h);
      // Keep the contiguous figure. Remove small stray components.
      for(let z=0;z<w*h;z++){
        if(visited[z]||rgba[4*z+3]<min)continue;
        let count=1;stack[0]=z;visited[z]=1;
        for(let j=0;j<count;j++){
          const u=stack[j];
          for(let d=0;d<4;d++){
            const v=d===0?u-w:d===1?u+w:d===2?u-1:u+1;
            if((d===2&&u%w===0)||(d===3&&v%w===0)||v<0||v>=w*h||visited[v]||rgba[4*v+3]<min)continue;
            stack[count++]=v;visited[v]=1;
          }
        }
        if(count>900)for(let j=0;j<count;j++)visited[stack[j]]=2;
      }
      for(let j=0;j<w*h;j++)rgba[4*j+3]=visited[j]===2?Math.min(255,(rgba[4*j+3]-min+8)*6):0;
      const frame=document.createElement('canvas');frame.width=w;frame.height=h;
      frame.getContext('2d').putImageData(src,0,0);return frame;
    });
    this.atlas.set(Object.keys(this.cells).indexOf(key),frames);
  },
  draw(c,i,n,x,y,h,d){
    const frames=this.atlas.get(i);
    if(!frames)return false;
    const cell=frames[n],k=h/frames[0].height;
    const anchor=n===6||n===9?.43:n===13?.56:.5;
    c.save();c.translate(x,y);c.scale(d*k,k);c.imageSmoothingEnabled=true;
    c.drawImage(cell,-cell.width*anchor,-cell.height);c.restore();return true;
  },
  body(a,c){
    const st=a.state,i=a.gateId,f=a.f,h=a.drawHeight,d=a.facing;
    if(!this.atlas.has(i))return false;
    let n=0;
    if(a.dead||st==='KNOCKDOWN')n=14;
    else if(st==='WAKEUP')n=f<4?14:f<12?15:4;
    else if(st==='HIT_AIR')n=13;
    else if(st==='HIT_STAND'||st==='GRABBED')n=12;
    else if(st==='WALK_F')n=[1,0,2,0][Math.floor(a.gait*a.speed/28)%4];
    else if(st==='PACT'||st==='CROWN')n=a.cuePose;
    else if(st==='ECLIPSE'){
      const u=a.darkTime;
      const poses={fist:[4,8,9,6,7],rush:[1,4,6,6,7],core:[8,10,5,9,0],quake:[4,10,11,11,15]};
      n=poses[a.darkMove][u<.19?0:u<.4?1:u<.53?2:u<.68?3:4];
    }
    c.save();c.scale(1/a.scale,1/a.scale);c.translate(0,-(a.arcLift||0));
    if(a.flashTimer>0)c.filter='brightness(1.8)';
    else if(a.burnTicks>0)c.filter='sepia(.8) saturate(3)';
    else if(a.blueBurnTicks>0)c.filter='saturate(2) hue-rotate(150deg)';
    if(n===6||n===3){
      c.save();c.globalAlpha*=.17;this.draw(c,i,n,-d*98,0,h,d);
      c.globalAlpha*=1.4;this.draw(c,i,n,-d*51,0,h,d);c.restore();
    }
    this.draw(c,i,n,0,0,h,d);c.filter='none';
    if(!a.dead&&a.hp>0&&n<12){
      c.globalCompositeOperation='lighter';
      const col=a.accent,t=a.animTick;
      if(a.undead){
        if(n===0||n===5||n===10)EclipseStage.halo(c,d*16,-h*.59,81+18*Math.sin(t*.23),col,.54);
        for(let j=0;j<16;j++){
          const u=(t+51*j)%83;c.globalAlpha=.77-u/110;c.fillStyle=col;
          c.fillRect(Math.sin(j*83+t*.04)*143,-3.7*u,3,7);
        }
      }else if(n>=5||a.avenging)EclipseStage.halo(c,d*38,-h*.48,85,col,a.avenging?.47:.27);
    }
    c.restore();return true;
  }
};
// Twin dialogue is laid out once. Each beat owns its artwork, spoken line,
// speaker and subtitle. Frames include the recorded line and a breath.
const FirstLight={
  rescue:[
    [174,'mFound','ルカ、私よ。声、聞こえる？','knock',1,'要塞屋上　／　支配装置、停止'],
    [191,'lWall','ブラックゲートの独房さ、壁が厚くて声も届かなかったよね。','knock',0,'あの頃　／　ブラックゲート刑務所'],
    [153,'mCode','だから二回、壁を叩いた。「ここにいるよ」って。','knock',0],
    [174,'lWake','ミーシャ……あんたはいつも、返事をくれた。','knock',1,'現在　／　要塞屋上'],
    [207,'lFear','この手が何をしてるか、ずっと見えてた。止められなかった……。','knock',1],
    [201,'mHand','もう、あんたの手よ。ねえ、あの扉を一緒に持ち上げて。','promise',0,'崩落した脱出口　／　非常扉の前'],
    [188,'lGate','二人で支えたら……私たちは、こっちに取り残されるよ。','promise',0],
    [195,'mChoice','あの人が、私たちを自由にしてくれた。今度は私たちの番よ。','promise',0],
    [144,'rescueL','……借りを返すだけだから。','rebirth',0,'非常扉　／　手動開放'],
    [135,'rescueM','早く行きなさい！　振り返らないで！','rebirth',0]
  ],
  hatch:[[184,'mHatch','ルカ、足元の点検口！　私の手を取って！','promise',1,'非常扉の内側　／　崩れる足場']],
  reply:[
    [203,'mWait','お願い……ルカ、返事をして。','relics',0,'要塞崩落後　／　瓦礫の下から'],
    [142,'lBack','……ここにいるよ。今度は私が返事する番でしょ。','alive',0,'要塞地下　／　保守通路'],
    [135,'mCry','もう……心配させないでよ。','alive',0],
    [188,'lHome','もう、誰の命令も聞かない。ここから出よう、ミーシャ。','alive',1,'要塞地下　／　保守通路'],
    [147,'mHome','うん。一緒にね。二人で。','alive',1]
  ],
  timeline(){
    let clock=0;
    this.lines=[];this.stops=[];
    const add=seq=>{
      let prev,place;
      for(const [len,id,line,pic,row,where] of seq){
        const start=clock;
        if(where)place=where;
        const same=prev&&prev.pic===pic&&prev.row===row;
        const luka=id[0]==='l'||id==='rescueL';
        const knocks=id==='mCode'?[26,42]:id==='lWake'?[111,127]:id==='mWait'?[143,159]:[];
        prev={id,line,pic,row,place,luka,start,end:clock+=len,knocks,cut:same?prev.cut:start};
        this.lines.push(prev);this.stops.push(start);
      }
    };
    add(this.rescue);this.escape=clock;this.stops.push(clock);clock+=112;
    add(this.hatch);this.blast=clock;clock+=77;
    this.hero=clock;this.stops.push(clock);clock+=370;
    this.credits=clock;this.stops.push(clock);clock+=735;
    this.relics=clock;add(this.reply);
    this.closing=clock;this.stops.push(clock);clock+=185;this.ready=clock;this.stops.push(clock);
  },
  cue(t){return this.lines.find(q=>q.start<=t&&t<q.end);},
  tick(ex,s){
    let t=s.resultTick;
    if(t>this.ready)return false;
    const press=STREET.press('Enter','Space','KeyJ','KeyZ');
    if(press&&t>30&&t<this.ready){
      t=s.resultTick=this.stops.find(v=>v>t);
      fighterVoice.stopAll();
    }
    const cue=this.cue(t);
    if(t===1||t===this.relics||t===this.escape||t===this.hero)fighterVoice.stopAll();
    if(t===1||cue?.id==='lBack'&&t===cue.start)ex.musicAt(5);
    if(t===this.blast||t===this.relics||t===this.ready)ex.musicAt(-1);
    if(cue){
      const u=t-cue.start;
      if(u===9){
        if(cue.id.startsWith('rescue'))LastAct.speak(cue.id);
        else Requiem.say(cue.id);
        if(cue.id==='rescueL')SunriseFilm.beep('servo',.72);
      }
      if(cue.knocks.includes(u))SunriseFilm.beep('knock',1);
    }
    if(t===this.escape){s.player.pose('STREET_DASH');s.player.facing=1;s.player.invuln=0;}
    if(t>=this.escape&&t<this.escape+108){s.player.f++;s.player.animTick++;s.player.runGait+=1.08;}
    if(t===this.escape+14||t===this.blast)EclipseAudio.fx(sound,'quake');
    if(t===this.blast+17)EclipseAudio.fx(sound,'death');
    if(t===this.hero){s.player.pose('VICTORY');ex.musicAt(2);}
    if(t===this.hero+28)LastAct.speak(s.player.data.id,0);
    if(t===this.closing+8)LastAct.speak('echoL',0);
    if(t===this.closing+52)LastAct.speak('echoM');
    if(press)input.just={};
    return true;
  },
  dialogue(c,cue,t){
    const f=SunriseFilm,{line,pic,row,place,luka,start,cut,knocks}=cue;
    const u=t-start,v=t-cut,col=luka?'#ff9876':'#8bddff';
    const full=pic==='rebirth'||pic==='relics',memory=pic==='knock'&&!row;
    const name=full?pic:'rq-'+pic;
    const standing=pic==='alive'&&row===1;
    const y=full?43:126,h=full?593:standing?318:346;
    if(!full){
      c.save();c.globalAlpha=.16;f.photo(c,name,0,40,W,638,row,2,1.24);c.restore();
      f.band(c,0,0,W,164,'#030811ff','#06081000',false);
    }
    if(SunriseArt.pic(name)&&((pic==='knock'&&row===1&&cut!==0)||(pic==='promise'&&row===0))){
      // A closer shot on the speaker. The partition and the joined hands
      // remain onscreen even when the other sister answers.
      const im=SunriseArt.pic(name),z=1.19+.065*f.sat(u/(cue.end-cue.start));
      const sw=(im.width-6)/z,sh=sw*h/W;
      const h0=im.height/2,offset=(im.width-sw)*(luka?.12:.88);
      c.drawImage(im,offset,row*h0+(h0-sh)*.36,sw,sh,0,y,W,h);
      f.flash(c,.39*(1-u/10),'#080919');
    }else f.photo(c,name,0,y,W,h,row,full?1:2,standing?1.002:1.025+.073*f.sat(v/540));
    if(memory)f.fill(c,'#2d579631',0,y,W,h);
    if(!memory&&pic!=='alive'&&pic!=='relics')f.spark(c,t,39);
    if(pic==='promise'&&row===1)f.fragments(c,685,346,u-4,.73,36);
    if(!full){
      f.fill(c,'#f3dac66b',0,y,W,1);f.fill(c,'#f3dac66b',0,y+h,W,1);
    }
    f.band(c,0,399,W,258,'#05081300','#050813ff',false);
    f.band(c,0,39,770,85,'#060d18df','#060d1800');
    f.text(c,place,71,92,19,'#f5deb6','left');
    for(const k of knocks){
      const age=u-k;
      if(age<0||age>=37)continue;
      const x=memory?600:pic==='relics'?650:704;
      c.save();c.globalAlpha=1-age/37;c.lineWidth=2.7;c.strokeStyle=col;
      c.beginPath();c.arc(x,312,6+age*2.6,0,2*Math.PI);c.stroke();c.restore();
    }
    f.fill(c,col,73,526,5,85);
    f.text(c,luka?'LUKA   /   ルカ':'MISHA   /   ミーシャ',99,554,20,col,'left');
    f.text(c,'「'+line+'」',96,608,27,'#fff8e6','left');
    if(v<15)f.flash(c,1-v/15,'#040713');
  }
};
FirstLight.timeline();

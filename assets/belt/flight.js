// v3.49 MIDNIGHT EXPRESS. One continuous wide painting per room, calibrated to the same floor.
// World time belongs to StreetGame. All cutscene logic uses ticks, never the number of draws.
class Flight {
  constructor() {
    this.landing=0;
    this.ambience=0;
    this.floor=[.715,.716,.745,.700,.779,.778,.804,.758,.785,.678,.773,.713];
    this.luggage=[[16,14,371,347],[471,7,353,362],[877,2,394,362],
      [27,527,360,230],[450,370,379,419],[934,388,267,399],
      [6,806,405,399],[424,866,426,270],[882,792,382,427]];
    this.pilotLines=[
      'もう誰にも、この機は渡さない。','見えた！　あの海の向こうだ！','夜が明けるわ。もう少しよ。','巨体を預けるには、いい翼だ。','風が変わった。ここで決める。','朝日を浴びてご到着よ。'
    ];
  }
  img(name){return BeltArt.images.get('flight-'+name);}
  unit(x){return Math.max(0,Math.min(1,x));}
  ease(x){x=this.unit(x);return x*x*(3-2*x);}
  glow(c,x,y,r,color,a=1,ry=r){
    if(a<=0)return;
    c.save();c.translate(x,y);c.scale(1,ry/r);c.globalAlpha*=Math.min(1,a);c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);g.addColorStop(.18,color+'88');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
  }
  beacon(c,x,y,t,r=16,color='#ff3b25'){
    const a=.13+.84*Math.max(0,Math.cos(t*.084))**10;
    this.glow(c,x,y,r,color,a);this.glow(c,x,y,r*1.9,color,a*.55,2);
  }
  // The props atlas has different transparent borders on each cell. Align the
  // visible wheels/feet with the support plane, including the conveyor belt.
  suitcase(c,n,x,y,height,shadow=true){
    const sheet=this.img('props');if(!sheet)return;
    const [l,t,w,h]=this.luggage[n],width=height*w/h;
    const inset=[9,13,8,12,9,11,25,16,16][n]*height/h;
    if(shadow){
      c.save();c.fillStyle='rgba(0,5,21,.52)';c.beginPath();c.ellipse(x,y-3,width*.54,Math.max(5,width*.11),0,0,Math.PI*2);c.fill();c.restore();
    }
    c.drawImage(sheet,l,t,w,h,x-width/2,y-height+inset,width,height);
  }
  drawProp(c,p){
    const n={suitcase:0,kiosk:5,cargo:2,trolley:1}[p.flightType]??0;
    const h=[80,112,127,0,0,144][n];
    c.save();c.translate(p.x,p.y);
    // Keep the contact patch level as a damaged prop tips onto its left foot.
    const span=h*this.luggage[n][2]/this.luggage[n][3];
    c.fillStyle='#00061975';c.beginPath();c.ellipse(0,-4,span*.54,span*.103,0,0,Math.PI*2);c.fill();
    if(p.hp<p.maxHp){c.translate(0,-span*.024);c.rotate(-.074);}
    this.suitcase(c,n,0,0,h,false);
    if(n===5)this.glow(c,6,-106,27,'#80deff',.14+.12*Math.cos(this.ambience*.065));
    // A traveling glint marks the breakable luggage without adding another HUD icon.
    const u=(this.ambience+Math.floor(p.x*.42))%170;
    if(u<28){const a=Math.sin(Math.PI*u/28);this.glow(c,18-u,-h*.78,16,'#ffda85',a);this.glow(c,18-u,-h*.78,30,'#fff9cc',a,2);}
    c.restore();
  }
  draw(s,c){
    const i=s.area,room=s.areaData(),w=room.right-room.left,t=s.tick;
    const img=this.img('area-'+i),x=room.left-Math.round(s.camera);
    c.fillStyle='#081324';c.fillRect(-32,-32,W+64,H+64);
    if(!img)return;
    c.translate(x,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    // The last room is narrower. Crop its wings, keeping the flight deck at person scale.
    const h=img.height,edge=Math.round(h*this.floor[i]),crop=i===11?228:0,sw=img.width-crop*2;
    if(i===6){
      // Keep the chair backs below the fighters' heads. The overhead lockers occupy the extra height.
      const rack=135;
      c.drawImage(img,0,0,sw,rack,0,0,w,205);
      c.drawImage(img,0,rack,sw,edge-rack,0,205,w,235);
    }else c.drawImage(img,crop,0,sw,edge,0,0,w,440);
    c.drawImage(img,crop,edge,sw,h-edge,0,440,w,206);
    if(i<=5)this.terminal(s,c,i,t,w);else this.cabin(s,c,i,t,w);
    // Soft contrast separation with the inked bodies, anchored under the floor lights.
    const shade=c.createLinearGradient(0,100,0,646);
    shade.addColorStop(0,'#03081f02');shade.addColorStop(.68,'#090f2855');shade.addColorStop(.89,'#03081c20');shade.addColorStop(1,'#03081c69');
    c.fillStyle=shade;c.fillRect(0,100,w,546);
    if(!s.locked&&i<11){
      const start=s.flightWaveAt===null?w-330:s.flightWaveAt-110-room.left;
      c.save();c.globalCompositeOperation='lighter';
      for(let n=0;n<3;n++){
        const px=start+n*39; c.globalAlpha=.28+.25*Math.sin(.1*t-n*1.5);
        c.strokeStyle='#ffe98f';c.lineWidth=4;c.beginPath();c.moveTo(px,535);c.lineTo(px+22,545);c.lineTo(px,555);c.stroke();
      }
      c.restore();
    }
  }
  terminal(s,c,i,t,w){
    if(i===0){
      // Stray droplets in the light around the porte-cochere. The canopy keeps the centre dry.
      for(let j=0;j<75;j++){
        const u=(j*163+140)%w, y=(j*109+10*t)%522;
        if(u>735&&u<2140)continue;
        c.fillStyle='#b3e3ff5c';c.fillRect(u-y*.09,y,1,9+j%7);
        if(y>485){c.strokeStyle='#8bb3da72';c.beginPath();c.ellipse(u-y*.09,522,(y-485)/4,2,0,0,7);c.stroke();}
      }
      for(const px of [63,437,652,736,847,1844,2039,2208]){
        this.beacon(c,px,396,t+px,19,'#51dcff');
        this.glow(c,px,499,6,'#63cfff',.25+.12*Math.sin(.065*t+px),49);
      }
      this.suitcase(c,4,945,443,135);
    } else if(i===1){
      // Split flap departures. A few lit rows ripple, no flashing over the fighters.
      const n=(t/8|0)%21;
      c.fillStyle='#ffc04922';c.fillRect(832,133+n*5,662,4);
      const r=(t/72|0)%57;
      for(let j=0;j<14;j++){
        c.fillStyle=(j+r)%5===0?'#7d4800a0':'#ffdd7844';c.fillRect(835+(r*37+j*9)%630,140+(7*r)%95,6,9);
      }
      this.suitcase(c,8,1625,445,162);this.suitcase(c,8,728,445,162);
    } else if(i===2){
      for(let j=0;j<18;j++){
        const u=(t/330+j/18)%1;c.fillStyle='#ffeec99a';c.fillRect(613+345*u,413-314*u,9,2);
      }
      const a=.4+.38*Math.sin(.025*t);
      this.glow(c,1327,226,130,'#ffdf87',a*.5);this.glow(c,1327,230,187,'#fff8cd',a*.65,3);
      this.suitcase(c,4,2001,450,164);
    } else if(i===3){
      // Carry bags behind the retaining rail. Keep machines anchored to their painted shafts.
      for(const [x,y,r] of [[501,139,73],[895,133,77]]){
        c.save();c.translate(x,y);c.rotate(t*(x<600?.05:-.043));
        for(let k=0;k<6;k++){
          c.rotate(Math.PI/3);c.fillStyle='#e3f9ff47';c.beginPath();c.moveTo(6,0);c.lineTo(r,-22);c.lineTo(r,-1);c.closePath();c.fill();
        }
        c.restore();
      }
      this.baggage(c,t,w);
      for(let k=0;k<=2;k++)this.beacon(c,101+1120*k,232,t+12*k,46);
    } else if(i===4){
      this.beacon(c,2180,44,t,27);this.beacon(c,1112,42,t+31,26);
      this.glow(c,585,248,115,'#ff9b27',.16+.06*Math.sin(.062*t));
      this.suitcase(c,7,728,445,90);
    } else {
      for(let j=0;j<7;j++){
        const u=(1+Math.cos(t*.05-1.2*j))*.5;
        this.glow(c,104+j*308,417,46,'#ffc362',u*.86,14);
      }
      this.glow(c,2257,380,145,'#ffd68d',.4+.18*Math.sin(.026*t));
    }
    if(i===1||i===2||i===4){
      const u=(t*2.2+250*i)%3300-390;c.save();c.beginPath();c.rect(0,444,w,195);c.clip();
      const g=c.createLinearGradient(u,0,u+290,82);g.addColorStop(0,'#c1ebff00');g.addColorStop(.65,'#d6ebff10');g.addColorStop(1,'#c1ebff00');
      c.fillStyle=g;c.fillRect(u-100,444,430,200);c.restore();
    }
  }

  baggage(c,t,w){
    // A separate return belt in front of the fixed sorting lanes. Leave the
    // three striped piers and the rail above the moving silhouettes intact.
    const img=this.img('area-3'),edge=Math.round(img.height*this.floor[3]);
    c.save();c.beginPath();
    for(const [l,r] of [[0,70],[144,1131],[1213,2284],[2348,w]])c.rect(l,269,r-l,165);
    c.clip();
    const belt=c.createLinearGradient(0,379,0,414);
    for(const [u,color] of [[0,'#171728'],[.33,'#353549'],[.38,'#898690'],[.46,'#18182b'],[1,'#080f20']])belt.addColorStop(u,color);
    c.fillStyle=belt;c.fillRect(0,379,w,35);
    const d=(t*1.65)%2520;
    c.strokeStyle='#716b6588';c.lineWidth=1;c.beginPath();
    for(let x=d%30-30;x<w;x+=30){c.moveTo(x+3,381);c.lineTo(x,391);}
    c.stroke();
    for(let k=0;k<15;k++){
      const x=(k*168+d)%2520-80;
      const [n,h]=[[3,65],[0,84],[3,59],[3,69],[0,91]][k%5];
      c.save();c.translate(x,390);if(k%2)c.scale(-1,1);
      this.suitcase(c,n,0,0,h);c.restore();
    }
    // Cut the original guard rail out of the painting at its actual height.
    c.beginPath();c.rect(0,356,w,8);c.rect(0,390,w,28);
    for(const x of [146,257,333,432,552,666,772,899,1015,1130,1213,1311,1397,1492,1626,1738,1845,1962,2084,2199]){
      c.rect(x-5,362,10,34);
    }
    c.clip();c.drawImage(img,0,0,img.width,edge,0,0,w,440);c.restore();
  }

  // Fade the cloud layer to zero just inside each window. A single narrow
  // reusable strip is sufficient. The wing seats and first-class curtains
  // stay in front of the view and the central flower stands remain opaque.
  passengerGlass(i,w){
    if(this.glass?.room===i)return this.glass;
    const [centres,y,rx,ry]=i===6?[[404,690,985,1282,1585,1893,2198],266,80,34]
      :i===8?[[580,720,969,1104,1356,1488,1737,1875],317,53,48]
      :[[1241,1463,1691,1922,2154],237,71,77];
    const mask=document.createElement('canvas'),strip=document.createElement('canvas');
    mask.width=strip.width=w;mask.height=strip.height=2*ry;
    const m=mask.getContext('2d');
    for(const x of centres){
      m.save();m.translate(x,ry);m.scale(rx,ry);
      const fade=m.createRadialGradient(0,0,0,0,0,1);
      fade.addColorStop(0,'#fff');fade.addColorStop(.59,'#fffe');fade.addColorStop(1,'#fff0');
      m.fillStyle=fade;m.fillRect(-1,-1,2,2);m.restore();
    }
    return this.glass={room:i,top:y-ry,mask,strip,ctx:strip.getContext('2d')};
  }
  cabin(s,screen,i,t,w){
    const sky=this.img('skies'),phase=s.bossPhaseBlend||0;
    let c=screen;
    if(i===7){
      for(let k=0;k<10;k++)this.beacon(c,[134,416,642,815,932,1082,1426,1687,2018,2247][k],84,t+k*8,29,k%2?'#ff3926':'#72dfff');
      for(let k=0;k<11;k++){
        const v=(t/80+k*.09)%1;
        this.glow(c,874+Math.sin(v*4)*16,215-v*116,14+v*28,'#e2ecff',.06*Math.sin(v*Math.PI),30);
      }
    }else if(i===9){
      for(let k=0;k<5;k++){
        this.beacon(c,150+k*511,169,t+12*k,63);
        this.glow(c,150+k*511,495,18,'#ff4924',.22*(.5+.5*Math.cos(.084*t+k)),59);
      }
      this.glow(c,w-43,286,314,'#ffbd65',.23+.08*Math.sin(t*.032));
      // Sunlight and fine windblown fibres enter through the open rear hatch.
      const beam=c.createLinearGradient(w-531,502,w-20,209);
      beam.addColorStop(0,'#ffae4600');beam.addColorStop(.7,'#ffcc751e');beam.addColorStop(1,'#ffe7b64d');
      c.save();c.globalCompositeOperation='lighter';c.fillStyle=beam;c.beginPath();
      c.moveTo(w,137);c.lineTo(w-176,220);c.lineTo(w-706,585);c.lineTo(w-288,507);c.lineTo(w,308);
      c.fill();
      for(let k=0;k<35;k++){
        const u=(t*(.004+k%5*.00068)+k*.618)%1;
        c.globalAlpha=.7*Math.sin(Math.PI*u);c.fillStyle='#ffe7ad';
        c.fillRect(w-595*u,186+(k*59)%125+178*u+Math.sin(t*.11+k)*11,1+k%4,1.8);
      }
      c.restore();
    }else if(sky){
      // Only the exterior passes behind the window frames. These apertures use the painters' coordinates.
      const glass=i!==11?this.passengerGlass(i,w):null;
      if(glass){c=glass.ctx;c.clearRect(0,0,w,glass.strip.height);}
      c.save();c.beginPath();
      if(glass)c.translate(0,-glass.top);
      if(i===11){
        // windshield panes excluding the supporting bars and the raised instrument panels
        for(const pane of [
          [[0,79],[164,103],[163,117],[108,229],[91,244],[69,250],[0,250]],
          [[157,248],[216,126],[233,108],[494,121],[500,130],[455,242],[437,256],[165,256]],
          [[497,243],[542,134],[559,123],[768,127],[784,156],[784,240],[718,240],[638,256],[619,256],[611,228],[552,227],[543,257],[499,255]],
          [[817,158],[830,128],[1041,123],[1059,134],[1106,243],[1102,256],[1063,256],[1053,228],[996,227],[985,256],[962,256],[883,240],[818,240]],
          [[1102,132],[1108,121],[1366,108],[1385,124],[1445,248],[1438,256],[1164,256],[1148,245]],
          [[1438,104],[1600,79],[1600,250],[1523,248],[1495,232],[1439,116]]]){
            pane.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
          }
      }
      if(!glass)c.clip();
      // Scroll a cloud bank in two mirrored sections. Fade below its skyline to preserve the painted sun.
      const span=1330,offset=t*(i===11?.82:.46)%(span*2),cy= i===8?297:i===6?224:198;
      c.globalAlpha=i===11?.26:.32;
      for(let n=0;n<4;n++){
        // Adjacent mirrored sections have the same edge. Snap the shared
        // boundary only, preserving the subpixel pan within each section.
        const left=n*span-offset;
        c.save();c.beginPath();c.rect(Math.round(left),0,span,440);c.clip();
        c.translate(left+(n%2?span:0),cy+Math.sin(t*.025)*7);c.scale(n%2?-1:1,1);
        c.drawImage(sky,0,159,sky.width,464,-1,-106,span+2,310);c.restore();
      }
      if(i===11 && phase){
        // The jet banks into a dive during the second phase. Only the view outside the glass tilts.
        c.save();c.globalAlpha=.97*phase;c.translate(800,185);
        c.rotate(phase*(.105*Math.sin(t*.018)+.028*Math.cos(t*.031)));
        const sh=sky.height/2-6,drop=this.ease((Math.sin(.022*t)+1)*.5);
        c.drawImage(sky,0,sky.height-sh,sky.width,sh,-958+86*Math.cos(t*.014),-290-180*drop,1960,1104);
        c.restore();
      }
      c.globalAlpha=.33;
      const shine=c.createLinearGradient(0,cy-96,0,cy+140);shine.addColorStop(0,'#435aa400');shine.addColorStop(.48,'#ffd19590');shine.addColorStop(1,'#ff965546');
      c.fillStyle=shine;c.fillRect(0,0,w,450);
      c.restore();
      if(glass){
        c.save();c.globalCompositeOperation='destination-in';c.drawImage(glass.mask,0,0);c.restore();
        c=screen;c.drawImage(glass.strip,0,glass.top);
      }
      if(i===11){
        for(let k=0;k<31;k++){
          const x=51+(k*53)%1510,y=270+(k*17)%62;this.beacon(c,x,y,t*1.8+k*63,9,k%4?'#00ecff':'#ffb234');
        }
        c.save();c.translate(800,291);c.rotate(t*.038);
        c.fillStyle='#19fbc247';c.beginPath();c.moveTo(0,0);c.arc(0,0,27,-.62,0);c.closePath();c.fill();c.restore();
        this.glow(c,928,197,198,'#ffa048',.24+.12*Math.sin(t*.021));
      }
      if(i===8||i===10){
        for(let j=0;j<18;j++){
          const x=(j*197+31)%w;const a=Math.max(0,Math.sin(.051*t+.34*j))**12;
          this.glow(c,x,81+(j*77)%212,24,'#ffce73',a*.71,2);
          this.glow(c,x,81+(j*77)%212,2,'#ffedc1',a*.65,18);
        }
      }
    }
    // In the second phase the red cabin warning lights replace the gold reading lights.
    if((i===8||i===11)&&phase){
      const a=phase*(.57+.39*Math.cos(t*.095));
      for(let k=0;k<5;k++)this.glow(c,w*(k+.5)/5,64,285,'#ff321e',.69*a);
      c.save();c.globalAlpha=.13*a;c.fillStyle='#ed1f14';c.fillRect(0,0,w,641);c.restore();
    }
    if(i===6||i===7||i===9)for(let j=0;j<17;j++)this.glow(c,86+j*142,438,28,i===9?'#ff652c':'#39d9ff',.26+.23*Math.sin(t*.06-.67*j),6);
  }
  fore(s,c){
    // Keep the playable floor visible: props on the near side recede if an actor is close.
    const i=s.area,x=s.areaData().left;
    c.save();c.translate(x,0);c.beginPath();c.rect(0,0,s.areaData().right-x,641);c.clip();
    const items=[
      [[8,32,200],[7,1751,96]],[[4,94,202],[7,1463,108]],[[8,698,185],[7,2150,126]],
      [[2,59,156],[3,1489,98]],[[8,76,195],[7,1407,96]],[[3,42,80]],
      [[3,818,101]],[[1,45,164],[3,1586,90]],[[7,101,104],[7,2243,104]],
      [[2,57,166],[2,1430,122]],[[8,98,202],[7,1821,103]],[]][i];
    const actors=[s.player,...s.enemies];
    for(const [n,px,h] of items){
      const sx=px+.12*(px-Math.round(s.camera)+x-640);
      let close=0;
      for(const a of actors){
        const coverX=this.ease((h+64-Math.abs(a.x-x-sx))/92);
        const coverY=this.ease((a.y-a.z-(686-h)+66)/74);
        close=Math.max(close,coverX*coverY);
      }
      c.save();c.globalAlpha=.93-.82*close;
      this.suitcase(c,n,sx,686,h,false);c.restore();
    }
    const shade=c.createLinearGradient(0,602,0,642);shade.addColorStop(0,'#03091b00');shade.addColorStop(1,'#0609186e');c.fillStyle=shade;c.fillRect(0,602,s.areaData().right-x,40);
    c.restore();
  }
  // Short, overlapping bursts keep the sound behind combat without leaving a looping source on pause.
  update(s){
    const n=++this.ambience;
    if(s.area===0 && n===20)this.chime();
    if(s.area>=5 && n%54===0)this.jetSound(.041,1.27,1);
    if(s.area===3 && n%112===0)this.jetSound(.06,1.68,.54);
  }
  silence(){
    if(!this.bus)return;
    this.bus.disconnect();this.bus=null;
  }
  audioBus(){
    if(!this.bus){
      this.bus=sound.ctx.createGain();this.bus.connect(sound.seGain);
    }
    return this.bus;
  }
  chime(landed=false){
    if(!sound.ctx||sound.muted||!sound.seVol)return;
    const notes=landed?[64,71,76,80]:[76,71];
    notes.forEach((m,i)=>sound.note('bell',m,sound.ctx.currentTime+i*.29,1.14,.36,i%2?.14:-.14,this.audioBus(),'effect'));
  }
  jetSound(volume,seconds,rate=1,rise=0){
    const ac=sound.ctx;if(!ac||sound.muted||!sound.seVol)return;
    const t=ac.currentTime, envelope=ac.createGain();
    envelope.gain.setValueAtTime(0,t);envelope.gain.linearRampToValueAtTime(volume,t+seconds*.21);
    envelope.gain.setValueAtTime(volume*.91,t+seconds*.65);envelope.gain.linearRampToValueAtTime(0,t+seconds);
    envelope.connect(this.audioBus());
    if(!this.jetNoise||this.jetNoise.sampleRate!==ac.sampleRate){
      const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),data=b.getChannelData(0);
      let seed=844,red=0;
      for(let j=0;j<data.length;j++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;const white=seed/2147483648-1;red=.968*red+.032*white;data[j]=2.7*red+.36*white;}
      this.jetNoise=b;
    }
    const a=ac.createBufferSource(),filter=ac.createBiquadFilter();a.buffer=this.jetNoise;a.loop=true;
    filter.type='lowpass';filter.frequency.value=1850*rate;filter.frequency.linearRampToValueAtTime(1850*(rate+rise),t+seconds);
    a.connect(filter);filter.connect(envelope);a.start(t);a.stop(t+seconds+.02);
    for(const [f,amp] of [[38,.46],[68,.24],[185,.09],[580,.032]]){
      const o=ac.createOscillator(),g=ac.createGain();g.gain.value=amp;
      o.frequency.setValueAtTime(f*rate,t);o.frequency.exponentialRampToValueAtTime(f*(rate+rise),t+seconds);
      o.connect(g);g.connect(envelope);o.start(t);o.stop(t+seconds);
    }
    a.onended=()=>{a.disconnect();filter.disconnect();envelope.disconnect();};
  }

  transition(s,e){
    const f=++e.f,board=e.from===5,flight=e.from===9;
    const start=board?54:flight?21:14;
    const hold=board?304:flight?117:0;
    const end=start+hold+(hold?19:17);
    // Board by walking into the painted door. Other scenes run across the cut on matching steps.
    const p=s.player;
    if(f===1){e.origin=[p.x,p.y];if(board)this.chime();}
    if(e.from===3&&f===15)fighterVoice.play('aster','gate',1,94);
    if(f<start){
      const [x,y]=e.origin,u=f/start;
      p.animTick++;
      if(board)p.walkTo(x+(s.areaData().right-99-x)*u,y+(447-y)*u);
      else p.walkTo(x+u*85,y);
    }
    if(board){
      if(f===start+1)this.jetSound(.22,1.88,.66,.23);
      if(f===start+75)this.jetSound(.45,2.5,.8,.78);
      if(f===start+196)this.jetSound(.22,1.9,1.45,-.53);
    }
    if(flight&&f===start)this.jetSound(.26,1.94,.92,-.2);
    if(f===start+hold){
      s.swapFlightArea();
      p.x-=75;
      if(board)this.chime();
      else if(sound.allow('bridgeCut',.25))sound.effect('swing',.22,.28,0,.84);
    }
    if(f>start+hold&&f<end){
      p.animTick++;p.walkTo(p.x+75/(end-start-hold-1),p.y);
    }
    if(f>=end){p.pose('IDLE');return true;}
    return false;
  }
  // Use the same navy and copper stripe as the livery, swapping rooms only when fully covered.
  wipe(c,u){
    if(u<=0||u>=2)return;
    const lead=this.ease(u)*1760-90,tail=this.ease(u-1)*1970-420;
    c.save();c.transform(1,0,-.31,1,0,0);
    const grad=c.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#060e23');grad.addColorStop(.55,'#1b3550');grad.addColorStop(1,'#0d152e');
    c.fillStyle=grad;c.fillRect(tail,0,lead-tail,H);
    // A passing window highlight and thin coach lines travel with the livery.
    c.save();c.beginPath();c.rect(tail,0,lead-tail,H);c.clip();
    const lx=1700*u-1090,shine=c.createLinearGradient(lx,0,lx+740,0);
    shine.addColorStop(0,'#559fff00');shine.addColorStop(.73,'#b1ddff25');shine.addColorStop(1,'#8fbaff00');
    c.fillStyle=shine;c.fillRect(lx,0,740,H);
    for(const [y,h] of [[327,1],[336,5],[345,1],[388,1]]){
      c.fillStyle='#ffd78655';c.fillRect(lx-785,y,1384,h);
    }
    c.restore();
    for(const [x,w,color] of [[lead,9,'#ffdc87'],[lead+12,20,'#b12038'],[tail-12,12,'#e1a446'],[tail+9,2,'#ffeaad']]){
      c.fillStyle=color;c.fillRect(x,0,w,H);
    }
    c.restore();
  }
  card(c,small,title,jp,opacity=1){
    c.save();c.globalAlpha*=this.unit(opacity);
    const pad=c.createLinearGradient(0,458,0,704);pad.addColorStop(0,'#02071800');pad.addColorStop(1,'#010719e8');
    c.fillStyle=pad;c.fillRect(0,458,W,262);
    c.fillStyle='#ffd179';c.fillRect(65,531,5,104);c.fillStyle='#ba183f';c.fillRect(65,608,5,27);
    c.textAlign='left';c.textBaseline='alphabetic';c.shadowColor='#010614';c.shadowBlur=9;
    c.fillStyle='#ffdc91';c.font='900 17px "Segoe UI", sans-serif';c.fillText(small,87,551);
    c.fillStyle='#fbfbff';c.font='italic 900 46px "Arial Black","Segoe UI",sans-serif';c.fillText(title,84,599,1105);
    c.font='bold 20px "Yu Gothic",Meiryo,sans-serif';c.fillText(jp,88,632);
    c.restore();
  }
  bars(c){
    c.fillStyle='#020716';c.fillRect(0,0,W,40);c.fillRect(0,H-40,W,40);
    c.fillStyle='#dfb76b';c.fillRect(0,39,W,1);c.fillRect(0,H-40,W,1);
  }
  fillFrame(c,img,sx=0,sy=0,sw=img.width,sh=img.height,zoom=1,dx=.5,dy=.5){
    const z=Math.max(W/sw,H/sh)*zoom,w=sw*z,h=sh*z;
    c.drawImage(img,sx,sy,sw,sh,(W-w)*dx,(H-h)*dy,w,h);
  }
  airShot(c,t,u,day){
    const sky=this.img('skies'),air=this.img('air');
    c.fillStyle='#152d52';c.fillRect(0,0,W,H);
    if(sky){
      const h=Math.floor(sky.height/2)-3;
      this.fillFrame(c,sky,0,day?sky.height-h:0,sky.width,h,day?1.48:1.18,u,.44);
    }
    if(air){
      const z=day?1.09-.6*u:.34+.78*u;
      const x=day?480+565*u:184+515*u,y=day?285+156*u:494-u*217;
      c.save();c.translate(x,y);c.rotate(day?.27+.13*u:.1-.1*u);c.scale(z,z);
      // Vapour trails originate at the two swept wing tips, in aircraft space.
      const glow=c.createLinearGradient(-1090,0,-302,0);glow.addColorStop(0,'#abc3fc00');glow.addColorStop(.78,'#edfbff4d');glow.addColorStop(1,'#ffffffa6');
      c.fillStyle=glow;
      for(const [tx,ty] of [[-319,-217],[-300,207]]){
        c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx-335,ty+78,tx-1200,ty+360);
        c.lineTo(tx-1200,ty+433);c.quadraticCurveTo(tx-335,ty+96,tx,ty+3);c.fill();
      }
      c.drawImage(air,-449,-224,896,448);this.beacon(c,-312,-213,t,27,'#fbf4eb');
      this.beacon(c,-310,210,t+3,24,'#ff4b37');
      c.restore();
    }
    for(let k=0;k<7;k++)this.glow(c,1530-(k*427+t*7)%2250,514+(k*57)%170,390,'#a9c6ff',.2,56);
  }
  runway(c,t,land){
    const bg=this.img('runway'),jet=this.img('taxi');
    c.fillStyle='#0a1625';c.fillRect(0,0,W,H);
    const touch=75,age=t-touch,air=this.unit((t-58)/70);
    const u=land?this.unit(t/220):this.unit(t/126);
    // Runway & scenery have different apparent speeds. The wheels are the rotation pivot.
    const dist=land?t*16-(age>0?Math.min(145,age)**2*8/145+Math.max(age-145,0)*16:0):t*6+.071*t*t;
    // The two runway paintings put the grass/asphalt boundary at 577 and 614.
    const Y=land?608:635,px=land?272+432*(1-(1-u)**1.55):296+445*(u**1.28);
    const height=land?(age<0?235*(1-t/touch)**1.35:0):266*air*air;
    const pitch=land?-.093*(1-this.ease(age/27)):-.162*this.ease((t-30)/65);
    const jolt=land&&age>=0?Math.cos(age*.71)*Math.exp(-age/12)*8:0;
    const w=land?837+134*u:1030-247*u;
    c.save();c.translate(0,jolt*.44);
    if(bg){
      const h=Math.floor(bg.height/2)-3;
      this.fillFrame(c,bg,0,land?bg.height-h:0,bg.width,h,1.22,.09+.82*(dist/(land?2360:1884)),.42);
    }
    for(let k=0;k<10;k++){
      const q=k*168-(dist*.93%168),y=Y-21;
      this.glow(c,q,y,21,land?'#fff5c8':'#51c8ff',.89,7);
      this.glow(c,q,y+21,8,land?'#ffe3a2':'#51bcff',.37,25);
      c.fillStyle=land?'#ece0bd':'#84d4ff';c.fillRect(q-4,y,8,3);
    }
    c.fillStyle=land?'#fff9e2a1':'#daeaff94';
    for(let k=-1;k<=5;k++){
      const x=k*408-(dist*2.3%408);
      c.beginPath();c.moveTo(x,Y+22);c.lineTo(x+222,Y+22);c.lineTo(x+227,Y+32);c.lineTo(x-5,Y+32);c.fill();
    }
    c.save();c.globalAlpha=.55-.35*this.unit(height/205);c.fillStyle='#020819';
    c.beginPath();c.ellipse(px+w*.057,Y,w*.457,14+height*.04,0,0,Math.PI*2);c.fill();
    // Wheel groups on the taxi cel span .388–.454, .484–.555 and .89–.924.
    for(const [axle,r] of [[.42,.052],[.52,.052],[.907,.024]]){
      const gap=height-Math.sin(pitch)*(axle-.394)*w;
      c.globalAlpha=.83*(1-this.unit(gap/14));c.beginPath();
      c.ellipse(px+(axle-.46)*w,Y,r*w,3.5,0,0,Math.PI*2);c.fill();
    }
    c.restore();
    if(jet){
      const jh=w*jet.height/jet.width;
      // Pitch about the aft-most loaded tyre. The camera absorbs the touchdown
      // shock so even the first impact frame keeps the tyre on the tarmac.
      c.save();c.translate(px-w*.066,Y-height);c.rotate(pitch);
      c.drawImage(jet,-w*.394,-jh*.936,w,jh);
      this.beacon(c,-w*.349,-jh*.845,t,22,'#ff2732');
      this.glow(c,w*.519,-jh*.124,64,'#ffdd86',.8,12);
      c.restore();
    }
    if(land&&age>=0&&age<78){
      for(let k=0;k<33;k++){
        const b=age-(k%12)*1.6;if(b<0)continue;
        const axle=k%2?.06:-.04,displacement=b*(9+k%7);
        this.glow(c,px+w*axle-displacement,Y-b*(.27+(k%5)*.26),13+b*1.46,'#dbe4f4',.42*(1-this.unit(b/43)),8+b*.67);
      }
    }
    c.restore();
  }
  // A moving, warm lens flare bridges large camera angle changes without
  // dimming dialogue or changing the exact length of either shot.
  flare(c,age){
    if(Math.abs(age)>=8)return;
    const a=(1-Math.abs(age)/8)**2,x=860+age*67;
    this.glow(c,x,351,1040,'#ffe0a1',.48*a,612);
    this.glow(c,x,351,1050,'#ffbf61',a,8);
    this.glow(c,x,351,291,'#fff7cc',a,90);
  }
  drawTransition(s,c,e){
    const board=e.from===5,flight=e.from===9;
    if(!board&&!flight){this.wipe(c,e.f<=14?e.f/14:1+(e.f-14)/17);return;}
    const t=e.f-(board?54:21),end=board?304:117;
    if(t<0){this.wipe(c,1+t/16);return;}
    if(t>=end){this.wipe(c,1+(t-end)/19);return;}
    if(flight){
      this.airShot(c,t,t/end,true);
      this.card(c,'CB-707   /   MERIDIAN BAY','FIRST LIGHT','夜明けの湾岸へ。残るは、上層デッキと操縦室。');
    }else if(t<78){
      const b=this.img('boarding');c.fillStyle='#081429';c.fillRect(0,0,W,H);
      if(b)this.fillFrame(c,b,0,0,b.width,b.height,1+.1*t/78,.39,.37);
      this.card(c,'ASTER INTERNATIONAL     /     GATE 07','FLIGHT  CB-707','搭乗完了。機内に残る一味を追え。');
    }else if(t<204){
      this.runway(c,t-78,false);
    }else{
      this.airShot(c,t,(t-204)/100,false);
      this.card(c,'CB-707    /    ABOVE THE CLOUDS','MIDNIGHT EXPRESS','機内を制圧し、逃走便を奪い返せ。',this.ease((t-204)/22));
    }
    if(board){this.flare(c,t-78);this.flare(c,t-204);}
    this.bars(c);
    if(t<15)this.wipe(c,1+t/15);
    if(t>=end-16)this.wipe(c,1+(t-end)/16);
  }
  land(s){
    const t=++this.landing;
    if(t===99)fighterVoice.play('aster','clearance',1,140);
    if(t===342)fighterVoice.play('aster','arrival',1,140);
    if(t===1)this.jetSound(.17,2.9,1.2,-.26);
    if(t===142)this.jetSound(.29,2.1,.87,.29);
    if(t===224)this.jetSound(.32,2.55,1.23,-.61);
    if(t===267&&sound.allow('touchdown',1)){
      sound.impactWeight(true,.91);sound.effect('metal0',.53,-.26,0,.72);sound.effect('metal1',.46,.1,.13,.61);
    }
    if(t===369)this.chime(true);
    return t>=455;
  }
  drawLanding(s,c){
    const t=this.landing;
    c.fillStyle='#060b20';c.fillRect(0,0,W,H);
    if(t<104){
      const art=this.img('heroes'),id=s.character,w=art?Math.floor(art.width/2):0,h=art?Math.floor(art.height/3):0;
      if(art)this.fillFrame(c,art,(id%2)*w+5,Math.floor(id/2)*h+5,w-10,h-10,1.115-t*.001,.36,.44);
      this.glow(c,1103,165,231,'#ffbf78',.24+.14*Math.sin(.053*t));
      this.card(c,'CB-707    /    操縦を引き継いだ',s.player.data.name,this.pilotLines[id]);
    }else if(t<192){
      const sky=this.img('skies'),q=(t-104)/88;
      if(sky){
        const h=Math.floor(sky.height/2)-4;
        c.save();c.translate(640,360);c.rotate(.048*(1-q)*Math.sin(q*5));c.translate(-640,-360);
        this.fillFrame(c,sky,0,sky.height-h,sky.width,h,1.08+.92*q*q,.495,.43);c.restore();
      }
      this.card(c,'MERIDIAN BAY INTERNATIONAL','FINAL APPROACH','管制塔「CB-707、進入を許可する。おかえりなさい」',this.ease((1-q)*5));
    }else if(t<232){
      // A brief low angle from the coastline, before cutting to a side-on tracking camera.
      const bg=this.img('runway'),jet=this.img('jet'),q=(t-192)/40;
      if(bg)this.fillFrame(c,bg,0,bg.height/2+3,bg.width,bg.height/2-3,1.69,.22+q*.36,.11);
      if(jet){
        const w=948+q*q*628;
        c.drawImage(jet,340-650*q,20+128*q,w,w*jet.height/jet.width);
      }
    }else{
      this.runway(c,t-192,true);
      if(t>334)this.card(c,'CB-707    /    ARRIVED','MERIDIAN BAY','メリディアン湾国際空港に着陸。逃走便の奪還に成功した。',this.ease((t-334)/22));
    }
    this.flare(c,t-232);this.bars(c);
    if(t<19){c.fillStyle='rgba(0,4,19,'+(1-t/19)+')';c.fillRect(0,0,W,H);}
    const flash=Math.max(0,1-Math.abs(t-104)/8,1-Math.abs(t-192)/6,.55*(1-Math.abs(t-267)/6));
    if(flash){c.fillStyle='rgba(255,229,193,'+flash*.47+')';c.fillRect(0,40,W,H-80);}
  }
}

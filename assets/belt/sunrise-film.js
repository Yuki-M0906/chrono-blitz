// v4.1.0. Everything in this renderer is a function of simulation time.
// Do not advance scenes, trigger speech or roll random numbers from draw().
const SunriseFilm={
  sat(x){return Math.min(1,Math.max(0,x));},
  text(c,str,x,y,size,ink='#ffedd9',align='center'){
    STREET.text(c,str,x,y,size,ink,align,'900',true);
  },
  fill(c,color,x=0,y=0,w=1280,h=720){c.fillStyle=color;c.fillRect(x,y,w,h);},
  band(c,x,y,w,h,a,b,horizontal=true){
    const g=c.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h));
    g.addColorStop(0,a);g.addColorStop(1,b);this.fill(c,g,x,y,w,h);
  },
  photo(c,name,x=0,y=40,w=1280,h=640,index=0,rows=1,scale=1){
    const im=SunriseArt.pic(name);
    if(!im){this.fill(c,'#080f1b',x,y,w,h);return;}
    const sh=im.height/rows,sw=im.width;
    const f=Math.max(w/(sw-4),h/(sh-4))*scale;
    c.drawImage(im,(sw-w/f)*.5,sh*(index+.5)-h/f*.5,w/f,h/f,x,y,w,h);
  },
  spark(c,t,count=64,storm=false){
    c.save();c.globalCompositeOperation='lighter';
    for(let j=0;j<count;j++){
      const x=((j*5411-t*(storm?14:.4+j%5)+6400000)%1400)-40;
      const y=(6100000+j*271+(storm?24:-1-j%3)*t)%711-39;
      c.globalAlpha=(.15+(j%11)/19);
      c.strokeStyle=storm?'#88bbdc':j%4?'#ff7828':'#ffe189';c.lineWidth=storm?1:1+j%3;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+(storm?-18:3),y+(storm?32:4));c.stroke();
    }c.restore();
  },
  fragments(c,x,y,f,scale=1,count=54,glass=false){
    if(f<0||f>94)return;
    c.save();c.translate(x,y);c.scale(scale,scale);
    for(let j=0;j<count;j++){
      const u=j*2.3999,v=3+(j*17)%14,k=3+(j*13)%16;
      const dx=f*v*Math.cos(u),dy=f*(v*Math.sin(u)-5)+.115*f*f;
      c.save();c.translate(dx,dy);c.rotate(u+f*(.06+j%5*.033));
      c.globalAlpha=this.sat((93-f)/23);
      c.fillStyle=glass?['#93edff99','#fffce6','#c8dbe177'][j%3]:['#1f1420','#ec6820','#ffce53','#482a27'][j%4];
      c.strokeStyle=glass?'#e0ffff':'#ff9050';c.lineWidth=1.5;
      c.beginPath();c.moveTo(-k,0);c.lineTo(k*.2,-k*.5);c.lineTo(k,1);c.lineTo(-k*.42,k*.7);c.closePath();c.fill();c.stroke();c.restore();
    }c.restore();
  },
  boom(c,x,y,t,k=1){
    if(t<0||t>68)return;
    c.save();c.globalCompositeOperation='lighter';const a=1-t/69;
    const r=(16+Math.sqrt(t)*29)*k;
    EclipseStage.halo(c,x,y,r*1.9,'#ff5214',a);
    EclipseStage.halo(c,x,y,r,'#ffdb52',a);
    c.strokeStyle='#fff7cd';c.globalAlpha=a*a;c.lineWidth=3+5*a;
    c.beginPath();c.ellipse(x,y,r*1.6,r*1.56,0,0,7);c.stroke();
    c.fillStyle='#fff9be';c.fillRect(x-r*3,y-2,r*6,4);
    c.restore();this.fragments(c,x,y,t,k*.52,26);
  },
  // Art and simulation share the same coordinates for each affected lane.
  box(c,x,y,w,d,color,alpha=.19){
    c.save();c.fillStyle=c.strokeStyle=color;c.lineWidth=2;
    c.globalAlpha=alpha;c.fillRect(x-w,y-d,w*2,d*2);
    c.globalAlpha=.96;c.strokeRect(x-w,y-d,w*2,d*2);
    c.restore();
  },
  danger(ex,s,c){
    c.save();c.beginPath();c.rect(0,0,1280,641);c.clip();
    for(const q of ex.hazards){
      if(q.type==='cross'){
        for(const d of [-1,1]){
          c.save();c.translate(q.x,q.y);c.transform(1,.205*d,0,1,0,0);
          this.box(c,0,0,1400,24,d===1?'#ff436b':'#66deff',q.t<0?.15:.43);c.restore();
        }
      }else this.box(c,q.x,q.y,q.w,q.d,q.col,q.t>=0?.4:.18);
    }
    if(ex.link){
      const {k,x,y,t}=ex.link;
      if(t<62&&k!==2)this.box(c,x,y,373,37,ex.members[0].accent,t<35?.13:.29);
      if(t<74&&k!==1)this.target(c,x,k===2?ex.link.flank:y,126,42,1-t/74);
    }
    const b=ex.pattern;
    if(b){
      const {id,t,x,y}=b;
      if(!b.interrupted&&id==='feral'&&t<=129){
        const j=(t-1)%43;
        if(j>=0&&j<=33){this.box(c,x,y,146,47,'#bcff45');this.target(c,x,y,146,47,1-j/33);}
      }
      if(!b.interrupted&&id==='grave'&&(t<=37||t>=45&&t<=81)){
        this.box(c,x,y,118,43,'#b6ff51');this.target(c,x,y,118,43,1-(t<=37?t-1:t-45)/36);
      }
      if(id==='trinity'&&t<98){
        this.box(c,x,y,220,58,'#ff2e58');
        this.target(c,x,y,220,58,1-t/90);
      }
      if(id==='press'&&t<65)this.box(c,x,y,154,48,'#ff483a');
      if(id==='press'&&t>59&&t<130)this.box(c,x,y,132,38,'#f351ff');
      if(!b.interrupted&&(id==='dive'||id==='press'&&t>=113)){
        const u=t-(id==='press'?113:0);
        if(u<66){this.box(c,x,y,142,50,'#ff5730');this.target(c,x,y,142,50,1-u/64);}
      }
    }
    for(const a of s.twins)if(a.state==='SERAPH'&&a.f<36){
      const [x,y]=a.aim;
      this.box(c,x,y,[245,164,184,94][a.planN],a.planN===2?59:38,a.accent,.10);
    }
    c.restore();
  },
  target(c,x,y,w,h,t){
    c.save();c.translate(x,y);c.scale(1,h/w);c.strokeStyle='#ffdf9b';c.lineWidth=5;
    c.beginPath();c.arc(0,0,w*(.18+.82*this.sat(t)),0,7);c.stroke();
    c.setLineDash([25,17]);c.lineDashOffset=t*220;c.beginPath();c.arc(0,0,w,0,7);c.stroke();c.restore();
  },
  field(ex,s,c){
    const t=s.tick,n=ex.phase;let name,ratio;
    if(ex.parade){name='reactor';ratio=.65;}
    else if(s.area===6&&n>=3){name='roof';ratio=.44;}
    else if(s.area===6&&n>=2){name='ruin';ratio=.622;}
    else return false;
    this.fill(c,'#090914');
    const im=SunriseArt.pic(name);
    if(im){
      const h=Math.floor(im.height/(name==='ruin'?2:1))-2,cut=Math.round(h*ratio);
      c.drawImage(im,0,0,im.width,cut,0,0,W,411);
      c.drawImage(im,0,cut,im.width,h-cut,0,410,W,232);
    }
    c.save();c.beginPath();c.rect(0,0,W,641);c.clip();
    if(ex.parade){
      this.pods(c,t,ex);
      EclipseStage.halo(c,640,235,140+33*Math.sin(t*.1),'#ff6a00',.35);
    }else if(n===2){
      this.fill(c,'rgba(255,0,25,'+(.06+.085*Math.max(0,Math.cos(t*.12)))+')',0,0,1280,641);
      this.spark(c,t,150,true);
    }else{
      for(let j=0;j<7;j++)this.boom(c,112+j*172,182+(j*61)%144,(t+71*j)%173,.34);
      this.spark(c,t,68);
      if(n===5){
        this.band(c,0,0,1280,430,'#162700cb','#5c9b2609',false);
        for(let j=0;j<9;j++)EclipseStage.halo(c,j*154,351+38*Math.sin(t*.04+j),139,'#9deb22',.22);
      }
      if(n===4)this.band(c,0,0,1280,300,'#ff00006a','#f8000000',false);
    }
    this.band(c,0,330,W,311,'#07091200','#07091276',false);
    c.restore();return true;
  },
  pods(c,t,ex){
    const pos=[153,226,309,969,1053,1129];
    for(let j=0;j<6;j++){
      const i=[0,2,1,3,4,5][j];
      const x=pos[j],lit=ex.scene==='parade'&&ex.age>24+j*7;
      const used=j<3?j<sZero(ex):5-j<sZero(ex);
      if(!used){c.save();c.globalAlpha=lit?.97:.54;
        RequiemArt.draw(c,i,0,x,385,99,j<3?1:-1);
        c.restore();}
      EclipseStage.halo(c,x,333,62,lit?'#daffff':'#00aacc',lit?.65:.16);
    }
    function sZero(a){return a.route-6+(a.scene==='parade'&&a.age<85?0:1);}
  },
  power(ex,s,c){
    c.save();c.beginPath();c.rect(0,0,1280,641);c.clip();
    if(ex.broken&&ex.phase===1){
      for(let i=0;i<25;i++){
        const x=124+i*42,y=85+(i*91)%257;
        c.strokeStyle='#dddde351';c.lineWidth=1;c.beginPath();c.moveTo(x,y);
        for(let k=1;k<=5;k++)c.lineTo(x+k*15,y+Math.sin(k+i)*27+k*8);
        c.stroke();
      }
    }
    if(ex.link){
      const [a,b]=ex.members,t=ex.link.t;
      if(t<35)this.energy(c,a.x,a.y-145,b.x,b.y-145,t%8<4?a.accent:b.accent,2.5);
    }
    const b=ex.pattern;
    if(b){
      const {t,id,x,y}=b;
      if(id==='feral'&&!b.interrupted&&t<145){
        for(const j of [34,77,120])if(t>=j&&t<j+9)this.fragments(c,x,y,t-j,.9,31);
      }
      if(id==='grave'&&!b.interrupted){
        const e=ex.leader;
        if(t<38||t>=45&&t<82)this.energy(c,x,26,x,y,e.accent,2+(t<38?t-1:t-45)*0.26);
        if(b.drain&&t-b.drain<17)this.energy(c,x,y-95,e.x,e.y-222,e.accent,16-(t-b.drain)*.86);
      }
      if(id==='trinity'){
        const u=this.sat((t-35)/52);
        if(t<105){
          c.save();c.globalCompositeOperation='lighter';
          for(const a of s.twins){
            const red=a.twin==='luka';
            this.energy(c,a.x,a.y-102-a.hover,x,y-148,red?'#ff1842':'#126bff',u*20+.5);
          }
          EclipseStage.halo(c,x,y-148,26+u*144,'#df66ff',.75);
          EclipseStage.halo(c,x,y-148,18+u*95,'#fff1b0',.95);
          c.restore();
        }
        if(t>=88&&t<119)this.energy(c,x,-18,x,y,'#ffae26',98*(119-t)/31);
        this.boom(c,x,y-89,t-89,1.4);
        this.fragments(c,x,y,t-89,1.03,65);
        for(const dx of [297,982])this.fragments(c,dx,175,t-89,1.1,67,true);
      }
      if(id==='press'){
        const im=SunriseArt.pic('arm');
        if(t<84&&im){
          const q=this.sat((t-8)/46),v=.16+.84*q*q*q;
          c.save();c.globalAlpha=this.sat((84-t)/20);
          c.translate(640+(x-640)*q,144+(y-144)*q*q);c.rotate(-.15);
          c.drawImage(im,-v*183,-v*457,v*378,v*457);c.restore();
        }
        this.boom(c,x,y-50,t-54,.94);if(!b.interrupted)this.boom(c,x,y-27,t-177,.85);
      }
      if(id==='dive')this.boom(c,x,y-30,t-64,1);
    }
    for(const a of s.twins){
      if(a.state!=='SERAPH'&&a.state!=='CHOIR')continue;
      const x=a.x,y=a.y-(a.hover||0)-95,d=a.facing;
      const hot=a.twin==='luka';
      EclipseStage.halo(c,x+d*53,y,63,hot?'#ff3d08':'#46acff',.58);
      for(let j=0;j<11;j++){
        const u=(a.f*7+14*j)%134;
        const v=y+Math.sin(6*j+u*.045)*26;
        this.energy(c,x-d*u,v,x-d*(u+14),v+Math.sin(j)*8,hot?'#ff6125':'#75cfff',1.8);
      }
    }
    for(const q of ex.hazards)if(q.t>=0){
      if(q.type==='cross'){
        for(const d of [-1,1]){
          const qx=q.x,qy=q.y-92;
          this.energy(c,0,qy-d*.205*qx,1280,qy+d*.205*(1280-qx),d===1?'#ff104d':'#008dff',22*(1-q.t/22));
        }
      }else if(q.type==='fire')this.boom(c,q.x,q.y-54,q.t,.52);
      else this.energy(c,q.x,q.y,q.x+Math.sin(q.t)*21,q.y-197,q.col,28*(1-q.t/22));
    }
    c.restore();
  },
  energy(c,x,y,u,v,col,w){
    c.save();c.globalCompositeOperation='lighter';
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
    for(const [k,a] of [[3,.2],[1,.86],[.31,.94]]){
      c.strokeStyle=k<1?'#fffaec':col;c.lineWidth=w*k;c.globalAlpha=a;c.stroke();
    }
    c.restore();
  },
  status(ex,s,c,text){
    const b=ex.pattern,t=s.tick;
    for(let j=0;j<10;j++)this.fill(c,j<ex.route?'#8ee5ce':j===ex.route?ex.color:'#354355',919+j*32,96,27,6);
    text(s.area===6?'EISENWALD   /   '+(ex.phase<3?'THE FALLEN TWINS':ex.phase===5?'DEAD PULSE':'LAST HEARTBEAT'):
      ex.parade?'超発狂モード   /   '+s.alive().length+' LEFT    •    CROSS FIRE '+(ex.crossfire||0):'発狂モード   /   BOSS RUSH     '+(s.area+1)+' / 6',918,120,12,'#dfedf6','left');
    const ws=ex.link?[ex.link]:ex.parade?ex.members.map(a=>a.warn).filter(Boolean):[ex.warn];
    if(!s.finale)ws.forEach((w,j)=>{
      if(w&&w.until>t&&(!w.move||w.owner.state==='ECLIPSE')){
        s.hudPanel(c,905,139+j*64,345,60,w.owner?.accent||ex.color);
        text(w.title,922,165+j*64,18,w.owner?.accent||'#ffda8c','left');
        text(w.detail,922,186+j*64,13,'#ffeac8','left');
      }
    });
    if(ex.focus>0&&s.area<6){
      const i=ex.focusId,r=EclipseStage.roster[i],u=(27-ex.focus)/27;
      const im=BeltArt.images.get(i<3?'eclipse-plates-a':'eclipse-plates-b');
      const x=-360*Math.pow(1-u,4)-250*Math.pow(u,6);
      c.save();c.globalAlpha=this.sat((1-u)*6);
      if(im)c.drawImage(im,0,(i%3)*im.height/3+3,im.width,im.height/3-6,x,220,700,118);
      this.band(c,x,220,700,118,'#0b0c17ed','#0b0c1700');text('発狂モード    /    LIMIT BREAK',x+44,263,16,r[5],'left');
      text(EclipseStage.awaken[i][1],x+44,307,32,'#ffffff','left');c.restore();
    }
    if(b?.id==='trinity'&&b.t<38){
      this.band(c,0,234,W,98,'#07041511','#09020c96');
      text('TRINITY   EXTINCTION',640,298,48,'#ffedcc');
    }
  },
  // Interludes are opaque so suspended actors cannot show through.
  logo(c,cap,title,sub,accent='#ffbb73',size=57){
    this.band(c,0,344,1280,348,'#05071100','#060710f8',false);
    this.text(c,cap,64,474,18,accent,'left');
    this.text(c,title,61,540,size,'#fff5e3','left');
    this.fill(c,accent,65,562,190,3);
    this.text(c,sub,65,611,21,'#fff3da','left');
  },
  flash(c,a,col='#ffecd0'){
    c.save();c.globalAlpha=this.sat(a);this.fill(c,col);c.restore();
  },
  interlude(ex,s,c){
    const scene=ex.scene,t=ex.age;
    if(scene==='gate'||scene==='story'||scene==='intro'&&s.area!==6)return false;
    const draw=(...p)=>this.photo(c,...p),say=(name,line,col='#ffdab6')=>{
      this.band(c,0,468,W,225,'#07081000','#050815f5',false);
      this.text(c,name,70,573,19,col,'left');this.text(c,line,70,625,27,'#fffae6','left');
    };
    c.save();this.fill(c,'#050813');
    if(scene==='parade'||scene==='blast'){
      const k=scene==='blast';
      const v=k?Math.min(1,t/110)*.15:Math.max(0,1-t/153)*.19;
      draw('reactor',0,40,1280,640,0,1,1+v);
      c.save();c.translate(0,40);this.pods(c,t,ex);c.restore();
      if(k){
        for(let i=0;i<11;i++)this.boom(c,640+Math.sin(9*i)*493,229+(i*61)%256,t-7*i,1.4);
        this.flash(c,this.sat((t-73)/24));this.flash(c,(t-100)/31,'#000');
      }else{
        const a=ex.members.map(m=>m.label);
        for(let j=0;j<2;j++){
          const u=this.sat((t-62-j*8)/35);
          if(u>0){
            const x=j?966:314;
            c.save();c.globalAlpha=u;
            RequiemArt.draw(c,ex.members[j].gateId,5,x,468-92*(1-u)**2,279,j?-1:1);c.restore();
            this.fragments(c,x,362,t-83-7*j,.6,37,true);
          }
        }
        this.logo(c,'超発狂モード     /     ROUND  0'+(s.area-6),'THE LAST PARADE',a.join('    +    ')+'     /     複製体同士の攻撃を利用しろ','#67fcf4');
      }
    }else if(scene==='gallery'){
      const im=SunriseArt.pic('gallery'),u=this.sat(t/305);
      if(im)for(let j=0;j<3;j++){
        const x=-Math.floor(t*4.6)%2560+j*1280;
        for(const o of [x,x-2560]){
          c.save();c.translate(o+(j%2?1280:0),0);c.scale(j%2?-1:1,1);c.drawImage(im,0,38,W,640);c.restore();
        }
      }
      this.fill(c,'rgba(243,20,12,'+(.12*Math.max(0,Math.sin(t*.076)))+')');
      c.save();c.translate(156+672*u-s.player.x,563-s.player.displayY());s.player.render(c);c.restore();
      this.text(c,'S E C T O R    0 0    /    謁 見 の 間 へ',69,111,18,'#ffeacc','left');
      this.band(c,0,0,380,H,'#030310cc','#03031000');
      this.flash(c,Math.max(1-t/38,(t-281)/43),'#020206');
    }else if(scene==='audience'){
      if(t<310){
        draw('reign',0,40,W,640,0,1,1+.28*t/310);
        this.flash(c,Math.max(.04,.92-t/211),'#000');
        if(t===116||t===123)this.flash(c,.63);
        if(t>40&&t<180)this.logo(c,'CHRONO SYNDICATE     /     FOUNDER','ERNST VON EISENWALD','不死の独裁者　エルンスト・フォン・アイゼンヴァルト');
      }else if(t<768){
        const room=BeltArt.images.get('eclipse-scene-7');
        if(room)c.drawImage(room,0,40,1280,640);
        this.fill(c,'#0a031974',0,40,1280,640);
        for(let d of [-1,1]){
          const x=640+d*400;
          c.save();c.translate(x,0);
          c.fillStyle='#104952bc';c.fillRect(-99,108,198,399);
          c.strokeStyle='#9bf6f4';c.lineWidth=4;c.strokeRect(-99,108,198,399);
          for(let j=0;j<4;j++)this.fill(c,j%2?'#485675':'#202032',-119,84+Math.floor(j/2)*421+(j%2)*15,238,18);
          c.globalAlpha=t>722?.9:.46;SunriseArt.draw(c,d===1?'misha':'luka',8,0,450,282,-d);
          this.band(c,-98,108,196,400,'#cafcffe1','#0bebfa13');c.restore();
          this.fragments(c,x,312,t-726,1,78,true);this.boom(c,x,354,t-735,.9);
        }
        const y=586-38*this.sat((t-356)/75);
        for(let j=0;j<8;j++){
          const d=j%2?1:-1,u=Math.max(0,t-358-j*14);
          if(u>90)continue;
          const x=640+d*(83+j*7+u*6);
          c.beginPath();c.moveTo(632+d*(270+j*29),39);
          c.bezierCurveTo(640+d*480,470,640+d*155,32+u*9,x,y-263+u*6);
          for(const [w,col] of [[18,'#070a10'],[9,'#3b424a'],[2,'#a79476']]){c.lineWidth=w;c.strokeStyle=col;c.stroke();}
          this.boom(c,x,y-263,t-358-j*14,.19);
        }
        SunriseArt.draw(c,'unbound',t<355?0:t<391?1:t<445?2:t<493?3:5,640,y,398,-1);
        if(t>726)this.flash(c,Math.max(0,1-Math.abs(t-746)/18));
      }else{
        const ice=t>=894,k=t-(ice?894:768);
        draw('fallen',0,205,W,310,ice?1:0,2,1+.09*this.sat(k/138));
        this.band(c,0,205,681,310,'#03071bfa','#08081000');
        const color=ice?'#82dfff':'#ff6260';
        this.text(c,ice?'MISHA':'LUKA',52,342,68,'#fff9f0','left');
        this.text(c,ice?'AZURE VALKYRIE':'CRIMSON VALKYRIE',55,395,30,color,'left');
        this.fill(c,color,0,203,W,3);this.fill(c,color,0,514,W,3);
        this.flash(c,1-k/17);
        say(ice?'ミーシャ':'ルカ',ice?'「あなたも……私たちも……全部よ！」':'「もう……何もかも、壊してしまいたい！」',color);
      }
      if(t>=188&&t<727)say('EISENWALD',t<363?'「人間とは、なんと脆弱な生き物だ」':t<552?'「だが私は……死すらも支配した」':'「さあ、最後の実験を始めよう」');
    }else if(scene==='intro'){
      draw('triad',0,40,W,640,0,1,1.09-.08*this.sat(t/210));this.spark(c,t,51);
      this.logo(c,'F I N A L    B A T T L E','EISENWALD & THE FALLEN TWINS','絶望の三位一体　　双子を操る人工心臓を破壊せよ','#ffb751',52);
      this.flash(c,1-t/20);
    }else if(scene==='undead'){
      if(t<66)draw('heart',0,40,W,640,0,2,1.02+.38*t/66);
      else draw('rq-undeath',0,40,W,640,t<156?0:1,2,1.02+.1*((t-66)%90)/90);
      if(t<66)this.fill(c,'rgba(0,0,0,'+this.sat(t/51)+')');
      if(t>66)this.spark(c,t,123);
      this.flash(c,1-Math.abs(t-67)/13,'#caff72');
      this.flash(c,1-Math.abs(t-156)/8,'#abff63');
      if(t>=68)this.logo(c,'PHASE  IV     /     不死者の復活','REVENANT','「一度死んだくらいで、この私が止まると思ったか？」','#bcff63');
      else this.text(c,'人工心臓　／　停止',640,491,23,'#ff896a');
    }else if(scene==='overheat'||scene==='last'){
      const last=scene==='last';
      if(t<59){
        const cell=last?[1,5,8,9,13,14]:[0,1,2,3,4,5];
        const j=cell[Math.min(5,Math.floor(t/10))],im=SunriseArt.pic('overheat');
        if(im)c.drawImage(im,(j%4)*im.width/4+3,Math.floor(j/4)*im.height/4+5,im.width/4-6,im.height/4-10,0,0,W,H);
      }else if(last)draw('redline',0,40,W,640,0,1,1.17-.16*this.sat((t-59)/98));
      else draw('heart',0,40,W,640,0,2,1+.16*(t-59)/130);
      this.spark(c,t,130);
      this.logo(c,last?'HEART OUTPUT     /     10 %':'PHASE  II     /     暴走する人工心臓',last?'LAST HEARTBEAT':'OVERHEAT',last?'「馬鹿な……！　私は……永遠に……！！」':'「聞こえるか……永遠に止まらぬ心臓の音が！」');
      this.flash(c,Math.max(1-t/27,1-Math.abs(t-57)/14));
    }else if(scene==='lift'){
      const u=this.sat((t-62)/168),fall=this.sat(t/69);
      draw('ruin',0,35,1280,640,0,2,1+.055*fall);
      if(t<104){
        for(let j=0;j<24;j++){
          const f=Math.max(0,t-j%5*4-12),x=j*54;
          c.save();c.translate(x,429+.18*f*f);c.rotate(Math.sin(j)*.013*f);
          this.fill(c,'#241623',-9,0,67,304);this.fill(c,'#ff7f36',-9,0,67,3);c.restore();
        }
        this.fragments(c,619,444,t-16,1.6,92);
      }
      if(t>39){
        this.fill(c,'#090919',0,0,W,H);
        const lift=SunriseArt.pic('lift'),deck=lift?Math.round(lift.height*.548):0;
        const rise=Math.max(0,t-83);
        if(lift){
          const scroll=rise<40?rise*rise*.28:448+(rise-40)*22.4;
          const first=Math.floor(scroll/563);
          for(let j=0;j<3;j++){
            const y=Math.floor(scroll-(first+1-j)*563);
            c.save();c.translate(0,y);if((first+1-j)%2){c.translate(0,564);c.scale(1,-1);}
            c.drawImage(lift,0,0,lift.width,deck-1,0,0,W,564);c.restore();
          }
          this.band(c,0,0,W,430,'#020614bb','#30020820',false);
          this.spark(c,t,75);
        }
        const edge=this.sat((t-147)/68);
        if(edge)draw('roof',0,-640+edge*680,1280,640);
        const y=542+Math.min(1,Math.pow((1-u),3))*77;
        if(lift)c.drawImage(lift,0,deck,lift.width,lift.height-deck,0,y-129,W,278);
        else this.fill(c,'#293243',0,y-129,W,278);
        if(t>=87)this.fragments(c,820,y,t-87,.55,43);
        for(const a of [s.player,...ex.members]){
          const x=a===s.player?241:a.twin==='luka'?460:a.twin?1142:815;
          const h=a.twin?184:321;
          const z=t<87?Math.max(0,401-.175*(t-39)**2):0;
          c.save();c.fillStyle='#0704129e';c.beginPath();
          c.ellipse(x,y,66+(a===ex.leader?64:0),14,0,0,Math.PI*2);c.fill();c.restore();
          if(a===s.player){c.save();c.translate(x-a.x,y-z-a.displayY()+a.z);a.render(c);c.restore();}
          else SunriseArt.draw(c,a.twin||'unbound',a.twin?8:t<218?8:2,x,y-z-(a.twin?92:0),h,-1);
        }
        if(t>84&&t<196)this.text(c,'EMERGENCY LIFT    ▲    '+Math.floor(216*u)+' M',640,149,26,'#ffcb7a');
        if(t>207){
          draw('heart',0,40,W,640,0,2,1.31-.3*this.sat((t-208)/94));
          for(let j=0;j<4;j++){
            const q=Math.max(0,t-219-j*8),x=460-9*q+j*49;
            c.beginPath();c.moveTo(-50,470+j*32);
            c.quadraticCurveTo(172,47-1.4*q,x,210+q*q*.14+j*24);
            for(const [w,col] of [[21,'#090814'],[9,'#494856'],[3,'#ad8a7a']]){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
            this.boom(c,462+j*49,212+j*24,t-219-j*8,.26);
          }
          this.logo(c,'PHASE  III     /     要塞屋上','LAST HEARTBEAT','生命維持装置、切断。残された時間で決着をつけろ。');}
      }
      this.flash(c,1-Math.abs(t-40)/19);this.flash(c,1-Math.abs(t-208)/13);
    }
    this.fill(c,'#040610',0,0,W,38);this.fill(c,'#040610',0,680,W,40);
    this.text(c,'ENTER  /  SPACE    スキップ',1221,705,13,'#dcc8ae','right');
    c.restore();return true;
  },
  impact(s,c,f){
    const t=f.frame,d=s.player.data;
    c.save();
    if(t<14)this.flash(c,.82*(1-t/14),'#fff');
    if(t>=8&&t<46){
      StreetCinema.plate(c,StreetCinema.cast[d.id],(t-7)/39,d.color,171,284,x=>{
        this.text(c,d.name,x+24,318,56,'#ffffff','left');
        this.text(c,'F I N A L    B R E A K',x+27,366,22,d.subColor,'left');
      },{super:true});
    }
    if(t>27&&t<70){
      const v=(t-27)/43;
      for(let j=0;j<9;j++){
        const y=140+j*48+Math.sin(j)*46;
        this.energy(c,-10,y,1280,y-97,d.color,Math.max(.2,35*Math.sin(Math.PI*v)));
      }
      this.flash(c,.9-Math.abs(t-48)/8);
    }
    if(t>52&&t<130){
      c.globalAlpha=this.sat(Math.min((t-52)/15,(130-t)/15));
      if(f.boss.undead)this.photo(c,'rq-lastfall',0,0,1280,641,0,1,1+.11*(t-52)/76);
      else this.photo(c,'heart',0,0,1280,641,1,2,1+.11*(t-52)/76);
      for(let i=0;i<7;i++)this.boom(c,297+110*i,166+(i*71)%313,t-57-i*7,.7);
    }
    if(t>=124)this.flash(c,(t-124)/24,'#000');
    c.restore();
  },
  release(c,t){
    this.fill(c,'#030510');
    const u=this.sat(t/60), gap=42+u*u*494;
    c.save();c.globalAlpha=this.sat(Math.min(u*5,5-5*u));
    this.photo(c,'fallen',0,93,W,252,0,2,1+.08*u);
    this.photo(c,'fallen',0,364,W,252,1,2,1+.08*u);
    for(const d of [-1,1]){
      const x=640+d*gap;
      this.energy(c,x,353,640+900*d,353,d<0?'#ff164e':'#3396ff',9);
      this.fragments(c,x,353,t-12,.38,23,true);
    }
    this.band(c,0,269,W,176,'#02060a00','#02060aee',false);
    this.text(c,'CONTROL LINK    /    SEVERED',640,369,29,'#ffdaa5');
    c.restore();
    this.flash(c,1-Math.abs(t-14)/8);
    this.flash(c,(t-44)/17,'#000');
  },
  ending(s,c){
    const t=s.resultTick,end=FirstLight.relics,d=s.player.data,n=s.character,ep=n<3?'epilogue-a':'epilogue-b';
    const story=STREET.story[7],cue=FirstLight.cue(t);
    c.save();this.fill(c,'#050813');
    if(cue)FirstLight.dialogue(c,cue,t);
    else if(t<FirstLight.hero){
      const f=t-FirstLight.escape;
      this.photo(c,'ruin',0,40,1280,640,1,2,1.2-.18*this.sat(f/128));
      for(let j=0;j<11;j++)this.boom(c,252+(j*387)%847,237+(j*97)%158,(f<112?f:t-FirstLight.blast)-j*6,.91);
      if(f<112){
        const u=this.sat(f/100),p=s.player;
        this.band(c,0,558,W,124,'#01030800','#010308ef',false);
        c.save();c.translate(-132+1550*u,629);c.scale(1.2+u*.38,1.2+u*.38);
        c.translate(-p.x,-p.displayY());c.filter='brightness(.4) sepia(.6)';p.render(c);c.restore();
      }
      this.flash(c,1-Math.abs(t-FirstLight.blast-18)/22);
      this.flash(c,(t-FirstLight.blast-24)/50,'#000');
    }else if(t<FirstLight.credits){
      this.photo(c,ep,0,40,1280,640,n%3,3,1.04-.04*(t-FirstLight.hero)/370);
      this.band(c,0,408,W,276,'#03061400','#030614fa',false);
      this.text(c,'D A Y B R E A K     /     '+d.name,62,507,23,'#ffda87','left');
      this.text(c,'「'+story.ending[d.id]+'」',60,586,27,'#fffbea','left');
      this.flash(c,1-(t-FirstLight.hero)/38,'#000');
    }else if(t<end){
      this.photo(c,ep,0,40,W,640,n%3,3,1.04);this.fill(c,'#030510ba');
      this.band(c,0,0,920,H,'#060917ff','#06081a00');
      const roll=[
        'NEON UPRISING','ECLIPSE CITADEL','', 'STORY  /  GAME DESIGN','CHRONO BLITZ   /   NEON UPRISING',
        'SYSTEM  /  ANIMATION','CHRONO BLITZ  ×  Codex','CHARACTER  /  SCENERY','OpenAI  Image Generation',
        'ORIGINAL SCORE','Siege of the Sun   •   Iron Apotheosis','Blood Meridian   •   Dead Pulse','Two Knocks   •   Daybreak Evermore',
        'VOICE','Kokoro-82M  /  kokoro-onnx','CAST','KAGURA    VOLT    FREYA',
        'TITAN    AYAME    CELINE','LUKA   &   MISHA','ERNST VON EISENWALD','','THANK YOU FOR PLAYING'
      ];
      for(let j=0;j<roll.length;j++){
        const y=660+j*49-(t-FirstLight.credits)*2.42;
        if(y<30||y>684)continue;
        const big=j<2||j===roll.length-1;
        this.text(c,roll[j],82,y,big?36:21,big||[3,5,7,9,13,15].includes(j)?'#ffbd72':'#fdf7e6','left');
      }
      this.band(c,0,0,W,98,'#050813','#05081300',false);
      this.band(c,0,607,W,88,'#05081300','#050813',false);
      this.flash(c,(t-end+34)/34,'#000');

    }else{
      const u=t-FirstLight.closing;
      this.photo(c,'rq-alive',0,116,W,316,1,2,1.002+.015*(1-this.sat(u/180)));
      this.band(c,0,390,W,152,'#03081100','#050813ff',false);
      c.save();c.globalAlpha=this.sat((u+1)/36);
      this.text(c,'要塞地下・保守通路　／　ルカ、ミーシャともに生存。二人の脱出はここから始まる。',640,511,22,'#f0e0c6');
      this.text(c,'TO BE CONTINUED…',640,590,50,'#ffe6aa');
      this.text(c,'ALL STAGES CLEAR     /     '+d.name+'     /     SCORE  '+s.score.toLocaleString()+'     /     K.O.  '+s.kills+'     /     BEST  '+s.bestScore.toLocaleString(),640,643,16,'#d8e5ef');
      c.restore();
    }
    this.fill(c,'#060910',0,0,W,39);this.fill(c,'#060910',0,681,W,39);
    this.text(c,'NEON UPRISING     /     '+(t<FirstLight.escape?'TWO KNOCKS':t<FirstLight.hero?'ESCAPE':t<FirstLight.credits?'EPILOGUE':t<end?'CREDITS':'FIRST LIGHT'),52,705,14,'#ffc689','left');
    this.text(c,'ENTER  /  SPACE  /  J・Z     '+(t>=LastAct.endingReady?'ゲーム選択へ':'次へ'),1228,705,14,'#bed0e1','right');
    c.restore();
  },
  beep(type,level){
    if(!sound.ctx||sound.muted||sound.seVol<=0)return;
    const ctx=sound.ctx,t=ctx.currentTime;
    const tone=(wave,from,to,duration,delay,gain)=>{
      const a=ctx.createOscillator(),b=ctx.createGain(),start=t+delay;
      a.type=wave;a.frequency.setValueAtTime(from,start);
      a.frequency.exponentialRampToValueAtTime(to,start+duration);
      b.gain.setValueAtTime(.0001,start);b.gain.linearRampToValueAtTime(level*gain,start+.016);
      b.gain.exponentialRampToValueAtTime(.0001,start+duration);
      a.connect(b);b.connect(sound.seGain);a.start(start);a.stop(start+duration+.01);
      a.onended=()=>{a.disconnect();b.disconnect();};
    };
    if(type==='knock'){
      tone('sine',242,104,.19,0,.56);tone('triangle',1043,437,.071,0,.26);
      tone('sine',356,197,.32,.043,.11);tone('sine',232,114,.26,.093,.083);
    }else if(type==='alarm'){
      for(const k of [0,.35]){tone('triangle',480,678,.48,k,.21);tone('sine',958,1352,.42,k,.062);}
    }else if(type==='servo'){
      tone('sawtooth',137,56,.56,0,.088);tone('sine',790,102,.24,.15,.08);tone('triangle',75,34,.6,.11,.35);
    }else{
      tone('sine',type==='beat'?98:167,35,.52,0,.75);tone('triangle',83,42,.41,.17,.29);
      if(type==='impact')tone('sine',74,24,1.4,.07,.68);
    }
  }
};

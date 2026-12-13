// v3.50.0 • Both games use the same artwork. The simulation owns every clock.
// Paint the full cell at ONE scale, then mask it. The eye positions below are in source pixels.
// In particular the beach twins span 840px; using the same crop as Voss would lose Misha.
const StreetCinema = {
  cast: {
    kagura: ['hero-1',0,3,854,176,true], volt: ['hero-1',1,3,864,178,true],
    freya: ['hero-1',2,3,886,178,true], titan: ['hero-2',0,3,652,170,false],
    ayame: ['hero-2',1,3,770,167,true], celine: ['hero-2',2,3,797,163,true]
  },
  rivals: [
    ['boss-city',0,2,746,225], ['boss-city',1,2,550,234],
    ['mirage',0,1,999,421,false,.739], ['boss-coast',1,3,1005,118],
    ['boss-coast',2,3,954,116], ['warden',0,1,1100,160], ['twins',0,1,1200,160]
  ],
  subway: [['metro',0,3,846,198],['metro',1,3,674,282],['metro',2,3,859,195]],
  clamp(x) {return Math.max(0, Math.min(1,x));},
  smooth(x) {const u=this.clamp(x);return u*u*(3-2*u);},
  ramp(x) {return 1-Math.pow(1-this.clamp(x),3);},
  // Reveal the new terrace behind the back of a travelling wave. At cut the front is past
  // the left edge and the back is past the right edge. No transparent pixels at the swap.
  surf(c,e){
    const img=BeltArt.images.get('v3500-surf');
    if(!img)return false;
    if(e.f<=e.fade || e.f>=e.total-5)return true;
    const t=(e.f-e.fade)/(e.total-5-e.fade), retreat=e.f>=e.cut;
    const v=retreat?(e.f-e.cut)/(e.total-5-e.cut):(e.f-e.fade)/(e.cut-e.fade);
    const x=W+470-(W+940)*this.smooth(v);
    const side=retreat?-20:W+20,points=[];
    for(let y=-12;y<=658;y+=6){
      const dy=y-320;
      points.push([x-.72*dy+dy*dy*.00096+Math.sin(y*.044+t*17)*10+Math.cos(y*.176-t*12)*5,y]);
    }
    c.save();c.beginPath();c.rect(0,0,W,641);c.clip();
    c.save();c.beginPath();c.moveTo(side,-12);
    for(const p of points)c.lineTo(...p);
    c.lineTo(side,658);c.closePath();c.clip();
    const w=W+440-72*t;
    c.drawImage(img,-24-322*t,-138+t*71,w,w*img.height/img.width);
    c.restore();
    c.lineJoin='round';c.strokeStyle='rgba(151,236,255,.68)';c.lineWidth=15;
    c.beginPath();for(const p of points)c.lineTo(...p);c.stroke();
    c.strokeStyle='#f5ffff';c.lineWidth=6;c.stroke();
    for(let i=0;i<65;i++){
      const [px,py]=points[(i*17)%points.length],q=(i*.618+t*2.5)%1;
      const radius=(1-q)*(2+i%7);
      c.fillStyle='rgba(244,255,255,'+(1-q)+')';
      c.beginPath();c.ellipse(px+(retreat?1:-1)*q*(42+i%13*6),py-28*q*(1-q),radius,radius*.59,-.48,0,Math.PI*2);c.fill();
    }
    c.restore();return true;
  },
  // Camera transforms are applied once to the entire world, never to the HUD or input coordinates.
  camera(c,s){
    const [mx,my]=s.metroShake(), f=s.finale, slow=f?.phase==='slow';
    const t=slow?s.tick+f.frame-Math.floor(f.frame/4):s.tick;
    const dx=mx+(s.shake>.2?Math.sin(t*2)*s.shake:0);
    const dy=my+(s.shake>.2?Math.cos(t*3)*s.shake*.4:0);
    // Constant overscan for the envelope, not the instantaneous jitter (no pulsing on each tick).
    const guard=Math.max(s.shake>.2?s.shake/638:0,Math.abs(dy)/319,Math.abs(dx)/639);
    if(guard>0){
      c.translate(640+dx,320+dy);c.scale(1+guard,1+guard);c.translate(-640,-320);
    }
    const fx=f?.impact;
    if(slow && fx){
      const punch=.16*this.ramp(f.frame/7)*(1-this.smooth((f.frame-10)/57));
      c.translate(fx.x,fx.y);c.scale(1+punch,1+punch);c.translate(-fx.x,-fx.y);
    } else if(s.bossIntro>0 && !s.twins.length){
      const a=s.enemies.find(a=>a.kind==='boss');
      if(a){
        const z=.052*this.smooth(s.bossIntroAge/40)*this.smooth(s.bossIntro/25);
        const x=STREET.clamp(a.x-s.camera,96,W-96);
        c.translate(x,464);c.scale(1+z,1+z);c.translate(-x,-464);
      }
    }
  },
  // Impact lines radiate from the last hit, rather than a fixed vanishing point.
  finish(c,f){
    const t=f.frame,x=f.impact?.x??640,y=f.impact?.y??360;
    c.save();
    if(t<35){
      const u=t/35, fade=(1-u)**2;
      const burst=c.createRadialGradient(x,y,5,x,y,350+320*u);
      burst.addColorStop(0,'rgba(255,255,233,'+fade*.69+')');
      burst.addColorStop(.54,'rgba(255,178,61,'+fade*.23+')');burst.addColorStop(1,'#ff491200');
      c.fillStyle=burst;c.fillRect(0,0,W,641);
      c.save();c.beginPath();c.rect(0,0,W,641);c.clip();
      c.translate(x,y);
      for(let j=0;j<48;j++){
        const angle=j*2.39996,r=86+((j*127)%241)+196*u,vx=Math.cos(angle),vy=Math.sin(angle);
        c.fillStyle='rgba(255,241,202,'+fade*(.35+(j%5)*.107)+')';
        c.beginPath();c.moveTo(vx*r,vy*r);c.lineTo(vx*1520+vy*11,vy*1520-vx*11);
        c.lineTo(vx*1520-vy*11,vy*1520+vx*11);c.fill();
      }
      c.restore();
    }
    const enter=this.ramp(t/13), hold=1-this.smooth((t-71)/50);
    c.globalAlpha*=enter*hold;c.translate(640,239-25*(1-enter));c.rotate(-.045);
    c.textAlign='center';c.font='italic 900 41px "Arial Black",sans-serif';
    c.strokeStyle='#200f17';c.lineWidth=8;c.lineJoin='round';
    c.strokeText('FINAL IMPACT',0,0);c.fillStyle='#ffe398';c.fillText('FINAL IMPACT',0,0);
    c.restore();
  },
  // Fit long move names by font size. Never squeeze the portrait or the type to fit.
  type(c,str,x,y,px,fill,max,heavy=true,slant=false){
    if(!str)return;
    const set=n=>{c.font=(slant?'italic ':'')+(heavy?'900 ':'700 ')+n+'px '+(slant?'"Arial Black",':'')+'"Segoe UI","Yu Gothic",Meiryo,sans-serif';};
    set(px);
    const w=c.measureText(str).width;
    if(w>max)set(Math.floor(px*max/w));
    c.textAlign='left';c.textBaseline='alphabetic';
    c.fillStyle=fill;c.fillText(str,x,y);
  },
  plate(c, cell, u, color, top, h, text, opts={}){
    if(!cell)return false;
    const [file,row,count,eyeX,eyeY,flip,focus=.759]=cell;
    const prison=file==='warden'||file==='twins';
    const image=BeltArt.images.get((prison?'v3440-cutin-':'v3500-')+file);
    if(!image)return false;
    const arrival=this.ramp(u/(opts.story ? .046 : .155));
    const leave=this.smooth((u-(opts.story ? .955 : .828))/(opts.story ? .045 : .172));
    const alpha=arrival*(1-leave);
    if(alpha<=0)return true;
    const entry=(1-arrival),pan=entry*320-leave*406;
    const edge=opts.story?7:12, b=top+h;
    const sy=prison?0:Math.ceil(image.height*row/count)+3;
    const sh=prison?image.height:Math.floor(image.height*(row+1)/count)-sy-3;
    const k=(h+edge*2+6)/sh*(1+.045*u+.11*entry)*(file==='mirage'?1.46:1);
    const w=image.width*k, dh=sh*k;
    let dx=W*focus-(flip?image.width-eyeX:eyeX)*k;
    // The first 40% of the prison paintings is dead space reserved for the captions.
    if(prison) dx=Math.max(W+45-w,590-.4*w);
    dx=Math.max(dx,W+4-w)+pan;
    const y=Math.max(b+edge+2-dh,Math.min(top-edge-2,top+h*.48-eyeY*k));
    c.save();
    c.globalAlpha*=alpha;
    if(!opts.super && !opts.compact){
      c.fillStyle=opts.story?'rgba(3,7,16,.29)':'rgba(3,7,16,.49)';
      c.fillRect(0,0,W,641);
    }
    const poly=()=>{
      c.beginPath();c.moveTo(0,top+edge);c.lineTo(W,top-edge);c.lineTo(W,b-edge);
      c.lineTo(0,b+edge);c.closePath();
    };
    c.save();poly();c.clip();
    c.fillStyle='#080d1b';c.fillRect(0,top-edge,W,h+2*edge);
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    if(flip){c.translate(dx+w,0);c.scale(-1,1);}
    c.drawImage(image,0,sy,image.width,sh,flip?0:dx,y,w,dh);
    c.restore();
    const fade=c.createLinearGradient(0,0,Math.max(817,dx+260),0);
    fade.addColorStop(0,'#040814');fade.addColorStop(.36,'#060a16f7');
    fade.addColorStop(.65,opts.story?'#060a16eb':'#070a17d0');fade.addColorStop(1,'#05081600');
    c.fillStyle=fade;c.fillRect(0,top-edge,W,h+edge*2);
    // Keep the edge of a very short, narrow plate invisible even during the entry.
    if(dx>150){
      const blend=c.createLinearGradient(dx-2,0,dx+Math.min(155,w*.23),0);
      blend.addColorStop(0,'#080d1b');blend.addColorStop(1,'#080d1b00');
      c.fillStyle=blend;c.fillRect(dx-3,top-edge,164,h+2*edge);
    }
    const sweep=this.clamp(u/(opts.story ? .109 : .32));
    if(sweep<1){
      const x=W*sweep*1.38-190;
      c.save();c.transform(1,0,-.28,1,70,0);
      const light=c.createLinearGradient(x-115,0,x+32,0);
      light.addColorStop(0,'#ffffff00');light.addColorStop(.75,'#ffffff32');light.addColorStop(.87,'#ffffff83');light.addColorStop(1,'#ffffff00');
      c.fillStyle=light;c.fillRect(x-115,top-edge,150,h+edge*2);c.restore();
    }
    text(72-142*entry-185*leave);
    c.restore();
    for(const j of [top,b]){
      c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.moveTo(0,j+edge);c.lineTo(W,j-edge);c.stroke();
      const start=(u*1.43*W)%((W+380))-380, x=j===top?start:W-380-start;
      const shine=c.createLinearGradient(x,0,x+380,0);shine.addColorStop(0,'#ffffff00');shine.addColorStop(.55,'#fff');shine.addColorStop(1,'#ffffff00');
      c.strokeStyle=shine;c.lineWidth=2;c.stroke();
    }
    c.restore();return true;
  },
  caption(c,cell,tag,title,sub,color,u){
    const width=cell===this.rivals[2]?501:637;
    const h=cell?.[0]==='boss-coast'?202:225;
    return this.plate(c,cell,u,color,173,h,x=>{
      c.fillStyle=color;c.fillRect(x-18,215,5,132);
      this.type(c,tag,x,231,17,color,width);
      this.type(c,title,x-3,298,53,'#fffafa',width,true,true);
      this.type(c,sub,x,342,20,'#ffe9c4',width);
    });
  },
  superMove(c,d,time){
    return this.plate(c,this.cast[d.id],(35-time)/35,d.color,194,252,x=>{
      this.type(c,d.name+'     /     OVERDRIVE',x,259,19,d.subColor,583);
      this.type(c,d.superName,x-1,332,49,'#ffffff',656);
      this.type(c,d.superSub,x,387,26,d.subColor,615,true,true);
    },{super:true});
  },
  // On the lift the player can already move during the alien's entrance.
  // Keep both the landing zone and the fighters clear of the portrait.
  lift(c,s,b){
    const hero=s.player.data, color=b?b.accent:'#ffcc6a';
    const u=b?b.age/b.maxAge:(99-s.intro)/99;
    const art=b?this.rivals[4]:this.cast[hero.id];
    return this.plate(c,art,u,color,161,144,x=>{
      this.type(c,b?b.kicker:'CHAPTER 05    /    CONSTRUCTION LIFT',x,200,15,color,570);
      this.type(c,b?b.title:s.stage.title,x,252,44,'#fff',610,true,true);
      this.type(c,b?b.sub:STREET.story[4].quotes[hero.id],x,287,17,'#ffecc6',610);
    },{compact:true});
  },
  victory(c,s){
    const f=s.finale,d=s.player.data;
    return this.plate(c,this.cast[d.id],(f.frame+1)/(f.duration+1),d.color,166,146,x=>{
      this.type(c,d.name,x,234,42,'#fff',560,true,true);
      this.type(c,VOICE_PROFILES[d.id].lines.finish,x,282,24,d.subColor,635);
    },{compact:true});
  },
  chapter(c,s,story,quote){
    const d=s.player.data, u=(STREET.introFrames-s.intro+1)/(STREET.introFrames+1);
    return this.plate(c,this.cast[d.id],u,d.color,153,304,x=>{
      this.type(c,story.chapter,x,203,16,'#ffcf89',655);
      this.type(c,s.stage.title,x-3,266,51,'#fff',653,true,true);
      // Use a complete Japanese phrase to end the first line when possible.
      const str=story.briefing,mid=Math.floor(str.length/2);
      let br=mid;
      for(let i=0;i<=8;i++){
        const at=[mid+i,mid-i].find(n=>/[。！、」]/.test(str[n-1]));
        if(at){br=at;break;}
      }
      while(br<str.length && (/[。、！？」）]/.test(str[br]) || (/[a-z0-9]/i.test(str[br-1]) && /[a-z0-9]/i.test(str[br]))))br++;
      this.type(c,str.slice(0,br),x,309,18,'#e1ebfa',656,false);
      this.type(c,str.slice(br).trim(),x,336,18,'#e1ebfa',656,false);
      c.fillStyle=d.color;c.fillRect(x,361,54,3);
      this.type(c,d.name+'   '+quote,x,397,18,d.subColor,646);
      this.type(c,'ENTER / SPACE でスキップ',x,436,12,'#b1bfd1',560,false);
    },{story:true});
  }
};

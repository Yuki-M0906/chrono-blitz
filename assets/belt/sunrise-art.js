// Sunrise 4.1.0. Painted cell bounds in the untouched transparent atlases.
// Relative scale references use standing cels. The shadow remains on the lane.
const SunriseArt={
  cells:{
    'iron':[[17,13,291,293],[374,9,239,297],[649,11,280,294],[1022,11,211,293],[49,317,251,298],[335,337,285,277],[640,333,281,281],[947,336,297,280],[32,620,258,312],[321,684,293,242],[644,659,289,271],[951,645,295,288],[19,949,286,296],[320,947,294,243],[581,1135,355,103],[945,995,298,242]],
    'unbound':[[5,14,302,285],[324,14,297,283],[637,11,286,288],[949,4,299,299],[29,316,273,309],[322,319,293,299],[634,309,302,309],[951,340,303,279],[1,661,306,252],[324,624,292,308],[632,632,304,288],[944,649,308,268],[6,944,302,304],[318,951,304,296],[632,998,302,235],[911,1066,341,181]],
    'luka':[[104,5,165,300],[347,6,230,297],[729,6,161,299],[989,7,216,298],[37,316,226,304],[341,320,250,300],[646,322,274,287],[949,338,302,264],[5,628,296,306],[317,643,302,219],[633,629,305,267],[964,627,284,308],[48,951,240,293],[317,958,294,223],[596,1090,343,131],[991,1015,241,224]],
    'misha':[[108,4,154,302],[355,4,245,298],[737,4,154,300],[964,4,264,297],[38,318,237,297],[338,323,259,291],[647,320,265,292],[953,344,294,265],[7,631,296,297],[313,660,310,185],[637,629,293,284],[980,630,252,297],[33,954,254,279],[313,954,312,215],[630,1095,311,117],[979,1001,233,207]],
    'surge-0':[[20,24,253,282],[329,39,276,263],[658,31,253,274],[984,4,255,306],[21,360,252,258],[318,325,295,292],[636,336,327,269],[960,387,281,229],[14,651,260,278],[335,661,272,257],[638,654,291,264],[1011,631,221,299],[21,997,262,246],[308,942,308,300],[633,956,353,238],[962,1015,279,226]],
    'surge-1':[[36,25,262,278],[357,28,255,272],[670,26,262,276],[998,10,233,294],[22,344,274,262],[328,325,288,281],[634,321,348,271],[961,379,261,222],[32,634,265,287],[347,641,258,278],[666,640,250,281],[1001,620,237,303],[28,977,250,259],[329,936,282,305],[629,959,349,242],[975,995,259,247]],
    'surge-2':[[19,18,277,289],[330,40,271,266],[644,48,271,258],[979,8,264,302],[9,366,283,251],[320,317,300,298],[632,327,327,273],[948,404,300,206],[22,643,281,289],[325,660,293,273],[645,661,274,271],[962,632,282,310],[13,993,291,256],[324,942,300,306],[636,951,343,275],[949,1033,292,209]],
  },
  pic(id){return BeltArt.images.get(id.startsWith('rq-')?id:'sun-'+id);},
  draw(c,id,n,x,y,h,dir=-1,anchor=.5){
    const sheet=this.pic(id);if(!sheet)return false;
    let [l,t,w,b]=this.cells[id][n];
    const left=id.startsWith('surge-');
    const norm=left?this.cells[id][n>=8?8:0][3]:id==='unbound'?299:id==='iron'?298:300;
    const k=h/norm;
    c.save();c.translate(x,y);c.scale(dir*(left?1:-1)*k,k);c.imageSmoothingEnabled=true;
    if(id==='iron'&&n===13){c.beginPath();c.moveTo(-anchor*w,-b);c.lineTo(w*(1-anchor),-b);c.lineTo(w*(1-anchor),-90);c.lineTo(w*(1-anchor)-40,0);c.lineTo(-anchor*w,0);c.clip();}
    c.drawImage(sheet,l,t,w,b,-w*anchor,-b,w,b);c.restore();return true;
  },
  body(a,c){
    if((a.copy||a.undead)&&RequiemArt.body(a,c))return true;
    const f=a.f,t=a.animTick,st=a.state,w=st==='WALK_F',i=a.gateId,high=a.act>=2;
    let id,n,anchor=.5,rise=0,h=a.drawHeight;
    if(a.twin){
      id=a.twin;
      const m=id==='misha';
      if(a.dead||st==='KNOCKDOWN')n=14;
      else if(st==='WAKEUP')n=f<4?14:f<10?15:5;
      else if(st==='HIT_AIR')n=13;
      else if(st==='HIT_STAND'||st==='GRABBED')n=12;
      else if(st==='CHOIR'){
        n=a.royal==='press'&&f>66&&f<142?9:f<32?8:f<66?5:f<95?11:8;
      }else if(st==='SERAPH'){
        const tracks=[[5,8,9,7,6,4],[8,10,9,10,9,15],[5,8,9,10,9,8],[1,5,6,7,10,15]];
        n=m&&a.planN===0?(f<20?8:f<65?11:4):tracks[a.planN][f<14?0:f<28?1:f<38?2:f<48?3:f<61?4:5];
      }else if(w)n=m?8:Math.floor(a.gait*a.speed/21)%4;
      else n=m?8:4;
      if([6,7,9,10].includes(n))anchor=.60;
      if(n===8)rise=4*Math.sin(t*.1);
    }else if(i===6){
      id=high?'unbound':'iron';n=high?5:4;
      if(a.dead||st==='KNOCKDOWN')n=high?15:14;
      else if(st==='INTRO')n=4;
      else if(st==='HIT_AIR')n=high?14:13;
      else if(st==='HIT_STAND'||st==='GRABBED')n=high?13:12;
      else if(st==='WAKEUP')n=f<4?(high?15:14):f<11?(high?8:15):n;
      else if(w){
        const step=Math.floor(a.gait*a.speed/39)%4;
        if(!high||step%2===0){id='iron';n=step;}else n=step===1?4:5;
      }else if(st==='CROWN'){
        const j=a.royalFrame;
        if(a.royal==='trinity')n=j<55?8:j<93?11:j<127?9:5;
        if(a.royal==='storm')n=j<29?3:j<45?6:12;
        if(a.royal==='press')n=j<41?6:j<72?7:12;
        if(a.royal==='dive'||a.royal==='press'&&j>=113){
          const d=j-(a.royal==='press'?113:0);
          n=d<5?8:d<34?9:d<64?10:11;
        }
      }else if(st==='ECLIPSE'){
        const seq=high?{fist:[5,6,10,11],quake:[8,6,7,11],core:[13,3,12,5],rush:[8,4,10,11]}:
          {fist:[5,6,7,5],quake:[5,8,9,15],core:[5,12,11,5],rush:[5,6,10,15]};
        n=seq[a.darkMove][a.darkTime<.17?0:a.darkTime<.4?1:a.darkTime<.68?2:3];
        if(!high&&n===7)anchor=.69;
      }
    }else{
      id='surge-'+Math.floor(i/2);
      if(a.dead)return false;
      if(st==='EVADE')n=0;
      else if(st==='ECLIPSE'){
        const u=a.darkTime;
        if(a.ultimate)n=u<.19?4:u<.38?5:u<.55?6:u<.71?3:7;
        else if(u<.12)n=0;
        else if(a.darkMove==='rush')n=u<.28?4:u<.4?1:u<.68?(((f>>2)&1)?6:2):7;
        else if(u>.68)n=7;
        else if(i===5&&a.darkMove==='quake'&&u<.4)n=3;
        else if(i===0&&a.darkMove==='fist'&&u>.45&&f%9<4)n=6;
        else if(i===3&&a.darkMove==='fist'&&u>.4)n=6;
        else return false;
      }else if(st==='IDLE'&&a.enraged)n=0;
      else if(w&&a.rush)n=1+((Math.floor(a.gait*.27))%2);
      else return false;
      if(n===3)rise=15;
      n+=8*(i%2);
    }
    if(!this.pic(id))return false;
    c.save();c.scale(1/a.scale,1/a.scale);
    const lift=(a.hover||0)+(a.arcLift||0)+rise;
    c.translate(0,-lift);
    if(a.flashTimer>0)c.filter='brightness(1.7)';
    else if(a.burnTicks>0)c.filter='sepia(.91) saturate(3)';
    else if(a.blueBurnTicks>0)c.filter='saturate(2) hue-rotate(150deg)';
    else if(a.copy)c.filter='brightness(1.16) saturate(1.27)';
    if(st==='SERAPH'&&f>28&&f<62||st==='ECLIPSE'&&a.darkMove==='rush'&&a.darkTime>.4&&a.darkTime<.68){
      c.save();c.globalAlpha*=.16;this.draw(c,id,n,-a.facing*91,0,h,a.facing,anchor);c.globalAlpha*=1.55;
      this.draw(c,id,n,-a.facing*47,0,h,a.facing,anchor);c.restore();
    }
    this.draw(c,id,n,0,0,h,a.facing,anchor);c.filter='none';
    if(i===6&&['IDLE','WALK_F','INTRO','CROWN','ECLIPSE'].includes(st)){
      const pulse=Math.pow(Math.max(0,Math.sin(t*(a.act===4?.35:.17))),4);
      c.globalCompositeOperation='lighter';
      if(st==='IDLE'||st==='INTRO'){
        const x=a.facing*(high?23:41),y=high?-229:-257;
        EclipseStage.halo(c,x,y,(high?61:30)+19*pulse,'#ff2608',.55+pulse*.28);
        if(high)EclipseStage.halo(c,x,y,22+8*pulse,'#ffdc85',.8);
      }
      if(a.act>=3){
        for(let j=0;j<7;j++){
          const u=(t*2+41*j)%137;c.fillStyle='#ff903e';c.globalAlpha=.85-u/200;
          c.fillRect(Math.sin(j*19+u*.028)*89,-154-u,3,9);
        }
      }
    }
    if((a.twin||a.enraged)&&!a.dead&&a.hp>0&&st!=='HIT_AIR'&&st!=='KNOCKDOWN'){
      c.globalCompositeOperation='lighter';
      if(a.twin||a.copy||a.ultimate)EclipseStage.halo(c,-a.facing*40,-h*.52,high?100:69,a.copy?'#19ffd4':a.accent,.3);
    }
    c.restore();return true;
  }
};

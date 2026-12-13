// Run from the game directory with Node, Playwright and Chrome. Optional TWINS_SHOTS saves reference boards.
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { pathToFileURL } = require('node:url');
(async () => {
  const out = process.env.TWINS_SHOTS;
  if (out) fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({headless:true,args:['--mute-audio'],
    executablePath:process.env.CHROME_BIN || path.join(os.homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe')});
  try {
    const page = await browser.newPage(), errors = [];
    page.setDefaultTimeout(180000);
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
    page.on('pageerror',e => errors.push(e.message));
    if (out) await page.exposeFunction('saveTwin',(name,uri) =>
      fs.writeFileSync(path.join(out,name+'.png'), Buffer.from(uri.split(',')[1],'base64')));
    await page.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
    const report = await page.evaluate(async shots => {
      const B = BeltArt;
      await Promise.all([B.ready, FighterSprites.ready, StageArt.ready]);
      let checks = 0, frames = 0;
      function check(v, reason) { if (!v) throw Error(reason); checks++; }
      check(!B.errors.length && !CB_ASSETS.failed.length,'asset decode');
      const target = B.twinHeight;
      check(target===216,'v3.51.2 twin stature');
      game.awaitStart=false; sound.init=()=>{}; sound.playBGM=sound.playCue=sound.playPrisonSiren=()=>{};
      fighterVoice.play=fighterVoice.playCry=()=>false;
      const make = (w,h) => {
        const el=document.createElement('canvas'); el.width=w; el.height=h;
        return el.getContext('2d',{willReadFrequently:true});
      };
      const board=make(1380,552), wake=make(1820,1548), kick=make(1440,1152), recoil=make(1440,1192);
      const walkBoard=make(1488,1040);
      const walkSeen=new Set();
      const c=make(520,320), orig=c.drawImage, seen=new Set(), images=new Map();
      let bodyCalls=0;
      for (const [id,rects] of Object.entries(B.twinCels)) {
        const img=B.images.get('v3511-'+id);
        images.set(img,id);
        for (const [x,y,w,h] of rects)
          check(img && x>=0 && y>=0 && x+w<=img.width && y+h<=img.height,'source '+id);
      }
      c.drawImage=function(im,...args) {
        bodyCalls++;
        const m=c.getTransform(), id=images.get(im);
        const [x,y,w,h,,,dw,dh]=args;
        check(Math.abs(Math.hypot(m.a,m.b)*dw/w - Math.hypot(m.c,m.d)*dh/h)<.0001,'nonuniform scaling');
        if (id) seen.add(id+'/'+x+'/'+y);
        for(const key of ['luka-walk','misha-walk'])
          if(im===B.beachSheets.get(key))walkSeen.add(key+'/'+x+'/'+y);
        return orig.call(this,im,...args);
      };
      const render=(a,state,f,params={})=>{
        Object.assign(a,{state,f,z:0,animTick:44,twinMoving:false,throwFlight:false,dead:false,
          throwFrame:0,rush:false,walkBack:false,blueBurnTicks:0,burnTicks:0,flashTimer:0,invuln:0},params);
        const tag=[a.label,state,f,a.facing].join('/');
        const before=[a.f,a.animTick,a.x,a.y,a.z,a.gait,a.hp,a.scale,a.state,a.facing].join();
        c.clearRect(0,0,520,320);bodyCalls=0;a.render(c);frames++;
        check(before===[a.f,a.animTick,a.x,a.y,a.z,a.gait,a.hp,a.scale,a.state,a.facing].join(),'render mutation '+tag);
        check(bodyCalls===1 && c.getTransform().isIdentity && c.globalAlpha===1,'draw '+tag);
        const d=c.getImageData(0,0,520,320).data;
        let l=520,r=-1,t=320,b=-1,n=0,sumX=0,sumY=0;
        // Alpha above the shadow and non-additive fringes. Only compare stature for upright states.
        for(let p=3;p<d.length;p+=4) if(d[p]>=145) {
          const x=(p>>2)%520, y=Math.floor((p>>2)/520);
          if(x<l) l=x; if(x>r) r=x; if(y<t) t=y; b=y; n++; sumX+=x;sumY+=y;
        }
        check(l>0 && t>0 && r<519 && b<319 && n>3000,'clipping or missing '+tag+' '+[l,r,t,b,n]);
        return {h:b-t+1,w:r-l+1,bottom:b-270,top:t-270,x:Math.round(sumX/n-260),y:Math.round(sumY/n-270+a.z)};
      };
      function tile(g,i,w,h,cols,title,base=h-34) {
        if(!shots)return;
        const x=(i%cols)*w,y=Math.floor(i/cols)*h;
        g.fillStyle=i%2?'#1e2e43':'#172438'; g.fillRect(x,y,w,h);
        g.fillStyle='#946e55';g.fillRect(x,y+base-target,w,1);
        g.fillStyle='#566e88';g.fillRect(x,y+base,w,1);
        g.drawImage(c.canvas,260-w/2,270-base,w,base+18,x,y,w,base+18);
        g.fillStyle='#e4eef5';g.font='bold 13px monospace';g.textAlign='center';g.fillText(title,x+w/2,y+h-10);
      }
      const range=arr=>[Math.min(...arr),Math.max(...arr)];
      const metrics=[],steps=[];
      for (const [i,stage] of [2,5,6].entries()) {
        input.keys={};input.just={};game.startStreet(0,stage);
        const s=game.street;
        Object.assign(s,{intro:0,storyBanner:null,enemies:[],items:[],props:[],twins:[],area:[4,3,8][i]});
        const a=s.areaData();s.camera=a.right-W;s.backWall=s.camera+45;s.gate=a.right-65;
        s.player.x=s.camera+320;s.player.y=554;s.wave=a.waves.length-1;s.spawnWave();
        check(s.twins.length===2,'spawn '+stage);
        s.enemies=s.twins.slice();s.bossIntro=0;s.bossCutIn=null;
        for(const [idx,e] of s.twins.entries())
          Object.assign(e,{state:'IDLE',animTick:44,x:s.camera+722+idx*230,y:554,facing:-1});
        game.draw();
        if(shots)await window.saveTwin('stage-'+(stage+1),ctx.canvas.toDataURL());
        for (const e of s.twins) {
          const side=e.twin==='misha'?1:0, k=side*3+i;
          Object.assign(e,{x:260,y:270,laneTicks:0,laneOffset:0});
          const idle=[],walk=[],feet=[],tag='S'+(stage+1)+' '+e.twin;
          for (const dir of [1,-1]) {
            e.facing=dir;
            for(let t=0;t<180;t+=3) {
              const b=render(e,'IDLE',t,{animTick:t,enraged:t>118}); idle.push(b.h);feet.push(b.bottom);
              check(Math.abs(b.h-target)<=2 && Math.abs(b.bottom+1)<=1,tag+' idle '+t+' '+JSON.stringify(b));
            }
            for(let gait=0;gait<90;gait+=3) for(const rush of [false,true]) {
              const b=render(e,'WALK_F',0,{rush,gait,walkBack:dir<0});
              if(!rush || dir<0) {
                walk.push(b.h);feet.push(b.bottom);
                check(Math.abs(b.h-target)<=6 && Math.abs(b.bottom+1)<=2,tag+' walk '+gait+' '+JSON.stringify(b));
              }
            }
            if(i===0 && dir===1)for(let j=0;j<16;j++){
              const rush=j>=8,gait=(j%8)*(rush?7:8);
              const b=render(e,'WALK_F',0,{rush,gait});
              check(Math.abs(b.top+target)<=6 && Math.abs(b.bottom+1)<=5,tag+' gait '+j);
              tile(walkBoard,side*16+j,186,260,8,e.twin.toUpperCase()+(rush?' RUN ':' WALK ')+(j%8),222);
            }
            for(const mode of side?['parasol','rings']:['spear','tonfa'])for(const pattern of [0,1,2]){
              const opts={twinMode:mode,twinPattern:pattern,windup:48};
              for(const f of [2,12,26,34,40,47])render(e,'TWIN_WINDUP',f,{...opts,twinMoving:f<34,twinApproach:f*6});
              for(let f=0;f<58;f++){
                const b=render(e,'TWIN_ATTACK',f,opts);
                if(k===2 && dir===1 && mode==='spear' && pattern===0 && f>=27 && f<=43){
                  steps.push(b.top);
                  if(f!==37)tile(kick,f-27-(f>37?1:0),360,288,4,'LUKA    F'+f,255);
                }
              }
            }
            for (const f of [0,5,10,14]) {
              render(e,'GRABBED',f,{throwFrame:f===14?62:f===10?61:0,z:f===14?34:0});
              render(e,'HIT_STAND',f,{hitVariant:f>=5});
            }
            for(const flag of ['burnTicks','blueBurnTicks']) {
              render(e,'KNOCKDOWN',20,{[flag]:22});
              render(e,'DEAD',16,{dead:true,[flag]:15});
            }
            for(const thrown of [false,true]){
              let last=null;
              for(let f=0;f<=21;f++){
                const z=(f*(23-f))*.4;
                const b=render(e,'HIT_AIR',f,{z,throwFlight:thrown});
                if ((i===2 && f===(thrown?5:11)) || (i===0 && !thrown && [3,6,10].includes(f)))
                  check(Math.abs(b.y-last.y)<35,tag+' fall '+[f,last.y,b.y]);
                last=b;
                if(dir===1 && !thrown && (i===2 || i===0) && [4,9,11,14,16,21].includes(f)){
                  const r=side*2+(i===2?1:0);
                  tile(recoil,r*6+[4,9,11,14,16,21].indexOf(f),240,298,6,tag+'   F'+f,264);
                }
              }
            }
            for(const f of [0,2,5,8,11,13,20,30]){
              const b=render(e,'KNOCKDOWN',f);
              // Compare the prone silhouette relative to standing height, but keep ground error in pixels.
              if(f>6)check(b.w>170*target/196 && b.h<=102*target/196 && Math.abs(b.bottom-8)<=4,tag+' KO '+JSON.stringify(b));
              if(dir===1&&f===11)tile(wake,k*7,260,258,7,tag+'   DOWN',221);
            }
            for(let f=0;f<14;f++) {
              const b=render(e,'WAKEUP',f);
              check(b.bottom<=12 && b.bottom>=-3,tag+' wake '+[f,b.bottom]);
              if(dir===1&&[2,5,8,10,11,13].includes(f))tile(wake,k*7+1+[2,5,8,10,11,13].indexOf(f),260,258,7,'F'+f,221);
            }
          }
          const scaleRow={actor:tag,idle:range(idle),walk:range(walk),feet:range(feet)};
          e.facing=1;
          for(let j=0;j<2;j++) {
            const b=render(e,j?'WALK_F':'IDLE',0,{gait:0,enraged:false});
            tile(board,6*j+k,230,276,6,tag.toUpperCase()+'    '+b.h+' px',234);
            if(!j) {
              scaleRow.guard=b.h;
              check(b.h===target,tag+' guard '+b.h);
            }
          }
          metrics.push(scaleRow);
        }
      }
      const maxJump=Math.max(...steps.slice(1).map((y,i)=>Math.abs(y-steps[i])));
      check(steps.length===17 && maxJump<=35,'kick '+steps);
      check(seen.size===Object.values(B.twinCels).flat().length,'coverage '+[...seen]);
      check(walkSeen.size===32,'walk coverage '+[...walkSeen]);
      if(shots)for(const [file,g] of Object.entries({board,wake,kick,recoil,walkBoard})) await window.saveTwin(file,g.canvas.toDataURL());
      return {checks,frames,newCels:seen.size+walkSeen.size,metrics,maxJump,steps};
    },!!out);
    if(errors.length)throw Error(errors.join('\n'));
    console.log(JSON.stringify(report,null,2));
    if(out)fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

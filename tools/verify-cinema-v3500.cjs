// Chrome + Playwright. Optional CINEMA_SHOTS directory receives selected frames for side-by-side review.
// Isolate each event for render coverage. verify-motion-v3480 and verify-flight-v3490 test the campaigns.
const { chromium } = require('playwright');
const path = require('node:path'), fs = require('node:fs'), os = require('node:os');
const { pathToFileURL } = require('node:url');
(async () => {
  const out = process.env.CINEMA_SHOTS;
  if (out) fs.mkdirSync(out, { recursive:true });
  const browser = await chromium.launch({headless:true,args:['--mute-audio'],
    executablePath:process.env.CHROME_BIN || path.join(os.homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe')});
  try {
    const page = await browser.newPage(), errors=[];
    page.setDefaultTimeout(180000);
    page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
    if(out)await page.exposeFunction('saveShot',(name,data)=>fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(data,'base64')));
    await page.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
    const stats=await page.evaluate(async shots=>{
      await Promise.all([BeltArt.ready,StageArt.ready,FighterSprites.ready]);
      const ok=(test,reason)=>{if(!test)throw Error(reason);};
      ok(!BeltArt.errors.length&&!CB_ASSETS.failed.length,'decode');
      game.awaitStart=false;sound.init=()=>{};sound.playBGM=sound.announce=fighterVoice.play=fighterVoice.playCry=()=>false;
      const start=(h,st)=>{input.keys={};input.just={};game.startStreet(h,st);return game.street;};
      const shot=async name=>{if(shots)await window.saveShot(name,ctx.canvas.toDataURL('image/jpeg',.94).split(',')[1]);};
      const seen=new Set(),atlas=new Map([...BeltArt.images].filter(([id])=>id.startsWith('v3500-')).map(([id,img])=>[img,id]));
      ok(atlas.size===7,'image count');
      let draws=0,cuts=0,frames=0;
      const original=ctx.drawImage;
      ctx.drawImage=function(img,...args){
        if(atlas.has(img)){
          const name=atlas.get(img);seen.add(name);draws++;
          const [x,y,w,h]=args.length===8?args:[0,0,img.width,img.height];
          const [dw,dh]=args.slice(-2);
          ok(x>=0&&x+w<=img.width&&y>=0&&y+h<=img.height,'crop '+name);
          ok(Math.abs(dw/w-dh/h)<.0001,'distorted '+name);
        }
        return original.call(this,img,...args);
      };
      const frame=()=>{
        const before=ctx.getTransform().toString();
        game.draw();frames++;
        ok(before===ctx.getTransform().toString()&&ctx.globalAlpha===1,'leaking canvas state');
      };
      for(let h=0;h<6;h++){
        game.mode=1;game.p1Char=h;game.p2Char=(h+1)%6;game.stageIdx=h%4;game.startMatch();
        game.bannerTimer=0;game.superCaster=game.f1;
        for(const t of [34,23,1]){game.superFreeze=t;const n=draws;frame();ok(n+1===draws,'super portrait '+h);if(t===23)await shot('super-'+h);}
        game.superFreeze=0;game.superCaster=null;
      }
      for(let st=0;st<7;st++){
        const s=start(st===6?4:st===5?5:st,st);
        if(!s.lift){
          const tick=s.player.animTick;
          s.update();ok(s.player.animTick>tick,'frozen intro');
          s.intro=250;
          const n=draws;frame();ok(draws===n+1,'chapter art');await shot('chapter-'+st);
        } else {
          for(let f=0;f<56;f++)s.update();
          frame();await shot('chapter-4');
        }
        s.intro=0;s.storyBanner=null;
        for(const area of st===5?[3,6]:st===6?[8,11]:[s.stage.areas.length-1]){
          s.area=area;s.enemies=[];s.twins=[];s.bossIntro=0;s.bossCutIn=null;s.items=[];s.props=[];
          const a=s.areaData();s.camera=Math.max(0,a.left-12);s.backWall=a.left+45;s.gate=a.right-65;
          s.player.x=a.left+260;s.player.y=543;s.wave=a.waves.length-1;s.spawnWave();
          if(s.lift){for(let n=0;n<150&&!s.bossCutIn;n++)s.update();}
          ok(s.bossCutIn,'missing boss '+st+'/'+area);
          for(const v of [.08,.44,.94]){
            s.bossCutIn.age=v*s.bossCutIn.maxAge;
            const old=draws;frame();if(st<5)ok(draws===old+1,'boss illustration '+st);
            if(v===.44)await shot('boss-'+st+'-'+area);
          }
          cuts++;
        }
      }
      // Check the chapter 3 room swap independently of the underlying scenery.
      const s=start(0,2);s.intro=0;
      s.beginMetroEvent('resort');
      const e=s.metroEvent;
      for(const t of [e.fade+11,e.cut-1,e.cut,e.cut+1,e.cut+12,e.total-19]){
        e.f=t;ctx.clearRect(0,0,W,641);StreetCinema.surf(ctx,e);
        if(Math.abs(t-e.cut)<=1){
          const a=ctx.getImageData(0,0,W,641).data;
          for(let n=3;n<a.length;n+=4)if(a[n]!==255)throw Error('visible resort seam '+n+' tick '+t);
        }
        frame();
        const edge=ctx.getImageData(640,H-4,1,1).data;
        ok(edge[3]===255 && edge[2]<40,'colour leaking from the resort below the letterbox');
        await shot('surf-'+t);
      }
      for(let i=0;i<3;i++){
        const train=start(4,3);train.intro=0;train.area=i===0?0:2;
        const a=train.areaData();
        train.camera=a.right-W;train.player.x=a.right-440;train.backWall=train.camera+40;
        train.enemies=[];train.props=[];train.beginMetroEvent(i===0?'arrival':'stop');
        const ev=train.metroEvent,at=i===0?33:i===1?27:ev.fade-16;
        for(let f=0;f<at;f++)train.update();
        const old=draws;frame();
        ok(draws===old+1,'metro '+i);await shot('metro-'+i);
      }
      const a=start(0,0);a.intro=0;a.enemies=[];a.props=[];a.player.x=660;
      const b=a.spawnEnemy('boss',859,539);b.hp=0;a.bossIntro=0;a.beginFinale(b);
      a.kill(b);
      for(let n=0;n<=400&&!a.result;n++){
        if([3,13,58,105,158,190].includes(n)){frame();await shot('finish-'+n);}
        if(a.finale?.phase==='victory'&&a.finale.frame===56){const n=draws;frame();ok(draws===n+1,'victory');await shot('win');}
        a.update();
      }
      ok(seen.size===atlas.size,'unused atlas');
      ctx.drawImage=original;
      return {frames,draws,cuts,atlases:seen.size};
    },!!out);
    if(errors.length)throw Error(errors.join('\n'));
    console.log('PASS cinema',stats);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

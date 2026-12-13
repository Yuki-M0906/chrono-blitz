// v3.48.0. Check the built, offline game. Requires playwright and a local Chrome.
// node tools/verify-motion-v3480.cjs  (optional: CHROME_BIN, MOTION_SHOTS)
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path'), fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({
    headless: true, args: ['--mute-audio'],
    executablePath: process.env.CHROME_BIN || path.join(require('os').homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe')
  });
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(180000);
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
    await page.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
    const r = await page.evaluate(async shots => {
      const S = FighterSprites, B = BeltArt;
      await Promise.all([S.ready, StageArt.ready, B.ready]);
      let checks = 0, poses = 0;
      const check = (ok, message) => { if (!ok) throw Error(message); checks++; };
      check(S.landing && S.clinch && !S.errors.length && !B.errors.length, 'decode ' + [...S.errors,...B.errors]);
      sound.init = sound.playBGM = sound.announce = () => {};
      fighterVoice.play = () => false;
      game.awaitStart = false;
      input.keys = {}; input.just = {};
      const canvas = document.createElement('canvas');
      canvas.width = 400; canvas.height = 340;
      const c = canvas.getContext('2d', { willReadFrequently: true });
      const makeBoard = (w,h) => {
        const el = document.createElement('canvas'); el.width = w; el.height = h;
        const g = el.getContext('2d'); g.fillStyle = '#151e30'; g.fillRect(0,0,w,h); return g;
      };
      const land = makeBoard(1440,1320), down = makeBoard(1440,1100), clinch = makeBoard(1440,1320);
      const audit = (actor, state, f, dir=1) => {
        c.clearRect(0,0,400,340);
        const ok = S.draw(actor,c,200,275,dir,state,f,false);
        const d = c.getImageData(0,0,400,340).data;
        let l=400,r=-1,t=340,b=-1,count=0;
        for(let i=3;i<d.length;i+=4) if(d[i]>128) {
          const x=(i>>2)%400, y=Math.floor((i>>2)/400);
          if (x<l) l=x; if (x>r) r=x; if(y<t)t=y; b=y; count++;
        }
        check(ok && count>900 && l>0 && r<399 && t>0 && b<339, [actor.kind,actor.data.id,state,f,count,l,r,t,b]);
        poses++;
        return b-275;
      };
      function tile(g, col, row) {
        const x=col*240, y=row*220;
        g.fillStyle='#334562'; g.fillRect(x,y+209,240,1);
        g.drawImage(canvas,74,61,252,231,x,y+1,240,220);
      }
      const ground = (actor,state,f) => {
        for(const dir of [1,-1]) {
          const base=audit(actor,state,f,dir);
          check(Math.abs(base-5)<=2,'sole '+[actor.kind,actor.data.id,state,f,base]);
        }
      };
      const states = ['IDLE','WALK_F','WALK_B','DASH_F','DASH_B','CROUCH','JUMP','ATK_L','ATK_H','ATK_F_H',
        'ATK_C_L','ATK_C_H','ATK_J_L','ATK_J_H','SP_1','SP_2','SP_3','SUPER','BURST','HIT_STAND','HIT_AIR','KNOCKDOWN','WAKEUP','VICTORY','THROW','THROW_RECOVER'];
      for (const [i,data] of CHARACTERS.entries()) {
        const a = new Fighter(data,0,600,1);
        for (const state of states) {
          const used=new Set();
          for(let f=0;f<48;f++) {
            a.gait=f%24; a.vy=f-12;
            const cell=S.pose(a,state,f,false);
            check(Number.isInteger(cell) && S.marks.get(data.id+S.suffixOf(cell))?.[cell%24], 'empty '+[data.id,state,cell]);
            if(!used.has(cell)) for(const dir of [1,-1]) audit(a,state,f,dir);
            used.add(cell);
          }
          if(['WALK_F','WALK_B','DASH_F'].includes(state)) {
            const first=state==='DASH_F'?84:72, back=state==='WALK_B';
            check(used.size===8 && [...used].every((v,k)=>v===first+(back?(8-k)%8:k)), 'gait '+data.id+state);
          }
        }
        a.vy=0; a.throwLanding=true;
        for(const f of [0,6,33])ground(a,'KNOCKDOWN',f);
        for(const f of [0,6,12])ground(a,'WAKEUP',f);
        a.throwLanding=false;
        a.blockstun=15; a.guardTick=87;
        for(let n=0;n<15;n++) {
          a.animTick=87+n;
          check(S.pose(a,'WALK_B',n,false)===(n<3?42:21),'guard '+data.id);
        }
        a.blockstun=0; a.vy=13; a.y=GROUND_Y-28;
        check(S.landingRow(a,'JUMP',28)===0,'descent '+data.id);
        audit(a,'JUMP',28); tile(land,0,i);
        a.y=GROUND_Y; a.vy=0;
        for (const [k,tick] of [4,2,1,0].entries()) {
          a.landingTicks=tick;
          check(S.landingRow(a,'IDLE',0)===(tick?k+1:-1),'landing phase '+data.id);
          ground(a,'IDLE',0); audit(a,'IDLE',0); tile(land,k+1,i);
        }
        a.landingTicks=4; a.setState('ATK_L');
        check(!a.landingTicks && S.landingRow(a,'ATK_L',0)<0,'input cancels landing '+data.id);
        audit(a,'ATK_L',3); tile(land,5,i);
        game.startStreet(i,0);
        const s=game.street, p=s.player;
        s.intro=0; s.enemies=[]; s.props=[];
        s.startRising();
        const z=[0]; for(let t=1;t<=44;t++) { s.updateActor(p); z.push(p.z); }
        check(z[6]===0 && Math.abs(z[24]-110)<.01 && z[42]===0 && z.slice(7,42).every(v=>v>0), 'rise '+data.id);
        check(p.state==='IDLE' && p.landingTicks===3 && !p.vy && !p.vz, 'rise settled '+data.id);
        p.pose('STREET_DASH'); p.runTo(p.x+p.speed*STREET.dash.speed*1.18,p.y);
        check(Math.abs(p.runGait-1.18)<.001,'boost stride '+data.id);
        p.pose('IDLE'); s.startHeroEX();
        if(p.state==='SP_1')check(S.pose(p,p.state,p.beltPoseFrame(),false)===14,'EX on release '+data.id);
        p.pose('IDLE'); p.x=480; p.y=540; p.facing=1;
        const foe=s.spawnEnemy('sable',548,540);
        foe.hp=1000;
        const sample=(col,row)=>{
          check(p.clinchRow===row,'clinch phase '+[data.id,col,row,p.clinchRow]);
          ground(p,'THROWING',0);
          c.clearRect(0,0,400,340);
          c.save(); c.translate(170-p.x,275-p.y); foe.render(c); p.render(c); c.restore();
          tile(clinch,col,i);
        };
        s.beginGrab(foe); sample(0,0);
        const advance=n=>{for(let t=0;t<n;t++){s.updateActor(p);s.updateActor(foe);s.updateGrab();}};
        const knee=()=>{input.just={KeyJ:true};s.playerInput();input.just={};};
        advance(8); sample(1,1);
        knee(); sample(2,2); advance(9); sample(3,3); advance(12); sample(4,1);
        knee(); sample(5,2);
        check(s.grapple.knees===2 && foe.hp<1000 && foe.state==='GRABBED','two held hits '+data.id);
        advance(21); s.throwHeld(-1);
        for(let n=0;n<30;n++){
          const x=foe.x;
          s.updateGrab();
          check(Math.abs(x-foe.x)<20,'reverse throw jump '+[data.id,n,x,foe.x]);
        }
        check(!s.grapple && foe.throwFlight && foe.knockX<0,'reverse throw '+data.id);
      }
      const s=game.street;
      const bodies=['punk','raven','brute','knife','sable'];
      for(const [i,kind] of bodies.entries()) {
        const a=s.spawnEnemy(kind,480,540); a.invuln=0; a.throwLanding=true;
        for(const [k,cell] of [62,63,64,68,69,71].entries()){
          a.throwFrame=cell;
          const state=cell<68?'GRABBED':cell===71?'WAKEUP':'KNOCKDOWN';
          const f=cell===68?1:8;
          if(cell>=68)ground(a,state,f);
          audit(a,state,f); tile(down,k,i);
        }
      }
      for (const [u,x,y] of ThrowMotion.lift.slice(1,-1)) {
        const p=ThrowMotion.sample(u), l=ThrowMotion.sample(u-.0001), r=ThrowMotion.sample(u+.0001);
        check(p.dx===x && p.dy===y,'throw key '+u);
        check(Math.hypot(r.dx-l.dx,r.dy-l.dy)>.001 && Math.hypot(r.dx+l.dx-2*x,r.dy+l.dy-2*y)<.0001,'throw speed '+u);
      }
      const images=shots?{land:land.canvas.toDataURL(),down:down.canvas.toDataURL(),clinch:clinch.canvas.toDataURL()}:{};
      game.mode=2; game.p1Char=3; game.p2Char=0; game.startMatch(); game.bannerTimer=0;
      for (const side of [-1,1]) {
        let previous=1280;
        for(let d=0;d<=1420;d++) {
          game.f1.x=side===1?90:1510; game.f2.x=game.f1.x+side*d;
          const {camX,width,scale}=game.battleView();
          check(width>=previous && width-previous<=1.00001 && (d>960 || width===1280) &&
            camX>=0 && camX+width<=1600.0001 && [game.f1,game.f2].every(a=>{
              const sx=(a.x-camX)*scale;
              return sx>71.99 && sx<1208.01;
            }), 'versus framing '+[side,d,camX,width]);
          previous=width;
        }
      }
      for(let i=0;i<4;i++)for(const d of [960,1025,1198,1301,1420]){
        game.stageIdx=i; game.f2.x=90+d;
        ctx.clearRect(0,0,W,H);
        game.drawBattle();
        const px=ctx.getImageData(0,0,W,H).data;
        for(let j=3;j<px.length;j+=4)if(px[j]!==255)throw Error('gap in distant view '+[i,j]);
        if(shots && i===0 && d===1420)images.wide=ctx.canvas.toDataURL();
      }
      const result={checks,poses,heroes:CHARACTERS.length,states:states.length,mooks:bodies.length};
      if(shots) result.images=images;
      return result;
    }, !!process.env.MOTION_SHOTS);
    if (r.images) {
      fs.mkdirSync(process.env.MOTION_SHOTS,{recursive:true});
      for (const [name,uri] of Object.entries(r.images))
        fs.writeFileSync(path.join(process.env.MOTION_SHOTS,name+'.png'),Buffer.from(uri.split(',')[1],'base64'));
      delete r.images;
    }
    // A different hero per stage. This is a motion stress test, not a balance test.
    // Refill life/time and inject damage. Wait for each boss to finish its moves.
    r.stages = [];
    for (let i=0;i<6;i++) {
      const stage=await page.evaluate(({i,shots})=>{
        for (const k of Object.keys(sound)) if (/^play/.test(k) && typeof sound[k]==='function') sound[k]=()=>{};
        fighterVoice.playCry=()=>false;
        game.startStreet(i,i);
        const s=game.street, p=s.player, seen=new Set(), areas=new Set();
        const strikes=['TWIN_ATTACK','CHARGE','BREATH','SLAM','GATLING_FIRE','GATLING_SWEEP','ALIEN_STRIKE'];
        let ticks=0, draws=0, samples=0, action=null, picture=null;
        for(;ticks<65000 && !s.result;ticks++){
          p.hp=p.maxHp; s.timer=Math.max(s.timer,2400);
          input.keys={}; input.just={};
          if(s.intro>0 || s.bossIntro>0) input.just.Enter=true;
          else if(!s.finale && !s.metroEvent){
            const living=s.alive();
            if(!living.length) input.keys.KeyD=true;
            else if(ticks%15===0){
              const e=living[Math.floor(ticks/15)%living.length];
              const hittable=e.kind!=='boss' || (ticks%60===0 && ['IDLE','WALK_F','HIT_STAND'].includes(e.state));
              if(hittable && !e.z && !e.invuln && !e.entering && e.state!=='GRABBED')
                s.hurt(e,140,e.x>=p.x?1:-1,ticks%75===0,'strike');
            }
          }
          game.update();
          areas.add(s.area);
          const previous=seen.size;
          for(const a of [p,...s.enemies]){
            if(![a.x,a.y,a.z,a.vz,a.displayY()].every(Number.isFinite)||a.z<0)
              throw Error('bad motion '+[i,ticks,a.kind,a.state,a.z,a.vz]);
            samples++; seen.add(a.kind+':'+a.state);
          }
          if(seen.size!==previous || ticks%12===0){
            game.draw(); draws++;
            const boss=s.enemies.find(e=>e.kind==='boss'&&e.f>6&&strikes.includes(e.state));
            if(!action && boss) {
              action=boss.state;
              if(shots)picture=canvas.toDataURL('image/jpeg',.9).split(',')[1];
            }
          }
        }
        if(s.result!=='clear' || areas.size!==[5,5,5,5,1,7][i] || !action)
          throw Error('stage incomplete '+[i,s.area,s.result,ticks,action]);
        if(StreetPalettes.cache.has('boss'))throw Error('duplicate boss palette');
        return {stage:i+1,ticks,draws,samples,areas:areas.size,action,picture};
      },{i,shots:!!process.env.MOTION_SHOTS});
      if(stage.picture)fs.writeFileSync(path.join(process.env.MOTION_SHOTS,'boss-'+(i+1)+'.jpg'),Buffer.from(stage.picture,'base64'));
      delete stage.picture;
      r.stages.push(stage);
    }
    if (errors.length) throw Error(errors.join('\n'));
    console.log('PASS motion v3.48.0',r);
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});

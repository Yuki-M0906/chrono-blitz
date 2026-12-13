// v3.33.0 loading / memory / drawing-cost checks (E1-E5 of the v3.29.0 audit).
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
// ---- E5: packs
const root=path.resolve('.'),packs=fs.readdirSync(path.join(root,'data')).filter(f=>f.endsWith('.js'));
const nodeChecks=[];
const biggest=Math.max(...packs.map(f=>fs.statSync(path.join(root,'data',f)).size));
assert.ok(biggest<=45*1048576,'largest pack is '+(biggest/1048576).toFixed(1)+' MB');nodeChecks.push('E5 every pack is 45 MB or less ('+(biggest/1048576).toFixed(1)+' MB largest)');
const html=fs.readFileSync(path.join(root,'ai_studio_code.html'),'utf8');
assert.ok(packs.every(f=>html.includes('data/'+f+'?v=')),'every pack is loaded by the page');nodeChecks.push('E5 the page loads all '+packs.length+' packs');
const build=fs.readFileSync(path.join(root,'tools/build-sprites.mjs'),'utf8');
assert.ok(/no pack takes/.test(build)&&/in two packs/.test(build)&&/PACK_LIMIT/.test(build),'build guards');nodeChecks.push('E5 the build refuses unassigned images, double assignment and oversized packs');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/belt/art/manifest.json'),'utf8')).assets;

const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/loading-v3330');fs.mkdirSync(out,{recursive:true});
const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const report=await p.evaluate(async(artIds)=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};sound.playUI=()=>{};fighterVoice.play=()=>false;game.awaitStart=false;
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async(fn,ms=20000)=>{const end=performance.now()+ms;while(!fn()&&performance.now()<end)await wait(20);return fn();};
  const ghosts=()=>[...FighterSprites.sheets.values()].filter(s=>s.ghostMade).length;
  check(!BeltArt.errors.length&&!FighterSprites.errors.length,'all pictures decoded',BeltArt.errors.concat(FighterSprites.errors));
  check(artIds.every(id=>BeltArt.images.has(id)),'E5 every image of the manifest reached the game');

  // ---- E1: nothing stage-specific is made while the page loads
  check(StreetPalettes.cache.size===0,'E1 no enemy palettes at start',StreetPalettes.cache.size);
  check(BeltArt.beachPalettes.size===0,'E1 no resort hue variants at start',BeltArt.beachPalettes.size);
  check(ghosts()===0,'E1 no silhouettes at start',ghosts());
  check(FighterSprites.metroCells.size===0&&!FighterSprites.metroMasks,'E1 no metro masks at start');
  const stage1=[...StreetPrep.kinds(0)].sort().join();
  check(stage1==='brute,ghost,goliath,knife,punk,raven,sable,surge,viper'&&StreetPrep.pending(0)===9,'E1 stage 1 needs its nine enemy palettes',stage1);
  check([...StreetPrep.kinds(1)].every(k=>STREET.enemies[k])&&StreetPrep.kinds(2).size===0&&StreetPrep.kinds(3).size===0&&StreetPrep.kinds(4).size===0&&StreetPrep.kinds('bonus').size===0,'E1 the other stages list only what they use');
  check(StreetPrep.pending(2)===9&&StreetPrep.pending(3)===0&&StreetPrep.pending('bonus')===0,'E1 stage 3 needs nine hue variants, stage 4 and the bonus round nothing',[StreetPrep.pending(2),StreetPrep.pending(3)]);

  // ---- E2: the menu starts a stage only when its pictures exist
  game.scene='STREET_SELECT';game.streetStartStage=2;game.p1Char=1;input.keys={};input.just={Enter:true};game.update();
  check(!!game.streetPreparing&&game.scene==='STREET_SELECT'&&!game.street,'E2 Enter shows PREPARING instead of starting at once');
  game.draw();
  input.just={Enter:true};game.update();input.just={ArrowRight:true};game.update();
  check(game.p1Char===1&&game.scene==='STREET_SELECT','E2 input is ignored while preparing');
  check(await until(()=>game.scene==='STREET'),'E2 the stage starts by itself when ready');
  check(!game.streetPreparing&&game.street.stageIndex===2&&StreetPrep.pending(2)===0&&BeltArt.beachPalettes.size===9,'E2 stage 3 starts with all nine hue variants made',BeltArt.beachPalettes.size);
  // the first frames of the stage make nothing new (that was the 0.1 s freeze of [PERF-150])
  { const s=game.street;s.intro=0;const made=BeltArt.beachPalettes.size;for(let i=0;i<400;i++){input.keys={KeyD:true};input.just={};s.update();if(i%10===0)game.draw();}
    check(BeltArt.beachPalettes.size===made,'E2 nothing is made during play'); }

  // ---- safety net and eviction
  game.startStreet(1,1);
  check(StreetPrep.pending(1)===0&&[...StreetPrep.kinds(1)].every(k=>StreetPalettes.cache.has(k)),'E1 a direct start makes what is missing');
  check(BeltArt.beachPalettes.size===0,'E1 the pictures of the previous stage are dropped');
  game.startStreet(1,0);check(StreetPalettes.cache.size===9,'E1 stage 1 holds exactly its nine palettes',StreetPalettes.cache.size);
  { const s=game.street;s.intro=0;s.finish(true);for(let i=0;i<4;i++){input.keys={};input.just={};s.update();}
    check(await until(()=>StreetPrep.pending(1)===0),'E1 the next stage is prepared during the result screen');
    check([...StreetPrep.kinds(0)].every(k=>StreetPalettes.cache.has(k)),'E1 nothing of the current stage is dropped meanwhile'); }

  // ---- E4: hue-shifted enemies of stages 4-5 use cached cells
  game.startStreet(1,3);
  { const s=game.street;s.intro=0;check(StreetPalettes.cache.size===0,'E4 stage 4 keeps no street palettes');
    for(let i=0;i<30;i++){input.keys={};input.just={};s.update();}game.draw();const n=FighterSprites.metroCells.size;
    check(n>0&&n<=FighterSprites.metroCellLimit,'E4 recoloured cells are cached as they are drawn',n);
    game.draw();game.draw();check(FighterSprites.metroCells.size===n,'E4 drawing the same frame again makes nothing');
    // the cached cell looks like the old per-frame filter + mask
    const e=s.enemies.find(a=>a.metroHue!==undefined);check(!!e,'E4 a hue-shifted enemy is on the platform');
    const id=e.data.id,size=FighterSprites.cell,cell=FighterSprites.metroCell(id,0,e.metroHue,e.metroSaturation||1);
    const ref=document.createElement('canvas');ref.width=ref.height=size;const c=ref.getContext('2d',{willReadFrequently:true}),atlas=FighterSprites.sheets.get(id).atlas;
    c.filter='hue-rotate('+e.metroHue+'deg) saturate('+(e.metroSaturation||1)+')';c.drawImage(atlas,0,0,size,size,0,0,size,size);c.filter='none';
    const mk=document.createElement('canvas');mk.width=mk.height=size;const m=mk.getContext('2d',{willReadFrequently:true});m.drawImage(atlas,0,0,size,size,0,0,size,size);
    const d=m.getImageData(0,0,size,size),a=d.data;for(let i=0;i<a.length;i+=4){const r=a[i],v=a[i+1],bl=a[i+2],neutral=Math.max(r,v,bl)-Math.min(r,v,bl)<35,skin=r>55&&r>=v*.96&&v>bl*1.02&&r-v<80;if(!neutral&&!skin)a[i+3]=0;}
    m.putImageData(d,0,0);c.drawImage(mk,0,0);
    const x=c.getImageData(0,0,size,size).data,y=cell.getContext('2d').getImageData(0,0,size,size).data;let diff=0,opaque=0;
    for(let i=0;i<x.length;i+=4){if(x[i+3]>8||y[i+3]>8){opaque++;diff+=Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])+Math.abs(x[i+3]-y[i+3]);}}
    // summed over the four channels; the two canvases are rasterised by different back ends, hence the small tolerance
    check(opaque>3000&&diff/opaque<6,'E4 the cached cell equals the filtered drawing',{opaque,mean:diff/opaque});
    const plain=atlas.getContext('2d').getImageData(0,0,size,size).data;let changed=0;for(let i=0;i<y.length;i+=4)if(y[i+3]>200&&Math.abs(y[i]-plain[i])+Math.abs(y[i+1]-plain[i+1])+Math.abs(y[i+2]-plain[i+2])>40)changed++;
    check(changed>400,'E4 the costume really takes the hue',changed);
    for(let k=0;k<FighterSprites.metroCellLimit+40;k++)FighterSprites.metroCell(id,k%24,k,1);
    check(FighterSprites.metroCells.size===FighterSprites.metroCellLimit,'E4 the cell cache is bounded',FighterSprites.metroCells.size); }
  game.startStreet(1,0);check(FighterSprites.metroCells.size===0,'E4 the cells are dropped when another stage starts');

  // ---- E1: silhouettes on demand
  { const before=ghosts(),sheet=FighterSprites.sheets.get('volt');const g=sheet.ghost;
    check(g instanceof HTMLCanvasElement&&g.width===sheet.atlas.width&&sheet.ghost===g&&ghosts()===before+1,'E1 a silhouette is made once, when first used');
    const px=g.getContext('2d').getImageData(0,0,g.width,400).data;let solid=0,off=0;for(let i=0;i<px.length;i+=4)if(px[i+3]>250){solid++;if(px[i]!==0||px[i+1]!==0xef||px[i+2]!==0xff)off++;}
    check(solid>5000&&off===0,'E1 the silhouette has the hero colour',{solid,off}); }

  // ---- E3: the car windows still draw, at both ends of a car and during the emergency stop
  { const s=game.startStreet(1,3)||game.street;s.intro=0;s.area=1;s.wave=0;s.enemies=[];s.metroEvent=null;s.locked=true;s.wait=-1e9;
    const c=document.getElementById('gameCanvas').getContext('2d'),lit=()=>{game.draw();const d=c.getImageData(0,195,1280,120).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>330)n++;return n;};
    s.camera=s.areaData().left;s.player.x=s.camera+300;const left=lit();s.camera=s.areaData().right-1280;s.player.x=s.camera+900;const right=lit();
    check(left>300&&right>300,'E3 tunnel lights are drawn in the windows at both ends of the car',{left,right});
    s.tick+=7;check(lit()!==right,'E3 the scenery moves with the train');
    s.area=2;s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.locked=false;s.beginMetroEvent('stop');
    for(let i=0;i<60;i++){input.keys={};input.just={};s.update();}check(lit()>100,'E3 windows draw during the emergency stop'); }
  return {version:STREET.version,checks};
},Object.keys(manifest));
assert.deepEqual(errors,[]);
report.checks=nodeChecks.concat(report.checks);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log({version:report.version,checks:report.checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

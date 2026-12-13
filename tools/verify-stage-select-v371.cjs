// v3.7.1 [UI-148]: start-stage button on the game select screen (HUB), driven by the real mouse and keyboard.
// Added in v3.7.2 [TEST-151]. Button and option rectangles come from the game (streetStageButton / streetStageOption),
// and the number of stages from STREET_STAGES, so adding a stage does not need an edit here.
// Run: node tools/verify-stage-select-v371.cjs
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('playwright'), { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'verification', 'stage-select-v371');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN || 'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe', args: ['--mute-audio'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errors = [], checks = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => window.requestAnimationFrame = () => 0);
    await page.goto(pathToFileURL(path.join(root, 'ai_studio_code.html')).href,{timeout:180000});
    await page.evaluate(async () => { await Promise.all([FighterSprites.ready, StageArt.ready, BeltArt.ready]); sound.playBGM = () => {}; });
    const box = await page.locator('#gameCanvas').boundingBox(), sx = box.width / 1280, sy = box.height / 720;
    await page.evaluate(()=>BeltArt.ready);
    const layout = await page.evaluate(() => ({ button: game.streetStageButton(), options: STREET_STARTS.map((_, i) => game.streetStageOption(i)), stages: STREET_STARTS }));
    const mid = r => [r.x + r.w / 2, r.y + r.h / 2], count = layout.stages.length;
    const click = async ([x, y]) => { await page.mouse.click(box.x + x * sx, box.y + y * sy); await page.evaluate(() => { game.update(); game.draw(); }); };
    const key = async k => { await page.keyboard.press(k); await page.evaluate(() => { game.update(); game.draw(); }); };
    const state = () => page.evaluate(() => ({ scene: game.scene, gate: game.awaitStart, menu: !!game.streetStageMenu, cursor: game.streetStageCursor, start: game.streetStartStage || 0, hub: game.hubChoice || 0,
      stage: game.street?.stageIndex, lives: game.street?.lives, score: game.street?.score, kills: game.street?.kills, modal: game.modalOpen }));
    const check = (ok, name, detail) => { assert.ok(ok, name + (detail ? ' ' + JSON.stringify(detail) : '')); checks.push(name); };
    const button = mid(layout.button), last = count - 1;
    let s;
    assert.ok(count >= 2, 'stage select needs more than one stage');
    // The very first click is the start gesture [FIX-81], even on the button.
    await click(button); s = await state(); check(!s.gate && !s.menu && s.scene === 'HUB', 'first click on the button only passes the start gate', s);
    await click(button); s = await state(); check(s.menu && s.cursor === 0, 'button opens the menu on the current stage', s);
    await page.locator('#gameCanvas').screenshot({ path: path.join(out, 'open.png') });
    await click(mid(layout.options[last])); s = await state(); check(!s.menu && s.start === 'bonus' && s.hub === 1 && s.scene === 'HUB', 'mouse picks the bonus stage and selects the belt card', s);
    await page.locator('#gameCanvas').screenshot({ path: path.join(out, 'closed.png') });
    // Option 0 overlaps the bottom edge of the belt card; neither it nor an outside click may fall through to the card.
    await click(button); await click(mid(layout.options[0])); s = await state(); check(!s.menu && s.start === 0 && s.scene === 'HUB', 'option over the card does not click through', s);
    await click(button); await click([800, 400]); s = await state(); check(!s.menu && s.scene === 'HUB' && s.start === 0, 'outside click closes without entering the card', s);
    // Keyboard inside the menu: up / down wrap, Enter chooses, Escape closes, left / right do not switch cards.
    await click(button); await key('ArrowUp'); s = await state(); check(s.menu && s.cursor === last, 'ArrowUp wraps to the last stage', s);
    await key('KeyS'); s = await state(); check(s.cursor === 0, 'S wraps to the first stage', s);
    await key('ArrowDown'); await key('KeyW'); await key('ArrowDown'); s = await state(); check(s.cursor === 1, 'ArrowDown / W move the cursor', s);
    await key('ArrowLeft'); s = await state(); check(s.menu && s.hub === 1, 'left / right are ignored while the menu is open', s);
    await key('Escape'); s = await state(); check(!s.menu && s.scene === 'HUB' && s.start === 0, 'Escape closes the menu and keeps the choice', s);
    await click(button); await key('ArrowDown'); await key('Enter'); s = await state(); check(!s.menu && s.start === 1 && s.scene === 'HUB', 'Enter chooses the highlighted stage', s);
    // The help modal can open over the menu and closes first.
    await click(button); await key('KeyH'); s = await state(); check(s.modal && s.menu, 'help opens over the menu', s);
    await key('Escape'); s = await state(); check(!s.modal && s.menu && s.scene === 'HUB', 'Escape closes the help first', s);
    await key('Escape');
    // Every stage: choose it, enter the belt card, choose a hero, get a fresh run on that stage, return to the HUB.
    for (let i = 0; i < count; i++) {
      await click(button); await click(mid(layout.options[i]));
      await key('Enter'); s = await state(); check(s.scene === 'STREET_SELECT', 'belt card opens hero select for stage ' + (i + 1), s);
      // v3.33.0: the stage starts when its pictures are made (PREPARING screen), not on the same frame.
      await key('ArrowRight'); await key('Enter'); await page.waitForFunction(() => game.scene === 'STREET', null, { timeout: 30000, polling: 50 }); s = await state();
      check(s.scene === 'STREET' && s.stage === (layout.stages[i].id==='bonus'?-1:i) && s.lives === 3 && s.score === 0 && s.kills === 0, 'fresh run on '+layout.stages[i].title, s);
      await key('Escape'); await key('KeyQ'); s = await state(); check(s.scene === 'HUB' && !s.menu && s.start === layout.stages[i].id, 'pause, Q keeps '+layout.stages[i].title, s);
    }
    const flow = await page.evaluate(() => {
      game.startStreet(0,5);
      const prison=game.street;prison.finish(true);prison.resultTick=46;input.just={Enter:true};game.update();
      const street=game.street;
      if(!street.flight||street.stageIndex!==6||street.lives!==prison.lives||street.score!==prison.score)throw Error('stage 6 carry');
      street.finish(true);
      if(!street.flightLanding||street.result)throw Error('missed landing');
      for(let i=0;i<500&&!street.result;i++)game.update();
      if(!street.flightLanded||street.result!=='clear')throw Error('landing never completed');
      street.resultTick=46;input.just={Enter:true};game.update();
      const eclipse=game.street;
      if(!eclipse.eclipse||eclipse.stageIndex!==7||eclipse.lives!==street.lives||eclipse.score!==street.score)throw Error('stage 7 carry');
      eclipse.finish(true);eclipse.resultTick=LastAct.endingReady;input.just={Enter:true};game.update();return game.scene;
    });
    check(flow==='HUB','clearing final stage returns to HUB');
    // The classic game is unaffected, and drawing the HUB never changes state.
    const pure = await page.evaluate(() => { game.streetStageMenu = true; const snap = () => JSON.stringify([game.scene, game.stageTick, game.hubChoice, game.streetStageMenu, game.streetStageCursor, game.streetStartStage, sound.seed]); const a = snap(); for (let i = 0; i < 5; i++) game.draw(); const same = a === snap(); game.streetStageMenu = false; return same; });
    check(pure, 'drawing the menu changes no state');
    await key('ArrowLeft'); await key('Enter'); s = await state(); check(s.scene === 'TITLE', 'OVERDRIVE card still opens its title', s);
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ version: await page.evaluate(() => STREET.version), stages: layout.stages, checks }, null, 2));
    console.log({ checks: checks.length, errors });
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

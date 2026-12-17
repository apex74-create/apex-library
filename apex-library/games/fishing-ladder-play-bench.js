// Play bench for APEX FISHING — THE LADDER (fishing-ladder.html).
// House pattern (after the Door arcade play benches): serve the file
// locally, load it in Chromium, record any page/console error (zero
// is the only pass), then actually play it through the bench hooks:
// level 1 starts, a catch registers on the board + the log, a second
// catch at a seeded identical size is called out SAME SIZE TWICE,
// the rung unlocks, the mount sings on demand, and a reload proves
// the memory survived.
const { chromium } = require('/home/hatch/workspace/damagotchi-fix-work/render/node_modules/playwright-core');
const { spawn } = require('child_process');
const http = require('http');

const ROOT = '/home/hatch/workspace/apex-library/games';
const PORT = 18091;
const BASE = 'http://127.0.0.1:' + PORT;

function waitForServer(tries) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      const req = http.get(BASE + '/fishing-ladder.html', (res) => { res.resume(); resolve(); });
      req.on('error', () => { if (n <= 0) reject(new Error('server never answered')); else setTimeout(() => attempt(n - 1), 150); });
    };
    attempt(tries);
  });
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  let failures = 0;
  const fail = (m) => { failures++; console.log('FAIL', m); };
  const ok = (m) => console.log('PASS', m);
  try {
    await waitForServer(40);
    const browser = await chromium.launch({
      executablePath: '/home/hatch/workspace/damagotchi-fix-work/browsers/chromium-1255/chrome-linux64/chrome',
      args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
    });
    const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));

    await page.goto(BASE + '/fishing-ladder.html', { waitUntil: 'load' });
    await sleep(600);
    const title = await page.evaluate(() => document.querySelector('#scrMap h1').textContent);
    const rungs = await page.evaluate(() => document.querySelectorAll('.rung').length);
    if (title.includes('THE LADDER') && rungs === 10) ok('page loads — ladder map shows all 10 rungs');
    else fail('ladder map wrong: title=' + title + ' rungs=' + rungs);

    /* level 1 starts: rung 1 -> intro card -> the water */
    await page.click('.rung:not(.locked)');
    await sleep(250);
    const introName = await page.evaluate(() => document.getElementById('introTitle').textContent);
    const introFact = await page.evaluate(() => document.getElementById('introCard').textContent);
    if (introName.includes('BLUEGILL') && introFact.includes('THE LURES IT WANTS') && introFact.includes('Beetle Spin'))
      ok('level 1 intro — Bluegill fact card names its lure and technique');
    else fail('intro card wrong: ' + introName);
    await page.click('#btnFish');
    await sleep(250);
    const waterOn = await page.evaluate(() => document.getElementById('scrWater').classList.contains('on'));
    const hud = await page.evaluate(() => document.getElementById('hud').textContent);
    if (waterOn && hud.includes('BLUEGILL')) ok('level 1 starts — on Bluegill water');
    else fail('water screen wrong: on=' + waterOn + ' hud=' + hud);

    /* one full catch, driven the way a player drives it, with the
       strike timed by hook (human reflexes are NO MEASURE here) */
    async function playOneCatch(seed) {
      await page.evaluate((s) => { const L = window.__LADDER__; L.seedNext(s); L.cast(); L.forceFish('bluegill'); }, seed);
      /* work the lure the way its technique says — a Slow Roll is a
         pulsed wind, not a full hold (a full hold scores as wrong
         technique and the fish follows without committing, by design) */
      let on = false;
      const pulse = setInterval(() => { on = !on; page.evaluate((b) => window.__LADDER__.setReeling(b), on).catch(() => {}); }, 260);
      try {
        await page.waitForFunction(() => window.__LADDER__.state() === 'bite', null, { timeout: 9000 });
      } finally { clearInterval(pulse); }
      await page.evaluate(() => window.__LADDER__.hook());
      const inFight = await page.evaluate(() => window.__LADDER__.state());
      if (inFight !== 'fight') throw new Error('hookset did not start the fight (state=' + inFight + ')');
      await page.evaluate(() => { const L = window.__LADDER__; L.setReeling(true); L.setFightProgress(99.6); });
      await page.waitForFunction(() => document.getElementById('scrCatch').classList.contains('on'), null, { timeout: 8000 });
      await page.evaluate(() => window.__LADDER__.setReeling(false));
    }
    await playOneCatch(424242);
    const after1 = await page.evaluate(() => ({ board: window.__LADDER__.board(), log: window.__LADDER__.log(), c: window.__LADDER__.lastCatch() }));
    if (after1.board.length === 1 && after1.log.length === 1 && after1.c.slug === 'bluegill' && after1.board[0].lbs === after1.c.lbs)
      ok('catch registers — board + log both hold the Bluegill at ' + after1.c.lbs.toFixed(1) + ' lb');
    else fail('catch did not register: ' + JSON.stringify(after1));

    /* the mount sings on demand — the Billy beat */
    await page.click('#btnSing');
    await sleep(300);
    const pres = await page.evaluate(() => window.__LADDER__.presentation());
    if (pres === 'THE SINGING BILLY') ok('mount presentation — MAKE IT SING turns the fish and sings');
    else fail('sing presentation wrong: ' + pres);

    /* second catch, same seed = same size: the game must notice */
    await page.click('#btnAgain');
    await sleep(300);
    await playOneCatch(424242);
    const flags = await page.evaluate(() => document.getElementById('catchFlags').textContent);
    const prog2 = await page.evaluate(() => window.__LADDER__.prog());
    if (flags.includes('SAME SIZE TWICE')) ok('same size twice — the repeat size is called out by name on the catch screen');
    else fail('same-size callout missing: ' + flags);
    if (prog2.unlocked === 2) ok('level unlock advances — rung 2 (Largemouth Bass) opens after the target is met');
    else fail('unlock wrong: unlocked=' + prog2.unlocked);

    /* persistence: reload and read the memory back */
    await page.reload({ waitUntil: 'load' });
    await sleep(500);
    const mem = await page.evaluate(() => ({ p: window.__LADDER__.prog(), log: window.__LADDER__.log(), board: window.__LADDER__.board() }));
    const rung2Locked = await page.evaluate(() => document.querySelectorAll('.rung')[1].classList.contains('locked'));
    if (mem.p.unlocked === 2 && mem.log.length === 2 && mem.board.length === 2 && !rung2Locked)
      ok('persistence survives reload — progress, catch log, and board all read back');
    else fail('persistence wrong: ' + JSON.stringify({ u: mem.p.unlocked, log: mem.log.length, board: mem.board.length, rung2Locked }));

    if (errors.length === 0) ok('zero page/console errors across the whole run');
    else fail('errors seen: ' + errors.join(' | '));

    await browser.close();
  } catch (e) {
    fail('bench exception: ' + e.message);
  } finally {
    server.kill();
  }
  console.log(failures === 0 ? 'BENCH RESULT: ALL PASS' : 'BENCH RESULT: ' + failures + ' FAILURES');
  process.exit(failures === 0 ? 0 : 1);
})();

// Draws every frame of a video in headless Chromium: node render.js <videoDir> <buildDir>
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const [vdir, build, stills] = process.argv.slice(2); // stills: only 2 frames per line, for a quick look
(async () => {
  const tl = JSON.parse(fs.readFileSync(path.join(build, 'timeline.json')));
  const times = JSON.parse(fs.readFileSync(path.join(build, 'times.json'))); // which moment each output frame shows
  const n = times.length, dir = path.join(build, 'frames');
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const fonts = [['Short', 'Inter-Bold.otf', '700'], ['Short', 'Inter-ExtraBold.otf', '800'], ['Short', 'Inter-Black.otf', '900'], ['Cinzel', 'Cinzel.ttf', '400 900'], ['Metal', 'MetalMania.ttf', '400']]
    .map(([name, f, weight]) => [fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64'), weight, name]);
  const script = JSON.parse(fs.readFileSync(path.join(vdir, 'script.json'))), cast = script.cast || [];
  const mouth = JSON.parse(fs.readFileSync(path.join(build, 'mouth.json')));
  const pdir = script.puppets && path.join(__dirname, '../cast', script.puppets), puppets = pdir && {
    rig: JSON.parse(fs.readFileSync(path.join(pdir, 'rig.json'))),
    art: Object.fromEntries(fs.readdirSync(pdir).filter(f => /\.(webp|png)$/.test(f)).map(f => [f.replace(/\.\w+$/, ''), `data:image/${f.split('.').pop()};base64,` + fs.readFileSync(path.join(pdir, f)).toString('base64')])) };
  const flat = !script.three && !script.puppets && !fs.existsSync(path.join(vdir, 'scene3d.py')); // plain drawings: one browser per worker and no software GPU is much faster
  const browsers = [], start = async () => { const b = await chromium.launch({ args: flat ? ['--disable-gpu', '--disable-accelerated-2d-canvas'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); browsers.push(b); return b; }; const shared = flat || script.three ? null : await start();
  const todo = stills ? tl.lines.flatMap(l => [.3, .88].map(f => Math.floor((l.start + f * l.dur) * tl.fps)))
    : times.map((_, i) => i);
  let next = 0;
  await Promise.all(Array.from({ length: +process.env.WORKERS || Math.min(4, os.cpus().length) }, async () => {
    const page = await (shared || await start()).newPage();
    page.on('pageerror', e => { console.error(e); process.exit(1); });
    const html = '<canvas id=c width=1080 height=1920></canvas>';
    if (script.three) { // solid models: three.js (MIT) served from engine/three
      await page.route('http://studio.local/**', r => { const f = new URL(r.request().url()).pathname; f === '/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(__dirname, 'three', path.basename(f))) }); });
      await page.goto('http://studio.local/'); await page.evaluate(async () => { window.THREE = await import('/three.module.js'); });
    } else await page.setContent(html);
    await page.evaluate(async fs => {
      for (const [b, weight, name] of fs)
        document.fonts.add(await new FontFace(name, `url(data:font/ttf;base64,${b})`, { weight }).load());
    }, fonts);
    await page.addScriptTag({ path: path.join(__dirname, 'engine.js') });
    if (script.three) for (const f of ['studio.js', 'world.js', ...fs.readdirSync(path.join(__dirname, 'places')).filter(f => f.endsWith('.js')).sort().map(f => 'places/' + f)]) await page.addScriptTag({ path: path.join(__dirname, f) });
    for (const c of cast) await page.addScriptTag({ path: path.join(__dirname, '../cast', c + '.js') });
    if (puppets) { // painted characters (engine/puppet.js, hands and mouths in friends.js)
      await page.addScriptTag({ path: path.join(__dirname, 'puppet.js') });
      await page.addScriptTag({ path: path.join(__dirname, 'friends.js') });
      await page.evaluate(({ art, rig }) => loadPuppets(art, rig), puppets);
    }
    for (const f of script.include || []) await page.addScriptTag({ path: path.join(vdir, f) });
    await page.addScriptTag({ path: path.join(vdir, 'scene.js') });
    await page.evaluate(m => { window.MOUTH = m; }, mouth);
    await page.evaluate(t => { window.TL = t; }, tl);
    while (next < todo.length) {
      const i = todo[next++], T = stills ? i / tl.fps : times[i], src = Math.round(T * tl.fps);
      const b3 = path.join(build, stills ? 'stills3d' : 'frames3d', String(src).padStart(5, '0'));
      const is3d = fs.existsSync(path.join(vdir, 'scene3d.py'));
      const d = await page.evaluate(async ([t, b64, labels]) => {
        let img; if (b64) { img = new Image(); img.src = 'data:image/jpeg;base64,' + b64; await img.decode(); }
        window.NOW = t; drawFrame(t, img, labels); return document.getElementById('c').toDataURL('image/jpeg', 0.95);
      }, [T, is3d ? fs.readFileSync(b3 + '.jpg').toString('base64') : null, is3d ? JSON.parse(fs.readFileSync(b3 + '.json')) : null]);
      fs.writeFileSync(path.join(dir, String(i).padStart(5, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
      if (i % 200 === 0) console.log(`frame ${i}/${n}`);
    }
  }));
  await Promise.all(browsers.map(b => b.close()));
})().catch(e => { console.error(e); process.exit(1); });

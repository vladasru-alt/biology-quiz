// node tools/figs/check-figs.js tools/work/figs/<имя>-figs.json [tools/work/figs/shots/<имя>.png]
// Проверка схем: правила встраивания в quiz-data.js, точные рамки подписей в безголовом Chrome
// (выход за viewBox, наложение подписей друг на друга), и по желанию снимок всех схем шириной 360 px — как на телефоне.
// Код выхода 1 при ошибке.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [file, png] = process.argv.slice(2);
if (!file) { console.error('нужен файл схем'); process.exit(2); }
const FIGS = JSON.parse(fs.readFileSync(file, 'utf8'));
const errs = [], warns = [];
for (const [k, f] of Object.entries(FIGS)) {
  if (!/^[a-z0-9-]+$/.test(k)) errs.push(`${k}: ключ только из латиницы, цифр и дефиса`);
  if (!f.svg || !f.alt || !f.caption) errs.push(`${k}: нужны svg, alt и caption`);
  const bad = (f.svg || '').match(/'|\bid=|<defs|marker|<use|url\(#|<script|<foreignObject|<image/g);
  if (bad) errs.push(`${k}: запрещено в svg: ${[...new Set(bad)].join(' ')}`);
  if (!/^<svg viewBox="0 0 \d+ \d+"/.test(f.svg || '')) errs.push(`${k}: svg должен начинаться с <svg viewBox="0 0 W H"`);
  const W = +(f.svg.match(/viewBox="0 0 (\d+)/) || [])[1]; if (W && W !== 440) warns.push(`${k}: ширина viewBox ${W}, принято 440`);
  if ((f.caption || '').length > 260) warns.push(`${k}: подпись длиннее 260 знаков (${f.caption.length})`);
  if (/[.!]\s*$/.test(f.caption || '')) warns.push(`${k}: подпись кончается точкой — в банке подписи без точки`);
  const sizes = [...(f.svg || '').matchAll(/font-size="([\d.]+)"/g)].map((m) => +m[1]); const mn = Math.min(...sizes);
  if (mn < 11.5) warns.push(`${k}: мелкий шрифт ${mn} — на телефоне меньше 9 px`);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'figchk-'));
const page = (w, measure, figs = FIGS) => '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff;font:13px sans-serif}.f{width:' + w + 'px;margin:0 0 6px;padding:8px;box-sizing:border-box;background:#f7f9fc;border-bottom:2px solid #ccd}.f svg{display:block;width:100%;height:auto}.k{font-weight:700}.c{color:#4a5a6a;font-size:12.5px;text-align:center;margin-top:4px}</style>' +
  Object.entries(figs).map(([k, f]) => `<div class="f" data-k="${k}"><div class="k">${k}</div>${f.svg}<div class="c">${f.caption}</div></div>`).join('') +
  (measure ? `<pre id="res"></pre><script>
const out={};document.querySelectorAll('.f').forEach(d=>{const k=d.dataset.k,s=d.querySelector('svg'),vb=s.viewBox.baseVal,R=s.getBoundingClientRect(),sc=vb.width/R.width;
const tx=[...s.querySelectorAll('text')].map(t=>{const b=t.getBoundingClientRect();return{s:t.textContent,x0:(b.left-R.left)*sc,x1:(b.right-R.left)*sc,y0:(b.top-R.top)*sc,y1:(b.bottom-R.top)*sc}});
const p=[];tx.forEach(b=>{if(b.x0<-0.5||b.y0<-0.5||b.x1>vb.width+0.5||b.y1>vb.height+0.5)p.push('за краем: «'+b.s+'» '+[b.x0,b.x1,b.y0,b.y1].map(v=>Math.round(v)).join(','))});
for(let i=0;i<tx.length;i++)for(let j=i+1;j<tx.length;j++){const a=tx[i],c=tx[j],w=Math.min(a.x1,c.x1)-Math.max(a.x0,c.x0),h=Math.min(a.y1,c.y1)-Math.max(a.y0,c.y0);if(w>1&&h>2)p.push('наложение: «'+a.s+'» и «'+c.s+'»')}
const sh=[...s.querySelectorAll('path,rect,circle,ellipse,polygon,line')].map(e=>e.getBoundingClientRect()).map(b=>({x0:(b.left-R.left)*sc,x1:(b.right-R.left)*sc,y0:(b.top-R.top)*sc,y1:(b.bottom-R.top)*sc})).filter(b=>b.x0<-1||b.y0<-1||b.x1>vb.width+1||b.y1>vb.height+1);
if(sh.length)p.push('фигур за краем viewBox: '+sh.length);out[k]=p});document.getElementById('res').textContent=JSON.stringify(out);</script>` : '');
fs.writeFileSync(path.join(tmp, 'm.html'), page(440 + 16, true));
let dom = '';
try {
  dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + path.join(tmp, 'prof'), '--virtual-time-budget=4000', '--dump-dom', 'file://' + path.join(tmp, 'm.html')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
} catch (e) { errs.push('Chrome не запустился: ' + e.message.split('\n')[0]); }
const m = dom.match(/<pre id="res">([\s\S]*?)<\/pre>/);
if (m) { const res = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  for (const [k, p] of Object.entries(res)) p.forEach((x) => errs.push(`${k}: ${x}`)); }
else if (!errs.length) errs.push('не удалось снять рамки подписей');
if (png) { // по снимку на схему: <png без .png>-<ключ>.png, ширина 360 px как у телефона, масштаб 2
  const base = path.resolve(png).replace(/\.png$/, '');
  fs.mkdirSync(path.dirname(base), { recursive: true });
  for (const [k, f] of Object.entries(FIGS)) {
    fs.writeFileSync(path.join(tmp, 's.html'), page(360, false, { [k]: f }));
    const [, w, h] = f.svg.match(/viewBox="0 0 (\d+) (\d+)/) || [0, 440, 300], H = Math.ceil(344 * h / w + 24 + 16 * Math.ceil(f.caption.length / 52) + 24);
    try { execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--user-data-dir=' + path.join(tmp, 'prof2'), '--force-device-scale-factor=2', '--window-size=360,' + H, '--screenshot=' + base + '-' + k + '.png', 'file://' + path.join(tmp, 's.html')], { stdio: 'ignore', timeout: 60000 }); if (!fs.existsSync(base + '-' + k + '.png')) throw new Error('Chrome не записал файл'); console.log('снимок:', base + '-' + k + '.png'); }
    catch (e) { warns.push(`${k}: снимок не снят: ` + e.message.split('\n')[0]); }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
warns.forEach((w) => console.log('предупр.', w));
errs.forEach((e) => console.log('ОШИБКА', e));
console.log(`схем: ${Object.keys(FIGS).length} | ошибок: ${errs.length} | предупреждений: ${warns.length}`);
process.exit(errs.length ? 1 : 0);

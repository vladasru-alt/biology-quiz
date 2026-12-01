// Общие помощники для схем к вопросам: шрифт, палитра, текст, стрелки, линии, значки фермента и субстрата.
// Подключение в исходнике схемы: const { C, svg, t, arrow, line, save } = require('../draw.js');
const F = 'font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"';
const C = { INK: '#1d2a3a', ORG: '#c2620c', ORGT: '#9a4d08', BLUE: '#2a6fdb', RED: '#c0392b', GRAY: '#5d6d7e', GREEN: '#2e6b31', PURP: '#6b4fa3',
  EF: '#d7e5f6', ES: '#3d5a80', SF: '#f7c27a', SS: '#a8651a' };
const r = (v) => Math.round(v * 10) / 10;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" ${F}>${body}</svg>`;
const t = (x, y, s, o = {}) => `<text x="${r(x)}" y="${r(y)}" font-size="${o.size || 14}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.bold ? ' font-weight="700"' : ''}${o.italic ? ' font-style="italic"' : ''} fill="${o.fill || C.INK}">${s}</text>`;
function arrow(x1, y1, x2, y2, c = C.INK, w = 2.2, head = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), bx = x2 - head * Math.cos(a), by = y2 - head * Math.sin(a), px = Math.sin(a) * head * 0.5, py = -Math.cos(a) * head * 0.5;
  return `<path d="M${r(x1)} ${r(y1)}L${r(bx)} ${r(by)}" stroke="${c}" stroke-width="${w}" fill="none"/><path d="M${r(x2)} ${r(y2)}L${r(bx + px)} ${r(by + py)}L${r(bx - px)} ${r(by - py)}Z" fill="${c}"/>`;
}
const darrow = (x, y1, y2, c, w = 1.8) => arrow(x, (y1 + y2) / 2, x, y1, c, w, 8) + arrow(x, (y1 + y2) / 2, x, y2, c, w, 8);
const line = (pts, c, w = 2, extra = '') => `<path d="M${pts.map((p) => r(p[0]) + ' ' + r(p[1])).join('L')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
// фермент: тело с вырезом активного центра сверху (88×60); o.skew — искажённый центр. Субстрат — треугольник 20×16
const enz = (x, y, o = {}) => { const k = o.skew ? `L${x + 30} ${y}L${x + 52} ${y + 7}L${x + 56} ${y}` : `L${x + 34} ${y}L${x + 44} ${y + 16}L${x + 54} ${y}`;
  return `<path d="M${x} ${y + 8}Q${x} ${y} ${x + 8} ${y}${k}L${x + 80} ${y}Q${x + 88} ${y} ${x + 88} ${y + 8}L${x + 88} ${y + 48}Q${x + 88} ${y + 60} ${x + 76} ${y + 60}L${x + 12} ${y + 60}Q${x} ${y + 60} ${x} ${y + 48}Z" fill="${C.EF}" stroke="${C.ES}" stroke-width="2" stroke-linejoin="round"/>`; };
const sub = (x, y) => `<path d="M${x} ${y}L${x + 20} ${y}L${x + 10} ${y + 16}Z" fill="${C.SF}" stroke="${C.SS}" stroke-width="1.6" stroke-linejoin="round"/>`;
// записать схемы в tools/work/figs/<имя>-figs.json (ключ → {svg, alt, caption}) и прикрепления в <имя>-attach.json
// (ключ → [id вопроса]) и показать сводку: длина svg и подписи, новая ли схема или заменит такую же в банке
function save(name, out, attach = {}) {
  const { fs, path, work, loadFigures } = require('../lib.js');
  const ff = work('figs', name + '-figs.json'), fa = work('figs', name + '-attach.json');
  fs.writeFileSync(ff, JSON.stringify(out, null, 1)); fs.writeFileSync(fa, JSON.stringify(attach, null, 1));
  const bank = loadFigures();
  for (const [k, f] of Object.entries(out)) { const b = bank[k];
    const st = !b ? 'новая' : b.svg === f.svg && b.alt === f.alt && b.caption === f.caption ? 'в банке такая же' : 'в банке другая, заменится';
    console.log(k, '| svg', f.svg.length, '| подпись', f.caption.length, '|', st, '|', (attach[k] || []).join(',') || 'без прикрепления'); }
  console.log('→', path.relative(process.cwd(), ff), path.relative(process.cwd(), fa));
}
module.exports = { F, C, r, svg, t, arrow, darrow, line, enz, sub, save };

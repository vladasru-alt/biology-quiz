// node tools/figs/list-figs.js [файл.json] — список схем банка для агентов, которые рисуют новые:
// ключ → подпись, alt, файл ли это (img) и какие вопросы её показывают (поля fig, ref, whyFig в главах и темах).
// По умолчанию пишет tools/work/figs/existing-figs.json.
const { path, loadQuiz, loadTopics, loadFigures, writeJSON, work } = require('../lib.js');
const F = loadFigures(), used = {};
const walk = (o, where) => {
  if (Array.isArray(o)) return o.forEach((x) => walk(x, where));
  if (!o || typeof o !== 'object') return;
  const id = o.id || where;
  for (const p of ['fig', 'ref', 'whyFig']) [].concat(o[p] || []).forEach((k) => { if (F[k]) (used[k] = used[k] || new Set()).add(id); });
  for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v, id);
};
const Q = loadQuiz(), T = loadTopics();
for (const k in Q) walk(Q[k].questions, k);
for (const k in T) walk(T[k], k);
const out = {};
for (const [k, f] of Object.entries(F)) out[k] = { caption: f.caption, alt: f.alt, img: !!f.img, usedBy: [...(used[k] || [])] };
const file = process.argv[2] ? path.resolve(process.argv[2]) : work('figs', 'existing-figs.json');
writeJSON(file, out);
console.log('схем:', Object.keys(out).length, '| без использования:', Object.entries(out).filter(([, v]) => !v.usedBy.length).map(([k]) => k).join(', ') || 'нет', '→', path.relative(process.cwd(), file));

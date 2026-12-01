// node tools/figs/apply-figs.js tools/work/figs/<имя>-figs.json [tools/work/figs/<имя>-attach.json]
// Вставить схемы в figures банка и прикрепить их полем whyFig к вопросам глав (блок вопроса пишет serq.js).
// Схема с уже существующим ключом заменяется на своём месте, новая добавляется в конец figures.
// Повторный запуск того же файла ничего не меняет. Перед записью итог разбирается и проверяется.
const { fs, BANK, readJSON } = require('../lib.js');
const ser = require('../serq.js');
const [figsFile, attachFile] = process.argv.slice(2);
if (!figsFile) { console.error('нужен файл схем'); process.exit(2); }
const NEW = readJSON(figsFile), ATTACH = attachFile ? readJSON(attachFile) : {};
let s = fs.readFileSync(BANK, 'utf8');
const OLD = new Function(s + ';return figures')();
const fStart = s.indexOf('\nconst figures = {'), fEnd = s.indexOf('\n};', fStart);
let block = s.slice(fStart, fEnd);
const entry = (k, f) => `\n  ${JSON.stringify(k)}: {\n    alt: ${JSON.stringify(f.alt)},\n    caption: ${JSON.stringify(f.caption)},\n    svg: '${f.svg}'\n  }`;
for (const [k, f] of Object.entries(NEW)) {
  if (f.svg.includes("'")) throw new Error('одинарная кавычка в svg ' + k);
  const a = block.indexOf('\n  ' + JSON.stringify(k) + ': {');
  if (a < 0) { block = block.replace(/,?\s*$/, '') + ',' + entry(k, f); continue; }
  const extra = Object.keys(OLD[k]).filter((p) => !['alt', 'caption', 'svg'].includes(p));
  if (extra.length) throw new Error(`у схемы ${k} в банке есть поля ${extra.join(', ')} — её правят вручную`);
  block = block.slice(0, a) + entry(k, f) + block.slice(block.indexOf('\n  }', a) + 4);
}
s = s.slice(0, fStart) + block + s.slice(fEnd);
const Q = new Function(s + ';return QUIZ')(), byId = {};
for (const k in Q) Q[k].questions.forEach((q) => { byId[q.id] = q; });
for (const [k, ids] of Object.entries(ATTACH)) for (const id of ids) {
  const q = byId[id]; if (!q) throw new Error('нет вопроса ' + id);
  const cur = [].concat(q.whyFig || []); if (cur.includes(k)) continue;
  const old = ser(q); if (!s.includes(old)) throw new Error('блок вопроса не совпадает с сериализатором: ' + id);
  q.whyFig = cur.length ? [...cur, k] : k; s = s.replace(old, ser(q));
}
const R = new Function(s + ';return {QUIZ, figures}')(), all = Object.values(R.QUIZ).flatMap((c) => c.questions);
for (const [k, f] of Object.entries(NEW)) if (!R.figures[k] || R.figures[k].svg !== f.svg) throw new Error('схема не записалась: ' + k);
for (const [k, ids] of Object.entries(ATTACH)) ids.forEach((id) => {
  if (![].concat(all.find((x) => x.id === id).whyFig).includes(k)) throw new Error('не прикреплена ' + k + ' к ' + id); });
const changed = s !== fs.readFileSync(BANK, 'utf8');
if (changed) fs.writeFileSync(BANK, s);
console.log(changed ? 'записано' : 'без изменений', '| схем в банке:', Object.keys(R.figures).length,
  '| прикрепления:', Object.entries(ATTACH).map(([k, v]) => k + '→' + v.join(',')).join('; ') || 'нет');

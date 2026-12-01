// Новые схемы занятия t1 (30.11.2026): svg одной строкой, без id/defs/marker/use/url(#…) и одинарных кавычек.
// Запуск: node tools/figs/src/t1.js → tools/work/figs/t1-figs.json и t1-attach.json, дальше check-figs.js и apply-figs.js (см. tools/README.md)
const { save } = require('../draw.js');
const F = 'font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"';
const INK = '#1d2a3a', ORG = '#c2620c', ORGT = '#9a4d08', BLUE = '#2a6fdb', RED = '#c0392b', GRAY = '#5d6d7e', GREEN = '#3e8e41';
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" ${F}>${body}</svg>`;
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.bold ? ' font-weight="700"' : ''} fill="${o.fill || INK}">${s}</text>`;
// стрелка: линия и наконечник-треугольник контуром (marker нельзя)
function arrow(x1, y1, x2, y2, c = INK, w = 2.2, head = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), bx = x2 - head * Math.cos(a), by = y2 - head * Math.sin(a);
  const px = Math.sin(a) * head * 0.5, py = -Math.cos(a) * head * 0.5;
  return `<path d="M${r(x1)} ${r(y1)}L${r(bx)} ${r(by)}" stroke="${c}" stroke-width="${w}" fill="none"/>` +
    `<path d="M${r(x2)} ${r(y2)}L${r(bx + px)} ${r(by + py)}L${r(bx - px)} ${r(by - py)}Z" fill="${c}"/>`;
}
const r = (v) => Math.round(v * 10) / 10;
function curve(pts) { return 'M' + pts.map((p) => r(p[0]) + ' ' + r(p[1])).join('L'); }
const out = {};

// 1. Активность ферментов и pH
{
  const X = (ph) => 50 + ph * 36.5, Y0 = 222, top = 40;
  const g = (mu, s, h) => Array.from({ length: 101 }, (_, i) => { const ph = i / 10; return [X(ph), Y0 - 4 - h * Math.exp(-((ph - mu) ** 2) / (2 * s * s))]; });
  let b = '';
  b += `<rect x="${X(1.5)}" y="${top}" width="${X(3) - X(1.5)}" height="${Y0 - top}" fill="#f0b429" opacity="0.13"/>`;
  b += `<rect x="${X(7.5)}" y="${top}" width="${X(8.5) - X(7.5)}" height="${Y0 - top}" fill="${GREEN}" opacity="0.12"/>`;
  b += t(X(2.25), top - 8, 'желудок', { size: 13, anchor: 'middle', fill: '#8a6100' }) + t(X(8), top - 8, 'кишечник', { size: 13, anchor: 'middle', fill: '#2e6b31' });
  b += `<g stroke="${INK}" stroke-width="2" fill="none"><path d="M50 ${Y0 + 2}V28"/><path d="M48 ${Y0}H424"/></g>`;
  b += `<path d="M44 36L50 24L56 36Z M416 ${Y0 - 6}L428 ${Y0}L416 ${Y0 + 6}Z" fill="${INK}"/>`;
  b += `<g stroke="${INK}" stroke-width="1.5">` + [0, 2, 4, 6, 8, 10].map((p) => `<path d="M${X(p)} ${Y0}v6"/>`).join('') + '</g>';
  b += [0, 2, 4, 6, 8, 10].map((p) => t(X(p), Y0 + 21, p, { size: 13, anchor: 'middle' })).join('');
  b += t(X(1), Y0 + 40, 'кислая', { size: 13, anchor: 'middle', fill: GRAY }) + t(X(7), Y0 + 40, 'нейтральная', { size: 13, anchor: 'middle', fill: GRAY }) + t(424, Y0 + 40, 'щелочная', { size: 13, anchor: 'end', fill: GRAY });
  b += t(424, Y0 + 60, 'кислотность среды, pH', { size: 14, anchor: 'end' });
  b += `<text transform="translate(26 ${(Y0 + top) / 2}) rotate(-90)" font-size="14" fill="${INK}" text-anchor="middle">активность фермента</text>`;
  b += `<path d="${curve(g(2, 0.75, 170))}" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`;
  b += `<path d="${curve(g(8, 0.9, 160))}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>`;
  b += t(X(3.1), 132, 'пепсин', { size: 15, bold: true, fill: RED }) + t(X(3.1), 150, 'фермент желудка', { size: 13, fill: RED });
  b += t(X(6.8), 74, 'трипсин', { size: 15, bold: true, fill: BLUE, anchor: 'end' }) + t(X(6.8), 92, 'фермент кишечника', { size: 13, fill: BLUE, anchor: 'end' });
  out['enzyme-ph'] = { svg: svg(440, 290, b),
    alt: 'График: по горизонтали кислотность среды pH от 0 до 10 — от кислой через нейтральную к щелочной, по вертикали активность фермента. Красная кривая — пепсин, фермент желудка: высокая около pH 2 и почти ноль начиная с pH 4–5. Синяя кривая — трипсин, фермент кишечника: высокая около pH 8 и почти ноль в кислой среде. Жёлтая полоса — среда желудка около pH 2, зелёная — среда кишечника около pH 8. Вне своей среды фермент почти не работает.',
    caption: 'У каждого фермента своя среда: пепсину нужна кислая, трипсину — слабощелочная. Вне своей среды фермент почти не работает (условный график)' };
}

// 2. Цикл АТФ ⇄ АДФ
{
  let b = '';
  const mol = (x, y, n, sep) => { // аденозин и фосфаты; sep — последний фосфат отдельно
    let s = `<rect x="${x}" y="${y - 16}" width="74" height="32" rx="8" fill="#e8eef8" stroke="#3d5a80" stroke-width="2"/>` + t(x + 37, y + 5, 'аденозин', { size: 12.5, anchor: 'middle' });
    for (let i = 0; i < n; i++) { const cx = x + 92 + i * 30 + (sep && i === n - 1 ? 18 : 0);
      if (!(sep && i === n - 1)) s += `<path d="M${cx - 18} ${y}H${cx - 12}" stroke="#3d5a80" stroke-width="2"/>`;
      s += `<circle cx="${cx}" cy="${y}" r="12" fill="#ffd766" stroke="${ORG}" stroke-width="2"/>` + t(cx, y + 5, 'Ф', { size: 13, anchor: 'middle', bold: true }); }
    return s; };
  b += mol(126, 66, 3, false) + t(220, 30, 'АТФ', { size: 18, bold: true, anchor: 'middle' }) + t(330, 72, '«заряжена»', { size: 13, fill: GRAY });
  b += mol(126, 236, 3, true) + t(220, 278, 'АДФ + фосфат', { size: 18, bold: true, anchor: 'middle' }) + t(348, 242, '«разряжена»', { size: 13, fill: GRAY });
  // левая дуга вверх: синтез АТФ за счёт энергии дыхания; правая вниз: расход на работу
  b += `<path d="M120 222C82 196 82 108 120 82" fill="none" stroke="${INK}" stroke-width="2.4"/>` + `<path d="M120 82L106 86L116 96Z" fill="${INK}"/>`;
  b += `<path d="M300 92C338 118 338 190 300 220" fill="none" stroke="${INK}" stroke-width="2.4"/>` + `<path d="M300 220L314 216L304 206Z" fill="${INK}"/>`;
  b += arrow(6, 152, 84, 152, ORG, 3, 12) + t(6, 126, 'энергия', { size: 14, fill: ORGT, bold: true }) + t(6, 143, 'из глюкозы', { size: 13, fill: ORGT });
  b += t(6, 176, 'дыхание', { size: 13, fill: ORGT }) + t(6, 192, 'клетки', { size: 13, fill: ORGT });
  b += arrow(328, 152, 436, 152, ORG, 3, 12) + t(434, 126, 'энергия', { size: 14, fill: ORGT, bold: true, anchor: 'end' }) + t(434, 143, 'на работу:', { size: 13, fill: ORGT, anchor: 'end' });
  b += t(434, 176, 'движение,', { size: 13, fill: ORGT, anchor: 'end' }) + t(434, 192, 'синтез,', { size: 13, fill: ORGT, anchor: 'end' }) + t(434, 208, 'перенос веществ', { size: 13, fill: ORGT, anchor: 'end' });
  out['atp-cycle'] = { svg: svg(440, 290, b),
    alt: 'Схема-круговорот. Вверху молекула АТФ: аденозин и три фосфата, подпись «заряжена». Внизу АДФ и отдельный фосфат — «разряжена». Слева стрелка энергии из глюкозы — дыхание клетки: за её счёт АДФ и фосфат снова соединяются в АТФ, стрелка идёт снизу вверх. Справа стрелка сверху вниз: АТФ отдаёт фосфат и превращается в АДФ, освобождённая энергия уходит на работу клетки — движение, синтез веществ, перенос веществ.',
    caption: 'АТФ переносит энергию: дыхание «заряжает» АДФ до АТФ, работа клетки тратит АТФ, и снова получаются АДФ и фосфат' };
}

// 3. Горение и дыхание: энергии столько же, но в клетке — ступенями
{
  let b = '';
  const T = 70, B = 262;
  b += `<path d="M60 ${T}H430 M60 ${B}H430" stroke="${GRAY}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
  b += t(245, T - 30, 'глюкоза + кислород', { size: 15, bold: true, anchor: 'middle' }) + t(245, B + 24, 'углекислый газ + вода', { size: 15, bold: true, anchor: 'middle' });
  b += `<text transform="translate(22 ${(T + B) / 2}) rotate(-90)" font-size="13" fill="${INK}" text-anchor="middle">энергия в веществах</text>`;
  b += `<path d="M38 ${B}V${T}" stroke="${INK}" stroke-width="1.6"/><path d="M33 ${T + 10}L38 ${T}L43 ${T + 10}Z" fill="${INK}"/>`;
  // горение: одно падение и вспышка
  b += t(118, T - 8, 'горение', { size: 14, anchor: 'middle', fill: RED, bold: true });
  b += arrow(100, T + 4, 100, B - 4, RED, 4, 16);
  const star = (cx, cy, R, r0, n, fill, st) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, rr = i % 2 ? r0 : R; p += (i ? 'L' : 'M') + r(cx + rr * Math.cos(a)) + ' ' + r(cy + rr * Math.sin(a)); } return `<path d="${p}Z" fill="${fill}" stroke="${st}" stroke-width="1.6" stroke-linejoin="round"/>`; };
  b += star(150, 150, 30, 14, 9, '#ffd2a6', RED);
  b += t(150, 212, 'всё сразу —', { size: 13, anchor: 'middle', fill: RED }) + t(150, 228, 'тепло и свет', { size: 13, anchor: 'middle', fill: RED });
  // дыхание: лестница мелких шагов
  b += t(330, T - 8, 'дыхание в клетке', { size: 14, anchor: 'middle', fill: '#2e6b31', bold: true });
  const n = 8, x0 = 236, x1 = 372, dx = (x1 - x0) / n, dy = (B - T) / n; let st = `M${x0} ${T}`;
  const pill = (cx, cy) => `<rect x="${r(cx - 18)}" y="${r(cy - 10)}" width="36" height="20" rx="10" fill="#ffd766" stroke="${ORG}" stroke-width="1.5"/>` + t(r(cx), r(cy + 4.5), 'АТФ', { size: 12, anchor: 'middle', bold: true });
  const wisp = (x, y) => `<path d="M${r(x)} ${r(y)}q4 -4 0 -8q-4 -4 0 -8" stroke="${ORG}" stroke-width="2" fill="none"/>`;
  for (let i = 0; i < n; i++) st += `H${r(x0 + dx * (i + 1))}V${r(T + dy * (i + 1))}`;
  b += `<path d="${st}" fill="none" stroke="#2e6b31" stroke-width="3" stroke-linejoin="round"/>`;
  [1, 3, 5, 7].forEach((i) => { const cx = x0 + dx * (i + 1) + 2, cy = T + dy * (i + 0.5);
    b += arrow(cx, cy, cx + 12, cy - 3, ORG, 1.6, 7) + pill(cx + 30, cy - 5); });
  [2, 4, 6].forEach((i) => { const cx = x0 + dx * (i + 1) + 4, cy = T + dy * (i + 0.5);
    b += wisp(cx, cy); });
  b += t(250, 222, 'каждый шаг —', { size: 12.5, fill: '#2e6b31' }) + t(250, 237, 'свой фермент', { size: 12.5, fill: '#2e6b31' });
  b += pill(58, B + 46) + t(82, B + 51, '— часть энергии запасается в АТФ', { size: 13, fill: ORGT }) + wisp(58, B + 76) + t(82, B + 72, '— остальное понемногу уходит теплом', { size: 13, fill: ORGT });
  out['burn-vs-resp'] = { svg: svg(440, 340, b),
    alt: 'Схема: вверху уровень «глюкоза + кислород», внизу — «углекислый газ + вода», расстояние между ними одинаково для обоих путей: энергии освобождается столько же. Слева горение: одна большая стрелка вниз и вспышка — вся энергия сразу уходит в тепло и свет. Справа дыхание в клетке: лестница из восьми мелких ступенек, каждая ступенька — свой фермент; на нескольких ступеньках энергия запасается в АТФ, на других понемногу уходит теплом. Завиток на схеме — тепло.',
    caption: 'Горение и дыхание дают одни и те же вещества и одинаковое количество энергии. При горении она выходит сразу, в клетке — мелкими шагами, и часть её запасается в АТФ' };
}

// 4. Дыхание и брожение: что получается и сколько АТФ
{
  let b = '';
  b += `<rect x="6" y="8" width="96" height="34" rx="8" fill="#fff5d6" stroke="#b58a1b" stroke-width="2"/>` + t(54, 31, 'глюкоза', { size: 15, bold: true, anchor: 'middle' });
  b += t(205, 30, 'что получается', { size: 13, fill: GRAY }) + t(316, 30, 'сколько АТФ', { size: 13, fill: GRAY });
  const rows = [
    { y: 92, name: ['кислородное', 'дыхание'], prod: ['углекислый газ', 'и вода'], atp: 114, lab: 'в 15–20 раз больше', c: '#2e6b31' },
    { y: 172, name: ['спиртовое брожение', '(дрожжи)'], prod: ['спирт и', 'углекислый газ'], atp: 6, lab: '2 АТФ', c: '#8a5a00' },
    { y: 252, name: ['молочнокислое', 'брожение (мышцы)'], prod: ['молочная', 'кислота'], atp: 6, lab: '2 АТФ', c: '#8a5a00' }];
  rows.forEach((w) => {
    b += `<path d="M30 42V${w.y}H40" stroke="${INK}" stroke-width="2" fill="none"/>` + arrow(40, w.y, 44, w.y, INK, 2, 8);
    b += `<rect x="46" y="${w.y - 26}" width="140" height="52" rx="8" fill="#f3f6fa" stroke="${w.c}" stroke-width="2"/>`;
    b += t(116, w.y - 5, w.name[0], { size: 12.5, anchor: 'middle', bold: true, fill: w.c }) + t(116, w.y + 12, w.name[1], { size: 12.5, anchor: 'middle', fill: w.c });
    b += arrow(188, w.y, 202, w.y, INK, 2, 8) + t(205, w.y - 4, w.prod[0], { size: 13.5 }) + t(205, w.y + 13, w.prod[1], { size: 13.5 });
    b += `<rect x="${434 - 118}" y="${w.y - 9}" width="${w.atp}" height="18" rx="3" fill="#ffd766" stroke="${ORG}" stroke-width="1.5"/>`;
    b += t(w.atp > 30 ? 434 - 118 + w.atp / 2 : 434 - 118 + w.atp + 6, w.y + (w.atp > 30 ? 26 : 5), w.lab, { size: 12.5, fill: ORGT, anchor: w.atp > 30 ? 'middle' : 'start', bold: w.atp <= 30 });
  });
  b += t(6, 306, 'Без кислорода глюкоза расщепляется не до конца — АТФ мало', { size: 12.5, fill: GRAY });
  out['ferment-atp'] = { svg: svg(440, 318, b),
    alt: 'Схема из трёх строк, все начинаются от глюкозы. Кислородное дыхание: получаются углекислый газ и вода, полоска АТФ длинная — в 15–20 раз больше, чем при брожении. Спиртовое брожение у дрожжей: спирт и углекислый газ, 2 АТФ. Молочнокислое брожение в мышцах: молочная кислота, 2 АТФ. Подпись: без кислорода глюкоза расщепляется не до конца.',
    caption: 'Брожение останавливается на полпути: из молекулы глюкозы — всего 2 АТФ, а кислородное дыхание доводит глюкозу до углекислого газа и воды' };
}

// 5. Путь кислорода: от воздуха до клетки
{
  let b = '';
  const Y = 96;
  // лёгкие
  b += `<path d="M70 52V70" stroke="#8a4b4b" stroke-width="5" stroke-linecap="round"/>`;
  b += `<path d="M66 72C40 70 26 100 28 128C30 150 54 156 64 140C68 122 66 96 66 72Z" fill="#f6c9c4" stroke="#a5524b" stroke-width="2"/>`;
  b += `<path d="M74 72C100 70 114 100 112 128C110 150 86 156 76 140C72 122 74 96 74 72Z" fill="#f6c9c4" stroke="#a5524b" stroke-width="2"/>`;
  b += t(70, 30, 'лёгкие', { size: 14, bold: true, anchor: 'middle' }) + t(70, 176, 'вдох и выдох', { size: 12.5, anchor: 'middle', fill: GRAY }) + t(70, 191, 'обновляют воздух', { size: 12.5, anchor: 'middle', fill: GRAY });
  // кровь: эритроциты
  b += t(200, 30, 'кровь', { size: 14, bold: true, anchor: 'middle' });
  b += `<path d="M150 ${Y}H252" stroke="#c0392b" stroke-width="22" stroke-linecap="round" opacity="0.18"/>`;
  [172, 200, 228].forEach((x) => { b += `<ellipse cx="${x}" cy="${Y}" rx="11" ry="8" fill="#d9534f" stroke="#9e2a26" stroke-width="1.5"/><ellipse cx="${x}" cy="${Y}" rx="4.5" ry="3" fill="#b83c38"/>`; });
  b += t(200, 176, 'эритроциты', { size: 12.5, anchor: 'middle', fill: GRAY }) + t(200, 191, 'несут кислород', { size: 12.5, anchor: 'middle', fill: GRAY });
  // клетка тела
  b += t(362, 30, 'клетка тела', { size: 14, bold: true, anchor: 'middle' });
  b += `<rect x="300" y="52" width="124" height="92" rx="18" fill="#eef4ec" stroke="#4f7a45" stroke-width="2.2" stroke-dasharray="7 4"/>`;
  b += t(362, 96, 'дыхание', { size: 14, anchor: 'middle', bold: true, fill: '#2e5a22' }) + t(362, 113, 'клетки', { size: 14, anchor: 'middle', bold: true, fill: '#2e5a22' });
  b += t(362, 176, 'здесь кислород', { size: 12.5, anchor: 'middle', fill: GRAY }) + t(362, 191, 'тратится', { size: 12.5, anchor: 'middle', fill: GRAY });
  // кислород туда
  b += arrow(10, 50, 54, 50, BLUE, 2.6, 10) + t(6, 42, 'O₂', { size: 13, bold: true, fill: BLUE });
  b += arrow(54, 64, 10, 64, GRAY, 2.2, 10) + t(6, 84, 'CO₂', { size: 12.5, bold: true, fill: GRAY });
  b += arrow(114, 90, 150, 90, BLUE, 2.6, 10) + arrow(256, 90, 298, 90, BLUE, 2.6, 10);
  b += t(134, 82, 'O₂', { size: 13, bold: true, fill: BLUE, anchor: 'middle' }) + t(277, 82, 'O₂', { size: 13, bold: true, fill: BLUE, anchor: 'middle' });
  // углекислый газ обратно
  b += arrow(298, 118, 256, 118, GRAY, 2.2, 9) + arrow(150, 118, 114, 118, GRAY, 2.2, 9);
  b += t(277, 136, 'CO₂', { size: 12.5, bold: true, fill: GRAY, anchor: 'middle' }) + t(132, 136, 'CO₂', { size: 12.5, bold: true, fill: GRAY, anchor: 'middle' });
  b += `<path d="M6 214H434" stroke="#d5dde6" stroke-width="1"/>`;
  b += arrow(10, 236, 64, 236, BLUE, 2.4, 9) + t(72, 241, 'кислород идёт к клеткам', { size: 13, fill: BLUE });
  b += arrow(254, 236, 236, 236, GRAY, 2.2, 8) + t(262, 241, 'углекислый газ — обратно', { size: 13, fill: GRAY });
  out['o2-path'] = { svg: svg(440, 252, b),
    alt: 'Схема из трёх частей слева направо. Лёгкие: вдох и выдох обновляют воздух. Кровь: эритроциты несут кислород. Клетка тела: в ней идёт дыхание клетки, здесь кислород тратится. Синие стрелки кислорода идут слева направо: воздух — лёгкие — кровь — клетка. Серые стрелки углекислого газа идут обратно: клетка — кровь — лёгкие — воздух.',
    caption: 'Вдох и выдох обновляют воздух в лёгких, а дышат сами клетки: кровь приносит им кислород и уносит углекислый газ' };
}

// 6. Растение днём и ночью
{
  let b = '';
  const leaf = (cx, cy) => `<path d="M${cx - 62} ${cy}C${cx - 40} ${cy - 46} ${cx + 40} ${cy - 46} ${cx + 62} ${cy}C${cx + 40} ${cy + 46} ${cx - 40} ${cy + 46} ${cx - 62} ${cy}Z" fill="#cfe8c0" stroke="#3e7a2e" stroke-width="2.2"/>`;
  b += `<path d="M220 10V258" stroke="#d5dde6" stroke-width="1.5"/>`;
  // день
  b += `<circle cx="34" cy="30" r="13" fill="#ffd766" stroke="${ORG}" stroke-width="1.6"/>` + t(56, 35, 'днём, на свету', { size: 14, bold: true });
  b += leaf(110, 150);
  b += arrow(14, 104, 60, 126, GRAY, 4, 13) + t(10, 94, 'CO₂', { size: 13, bold: true, fill: GRAY });
  b += arrow(162, 126, 208, 104, BLUE, 4, 13) + t(190, 94, 'O₂', { size: 13, bold: true, fill: BLUE });
  b += t(110, 240, 'дыхание идёт, но незаметно:', { size: 13, anchor: 'middle' }) + t(110, 257, 'фотосинтез его перекрывает', { size: 13, anchor: 'middle' });
  b += t(110, 147, 'фотосинтез', { size: 12.5, anchor: 'middle', fill: '#2e5a22', bold: true }) + t(110, 163, 'и дыхание', { size: 12.5, anchor: 'middle', fill: '#2e5a22', bold: true });
  // ночь
  b += `<circle cx="258" cy="30" r="13" fill="#9fb3c8" stroke="#5d6d7e" stroke-width="1.4"/><circle cx="265" cy="25" r="11" fill="#f7f9fc"/>` + t(280, 35, 'ночью, в темноте', { size: 14, bold: true });
  b += leaf(330, 150);
  b += arrow(236, 112, 274, 128, BLUE, 2, 9) + t(232, 102, 'O₂', { size: 13, bold: true, fill: BLUE });
  b += arrow(386, 128, 424, 112, GRAY, 2, 9) + t(404, 102, 'CO₂', { size: 13, bold: true, fill: GRAY });
  b += t(330, 147, 'только', { size: 12.5, anchor: 'middle', fill: '#2e5a22', bold: true }) + t(330, 163, 'дыхание', { size: 12.5, anchor: 'middle', fill: '#2e5a22', bold: true });
  b += t(330, 240, 'фотосинтеза нет:', { size: 13, anchor: 'middle' }) + t(330, 257, 'видно одно дыхание', { size: 13, anchor: 'middle' });
  out['plant-day-night'] = { svg: svg(440, 268, b),
    alt: 'Два листа. Слева день, на свету: в листе идут и фотосинтез, и дыхание. Толстая стрелка углекислого газа входит в лист, толстая стрелка кислорода выходит. Подпись: дыхание идёт, но незаметно — фотосинтез его перекрывает. Справа ночь, в темноте: только дыхание — тонкая стрелка кислорода входит в лист, тонкая стрелка углекислого газа выходит. Подпись: фотосинтеза нет, видно одно дыхание.',
    caption: 'Растение дышит всегда. Днём дыхание незаметно: фотосинтез выделяет кислорода больше, чем дыхание тратит' };
}

// схемы занятия показываются в шагах и вопросах темы t1 — прикрепления там, здесь их нет
save('t1', out);

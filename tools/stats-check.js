// node tools/stats-check.js — проверка подсчётов stats.js на придуманных данных ученика: срок повторения,
// освоение, точность, эхо через 7 и 21 день, состояния учебных целей, «Новое в занятии».
// Те же функции считают цифры у ученика (index.html) и у взрослого, поэтому ошибка здесь видна обоим.
const { BANK } = require('./lib');
const fs = require('fs'), assert = require('assert');
const S = require('../stats.js');
const B = new Function(fs.readFileSync(BANK, 'utf8') + ';return {QUIZ, TOPICS}')();
const st = S.make(B), DAY = S.DAY;
let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const t0 = new Date(2026, 10, 18, 18, 0).getTime();   // занятие: 18 ноября, 18:00
const at = (d, h = 18) => t0 + d * DAY + (h - 18) * 3600000;
const T = B.TOPICS.t1, steps = T.questions.filter(st.counted), pre = T.questions.filter((q) => q.pre);

// срок повторения: календарный день, но не раньше чем через ночь
ok(S.dueAt({ due: at(1, 0), set: at(0, 23) }) === Math.max(S.dayStart(at(1, 0)), at(0, 23) + S.MIN_GAP), 'dueAt: не раньше чем через ночь');
ok(!S.isDue({ due: at(1), set: at(0) }, at(0, 23)) && S.isDue({ due: at(1), set: at(0) }, at(1, 9)), 'isDue: утром следующего дня');

// ученик: до чтения всё верно, в занятии ошибка в t1-006 (уверенно), остальное верно
const hist = [];
pre.forEach((q, i) => hist.push({ t: at(0) - 600000 + i * 1000, id: q.id, ch: 't1', correct: true, mode: 'pre' }));
steps.forEach((q, i) => hist.push({ t: at(0) + i * 60000, id: q.id, ch: 't1', correct: q.id !== 't1-006', conf: q.id === 't1-006' ? 'sure' : 'sure' }));
const u = { history: hist, srs: { 't1-006': { box: 0, due: at(1), set: at(0) } }, best: { t1: 93 } };
ok(st.lessonStart(u, 't1') === at(0), 'начало занятия — первый ответ после чтения, не до чтения');
ok(!('t1-001' in st.latestByQ(u)), 'ответ до чтения не считается последним ответом');
const pr = st.sectionProgress(u, 't1');
ok(pr.total === steps.length && pr.attempted === steps.length && pr.mastered === steps.length - 1, 'освоено: все, кроме ошибки в очереди');
ok(st.accuracy(u).n === steps.length, 'точность без вопросов до чтения');
ok(st.srsDue(u, at(1, 9)).join() === 't1-006' && st.srsDue(u, at(0, 20)).length === 0, 'повторение: ошибка — на следующий день');
ok(st.newInfo(u, 't1') === null, 'все вопросы занятия отвечены — «Нового в занятии» нет');
ok(st.newInfo({ history: hist.filter((h) => h.id !== 't1-020'), srs: {}, best: { t1: 90 } }, 't1').ids.join() === 't1-020', '«Новое в занятии» — неотвеченный вопрос');

// эхо: на 6-й день ещё нет, на 7-й есть, сначала близнецы целей с верным ответом
ok(st.echoInfo(u, 't1', at(6)).which === null && st.echoInfo(u, 't1', at(6)).nextAt === S.dayStart(at(0)) + 7 * DAY, 'эхо: срок — через 7 дней');
const e7 = st.echoInfo(u, 't1', at(7, 9));
ok(e7.which === 'd7' && e7.ids.length === S.ECHO_N, 'эхо на 7-й день: пять вопросов');
const twinGoals = e7.ids.filter(st.isTwin).map((id) => st.qLookup[id].raw.goal);
ok(twinGoals.length === S.ECHO_N && new Set(twinGoals).size === twinGoals.length, 'эхо: близнецы, по одному на цель');
ok(!twinGoals.includes('t1-g2'), 'эхо: нет близнеца цели, где ошибка в занятии (t1-006)');
ok(e7.ids.filter((id) => st.qLookup[id].raw.recall).length <= 3, 'эхо: своих ответов не больше трёх');
ok(st.echoLine(u, 't1', at(7, 9), false) === 'Проверка через паузу: можно пройти сейчас' && st.echoLine(u, 't1', at(7, 9), true) === 'Проверка через паузу: отложено до завтра', 'строка эха');

// ученик прошёл эхо через неделю — близнецы верно
const u2 = { history: hist.concat(e7.ids.map((id, i) => ({ t: at(7, 10) + i * 1000, id, ch: 't1', correct: true, conf: 'sure', mode: 'echo', echo: 'd7' }))), srs: u.srs, best: u.best };
const gs = st.goalStates(u2, 't1'), by = (g) => gs.find((x) => x.goal.id === g);
twinGoals.forEach((g) => ok(by(g).state === 'stable', 'цель ' + g + ' устойчива после близнеца через неделю'));
ok(by('t1-g2').state === 'work', 'цель с ошибкой в очереди — «есть ошибка в повторении»');
ok(st.goalLine(u2, 't1') === 'Цели: устойчиво ' + twinGoals.length + ' из ' + T.goals.length, 'строка целей');
ok(/через неделю удержалось 5 из 5/.test(st.echoLine(u2, 't1', at(8))), 'результат эха на карточке');
const e21 = st.echoInfo(u2, 't1', at(21, 9));
ok(e21.which === 'd21' && e21.ids.every((id) => !e7.ids.includes(id)), 'эхо через три недели — без вопросов первого эха');
// без паузы: близнец на 2-й день — не «устойчиво»
const u3 = { history: hist.concat([{ t: at(2), id: e7.ids[0], ch: 't1', correct: true, conf: 'sure', mode: 'review' }]), srs: u.srs, best: u.best };
ok(st.goalStates(u3, 't1').find((x) => x.goal.id === twinGoals[0]).state !== 'stable', 'близнец без паузы недели не делает цель устойчивой');
// калибровка и заблуждения
const f = st.lessonFacts({ history: hist.concat([{ t: at(0, 19), id: 't1-005', ch: 't1', correct: false, pick: 1, conf: 'unsure' }]), srs: {}, best: {} }, 't1');
ok(f.myths === 1 && f.calibration.some((c) => c.conf === 'unsure' && c.n === 1 && c.ok === 0), 'заблуждение и калибровка уверенности');
ok(f.minutes != null && f.minutes > 0, 'время занятия');
console.log('stats.js: проверок пройдено ' + n);

// node tools/server-check.js — проверка логики сервера (server/core.js) на хранилище в памяти:
// подключение, отправка порциями, просмотр, новая ссылка, удаление, проверка формата, тексты по переключателю.
'use strict';
const assert = require('assert');
const { makeApp } = require('../server/core.js');
const mem = new Map();
const storage = { get: async (k) => (mem.has(k) ? JSON.parse(mem.get(k)) : null), put: async (k, v) => { mem.set(k, JSON.stringify(v)); }, del: async (k) => { mem.delete(k); } };
let clock = Date.UTC(2026, 10, 22, 12, 0, 0);
const app = makeApp(storage, { now: () => clock, log: (e) => console.error(e) });
const call = (method, action, token, body) => app({ method, action, headers: token ? { 'x-bio-key': token } : {}, body });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

(async () => {
  // подключение
  const p = await call('POST', 'pair', null, { alias: 'Ученица <9>', texts: false });
  ok(p.status === 201 && /^[a-z0-9]{20}\.[A-Za-z0-9_-]{43}$/.test(p.body.write) && p.body.read.split('.')[0] === p.body.id, 'pair: два ключа одного id');
  const saved = JSON.parse(mem.get('students/' + p.body.id + '/state.json'));
  ok(!JSON.stringify(saved).includes(p.body.write.split('.')[1]) && !JSON.stringify(saved).includes(p.body.read.split('.')[1]), 'на сервере нет самих ключей, только хэши');
  ok(saved.alias === 'Ученица 9', 'подпись очищена от разметки');
  const W = p.body.write; let R = p.body.read;

  // отправка
  const hist = [{ t: clock - 3000, id: 't1-005', ch: 't1', correct: true, conf: 'sure', pick: 0, s: 12 }, { t: clock - 2000, id: 't1-006', ch: 't1', correct: false, conf: 'sure', pick: 1, pr: 2 }];
  const game = { v: 1, on: true, words: [{ t: 1, kind: 'explain', text: 'личный текст' }], log: [] };
  let r = await call('POST', 'sync', W, { history: hist, srs: { 't1-006': { box: 0, due: clock + 86400000, set: clock } }, best: { t1: 93 }, game });
  ok(r.status === 200 && r.body.count === 2 && r.body.lastT === clock - 2000, 'sync: порция принята');
  r = await call('POST', 'sync', W, { history: hist });
  ok(r.status === 429, 'sync: не чаще раза в 5 секунд');
  clock += 60000;
  r = await call('POST', 'sync', W, { history: hist.concat([{ t: clock - 2000, id: 't1-006', ch: 't1', correct: false, reason: 'mixed' }].slice(0, 0)).concat([{ t: hist[1].t, id: 't1-006', ch: 't1', correct: false, reason: 'mixed' }]) });
  ok(r.status === 200 && r.body.count === 2, 'sync: повторная порция не дублирует записи');
  let v = await call('GET', 'view', R);
  ok(v.status === 200 && v.body.history.length === 2 && v.body.history[1].reason === 'mixed', 'view: причина ошибки дописана к прежней записи');
  ok(v.body.best.t1 === 93 && v.body.srs['t1-006'].box === 0, 'view: очередь и лучшие результаты');
  ok(!('words' in v.body.game) && v.body.texts === false, 'тексты ученика без переключателя не хранятся');
  ok(!('writeHash' in v.body) && !('readHash' in v.body), 'view не отдаёт хэши');

  // тексты по переключателю
  clock += 60000; r = await call('POST', 'sync', W, { texts: true, game });
  v = await call('GET', 'view', R); ok(v.body.texts === true && v.body.game.words.length === 1, 'тексты хранятся после включения переключателя');
  clock += 60000; r = await call('POST', 'sync', W, { texts: false });
  v = await call('GET', 'view', R); ok(!('words' in v.body.game), 'после выключения тексты удалены сразу');

  // доступ
  ok((await call('GET', 'view', W)).status === 403, 'ключом записи нельзя смотреть');
  clock += 60000; ok((await call('POST', 'sync', R, { history: [] })).status === 403, 'ключом просмотра нельзя писать');
  ok((await call('GET', 'view', null)).status === 401, 'без ключа — 401');
  ok((await call('GET', 'view', 'abcdefghijklmnopqrst.' + 'A'.repeat(43))).status === 404, 'чужой id — 404');
  ok((await call('POST', 'view', R)).status === 405 && (await call('GET', 'nothing', R)).status === 404, 'метод и путь проверяются');

  // формат
  clock += 60000;
  for (const [bad, name] of [[{ history: 'строка' }, 'history не список'], [{ srs: [] }, 'srs не объект'], [{ game: { big: 'x'.repeat(400000) } }, 'game слишком большая']]) {
    clock += 6000; ok((await call('POST', 'sync', W, bad)).status === 400, 'формат: ' + name);
  }
  // странные записи не ломают отправку: пропускаются, неверные необязательные поля отбрасываются
  clock += 6000; const before = (await call('GET', 'view', R)).body.history.length;
  r = await call('POST', 'sync', W, { history: [{ t: 1, id: 'x', correct: 'да' }, { t: 2, id: '../x', correct: true }, { t: 3, correct: true },
    { t: 4, id: 't1-001', correct: true, mode: 'hack', pick: 77, conf: 2, ch: '../', reason: 'x' }], srs: { 't1-001': { box: 'a' }, 't1-002': { box: 1, due: 5 } } });
  ok(r.status === 200 && r.body.skipped === 3, 'формат: неверные записи пропущены (' + (r.body && r.body.skipped) + ')');
  v = (await call('GET', 'view', R)).body; const rec = v.history.find((h) => h.t === 4);
  ok(v.history.length === before + 1 && rec && !('mode' in rec) && !('pick' in rec) && !('conf' in rec) && !('ch' in rec) && !('reason' in rec), 'формат: неверные поля отброшены');
  ok(!v.srs['t1-001'] && v.srs['t1-002'].box === 1, 'формат: неверная запись очереди пропущена');
  clock += 6000; r = await call('POST', 'sync', W, { history: [{ t: clock, id: 't1-007', ch: 't1', correct: true, extra: '<script>', html: 'x' }] });
  v = await call('GET', 'view', R); ok(r.status === 200 && (() => { const x = v.body.history.find((h) => h.id === 't1-007'); return x && !('extra' in x) && !('html' in x); })(), 'лишние поля отбрасываются');

  // новая ссылка
  r = await call('POST', 'rotate', W); ok(r.status === 200 && r.body.read !== R, 'rotate: новый ключ просмотра');
  ok((await call('GET', 'view', R)).status === 403 && (await call('GET', 'view', r.body.read)).status === 200, 'старая ссылка не работает, новая — работает');
  R = r.body.read; r = await call('POST', 'rotate', R); ok(r.status === 200 && (await call('GET', 'view', R)).status === 403, 'взрослый тоже может заменить ссылку');
  R = r.body.read;

  // удаление
  ok((await call('DELETE', 'student', R)).status === 403, 'ключом просмотра нельзя удалить');
  ok((await call('DELETE', 'student', W)).status === 200 && (await call('GET', 'view', R)).status === 404 && mem.size === 0, 'удаление стирает всё');
  // засорение бакета: подключений не больше 20 в минуту
  let codes = []; for (let i = 0; i < 25; i++) codes.push((await call('POST', 'pair', null, {})).status);
  ok(codes.filter((c) => c === 201).length === 20 && codes.slice(-1)[0] === 429, 'подключений не больше 20 в минуту');
  clock += 61000; ok((await call('POST', 'pair', null, {})).status === 201, 'через минуту — снова можно');
  console.log('сервер: проверок пройдено ' + n);
})().catch((e) => { console.error(e); process.exit(1); });

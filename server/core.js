/* Сервер «результаты ученика на устройстве взрослого»: логика без привязки к облаку.
   План — plan/backend-plan.md. Хранилище подставляется снаружи: в облаке — Object Storage (index.js),
   в проверках — память (tools/server-check.js).

   Связь в одну сторону: ученик отправляет, взрослый только смотрит. Аккаунтов нет, доступ — по ключам:
   - ключ записи «<id>.<секрет>» остаётся на устройстве ученика;
   - ключ просмотра «<id>.<секрет>» уходит взрослому ссылкой; его можно заменить новым.
   На сервере хранятся только хэши секретов. Данные ученика — один файл students/<id>/state.json:
   каждая отправка его перезаписывает, а правило жизненного цикла бакета удаляет файлы, которые не обновлялись
   183 дня. Свои тексты ученика (игра: words) хранятся, только если ученик включил переключатель. */
'use strict';
const crypto = require('crypto');

const LIMITS = { body: 1000000, history: 3000, srs: 2000, game: 300000, alias: 40, minSyncMs: 5000, pairPerMin: 20 };
const CONF = new Set(['sure', 'unsure', 'guess']);
const MODE = new Set(['pre', 'review', 'practice', 'echo']);
const ECHO = new Set(['d7', 'd21']);
const REASON = new Set(['fact', 'mixed', 'logic', 'read']);
const ID_RE = /^[a-z0-9]{20}$/, SECRET_RE = /^[A-Za-z0-9_-]{43}$/, QID_RE = /^[a-z0-9-]{1,24}$/, KEY_RE = /^[a-z0-9_-]{1,24}$/;

const newId = () => { const b = crypto.randomBytes(20); let s = ''; for (const x of b) s += 'abcdefghijklmnopqrstuvwxyz234567'[x & 31]; return s.slice(0, 20); };
const newSecret = () => crypto.randomBytes(32).toString('base64url');
const hash = (id, secret) => crypto.createHash('sha256').update(id + '.' + secret).digest('hex');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const keyOf = (id) => 'students/' + id + '/state.json';
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const num = (x) => typeof x === 'number' && Number.isFinite(x);
const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;

class HttpError extends Error { constructor(status, code, msg) { super(msg || code); this.status = status; this.code = code; } }
const bad = (msg) => new HttpError(400, 'bad_request', msg);

// ключ «<id>.<секрет>» — из заголовка X-Bio-Key: API Gateway не передаёт функции заголовок Authorization
function parseToken(h) {
  const m = /^(?:Bearer\s+)?([a-z0-9]{20})\.([A-Za-z0-9_-]{43})$/.exec(String(h || '').trim());
  if (!m) throw new HttpError(401, 'no_token', 'нужен ключ');
  return { id: m[1], secret: m[2] };
}
function cleanAlias(a) {
  const s = String(a == null ? '' : a).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, LIMITS.alias);
  return s || 'Ученик';
}
// запись истории: только известные поля нужных типов, лишнее отбрасывается.
// Запись без t, correct или id пропускается (null), неверное необязательное поле — отбрасывается:
// одна странная старая запись не должна навсегда ломать отправку всей истории.
function cleanRecord(h) {
  if (!isObj(h) || !num(h.t) || h.t <= 0 || typeof h.correct !== 'boolean') return null;
  const r = { t: Math.round(h.t), correct: h.correct };
  if (typeof h.id === 'string' && QID_RE.test(h.id)) r.id = h.id;
  else if (h.id == null && typeof h.q === 'string') r.q = h.q.slice(0, 300);   // самые старые записи хранили текст вопроса
  else return null;
  if (typeof h.ch === 'string' && KEY_RE.test(h.ch)) r.ch = h.ch;
  if (CONF.has(h.conf)) r.conf = h.conf;
  if (MODE.has(h.mode)) r.mode = h.mode;
  if (ECHO.has(h.echo)) r.echo = h.echo;
  if (REASON.has(h.reason)) r.reason = h.reason;
  if (h.retry) r.retry = true; if (h.again) r.again = true;
  if (int(h.pick, 0, 9)) r.pick = h.pick;
  if (int(h.pr, 0, 9)) r.pr = h.pr;
  if (int(h.s, 0, 36000)) r.s = h.s;
  return r;
}
function cleanSrs(o) {
  if (!isObj(o)) throw bad('srs — объект');
  const ids = Object.keys(o); if (ids.length > LIMITS.srs) throw bad('srs слишком большая');
  const r = {};
  ids.forEach((id) => { const e = o[id];   // неверная запись очереди пропускается, как и в истории
    if (!QID_RE.test(id) || !isObj(e) || !int(e.box, 0, 9) || !(e.due === null || num(e.due))) return;
    r[id] = { box: e.box, due: e.due }; if (num(e.set)) r[id].set = e.set; });
  return r;
}
function cleanBest(o) {
  if (o == null) return {};
  if (!isObj(o)) throw bad('best — объект');
  const r = {}; Object.keys(o).slice(0, 100).forEach((k) => { if (KEY_RE.test(k) && int(o[k], 0, 100)) r[k] = o[k]; }); return r;
}
// данные игры — как есть, но с ограничением размера; свои слова ученика — только по переключателю
function cleanGame(g, texts) {
  if (g == null) return null;
  if (!isObj(g)) throw bad('game — объект');
  const c = JSON.parse(JSON.stringify(g));
  if (!texts) delete c.words;
  if (JSON.stringify(c).length > LIMITS.game) throw bad('game слишком большая');
  return c;
}
const recKey = (h) => h.t + '|' + (h.id || h.q);
function mergeHistory(old, add) {
  const seen = new Set(old.map(recKey)), out = old.slice();
  add.forEach((h) => { const k = recKey(h); if (!seen.has(k)) { seen.add(k); out.push(h); } });
  out.sort((a, b) => a.t - b.t);
  return out.length > LIMITS.history ? out.slice(-LIMITS.history) : out;
}
// причина ошибки дописывается к уже отправленной записи — её берут из новой порции
function patchReasons(hist, add) {
  const by = new Map(add.filter((h) => h.reason).map((h) => [recKey(h), h.reason]));
  if (by.size) hist.forEach((h) => { const r = by.get(recKey(h)); if (r) h.reason = r; });
}
const publicView = (st) => ({ alias: st.alias, texts: st.texts, created: st.created, updated: st.updated,
  history: st.history, srs: st.srs, best: st.best, game: st.game });

function makeApp(storage, opts) {
  opts = opts || {}; const now = opts.now || (() => Date.now()); let pairTimes = [];
  async function load(id) { const st = await storage.get(keyOf(id)); if (!st) throw new HttpError(404, 'not_found', 'нет данных'); return st; }
  async function auth(header, kind) {
    const t = parseToken(header), st = await load(t.id);
    const h = hash(t.id, t.secret);
    const ok = kind === 'write' ? same(h, st.writeHash) : kind === 'read' ? same(h, st.readHash) : same(h, st.writeHash) || same(h, st.readHash);
    if (!ok) throw new HttpError(403, 'forbidden', 'ключ не подходит');
    return { id: t.id, st, asWriter: same(h, st.writeHash) };
  }
  const routes = {
    // ученик подключает взрослого: новые ключи записи и просмотра
    async pair(req) {
      // подключений не больше PAIR_PER_MIN в минуту на экземпляр функции: защита от засорения бакета
      const t = now(); pairTimes = pairTimes.filter((x) => t - x < 60000);
      if (pairTimes.length >= LIMITS.pairPerMin) throw new HttpError(429, 'too_often', 'слишком часто'); pairTimes.push(t);
      const b = req.body || {}, id = newId(), w = newSecret(), r = newSecret();
      const st = { v: 1, id, alias: cleanAlias(b.alias), texts: b.texts === true, writeHash: hash(id, w), readHash: hash(id, r),
        created: t, updated: t, lastSync: 0, history: [], srs: {}, best: {}, game: null };
      await storage.put(keyOf(id), st);
      return { status: 201, body: { id, write: id + '.' + w, read: id + '.' + r } };
    },
    // ученик отправляет новую порцию истории, свежие очередь, лучшие результаты и игру
    async sync(req) {
      const { id, st } = await auth(req.headers['x-bio-key'], 'write'), b = req.body || {}, t = now();
      if (t - (st.lastSync || 0) < LIMITS.minSyncMs) throw new HttpError(429, 'too_often', 'слишком часто');
      if (!Array.isArray(b.history || [])) throw bad('history — список');
      if ((b.history || []).length > LIMITS.history) throw bad('history слишком длинная');
      const all = (b.history || []).map(cleanRecord), add = all.filter(Boolean), skipped = all.length - add.length;
      if (b.alias != null) st.alias = cleanAlias(b.alias);
      if (typeof b.texts === 'boolean') st.texts = b.texts;
      st.history = mergeHistory(st.history, add); patchReasons(st.history, add);
      if (b.srs != null) st.srs = cleanSrs(b.srs);
      if (b.best != null) st.best = cleanBest(b.best);
      if (b.game !== undefined) st.game = cleanGame(b.game, st.texts);
      else if (!st.texts && st.game) delete st.game.words;   // переключатель выключили — тексты уходят сразу
      st.updated = t; st.lastSync = t;
      await storage.put(keyOf(id), st);
      return { status: 200, body: { ok: true, updated: t, lastT: st.history.length ? st.history[st.history.length - 1].t : 0, count: st.history.length, skipped } };
    },
    // взрослый смотрит снимок
    async view(req) { const { st } = await auth(req.headers['x-bio-key'], 'read'); return { status: 200, body: publicView(st) }; },
    // новый ключ просмотра: старая ссылка перестаёт работать. Может ученик (ключ записи) или взрослый (ключ просмотра)
    async rotate(req) {
      const { id, st } = await auth(req.headers['x-bio-key'], 'any'), r = newSecret();
      st.readHash = hash(id, r); await storage.put(keyOf(id), st);
      return { status: 200, body: { read: id + '.' + r } };
    },
    // ученик удаляет всё
    async student(req) { const { id } = await auth(req.headers['x-bio-key'], 'write'); await storage.del(keyOf(id)); return { status: 200, body: { ok: true } }; },
  };
  const METHOD = { pair: 'POST', sync: 'POST', view: 'GET', rotate: 'POST', student: 'DELETE' };
  // req = {method, action, headers (имена в нижнем регистре), body (уже разобранный объект)}
  return async function handle(req) {
    try {
      const fn = routes[req.action];
      if (!fn) throw new HttpError(404, 'no_route', 'нет такого запроса');
      if (req.method !== METHOD[req.action]) throw new HttpError(405, 'method', 'не тот метод');
      return await fn(req);
    } catch (e) {
      if (e instanceof HttpError) return { status: e.status, body: { error: e.code, message: e.message } };
      if (opts.log) opts.log(e);
      return { status: 500, body: { error: 'internal', message: 'ошибка сервера' } };
    }
  };
}
module.exports = { makeApp, LIMITS, HttpError, parseToken, cleanRecord, keyOf, ID_RE, SECRET_RE };

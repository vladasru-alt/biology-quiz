/* Облачная функция Yandex Cloud (среда nodejs22, точка входа index.handler): обвязка server/core.js.
   Вызывает её API Gateway по пути /v1/{action} (формат вызова 0.1): действие — в pathParams.action,
   ключ ученика или взрослого — в заголовке X-Bio-Key (Authorization шлюз функции не передаёт).
   Хранилище — закрытый бакет Object Storage; доступ по IAM-токену сервисного аккаунта функции
   (context.token.access_token, заголовок Authorization: Bearer), постоянных ключей нет.
   Переменные окружения: BUCKET — имя бакета. */
'use strict';
const { makeApp, LIMITS } = require('./core.js');

const STORAGE = 'https://storage.yandexcloud.net/';
function objectStorage(token) {
  const url = (k) => STORAGE + encodeURIComponent(process.env.BUCKET) + '/' + k.split('/').map(encodeURIComponent).join('/');
  const auth = { Authorization: 'Bearer ' + token };
  const check = async (r, what) => { if (!r.ok) throw new Error('хранилище: ' + what + ' ' + r.status + ' ' + (await r.text()).slice(0, 200)); };
  return {
    async get(k) { const r = await fetch(url(k), { headers: auth }); if (r.status === 404) return null; await check(r, 'GET'); return r.json(); },
    async put(k, v) { const r = await fetch(url(k), { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, auth), body: JSON.stringify(v) }); await check(r, 'PUT'); },
    async del(k) { const r = await fetch(url(k), { method: 'DELETE', headers: auth }); if (r.status !== 404) await check(r, 'DELETE'); },
  };
}
const reply = (status, body) => ({ statusCode: status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, body: JSON.stringify(body), isBase64Encoded: false });

module.exports.handler = async (event, context) => {
  const token = context && context.token && context.token.access_token;
  if (!token || !process.env.BUCKET) return reply(500, { error: 'config', message: 'функция не настроена' });
  let raw = event.body || '';
  if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
  if (raw.length > LIMITS.body) return reply(413, { error: 'too_large', message: 'слишком большой запрос' });
  let body = null;
  if (raw) { try { body = JSON.parse(raw); } catch (e) { return reply(400, { error: 'bad_json', message: 'тело запроса — не JSON' }); } }
  const headers = {}; Object.keys(event.headers || {}).forEach((k) => { headers[k.toLowerCase()] = event.headers[k]; });
  const action = (event.pathParams && event.pathParams.action) || (event.params && event.params.action) || String(event.url || event.path || '').split('?')[0].split('/').pop();
  const app = makeApp(objectStorage(token), { log: (e) => console.error(e && e.stack || e) });
  const res = await app({ method: event.httpMethod, action, headers, body });
  return reply(res.status, res.body);
};

/* Подсчёты по данным ученика — чистые функции: история ответов, очередь повторения и банк вопросов → цифры.
   Подключают тренажёр (index.html) и страница взрослого на другом устройстве: так цифры у них одни и те же,
   посчитанные одним кодом. Функции ничего не пишут и не читают из хранилища и со страницы: всё, что нужно,
   передаётся аргументами. «Сейчас» (now) — тоже аргумент, по умолчанию Date.now().

   Данные ученика u = {history, srs, best} — те же, что хранит тренажёр:
   - history: [{t, id, ch, correct, conf?, mode?, echo?, retry?, again?, reason?, pick?, pr?, s?}];
     mode: 'pre' — до чтения, 'review' — повторение, 'practice' — работа над ошибками, 'echo' — эхо занятия;
   - srs: {id: {box, due, set}} — очередь повторения, box 0–3, SRS_DONE — вопрос вышел из очереди;
   - best: {ключ раздела: лучший процент}.

   Подключение: <script src="stats.js"></script> после quiz-data.js; в Node — require('./stats.js'). */
(function (root) {
  'use strict';
  const DAY = 86400000, SRS_DAYS = [1, 3, 7, 21], SRS_DONE = SRS_DAYS.length;
  // срок повторения — календарный день, но не раньше чем через ночь после ответа
  const MIN_GAP = 8 * 3600000;
  const ECHO_N = 5, ECHO_FRESH = 3 * DAY, ECHO_TYPES = new Set(['single', 'twotier']);
  const NO_SCORE = new Set(['read', 'draw', 'part2']);
  const GOAL_STATE = { none: 'ещё не было', knew: 'было известно до занятия', fixing: 'закрепляется', work: 'есть ошибка в повторении', stable: 'устойчиво' };

  function dayStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  // не dayStart+DAY: в день перевода часов сутки длятся 23 или 25 часов
  function nextDayStart(t) { const d = new Date(t); d.setHours(24, 0, 0, 0); return d.getTime(); }
  // записи до появления set — прежнее правило: доступны с момента due
  function dueAt(e) { return e.set == null ? e.due : Math.max(dayStart(e.due), e.set + MIN_GAP); }
  function isDue(e, now) { return !!e && e.due != null && (now == null ? Date.now() : now) >= dueAt(e); }
  function fmtDay(t, now) {
    const n = now == null ? Date.now() : now, d = Math.round((dayStart(t) - dayStart(n)) / DAY);
    return d <= 0 ? 'сегодня' : d === 1 ? 'завтра' : new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  }
  // для ближайшего срока: «сегодня» без часа звучало бы как «уже можно»
  function fmtWhen(t, now) {
    const n = now == null ? Date.now() : now;
    return dayStart(t) <= dayStart(n) ? 'сегодня в ' + new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : fmtDay(t, n);
  }
  const noShuffle = (a) => a.slice();

  // bank = {QUIZ, TOPICS}: главы и темы с вопросами; у тем — шаги, цели goals и близнецы twins
  function make(bank) {
    const QUIZ = bank.QUIZ || {}, TOPICS = bank.TOPICS || {}, SEC = Object.assign({}, QUIZ, TOPICS);
    const qLookup = {}, idByText = {};
    Object.keys(SEC).forEach((ck) => SEC[ck].questions.forEach((raw) => { qLookup[raw.id] = { ch: ck, raw }; idByText[raw.q] = raw.id; }));
    // близнецы занятия: в справочнике есть, в «освоено N из M» не входят
    Object.keys(TOPICS).forEach((ck) => (TOPICS[ck].twins || []).forEach((raw) => { qLookup[raw.id] = { ch: ck, raw, twin: true }; idByText[raw.q] = raw.id; }));
    const isTask = (raw) => NO_SCORE.has(raw.type);
    // в освоение идут вопросы после чтения; вопросы до чтения (pre) и шаги занятия — нет
    const counted = (raw) => !raw.pre && !isTask(raw);
    const isTwin = (id) => !!(qLookup[id] || {}).twin;

    // последний ответ по вопросу: без повторов в сессии и без ответов до чтения
    function latestByQ(u) {
      const m = {}; u.history.forEach((h) => { if (h.id && !h.retry && h.mode !== 'pre' && (!m[h.id] || h.t >= m[h.id].t)) m[h.id] = h; }); return m;
    }
    // освоен: последний ответ верен, не угадан, и вопрос не ждёт первого повторения после ошибки
    function masteredBy(u, h) { const e = u.srs[h.id]; return h.correct && h.conf !== 'guess' && !(e && e.box === 0); }
    function srsPending(u) { return Object.keys(u.srs).filter((id) => qLookup[id] && u.srs[id].box < SRS_DONE); }
    function srsDue(u, now) { return srsPending(u).filter((id) => isDue(u.srs[id], now)); }
    function srsNextDate(u, now) {
      const ds = srsPending(u).filter((id) => !isDue(u.srs[id], now)).map((id) => dueAt(u.srs[id])).filter(Number.isFinite);
      return ds.length ? Math.min(...ds) : null;
    }
    function currentMistakes(u) { return srsPending(u).map((id) => ({ id, ch: qLookup[id].ch })); }
    // точность — по первым попыткам, без повторения (там только трудные вопросы) и без вопросов до чтения
    function accuracy(u) {
      const f = u.history.filter((h) => !h.retry && h.mode !== 'review' && h.mode !== 'pre');
      return { n: f.length, ok: f.filter((h) => h.correct).length, pct: f.length ? Math.round(f.filter((h) => h.correct).length / f.length * 100) : 0 };
    }
    // освоение раздела: сколько вопросов в зачёт, сколько отвечено и сколько освоено
    function sectionProgress(u, key, latest) {
      const sec = SEC[key]; if (!sec) return null;
      const L = latest || latestByQ(u), qs = sec.questions.filter(counted);
      let attempted = 0, mastered = 0;
      qs.forEach((raw) => { const h = L[raw.id]; if (h) { attempted++; if (masteredBy(u, h)) mastered++; } });
      return { key, title: sec.title, total: qs.length, attempted, mastered, tasks: sec.questions.filter((r) => r.type === 'draw' || r.type === 'part2').length };
    }
    function chapterStats(u) {
      const latest = latestByQ(u);
      return Object.keys(QUIZ).map((ck) => {
        const p = sectionProgress(u, ck, latest);
        return { chapter: ck, title: p.title, attempted: p.attempted, mastered: p.mastered, total: p.total, mastery: p.attempted ? Math.round(p.mastered / p.attempted * 100) : null };
      });
    }

    // ---- занятие по теме ----
    // начало занятия — первый ответ в нём после чтения: ответы до чтения идут с mode 'pre'
    function lessonStart(u, key) { const h = u.history.find((x) => x.ch === key && !x.mode && !x.retry); return h ? h.t : null; }
    // вопросы занятия, на которые ученик ещё не отвечал, у пройденного занятия — «Новое в занятии»
    function newInfo(u, key) {
      const t = TOPICS[key]; if (!t || !u.best || u.best[key] == null) return null;
      const seen = new Set(u.history.filter((h) => h.ch === key && !h.retry).map((h) => h.id));
      const ids = t.questions.filter((r) => counted(r) && !seen.has(r.id)).map((r) => r.id);
      return ids.length ? { key, ids } : null;
    }
    // Эхо занятия через 7 и 21 день. Кандидаты — вопросы с одним ответом или с обоснованием, на которые первый
    // ответ был верным и не угаданным, которых нет в очереди и которые не встречались три дня. Сначала — близнецы
    // целей, по которым в занятии был верный ответ, по одному на цель; затем вопросы занятия. Своих ответов
    // не больше трёх, вопрос по картинке — не больше одного. shuffle — перемешивание (у страницы взрослого не нужно)
    function echoInfo(u, key, now, shuffle) {
      const t = TOPICS[key]; if (!t) return null; now = now == null ? Date.now() : now; shuffle = shuffle || noShuffle;
      const hist = u.history.filter((h) => h.ch === key);
      const L = (hist.find((h) => !h.mode && !h.retry) || {}).t; if (!L) return null;
      const done = {}; hist.forEach((h) => { if (h.mode === 'echo' && (h.echo === 'd7' || h.echo === 'd21')) done[h.echo] = Math.max(done[h.echo] || 0, h.t); });
      const today = dayStart(now), age = Math.round((today - dayStart(L)) / DAY);
      const d21at = Math.max(dayStart(L) + 21 * DAY, done.d7 ? dayStart(done.d7) + 7 * DAY : 0);
      let which = null;
      if (!done.d21 && today >= d21at) which = 'd21';
      else if (!done.d7 && !done.d21 && age >= 7) which = 'd7';
      const first = {}, seen = {}; hist.forEach((h) => { if (!h.mode && !h.retry && !(h.id in first)) first[h.id] = h; seen[h.id] = Math.max(seen[h.id] || 0, h.t); });
      const held = t.questions.filter((r) => counted(r) && ECHO_TYPES.has(r.type || 'single')).filter((r) => {
        const h = first[r.id], e = u.srs[r.id]; return h && h.correct && h.conf !== 'guess' && !(e && e.box < SRS_DONE); });
      const cand = held.filter((r) => now - seen[r.id] >= ECHO_FRESH);
      const out = []; let figs = 0, recs = 0;
      const can = (r, strict) => !out.includes(r) && !(r.fig && figs) && !(strict && r.recall && recs >= 3);
      const add = (r) => { if (r.fig) figs++; if (r.recall) recs++; out.push(r); };
      const goalsHeld = new Set(held.map((r) => r.goal).filter(Boolean)), usedEcho = new Set(hist.filter((h) => h.mode === 'echo').map((h) => h.id));
      const byGoal = {};
      shuffle((t.twins || []).filter((r) => goalsHeld.has(r.goal) && ECHO_TYPES.has(r.type || 'single') && !usedEcho.has(r.id) && !(seen[r.id] && now - seen[r.id] < ECHO_FRESH)))
        .sort((x, y) => (seen[x.id] ? 1 : 0) - (seen[y.id] ? 1 : 0)).forEach((r) => { (byGoal[r.goal] = byGoal[r.goal] || []).push(r); });
      for (let more = true; more && out.length < ECHO_N;) {
        more = false;
        shuffle(Object.keys(byGoal)).forEach((g) => { if (out.length >= ECHO_N) return; const r = byGoal[g].find((x) => can(x, true)); if (r) { add(r); byGoal[g] = byGoal[g].filter((x) => x !== r); more = true; } });
      }
      const pri = (r) => (r.recall ? 0 : r.misconception ? 1 : 2);
      const fill = (pool, n, strict) => { shuffle(pool).sort((x, y) => pri(x) - pri(y)).forEach((r) => { if (n <= 0 || !can(r, strict)) return; add(r); n--; }); };
      if (which === 'd21') {
        // через три недели: до трёх вопросов занятия, выдержавших неделю, остальные места — тем, кого не спрашивали
        const e7 = hist.filter((h) => h.mode === 'echo' && h.echo === 'd7' && !h.retry), asked7 = new Set(e7.map((h) => h.id));
        const ok7 = new Set(e7.filter((h) => h.correct && h.conf !== 'guess').map((h) => h.id));
        fill(cand.filter((r) => ok7.has(r.id)), Math.min(3, ECHO_N - out.length), true);
        fill(cand.filter((r) => !asked7.has(r.id)), ECHO_N - out.length, true);
      }
      fill(cand, ECHO_N - out.length, true);
      fill(cand, ECHO_N - out.length, false);
      // вопросы со своим ответом чередуются с остальными
      const R = out.filter((r) => r.recall), N = out.filter((r) => !r.recall), ids = [];
      while (R.length || N.length) { if (R.length) ids.push(R.shift().id); if (N.length) ids.push(N.shift().id); }
      const nextAt = which ? null : !done.d7 && !done.d21 ? dayStart(L) + 7 * DAY : !done.d21 ? d21at : null;
      // срок подошёл, но все вопросы недавно встречались: когда пауза наберётся хотя бы у одного
      const soon = which && !ids.length && held.length ? Math.min(...held.map((r) => seen[r.id] + ECHO_FRESH)) : null;
      // результат эха — что удержалось после паузы: верно и не угадано
      const score = {}; ['d7', 'd21'].forEach((w) => { const a = hist.filter((h) => h.mode === 'echo' && h.echo === w && !h.retry);
        if (a.length) score[w] = { ok: a.filter((h) => h.correct && h.conf !== 'guess').length, n: a.length }; });
      return { key, L, done, which: ids.length ? which : null, ids, nextAt, soon, score };
    }
    // строка об эхе на карточке темы. snoozed — ученик отложил эхо до завтра
    function echoLine(u, key, now, snoozed) {
      const ei = echoInfo(u, key, now); if (!ei) return '';
      const p = [], s = ei.score;
      if (s.d7) p.push('через неделю удержалось ' + s.d7.ok + ' из ' + s.d7.n);
      if (s.d21) p.push('через три недели — ' + s.d21.ok + ' из ' + s.d21.n);
      if (ei.which) p.push(snoozed ? 'отложено до завтра' : 'можно пройти сейчас');
      else if (ei.soon) p.push('будет ' + fmtDay(ei.soon, now) + ' — вопросы занятия недавно встречались');
      else if (ei.nextAt) p.push((p.length ? 'следующее — ' : '') + fmtDay(ei.nextAt, now));
      return p.length ? 'Проверка через паузу: ' + p.join(' · ') : '';
    }
    // Состояния учебных целей: «было известно до занятия» — верно до чтения и сразу после; «закрепляется» — верно
    // после занятия, паузы ещё не было; «устойчиво» — через неделю и позже верно и без «Угадываю» решён близнец цели,
    // последний ответ по цели верный и ошибок цели в очереди нет; «есть ошибка в повторении»
    function goalStates(u, key) {
      const t = TOPICS[key]; if (!t || !Array.isArray(t.goals)) return null;
      const L = lessonStart(u, key), hist = u.history.filter((h) => h.ch === key);
      const goalOf = (id) => { const m = qLookup[id]; return m && m.raw.goal; };
      const rate = (a) => (a.length ? { ok: a.filter((h) => h.correct && h.conf !== 'guess').length, n: a.length } : null);
      return t.goals.map((g) => {
        const H = hist.filter((h) => goalOf(h.id) === g.id), pre = H.filter((h) => h.mode === 'pre');
        const first = {}; H.forEach((h) => { if (!h.mode && !h.retry && !isTwin(h.id) && !(h.id in first)) first[h.id] = h; });
        const after = Object.values(first), main = H.filter((h) => !h.retry && h.mode !== 'pre' && h.mode !== 'practice');
        const echo = (w) => H.filter((h) => h.mode === 'echo' && h.echo === w && !h.retry);
        const ids = [...new Set(main.map((h) => h.id))], inQueue = ids.some((id) => { const e = u.srs[id]; return !!e && e.box === 0; });
        const twinLate = main.filter((h) => isTwin(h.id) && L && h.t - L >= 6 * DAY), last = main[main.length - 1];
        const state = !main.length ? 'none' : inQueue ? 'work' : twinLate.some((h) => h.correct && h.conf !== 'guess') && last.correct ? 'stable'
          : pre.length && pre.every((h) => h.correct) && after.length && after.every((h) => h.correct && h.conf !== 'guess') ? 'knew' : 'fixing';
        return { goal: g, state, label: GOAL_STATE[state], pre: rate(pre), after: rate(after), d7: rate(echo('d7')), d21: rate(echo('d21')), twins: rate(twinLate) };
      });
    }
    function goalLine(u, key) {
      const gs = goalStates(u, key); if (!gs || !gs.some((g) => g.state !== 'none')) return '';
      return 'Цели: устойчиво ' + gs.filter((g) => g.state === 'stable').length + ' из ' + gs.length;
    }
    // факты занятия для взрослого: калибровка уверенности, выбранные заблуждения, время занятия
    function lessonFacts(u, key) {
      const hist = u.history.filter((x) => x.ch === key), ans = hist.filter((x) => !x.retry && x.mode !== 'pre' && x.mode !== 'practice');
      const calibration = [['sure', 'Знаю'], ['unsure', 'Сомневаюсь'], ['guess', 'Угадываю']].map(([k, label]) => {
        const a = ans.filter((x) => x.conf === k); return { conf: k, label, n: a.length, ok: a.filter((x) => x.correct).length }; }).filter((c) => c.n);
      const wrongMyth = ans.filter((x) => { const raw = (qLookup[x.id] || {}).raw;
        return raw && !x.correct && ((x.pick != null && (raw.whyWrong || {})[x.pick]) || (x.pr != null && (raw.whyWrongReason || {})[x.pr])); });
      const fixedLater = wrongMyth.filter((w) => ans.some((x) => x.id === w.id && x.t > w.t && x.correct)).length;
      const L = lessonStart(u, key), day = hist.filter((x) => (x.mode === 'pre' || (!x.mode && !isTwin(x.id))) && L && Math.abs(x.t - L) < 6 * 3600000);
      const minutes = day.length > 1 ? Math.round((Math.max(...day.map((x) => x.t)) - Math.min(...day.map((x) => x.t))) / 60000) : null;
      return { calibration, myths: wrongMyth.length, mythsFixed: fixedLater, minutes };
    }

    return { SEC, qLookup, idByText, counted, isTask, isTwin, latestByQ, masteredBy, srsPending, srsDue, srsNextDate, currentMistakes,
      accuracy, sectionProgress, chapterStats, lessonStart, newInfo, echoInfo, echoLine, goalStates, goalLine, lessonFacts };
  }

  const api = { DAY, SRS_DAYS, SRS_DONE, MIN_GAP, ECHO_N, ECHO_FRESH, ECHO_TYPES, NO_SCORE, GOAL_STATE, dayStart, nextDayStart, dueAt, isDue, fmtDay, fmtWhen, make };
  root.BioStats = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

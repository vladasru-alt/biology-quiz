// Вега и Фосфор. Точка привязки спрайта — середина между ступнями.
(() => {
  'use strict';

  const palette = {
    '#': '#140e21', z: '#30243d', Z: '#553f55', v: '#866578',
    // Медь, кожа и золото
    b: '#522139', r: '#8e3138', h: '#c94b30', o: '#f87b3b', a: '#ffbb61',
    P: '#ce6960', p: '#f9a077', s: '#ffd195', S: '#ffe5ba', w: '#fff9dd',
    B: '#6b382e', R: '#b96435', D: '#dc8a36', G: '#ffce58', Y: '#fff49c',
    // Плащ и шарф
    c: '#123052', t: '#125669', T: '#148780', u: '#3bdbb8', U: '#acffdf',
    m: '#711738', f: '#bd214b', F: '#fd4660', H: '#ff886f',
    // Фосфор
    n: '#211e39', i: '#38385f', I: '#656398', L: '#9992cb',
    e: '#64d784', E: '#d0ff62'
  };

  // Соседние пиксели одного цвета рисуем за один вызов.
  function sprite(rows) {
    const spans = [];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const key = row[x], left = x++;
        while (row[x] === key) x++;
        if (key !== '.') spans.push([palette[key], left, y, x - left]);
      }
    });
    return (ctx, x, y) => {
      for (const [color, dx, dy, width] of spans) {
        ctx.fillStyle = color;
        ctx.fillRect(x + dx, y + dy, width, 1);
      }
    };
  }

  function shadow(ctx, x, y, radius) {
    ctx.save();
    ctx.translate(x, y - 1);
    ctx.scale(radius, radius * 0.29);
    const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fade.addColorStop(0, '#07051dd9');
    fade.addColorStop(0.65, '#07051d8c');
    fade.addColorStop(1, '#07051d00');
    ctx.fillStyle = fade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  const fringe = sprite([
    '.........#######........',
    '......###haohohh##......',
    '.....#haaoohoooohh#.....',
    '....#oaoooooohooohh#....',
    '...#oaooohoooohrohhh#...',
    '..#oaooohhooooohrohhh#..',
    '..#oaoohhhoooaaohrroh#..',
    '.#oohoohrohhooaoohrohh#.',
    '.#aohhhrrohhoohooohroh#.',
    '.#ohrhhrohrhooohpphhrh#.',
    '.#ohhrrohrpphhppssprrh#.',
    '.#ohrrhrrpsssppSSSsprh#.',
    '.#hrhhrpsSSSSSSSSSSprr#.',
    '.#hrhrpsSSSSSSSSSSSspr#.',
    '.#hrhrpsSSSSSSSSSSSspr#.',
    '.#rhhrpsSSSSSSSSSSSspr#.',
    '.#rhhrrPppSSSSSSppPrrh#.',
    '.#rohhrbsSSSbbSSSsbrhh#.',
    '.#rhhhrbbpsSSSSspbbrho#.',
    '#rohhrbrbbppssppbrbrroh#',
    '#rohrbrhrbbbbbbbrhrbrhh#',
    '#hhrb.hr#......#rh.brrh#',
    '#rrb..b#........#b..brr#',
    '.##..................##.'
  ]);
  const profile = sprite([
    '.........#######........',
    '.......##hoohooh##......',
    '.....##haaooohhohh##....',
    '....#haohoooooooohhh#...',
    '...#oaohhhooohoooohhh#..',
    '..#oaohhhooooohhooohhh#.',
    '..#oohhhoooaaoohroohro#.',
    '.#oohhrooooaohoohrohhh#.',
    '.#aohhroooohhrohhrphrh#.',
    '.#ohhrrhoohhrrhrrpsphr#.',
    '.#ohrhrhhhrhhrhhpsSspr#.',
    '.#hrrhrhhrrohrhpsSSSs#..',
    '.#hrrhrhhrrohrpsSSSSs#..',
    '.#rrhhhrhrrhrpsSSSSSs#..',
    '.#rhhohrhrbrpsSSSSSSSs#.',
    '.#rohhrhhrbppsSSSSSSs#..',
    '.#rohhrohrbrpppSSSSSs#..',
    '.#hhrrhohhbrbsSSSSSbb#..',
    '.#hrhrrohhrbbpsSSSSp#...',
    '#rohrbrrohrbbbpSSpp#....',
    '#rohbrhrhhrb..####......',
    '#rrbrhhhrbb#............',
    '#brhrhrbb##.............',
    '.##rrbb##...............'
  ]);
  const back = sprite([
    '.........#######........',
    '......###haooooh##......',
    '.....#oaaooohohohh#.....',
    '....#oaooooohhooohh#....',
    '...#oaooohooohhooohh#...',
    '..#oaaooohhooohhooohh#..',
    '..#oaohoohhoooohhoohh#..',
    '.#oohhoohrohooohhhoorh#.',
    '.#aohhoohrhooohhrohorh#.',
    '.#oohhohrhhoohhrrohrhh#.',
    '.#ohrhohrhhoohrrhohrhh#.',
    '.#ohrrhhhrohhrhhoohrrh#.',
    '.#hrhrrhhhrhhhrhhhrhrr#.',
    '.#hrhrbbbhrhrhrbbrhhrh#.',
    '.#hhrbrrrbbbbbbrrrbrhh#.',
    '.#rrrhrroohrrhoohhrbrh#.',
    '.#rhrrhoohhhhoohhrrhrh#.',
    '.#rohroohroohhohhrhroh#.',
    '.#rohrohhrhohrhhrhrroh#.',
    '#rohrhhrbrhhhrhrbrhrrhh#',
    '#rhhrhrbrhhrhrhhrbrhrhh#',
    '#hrrbrrbrhrhrbrrrbrbrrh#',
    '#rrbrbbrrbrrrbbrrbbbbrb#',
    '.##b#...bbrb#..bb#..###.'
  ]);
  const eye = sprite(['###', '#w#', '#t#', '.u.']);
  const closed = sprite(['###']);
  const star = sprite([
    '...D...', '...Y...', '..GYG..', 'DGYwYGD', '..GYG..', '...Y...', '...D...'
  ]);
  const cape = sprite([
    '.......##########.......',
    '.....##uTTTTTTTTu##.....',
    '....#uTTccttttccTTu#....',
    '....#TTtccttttcccTT#....',
    '...#uTtccttttttcccTu#...',
    '...#TttccttTTttcccTT#...',
    '..#uTttctttTTtttcccTu#..',
    '..#TttccttTTTTttcccTT#..',
    '.#uTtcccttTTTTttccccTu#.',
    '.#TttcctttTTTTtttcccTT#.',
    '.#TttcctttTTTTtttccccT#.',
    '#uTtcctttTTttTTtttcccTu#',
    '#TttccttTttttttTtttcccT#',
    '#uTttttttttttttttttttTu#',
    '.#GuTTtttttTTtttttTTuG#.',
    '..##DGuTTTTTTTTTTTuGD##.',
    '....##DGuuuuuuuuGD##....',
    '......############......'
  ]);
  const coat = sprite([
    '.....#tttSSSttt#.....',
    '...##TTttSwsTttt##...',
    '..#uTtRttswsttttTu#..',
    '..#TTtcRRTGtTTtcTT#..',
    '..#TtccctRRtTTtcct#..',
    '.#uTtc#tTtDRRtt#cTu#.',
    '.#TTtc#tTTGttRR#cTT#.',
    '.#Guu#cDDDDDDDDc#uuG#',
    '..#sp#ttTcGGcttc#ps#.',
    '..#pp#tTTcGGcttt#pp#.',
    '...##tTTccGGccttt##..',
    '....#TttcSwSSsctt#...',
    '...#uuGDSwSSSsDGuu#..',
    '...#cDSSwSSSSSssDc#..',
    '....##############...'
  ]);
  const beltBag = sprite([
    '.######.', '#DRRRRR#', '#RooDRB#', '#BRGYBB#', '#RRDDBB#', '#BRRRBB#', '.######.'
  ]);
  const sideCoat = sprite([
    '.......########...',
    '.....##TTuTTTt#...',
    '....#TTtttTTTcs#..',
    '...#TTtcRRRttcs#..',
    '..#uTtcRBcRuTct#..',
    '..#TTtRBcTTTuct#..',
    '.#uTtRBctTTTtcG#..',
    '.#TttBccTuutccD#..',
    '.#TttcctTuGDctt#..',
    '#uTttccGuuG#tttt#.',
    '#Tttccc#psp#tTtc#.',
    '#Tttcccc#p#tttcc#.',
    '#uTTttccccccuuGDs#',
    '.#GuTttttuuGDSSSs#',
    '..##DGGGGD#######.',
    '....######........'
  ]);
  const scarf = sprite([
    '.###.........##.',
    '#HFf#########Ff#',
    '#fFFFHHFFFFFffm#',
    '#mfmmffffffmmfm#',
    '.#ffmffGYGmmfm#.',
    '..###mmGDG####..',
    '.....#####......'
  ]);
  const sideScarf = sprite([
    '.###......###..',
    '#HFf######FHf#.',
    '#fFFFFHHFFFff#.',
    '#mffmmmfffmfm#.',
    '.#fmfffmmmGY#..',
    '..##########...'
  ]);
  const scarfEnd = sprite([
    '......#####.', '...###FFFf#.', '.##HFFfmm#..', '#ffmm###....', '.####.......'
  ]);
  const boot = sprite([
    '.#sP#.', '.#sp#.', '#DDDG#', '#zZzz#', '#zZzz#', '#zZZz#', '#ZvzZ#', '######'
  ]);
  const sideBoot = sprite([
    '#sPp#..', '#sPp#..', '#spp#..', '#DGD#..', '#zZz#..', '#zZz#..', '#zZzz#.', '#ZvvzZ#', '#######'
  ]);

  function vega(ctx, x, y, time, walking, dir) {
    const side = dir === 'right' || dir === 'left';
    const away = dir === 'back';
    const step = walking ? Math.sin(time * 12) : 0;
    const bob = walking ? Math.round(1.5 * Math.abs(step)) : Math.round(0.61 * Math.sin(time * 2.5));
    const blink = time % 4.1 > 3.95;
    const faceY = -42 - bob;
    const bodyY = -23 - Math.max(bob, 0);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (dir === 'left') ctx.scale(-1, 1);
    shadow(ctx, 0, 0, 15);
    if (side) {
      const stride = Math.round(step * 4);
      sideBoot(ctx, -4 - stride, -9 - Math.max(0, Math.round(2 * step)));
      sideBoot(ctx, -3 + stride, -9 + Math.min(0, Math.round(2 * step)));
      scarfEnd(ctx, -14, bodyY + Math.round(Math.sin(time * 6)));
      sideCoat(ctx, -10, bodyY);
      beltBag(ctx, -9, bodyY + 7);
      sideScarf(ctx, -5, bodyY - 1);
      profile(ctx, -12, faceY);
      star(ctx, -8, faceY + 7);
      if (blink) closed(ctx, 5, faceY + 14);
      else eye(ctx, 5, faceY + 12);
    } else {
      boot(ctx, -7, -8 - Math.max(0, Math.round(3 * step)));
      boot(ctx, 1, -8 + Math.min(0, Math.round(3 * step)));
      cape(ctx, -12, bodyY - 1);
      if (away) {
        scarf(ctx, -8, bodyY - 1);
        back(ctx, -12, faceY);
        star(ctx, -3, bodyY + 5);
      } else {
        coat(ctx, -11, bodyY + 1);
        beltBag(ctx, 3, bodyY + 8);
        scarf(ctx, -8, bodyY - 1);
        fringe(ctx, -12, faceY);
        star(ctx, -10, faceY + 6);
        for (const dx of [-5, 2]) {
          if (blink) closed(ctx, dx, faceY + 14);
          else eye(ctx, dx, faceY + 12);
        }
      }
    }
    ctx.restore();
  }

  const catHead = sprite([
    '.#..........#.',
    '.##........##.',
    '.#I#......#I#.',
    '.#iP######Pi#.',
    '.#ifnIiiiinm#.',
    '.#ininnnnnin#.',
    '#Iinnnnnnnnni#',
    '#innnnnnnnnnn#',
    '#innnnnnnnnnn#',
    '#nnnnnnnnnnnn#',
    '.#nnnnffnnnn#.',
    '..##niiinn##..',
    '....######....'
  ]);
  const catBack = sprite([
    '.#..........#.',
    '.##........##.',
    '.#I#......#I#.',
    '.#iI######Ii#.',
    '.#iiniIiiini#.',
    '.#ininnnnnin#.',
    '#Iinnnnnnnnni#',
    '#innnnnnnnnnn#',
    '#innnnnnnnnnn#',
    '#nnnnnnnnnnnn#',
    '.#nnnnnnnnnn#.',
    '..##nnnnnn##..',
    '....######....'
  ]);
  const catSide = sprite([
    '.#......#..',
    '.##....##..',
    '.#I#..#i#..',
    '.#iP##ii#..',
    '.#ifnIiin#.',
    '#Iinnnnnn#.',
    '#innnnnnn#.',
    '#innnnnnn#.',
    '#nnnnnnnnn#',
    '.#nnnnnnnf#',
    '..#nnnnii#.',
    '...######..'
  ]);
  const catBody = sprite([
    '..#######..', '.#iiiiinn#.', '#innnnnnnn#', '#innnnnnnn#',
    '#innnnnnnn#', '#nnnnnnnnn#', '.#########.'
  ]);
  const collar = sprite(['#DDGGGDD#', '.##GYG##.', '...#D#...']);
  const paw = sprite(['#in#', '#nn#', '#ii#', '####']);
  const catEye = sprite(['YEe', 'E#E', '.e.']);
  const catBlink = sprite(['ee.']);

  function catGaze(ctx, x, y, blink) {
    if (blink) return catBlink(ctx, x, y + 1);
    const cx = x + 1.5, cy = y + 1.5;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 4);
    glow.addColorStop(0, '#baff5380');
    glow.addColorStop(1, '#aaff4400');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 3, y - 3, 9, 9);
    catEye(ctx, x, y);
  }

  function tail(ctx, x, y, time, side) {
    const swing = Math.sin(time * 3.2);
    const length = side ? 8 : 10;
    // У основания хвост почти неподвижен, кончик запаздывает при взмахе.
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const dx = Math.round(x - Math.sin(Math.PI * t * 0.72) * 5 - t * t * swing * 3);
        const dy = Math.round(y - t * (side ? 9 : 7) + Math.sin(t * Math.PI) * 2);
        ctx.fillStyle = j === 0 ? palette['#'] : t > 0.77 ? palette.I : palette.i;
        ctx.fillRect(dx + j, dy + j, 4 - j * 2, 4 - j * 2);
      }
    }
  }

  function cat(ctx, x, y, time, walking, dir) {
    const side = dir === 'left' || dir === 'right';
    const away = dir === 'back';
    const step = walking ? Math.sin(time * 16) : 0;
    const bob = walking ? Math.round(Math.abs(step)) : Math.round(Math.sin(time * 2.7) * 0.59);
    const blink = time % 3.2 > 3.03;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (dir === 'left') ctx.scale(-1, 1);
    shadow(ctx, 0, 0, 11);
    if (side) {
      const stride = Math.round(2 * step);
      tail(ctx, -9, -9, time, true);
      paw(ctx, -7 - stride, -4 - Math.max(0, Math.round(2 * step)));
      paw(ctx, 2 + stride, -4 + Math.min(0, Math.round(2 * step)));
      catBody(ctx, -8, -10);
      collar(ctx, -2, -8);
      catSide(ctx, -1, -18 - bob);
      catGaze(ctx, 5, -12 - bob, blink);
    } else {
      tail(ctx, -7, -6, time, false);
      paw(ctx, -4, -4 - Math.max(0, Math.round(2 * step)));
      paw(ctx, 1, -4 + Math.min(0, Math.round(2 * step)));
      catBody(ctx, -5, -10);
      collar(ctx, -4, -7);
      if (away) catBack(ctx, -7, -19 - bob);
      else {
        catHead(ctx, -7, -19 - bob);
        catGaze(ctx, -5, -12 - bob, blink);
        catGaze(ctx, 2, -12 - bob, blink);
      }
    }
    ctx.restore();
  }

  window.Actors = {vega, cat};
})();

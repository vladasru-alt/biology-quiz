// Рисунки для лаборатории. Каждая схема автономна, даже если открыть две рядом.
(() => {
  'use strict';
  let serial = 0;
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const gradient = (id, ...colors) => `<linearGradient id="@${id}">${colors.map((c, i) =>
    `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const metal = gradient('brass', '#6d372d', '#ffc569', '#fff2b5', '#d99448', '#7b4331', '#e9ac56')
    + gradient('steel', '#2d3649', '#7292a3', '#344960', '#182339', '#48697a')
    + gradient('glass', '#2a4c68', '#578599', '#2c4360', '#192d46', '#47748b');
  const halo = (x, y, rx, ry, color) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" mask="url(#@light)"/>`;
  const star = (x, y, size = 1) =>
    `<path transform="translate(${x},${y}) scale(${size})" d="M0-6 1.5-1.5 5 0 1.5 1.5 0 6-1.5 1.5-5 0-1.5-1.5Z" fill="#ffdd96"/>`;
  const foot = (x, y, w, h = 8) =>
    `<g transform="translate(${x},${y})">
      <rect width="${w}" height="${h}" rx="2" fill="#7a4031" stroke="#1d1324" stroke-width="1.6"/>
      <rect width="${w}" height="${h-3}" rx="1" fill="#cd7f42"/>
      <path d="M2 1H${w-2}" stroke="#ffde8e"/>
      <path d="M4 1v${h-2}M${w-4} 1v${h-2}" stroke="#f7bc6d" stroke-width="3"/>
    </g>`;
  const caption = (x, text, y = 130, color = '#fff1ce') =>
    `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="14" font-weight="bold"
      text-anchor="middle" fill="${color}">${text}</text>`;
  function picture(alt, defs, art) {
    const prefix = 'labArt' + ++serial + '-';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 136" role="img" aria-label="${alt}"
      focusable="false" style="display:block;width:100%;height:auto" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <radialGradient id="@fade"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
        <mask id="@light" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#@fade)"/></mask>
        ${defs}
      </defs>${art}
    </svg>`.replaceAll('@', prefix);
  }

  function tube(x, type) {
    const [glow, surface] = {
      blue: ['#314ab4', '#699cff'], milk: ['#6a928e', '#fffce1'], amber: ['#bc6028', '#ffed98']
    }[type];
    return `<g transform="translate(${x},0)">
      ${halo(0, 65, 50, 53, glow)}
      <path d="M-18 14V79a18 18 0 0 0 36 0V14Z" fill="url(#@glass)" stroke="#b4e6f3" stroke-width="1.6"/>
      <path d="M-15 42V79a15 15 0 0 0 30 0V42Z" fill="url(#@${type})"/>
      <ellipse cy="42" rx="15" ry="3" fill="${surface}"/>
      <path d="M-12 21v8m0 5v34m0 6v6M13 46V78" stroke="#fff" opacity=".5" stroke-width="2.5"/>
      <path d="M-8 89q8 5 15 0" stroke="${surface}" fill="none" stroke-width="2" opacity=".7"/>
      <path d="M11 26h7m-5 5h5m-7 5h7m-5 5h5" stroke="#d7eeec"/>
      <rect x="-22" y="8" width="44" height="9" rx="4" fill="url(#@glass)" stroke="#b4efff" stroke-width="1.7"/>
      <ellipse cy="10" rx="19" ry="2.5" fill="#1b2c49" stroke="#8bc7d7"/>
    </g>`;
  }

  function tubes(temp, result) {
    const warm = temp === 'warm';
    const type = !result ? 'milk' : warm ? 'amber' : 'blue';
    const state = !result ? 'молочно-белая' : warm ? 'янтарная' : 'синяя';
    const defs = metal + gradient('blue', '#172ca1', '#3461e3', '#2430a2', '#121964')
      + gradient('milk', '#a0bbc4', '#fff9e5', '#d9e3dd', '#9daec0')
      + gradient('amber', '#af5316', '#ffcc4a', '#f59326', '#9c4514');
    const bars = [19, 311].map(x => `<g transform="translate(${x},0)">
      <rect x="-4" y="45" width="8" height="57" fill="url(#@brass)"/>
      <path d="M0 29l6 9-6 8-6-8Z" fill="url(#@brass)" stroke="#ebac58"/>
      <rect x="-7" y="94" width="14" height="8" fill="url(#@steel)" stroke="#bb8953"/>
    </g>`).join('');
    const frost = x => `<g transform="translate(${x},79)" fill="none" stroke="#9fe9ff" stroke-width="1.5">
      ${repeat(6, i => `<path transform="rotate(${60*i})" d="M0 0v-10m-3 1 3 3 3-3"/>`)}
    </g>`;
    const heat = !temp ? '' : temp === 'ice' ? frost(196) : `<g transform="translate(189,77)" stroke="${warm ? '#ffd57a' : '#ff8155'}" fill="none" stroke-width="2">
      ${repeat(3, i => `<path d="M${6*i} 10q3-4 0-8t0-8"/>`)}
    </g>`;
    return picture(`Проба на льду синяя, с амилазой ${state}, без фермента синяя.`, defs,
      bars + foot(13, 50, 304) + tube(58, 'blue') + tube(165, type) + tube(272, 'blue')
      + frost(90) + heat + star(122, 26, .75) + star(235, 82, .7) + foot(8, 101, 314, 10)
      + caption(58, 'На льду') + caption(165, 'С амилазой', 130, '#ffdb88') + caption(272, 'Без фермента'));
  }

  // Без анимации пузырьки всё равно различимы на разных высотах.
  function bubbles() {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return repeat(15, i => {
      const x = 132 + (i * 17 % 47);
      const start = 85 + (i % 3) * 5;
      const y = 60 + (i * 13 % 28);
      const r = 1.5 + (i % 4) * .7;
      const dur = 1.3 + .15 * (i % 6);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#9affe5" fill-opacity=".38" stroke="#ebfffb">
        ${still ? '' : `<animate attributeName="cy" from="${start}" to="59" begin="-${dur * i / 15}s" dur="${dur}s" repeatCount="indefinite"/>`}
      </circle>`;
    });
  }

  function gas(sample, phase) {
    const raw = sample === 'raw';
    const preview = phase === 'preview', active = raw && phase === 'added';
    const name = raw ? 'сырой' : 'варёный';
    const alt = preview
      ? 'В колбе только раствор пероксида водорода.' + (sample ? ' На подставке рядом — '+name+' картофель.' : '')
      : 'В колбе '+name+' картофель. ' + (active ? 'Поднимается поток пузырьков.' :
          phase === 'spent' ? 'Пероксид закончился, пузырьки больше не выделяются.' : 'Заметных пузырьков нет.');
    const defs = metal + gradient('water', '#1d5865', '#299295', '#12657a', '#123753')
      + gradient('potato', ...(raw ? ['#be6d34', '#ffdb8b', '#f2ab55'] : ['#dab996', '#fff6c8', '#e4bb8d']));
    const pipe = 'M154 30V16Q154 8 166 8H235Q249 8 249 22V44M154 20H83Q71 20 71 31V111';
    const dial = `<g transform="translate(249,52)">
      <circle r="34" fill="url(#@brass)" stroke="#351c22" stroke-width="2"/>
      <circle r="28" fill="#222334" stroke="#a16738" stroke-width="2"/>
      <path d="M-21 6a22 22 0 0 1 43-6" stroke="#fbd793" fill="none" stroke-width="2"/>
      <path d="M15-16A22 22 0 0 1 21 6" stroke="#69efc6" fill="none" stroke-width="4"/>
      ${repeat(9, i => `<path d="M0-19V-15" transform="rotate(${i*25-100})" stroke="#fff0bc" stroke-width="1.5"/>`)}
      <path d="M-3 0L0-20 3 0 0 6Z" fill="${active ? '#88ffd5' : '#ff9465'}" transform="rotate(${active ? 66 : -96})"/>
      <circle r="4" fill="url(#@brass)"/>${star(0, 13, .75)}
    </g>`;
    return picture(alt, defs,
      `${halo(148, 75, 139, 68, active ? '#218785' : '#2c4965')}
       <path d="${pipe}" fill="none" stroke="#955238" stroke-width="9"/>
       <path d="${pipe}" fill="none" stroke="#efaf60" stroke-width="5"/>
       <path d="${pipe}" fill="none" stroke="#ffe596" stroke-width="1.5" transform="translate(-1,-1)"/>
       <rect x="63" y="38" width="16" height="74" rx="6" fill="url(#@steel)" stroke="#79aabc"/>
       ${repeat(5, i => `<rect x="51" y="${44+12*i}" width="40" height="7" rx="3" fill="url(#@brass)" transform="rotate(-9 71 ${48+12*i})" stroke="#f4c276"/>`)}
       <rect x="50" y="109" width="222" height="15" rx="3" fill="url(#@steel)" stroke="#98633c"/>
       <rect x="244" y="70" width="10" height="41" fill="url(#@brass)"/>
       ${dial}${foot(42, 119, 240, 10)}${foot(59, 103, 24)}${foot(234, 103, 30)}
       <path d="M134 28V38C85 55 86 116 126 119H182C222 116 223 55 174 38V28Z" fill="url(#@glass)" stroke="#bbecf2" stroke-width="2"/>
       <path d="M106 61C92 91 105 116 129 116H179C203 116 216 91 202 61Z" fill="url(#@water)"/>
       <ellipse cx="154" cy="61" rx="48" ry="4" fill="#63d9cd" stroke="#a0ffe1"/>
       ${preview && sample ? foot(5, 114, 45, 7) : ''}
       ${sample ? `<g transform="${preview ? 'translate(-81,36) scale(.7)' : 'translate(0,0)'}">
       <path d="M128 97L145 82 174 84 183 103 165 112 135 109Z" fill="url(#@potato)" stroke="#693c2b" stroke-width="1.5"/>
       <path d="M128 97L145 82 174 84 155 96Z" fill="${raw ? '#ffea9e' : '#fffbd8'}"/>
       <path d="M154 96L174 84 183 103 165 112Z" fill="${raw ? '#ac572e' : '#d29f6c'}"/>
       <path d="M168 95l2-1m4 8l1-1m-10 1v1" stroke="#85472d" stroke-width="2"/>
       </g>` : ''}
       ${active ? bubbles() : ''}
       <path d="M126 48Q109 58 106 78m0 7v3M198 99q5-11 4-18" stroke="#cbffff" stroke-width="3" fill="none" opacity=".7"/>
       <rect x="127" y="23" width="54" height="11" rx="3" fill="url(#@brass)" stroke="#653424"/>
       <rect x="133" y="19" width="42" height="5" rx="2" fill="url(#@steel)" stroke="#efbd70"/>
       ${star(26, 72, .7)}${star(303, 38)}${star(215, 94, .75)}`);
  }

  function thermos(x, live, warm) {
    const ink = warm ? '#ff7747' : '#65d5ff';
    const peas = repeat(7, i => {
      const [px, py, angle] = [[-19,77,-15],[0,78,20],[20,76,8],[-10,63,-20],[11,63,20],[-20,49,22],[2,47,-22]][i];
      return `<g transform="translate(${px},${py}) rotate(${angle})">
        <circle r="9.5" fill="url(#@${live ? 'green' : 'olive'})" stroke="#45502f"/>
        <path d="M-6-3Q-3-8 2-6" stroke="#fffab7" stroke-width="1.7" fill="none"/>
        ${live ? '<path d="M5 0C14 6 7 9 12 14" fill="none" stroke="#fffacd" stroke-width="2.4"/>' : ''}
      </g>`;
    });
    return `<g transform="translate(${x},0)">
      ${halo(0, 62, 79, 58, warm ? '#893f29' : '#314364')}
      <rect x="-39" y="16" width="78" height="89" rx="15" fill="url(#@steel)" stroke="#9badbe"/>
      <rect x="-32" y="25" width="64" height="68" rx="9" fill="url(#@glass)" stroke="#a9d5df" stroke-width="1.5"/>
      <rect x="-34" y="5" width="68" height="12" rx="4" fill="url(#@steel)" stroke="#c68b58"/>
      ${repeat(10, i => `<path stroke="#b8c8c7" opacity=".5" d="M${-27+i*6} 8v5"/>`)}
      <rect x="-41" y="16" width="82" height="7" rx="2" fill="url(#@brass)"/>
      ${peas}
      <path d="M-27 34v24m0 5v4M27 43v36" stroke="#d4fbff" stroke-width="3" opacity=".52"/>
      ${foot(-41, 98, 82, 10)}
      <path d="M39 36H52M39 80H52" stroke="#c88d4c" stroke-width="5"/>
      <g transform="translate(58,0)">
        <rect x="-7" y="10" width="14" height="85" rx="7" fill="#13263d" stroke="#b1d8e3" stroke-width="1.7"/>
        <circle cy="94" r="11" fill="#20314a" stroke="#e6ba70" stroke-width="2"/>
        <path d="M0 94V${warm ? 22 : 64}" stroke="${ink}" stroke-width="6"/>
        <circle cy="94" r="7" fill="${ink}"/>
        <path d="M-4 91l2-2" stroke="#fff6dd" stroke-width="2"/>
        ${repeat(9, i => `<path d="M-7 ${18+i*8}h${i%2 ? 3 : 5}" stroke="#edefe3"/>`)}
      </g>
    </g>`;
  }

  function seeds(result) {
    const defs = metal + gradient('green', '#84aa3f', '#d1ec73', '#609037')
      + gradient('olive', '#9d854b', '#dec785', '#877038');
    return picture(result ? 'У проростков температура выше, чем у варёных семян.' : 'Оба термометра показывают одинаковую температуру.',
      defs, thermos(68, true, result) + thermos(232, false, false) + star(159, 44) + star(18, 82, .8)
      + caption(80, 'Проростки') + caption(244, 'После варки'));
  }

  function pin(x, y, dx, dy, n) {
    return `<g transform="translate(${x},${y})">
      <path d="M0 0L${dx} ${dy}" fill="none" stroke="#191630" stroke-width="4.8"/>
      <path d="M0 0L${dx} ${dy}" fill="none" stroke="#ffe39b" stroke-width="2.3"/>
      <circle cx="${dx}" cy="${dy}" r="2.7" fill="#ffedb0" stroke="#4a3341"/>
      <circle r="13" fill="#24223c" stroke="#ffd98d" stroke-width="2"/>
      ${caption(0, n, 5, '#fff4bd')}
    </g>`;
  }

  function cell() {
    const defs = gradient('cytoplasm', '#11575f', '#238484', '#165864')
      + gradient('nucleus', '#7f519e', '#bf7fda', '#553969')
      + gradient('chloroplast', '#3a976a', '#a1ca58', '#4f8e39')
      + gradient('mito', '#df6843', '#ffb453', '#e06548');
    const wall = 'M49 22Q57 14 73 14H254Q268 14 276 23L293 46V91L270 118Q261 123 247 123H71Q56 123 47 113L32 96V42Z';
    const nucleus = `<g transform="translate(83,67)">
      ${repeat(3, i => `<path d="M${-27+i*5} ${29-i*3}q43 32 62-15" fill="none" stroke="#8ce5d9" stroke-width="2"/>`)}
      <circle r="30" fill="url(#@nucleus)" stroke="#633772" stroke-width="4"/>
      <circle r="29" fill="none" stroke="#ecc4fc" stroke-width="2"/>
      <path d="M-22-5C-10-3-17-29-3-18S8 1 15-8Q20-11 15-17M-18 7Q-18 21-7 18T4 10Q15-4 22 6" stroke="#f9c4e4" stroke-width="2.4" fill="none"/>
      <circle cx="-5" cy="1" r="10" fill="#572566" stroke="#ed99ec" stroke-width="1.5"/>
      <circle cx="-8" cy="-2" r="3" fill="#b57abd"/>
    </g>`;
    const chloroplast = `<g transform="translate(240,46) rotate(9)">
      <ellipse rx="41" ry="21" fill="url(#@chloroplast)" stroke="#18463d" stroke-width="3"/>
      <ellipse rx="38" ry="18" fill="none" stroke="#d8f897" stroke-width="1.7"/>
      <path d="M-25 0H25" stroke="#1c6940" stroke-width="3"/>
      ${repeat(3, i => `<g transform="translate(${i*20-20},${i===1 ? -2 : 1})">
        ${repeat(4, j => `<rect x="-7" y="${-8+j*4}" width="14" height="4" rx="2" fill="#197342" stroke="#a7eb70"/>`)}
      </g>`)}
    </g>`;
    const mito = `<g transform="translate(225,93) rotate(-9)">
      <path d="M-41-9C-38-26-17-18-5-18S28-24 38-11Q51 8 28 17C11 24 8 8-11 14S-45 13-41-9Z" fill="url(#@mito)" stroke="#803743" stroke-width="2"/>
      <path d="M-36-6C-36-17-28-17-28-9V3Q-25 8-22 2V-10Q-18-16-14-9V1Q-11 6-8 0V-10Q-4-16 0-9V-1Q3 4 6-2V-11Q10-17 14-11V-1Q18 5 21-1V-10Q27-16 33-7T27 11C16 18 12 3-10 9S-37 7-36-6Z"
        fill="#b23e39" stroke="#ffec9b" stroke-width="2.5"/>
    </g>`;
    return picture('Клетка листа. 1 — большой шар с плотным ядрышком. 2 — зелёный овал со стопками дисков. 3 — оранжевый овал со складками внутренней мембраны.',
      defs, `<path d="${wall}" fill="url(#@cytoplasm)" stroke="#577d4c" stroke-width="12"/>
      <path d="${wall}" fill="none" stroke="#b5e58b" stroke-width="6"/>
      <path d="${wall}" fill="none" stroke="#439576" stroke-width="2"/>
      <path d="M116 27Q132 19 176 27C214 38 183 54 183 76S175 116 138 111C105 109 126 94 126 72S97 40 116 27Z" fill="#25638a" stroke="#6ab8b5" stroke-width="2"/>
      <path d="M124 33Q143 27 164 32" stroke="#549db0" stroke-width="3" fill="none"/>
      ${nucleus}${chloroplast}${mito}${pin(18, 29, 42, 22, 1)}${pin(179, 16, 26, 19, 2)}${pin(313, 110, -53, -18, 3)}`);
  }

  window.Instruments = { tubes, gas, seeds, cell };
})();

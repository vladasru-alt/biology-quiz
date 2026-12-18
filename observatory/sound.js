// «Нулевой сад». Камерная партитура в 6/8 и звуки предметов.
(() => {
  'use strict';
  let ctx, bus, noise, output, timer, pauseTimer, enabled = false;
  let room = 'hall', beat = 0, next = 0, lastStep = -1;
  const hz = note => 440 * 2 ** ((note - 69) / 12);

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    ctx = new Audio();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Общая акустика каменного зала, с небольшой задержкой отражений.
    const roomIR = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 2.1), ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = roomIR.getChannelData(channel);
      for (let i = Math.floor(ctx.sampleRate * .027); i < data.length; i++)
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
    const reverb = ctx.createConvolver(), wet = ctx.createGain();
    reverb.buffer = roomIR;
    wet.gain.value = .24;
    reverb.connect(wet).connect(master);
    bus = ctx.createGain();
    bus.connect(reverb);
    bus.connect(master);
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .4), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return master;
  }

  function envelope(source, time, volume, length, attack, hold = 0) {
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, time);
    amp.gain.linearRampToValueAtTime(volume, time + attack);
    if (hold) amp.gain.setValueAtTime(volume, time + attack + hold);
    amp.gain.exponentialRampToValueAtTime(.00001, time + length);
    source.connect(amp).connect(bus);
  }

  function tone(time, freq, vol, length, wave = 'sine', target = 0, attack = .009, hold = 0) {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    if (target) osc.frequency.exponentialRampToValueAtTime(target, time + length * .7);
    envelope(osc, time, vol, length, attack, hold);
    osc.start(time);
    osc.stop(time + length);
    return osc;
  }

  function rustle(time, cutoff, volume, length) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = noise;
    filter.frequency.value = cutoff;
    source.connect(filter);
    envelope(filter, time, volume, length, length / 6);
    source.start(time);
    source.stop(time + length);
    return source;
  }

  function bell(time, note, vol, length) {
    const f = hz(note);
    tone(time, f, vol, length);
    tone(time, f * 2.002, vol * .24, length * .6);
    tone(time, f * 4.13, vol * .075, length * .25);
  }

  // Одна гармония во всех залах позволяет переходить между ними на любой доле.
  const chords = [
    [50,57,60,65], [46,53,57,62], [45,53,60,64], [48,55,62,64],
    [43,50,58,65], [41,50,57,60], [46,53,60,62], [48,55,60,64]
  ];
  const melody = [
    [69,0,76,77,76], [74,0,0,72,0,69], [67,69,0,72], [0,0,67,64],
    [65,0,70,74,0,77], [76,74,0,69], [70,0,0,72,74], [67],
    [0,0,65,69,0,72], [74,0,69,65], [64,65,67,72,0,76], [74],
    [70,0,69,67,0,65], [69,72,0,74], [77,0,0,74,72], [76,0,67,72]
  ];
  // Длительность восьмой, высота мелодии, рисунок арфы, яркость колокольчиков.
  const rooms = {
    hall:   [.43,  0, [1,0,2,3,0,2], .039],
    lab:    [.36,  0, [0,3,0,1,2,0], .031],
    garden: [.46,  0, [1,2,3,0,2,3], .036],
    secret: [.53,-12, [0,0,1,0,0,3], .030],
    dawn:   [.40,  0, [1,3,2,3,1,2], .044]
  };

  function schedule() {
    const [pulse, octave, harp, level] = rooms[room];
    const shift = TIDE ? -2 : TRAIN ? 2 : DAY ? 5 : 0;
    if (next < ctx.currentTime) next = ctx.currentTime + .02;
    while (next < ctx.currentTime + .15) {
      const bar = Math.floor(beat / 6), pos = beat % 6;
      const chord = chords[bar % 8];
      if (!pos) {
        chord.forEach((key, i) => {
          const f = hz(key+shift);
          tone(next, f, i ? .017 : .035, 10 * pulse, 'sine', 0, .46, 4 * pulse);
          tone(next, f * 1.004, .009, 10 * pulse, 'triangle', 0, .7, 3 * pulse);
        });
      }
      if (harp[pos]) {
        const key = chord[harp[pos]] + (room === 'lab' ? 12 : 0);
        bell(next + .02, key+shift, .017, 1.65);
      }
      // После двух фраз — восемь тактов без солиста.
      const note = melody[bar % 24]?.[pos];
      if (note) bell(next, note + octave+shift, level, 2.85);
      beat++;
      next += pulse;
    }
  }

  function sync() {
    if (!output) return;
    clearTimeout(pauseTimer);
    clearInterval(timer);
    const audible = enabled && !document.hidden;
    output.gain.setTargetAtTime(audible ? .78 : 0, ctx.currentTime, .025);
    if (!audible) {
      stopFlute();
      pauseTimer = setTimeout(() => ctx.suspend().catch(() => {}), 160);
      return;
    }
    ctx.resume().catch(() => {});
    schedule();
    timer = setInterval(schedule, 85);
  }

  function enable(on) {
    try {
      if (on && !output) output = init();
      enabled = !!on;
      sync();
    } catch {
      enabled = false;
      if (ctx && !output) ctx.close?.().catch(() => {});
    }
    return enabled;
  }

  function play(effect) {
    if (!enabled || document.hidden || !ctx) return;
    const t = ctx.currentTime + .005;
    const chime = (notes, delay, volume = .075, length = 1.2) =>
      notes.forEach((n, i) => bell(t + delay * i, n, volume, length));
    switch (effect) {
      case 'click': tone(t, 630, .043, .09, 'sine', 480); break;
      case 'pick': chime([76, 81], .1); break;
      case 'spark': chime([86, 93, 89], .072, .037, 1.7); break;
      case 'correct': chime([69, 74, 77, 81], .11); break;
      case 'retry': chime([67, 64], .16, .054, .88); break;
      case 'win': chime([62, 69, 74, 77, 81, 84, 89], .17, .083, 2.65); break;
      case 'page': rustle(t, 3200, .085, .23); rustle(t + .085, 1900, .055, .24); break;
      case 'step':
        if (t - lastStep < .22) break;
        lastStep = t;
        rustle(t, 750, .064, .13);
        tone(t, 115 + Math.random() * 35, .045, .135, 'sine', 70);
        break;
      case 'door':
        tone(t, 136, .052, .64, 'triangle', 186, .06);
        rustle(t + .32, 990, .21, .26);
        tone(t + .34, 103, .11, .39, 'sine', 51);
        break;
      case 'shell': chime([72,81,76,72],.38,.069,1.5);break;
      case 'harbour': chime([60,67,72],.24,.078,2.3);break;
      case 'echo1':case 'echo2':case 'echo3':chime([[72],[76],[81]][+effect.slice(-1)-1],.09,.061,.72);break;
      case 'bubble':
        for (const dt of [0, .075, .2, .23, .43]) {
          const f = 270 + Math.random() * 370;
          tone(t + dt, f, .058, .12, 'sine', f * 2);
        }
        break;
      case 'cat':
        tone(t, 410, .067, .22, 'triangle', 680, .082);
        tone(t + .106, 647, .075, .52, 'triangle', 332, .048);
        break;
    }
  }

  document.addEventListener('visibilitychange', sync);
  const voices=new Set();
  function stopFlute(){
    for(const voice of voices)voice.stop();
    voices.clear();
  }
  function track(voice){
    voices.add(voice);
    voice.onended=()=>voices.delete(voice);
  }
  function flute(bars){
    stopFlute();
    if(!enabled || !ctx || document.hidden)return;
    // Шесть тактов. Каждый можно услышать уже в момент открытия.
    const score=TIDE?[[72,79,81],[79,76,74],[72,76,79],[77,81,84],[83,79,74],[76,79,84]]:TRAIN?[[74,78,81],[83,81,78],[76,79,83],[81,78,76],[74,78,81],[86,81,86]]:DAY?[[72,76,79],[77,81,84],[83,79,76],[74,77,81],[79,83,86],[84,79,84]]:[[74,77,81],[79,76,74],[72,74,77],[76,72,69],[70,74,79],[76,74,74]];
    const start=ctx.currentTime+.06;
    bars.forEach((bar,k)=>score[bar].forEach((note,i)=>{
      const t=start+k*1.15+i*.32,len=i===2?.6:.37,f=hz(note);
      track(tone(t,f,.09,len,'sine',f*1.002,.047));
      track(tone(t,f*2,.018,len*.91,'sine',0,.036));
      track(rustle(t,1350,.013,.073));
    }));
  }
  window.Ambience = { flute, stopFlute, enable, scene(name) { if (Object.hasOwn(rooms, name)) room = name; }, play };
})();

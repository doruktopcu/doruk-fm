(() => {
  'use strict';
  // Four short call signs in the same key, from the apartment to the rooftop.
  const calls = [[62, 69, 66], [57, 64, 71], [59, 66, 69, 76], [67, 66, 62]];
  let ctx, dust, active, enabled = false, hushed = false, lastTick = -1;

  // One lo-fi loop per station: file and length in seconds, eight bars each.
  // Every file carries .2s of its own music before and after the loop, so the
  // join stays clean whatever padding a browser's decoder adds. Nothing is
  // fetched until the sound is on, and then only the station being heard.
  const loops = [["music-about.m4a", 27.42857], ["music-engineering.m4a", 22.85714], ["music-research.m4a", 24], ["music-after-hours.m4a", 20.64517]];
  const lead = .2, loudness = .34, tapes = [];
  let music = null;

  // The slider sets everything: the music in step with it, the call signs and
  // static more gently, so they stay in balance at the default quarter.
  let volume = .25, songs, effects;
  function mix(ease = .03) {
    if (!ctx) return;
    songs.gain.setTargetAtTime(volume, ctx.currentTime, ease);
    effects.gain.setTargetAtTime(2 * Math.sqrt(volume), ctx.currentTime, ease);
  }
  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    mix();
  }

  function tape(index) {
    return tapes[index] ||= fetch(loops[index][0])
      .then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
      .then(data => new OfflineAudioContext(2, 1, 44100).decodeAudioData(data))
      .catch(() => { tapes[index] = null; }); // the call signs still play; try again next time
  }
  function stopMusic() {
    if (!music) return;
    const { source, volume } = music;
    music = null;
    if (!source) return;
    volume.gain.cancelScheduledValues(ctx.currentTime);
    volume.gain.setTargetAtTime(0, ctx.currentTime, .06);
    source.stop(ctx.currentTime + .4);
  }
  async function playMusic(index) {
    if (music && music.index === index) return level(0, .5);
    stopMusic();
    if (!loops[index]) return;
    const mine = music = { index }, from = ctx, asked = ctx.currentTime;
    const buffer = await tape(index);
    if (!buffer || music !== mine || ctx !== from) return; // retuned or switched off meanwhile
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = lead;
    source.loopEnd = lead + loops[index][1];
    volume.gain.value = 0;
    source.connect(volume).connect(songs);
    const at = Math.max(ctx.currentTime, asked + .75); // after the call sign
    source.start(at, lead);
    Object.assign(mine, { source, volume });
    if (staticSource) return;
    volume.gain.setTargetAtTime(loudness, at, .7);
  }
  // Static covers the music while the needle is between stations.
  function level(drift, ease) {
    if (!music || !music.volume) return;
    const { gain } = music.volume, t = ctx.currentTime;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(loudness * (1 - Math.min(1, drift)), t, ease);
  }

  function fade() {
    if (!active) return;
    const { bus, sources, created } = active;
    const t = ctx.currentTime;
    // Drop superseded stations within the same audio quantum before any click.
    if (t === created) {
      bus.disconnect();
      sources.forEach(s => s.stop(t));
    } else {
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(0, t + .014);
      sources.forEach(s => s.stop(t + .016));
    }
    active = null;
  }

  function route() {
    if (active) return active;
    const bus = ctx.createGain();
    bus.gain.value = .14;
    bus.connect(effects);
    return active = { bus, sources: new Set(), created: ctx.currentTime };
  }

  function pulse(src, start, rise, length, level, filter) {
    const { bus, sources } = route();
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(level, start + rise);
    env.gain.exponentialRampToValueAtTime(.0001, start + length);
    if (filter) src.connect(filter).connect(env);
    else src.connect(env);
    env.connect(bus);
    sources.add(src);
    src.onended = () => sources.delete(src);
    src.start(start);
    src.stop(start + length + .002);
  }

  function click(t, level) {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(860, t);
    o.frequency.exponentialRampToValueAtTime(195, t + .017);
    pulse(o, t, .001, .021, level);
  }

  // A short, rounded telegraph key. Its timing also drives the red light.
  function callSign(time) {
    const { bus, sources } = route();
    const tone = ctx.createOscillator(), env = ctx.createGain();
    tone.frequency.value = 587.33;
    env.gain.setValueAtTime(0, time);
    let end = time;
    for (const [offset, duration] of plateCode) {
      const at = time + offset;
      end = at + duration;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(.104, at + .014);
      env.gain.linearRampToValueAtTime(.088, end - .021);
      env.gain.linearRampToValueAtTime(0, end);
    }
    tone.connect(env).connect(bus);
    sources.add(tone);
    tone.onended = () => sources.delete(tone);
    tone.start(time);
    tone.stop(end + .01);
  }

  let staticSource = null;
  function endSweep() {
    if (!staticSource) return;
    const { noise, volume } = staticSource;
    staticSource = null;
    const t = ctx.currentTime;
    volume.gain.cancelScheduledValues(t);
    volume.gain.setTargetAtTime(0, t, .009);
    noise.stop(t + .05);
    level(0, .3);
  }
  function sweep(strength) {
    if (!enabled) return;
    try {
      if (!staticSource) {
        fade();
        const noise = ctx.createBufferSource(), volume = ctx.createGain();
        noise.buffer = dust;
        noise.loop = true;
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.value = 1340;
        band.Q.value = .75;
        volume.gain.value = 0;
        noise.connect(band).connect(volume).connect(effects);
        noise.start();
        staticSource = { noise, volume };
      }
      staticSource.volume.gain.setTargetAtTime(strength * .021, ctx.currentTime, .022);
      level(strength, .05);
    } catch { disable(); }
  }

  function play(index) {
    endSweep();
    fade();
    playMusic(index).catch(() => {});
    const t = ctx.currentTime;
    click(t, .18);
    lastTick = t;
    const noise = ctx.createBufferSource();
    noise.buffer = dust;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 1.1;
    band.frequency.setValueAtTime(570, t);
    band.frequency.exponentialRampToValueAtTime(2300, t + .145);
    pulse(noise, t, .037, .188, .24, band);
    if (index === hiddenStation) return callSign(t);
    (calls[index] || calls[0]).forEach((midi, i) => {
      const at = t + [.13, .304, .53, .706][i];
      const hz = 440 * 2 ** ((midi - 69) / 12);
      const volume = [.295, .238, .21, .142][i];
      // A soft fundamental with a quieter, shorter bell overtone.
      const note = ctx.createOscillator(), tine = ctx.createOscillator();
      note.frequency.value = hz;
      tine.frequency.value = hz * 2.004;
      pulse(note, at, .023, 1.14, volume);
      pulse(tine, at, .009, .43, volume * .126);
    });
  }

  function disable() {
    enabled = false;
    hushed = true;
    if (ctx) { endSweep(); stopMusic(); }
    music = null;
    fade();
    if (ctx) {
      const old = ctx;
      ctx = dust = null;
      setTimeout(() => {
        if (old.state !== 'closed') old.close().catch(() => {});
      }, 320);
    }
  }

  function open(Audio) {
    if (ctx && ctx.state !== 'closed') return;
    ctx = new Audio();
    songs = ctx.createGain();
    effects = ctx.createGain();
    songs.gain.value = volume;
    effects.gain.value = 2 * Math.sqrt(volume);
    songs.connect(ctx.destination);
    effects.connect(ctx.destination);
    dust = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .2), ctx.sampleRate);
    const data = dust.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  // Things in the pictures answer a click even before the sound is switched on,
  // but not once somebody has switched it off.
  function answer(sound) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || hushed) return;
    try {
      open(Audio);
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      const t = ctx.currentTime + .02;
      sound(t);
    } catch {}
  }
  const filter = (type, hz, q = .7) => {
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = hz; f.Q.value = q;
    return f;
  };
  // A teaspoon going round a small tulip glass, touching it once a turn. Struck
  // glass rings at a few pitches that are not in tune with one another, each a
  // close pair that beats, the high ones gone first; tea keeps it all short.
  function pour(rate) {
    const length = Math.ceil(rate * 3), out = new Float32Array(length);
    const add = (at, hz, seconds, level) => {
      const from = Math.round(at * rate), n = Math.min(length - from, Math.ceil(seconds * rate * 7)), w = 2 * Math.PI * hz / rate, phase = Math.random() * 6.28;
      for (let i = 0; i < n; i++) out[from + i] += level * Math.min(1, i / (rate * .0004)) * Math.exp(-i / (seconds * rate)) * Math.sin(w * i + phase);
    };
    const touch = (at, force) => {
      const any = spread => 1 + (Math.random() * 2 - 1) * spread, bright = force * force;
      // the glass, then the steel of the spoon, then the click of the two meeting
      for (const [hz, seconds, level] of [[2790, .13, 1], [2816, .105, .7], [5480, .07, .55], [5534, .06, .4], [8730, .034, .32], [12350, .016, .2]])
        add(at, hz * any(.0015), seconds * any(.12), force * level * any(.3) * (hz > 5000 ? bright : 1));
      for (const [hz, seconds, level] of [[1240, .008, .4], [4170, .016, .3], [7060, .011, .22]]) add(at, hz * any(.01), seconds, force * level);
      const from = Math.round(at * rate);
      for (let i = 0, last = 0; i < rate * .004; i++) { const v = Math.random() * 2 - 1; out[from + i] += force * .5 * (v - last) * Math.exp(-i / (rate * .0008)); last = v; }
    };
    for (let k = 0; k < 6; k++) {
      const at = .16 + k * .36 + (k ? (Math.random() - .5) * .016 : 0);
      touch(at, .72 + Math.random() * .28);
      if (Math.random() < .45) touch(at + .028 + Math.random() * .022, .16 + Math.random() * .14); // it bounces
      if (k < 5 && Math.random() < .5) touch(at + .17 + Math.random() * .03, .12 + Math.random() * .12); // and brushes the far side
    }
    // tea sloshing round underneath
    for (let i = 0, a = 0, b = 0; i < rate * 2.4; i++) {
      const t = i / rate, v = Math.random() * 2 - 1;
      a += .13 * (v - a); b += .035 * (a - b);
      out[i] += (a - b) * .1 * Math.min(1, t / .2, (2.4 - t) / .4) * (.6 + .4 * Math.cos(2 * Math.PI * (t - .22) / .36));
    }
    // a small kitchen: a few early reflections
    const dry = out.slice();
    for (const [delay, level] of [[.0067, .2], [.0113, .15], [.0191, .11], [.0307, .07], [.0473, .045]]) {
      const d = Math.round(delay * rate);
      for (let i = d, soft = 0; i < length; i++) { soft += .5 * (dry[i - d] - soft); out[i] += soft * level; }
    }
    return out;
  }
  function ting(t) {
    const data = pour(ctx.sampleRate), buffer = ctx.createBuffer(1, data.length, ctx.sampleRate), level = ctx.createGain();
    buffer.copyToChannel(data, 0);
    level.gain.value = .032;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(level).connect(effects);
    source.start(t);
  }
  // Two pigeons taking off: quick soft wingbeats, the first few clapping.
  function flap(t) {
    for (const [start, gap] of [[0, .076], [.13, .083]]) for (let k = 0; k < 13; k++) {
      const at = t + start + k * gap + Math.random() * .008, fade = (1 - k / 14) ** 1.4;
      for (const [hz, q, length, loud] of [[620, .8, .055, .085], [2100, 1, .022, k < 5 ? .06 : .02]]) {
        const source = ctx.createBufferSource(), env = ctx.createGain();
        source.buffer = dust;
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(loud * fade, at + length * .3);
        env.gain.exponentialRampToValueAtTime(.0002, at + length);
        source.connect(filter('bandpass', hz * (.9 + Math.random() * .2), q)).connect(env).connect(effects);
        source.start(at, Math.random() * .1);
        source.stop(at + length);
      }
    }
  }
  // A trill: a small rising voice, chopped about 27 times a second by the purr.
  function mrr(t) {
    const pitch = .94 + Math.random() * .14, length = .46 + Math.random() * .12, end = t + length;
    const voice = ctx.createOscillator(), purr = ctx.createOscillator();
    const chop = ctx.createGain(), depth = ctx.createGain(), env = ctx.createGain(), mouth = filter('peaking', 1150, 1.4);
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(285 * pitch, t);
    voice.frequency.linearRampToValueAtTime(350 * pitch, t + length * .5);
    voice.frequency.linearRampToValueAtTime(520 * pitch, t + length * .82);
    voice.frequency.linearRampToValueAtTime(440 * pitch, end);
    purr.frequency.value = 27;
    chop.gain.value = .55;
    depth.gain.setValueAtTime(.45, t);
    depth.gain.linearRampToValueAtTime(.12, t + length * .85); // the r gives way to a little chirp
    mouth.gain.value = 9;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(.038, t + .05);
    env.gain.setValueAtTime(.038, t + length * .72);
    env.gain.linearRampToValueAtTime(0, end);
    purr.connect(depth).connect(chop.gain);
    voice.connect(chop).connect(mouth).connect(filter('lowpass', 2400)).connect(env).connect(effects);
    for (const o of [voice, purr]) { o.start(t); o.stop(end + .02); }
  }
  // A catch in the throat, then air through the teeth.
  function ksss(t) {
    const air = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.4), ctx.sampleRate), data = air.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    for (const [type, hz, q, at, rise, hold, length, loud] of [
      ['bandpass', 1700, 1.2, 0, .003, .02, .07, .11],
      ['highpass', 3300, .7, .045, .05, .75, 1.3, .05],
      ['bandpass', 2300, .9, .045, .04, .3, .95, .035]
    ]) {
      const source = ctx.createBufferSource(), env = ctx.createGain(), start = t + at;
      source.buffer = air;
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(loud, start + rise);
      env.gain.setValueAtTime(loud, start + hold);
      env.gain.exponentialRampToValueAtTime(.0005, start + length);
      source.connect(filter(type, hz, q)).connect(env).connect(effects);
      source.start(start);
      source.stop(start + length);
    }
  }

  function enable(index = 0) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      open(Audio);
      const current = ctx;
      if (ctx.state !== 'running') ctx.resume().catch(() => { if (ctx === current) disable(); });
      enabled = true;
      hushed = false;
      play(index);
      return true;
    } catch {
      disable();
      return false;
    }
  }

  function tune(index) {
    if (!enabled) return;
    try { play(index); } catch { disable(); }
  }

  function step() {
    if (!enabled || ctx.currentTime - lastTick < .075) return;
    lastTick = ctx.currentTime;
    try { click(lastTick, .095); } catch { disable(); }
  }

  window.radioSound = { enable, disable, tune, step, sweep, endSweep, setVolume, cat: cross => answer(cross ? ksss : mrr), stir: () => answer(ting), flap: () => answer(flap) };
})();


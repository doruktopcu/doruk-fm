(() => {
  'use strict';
  // Four short call signs in the same key, from the apartment to the rooftop.
  const calls = [[62, 69, 66], [57, 64, 71], [59, 66, 69, 76], [67, 66, 62]];
  let ctx, dust, active, enabled = false, lastTick = -1;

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

  function enable(index = 0) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      if (!ctx || ctx.state === 'closed') {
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
      const current = ctx;
      if (ctx.state !== 'running') ctx.resume().catch(() => { if (ctx === current) disable(); });
      enabled = true;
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

  window.radioSound = { enable, disable, tune, step, sweep, endSweep, setVolume };
})();


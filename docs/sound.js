(() => {
  'use strict';
  // Four short call signs in the same key, from the apartment to the rooftop.
  const calls = [[62, 69, 66], [57, 64, 71], [59, 66, 69, 76], [67, 66, 62]];
  let ctx, dust, active, enabled = false, lastTick = -1;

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
    bus.connect(ctx.destination);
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
        noise.connect(band).connect(volume).connect(ctx.destination);
        noise.start();
        staticSource = { noise, volume };
      }
      staticSource.volume.gain.setTargetAtTime(strength * .021, ctx.currentTime, .022);
    } catch { disable(); }
  }

  function play(index) {
    endSweep();
    fade();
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
    endSweep();
    fade();
    if (ctx) {
      const old = ctx;
      ctx = dust = null;
      setTimeout(() => {
        if (old.state !== 'closed') old.close().catch(() => {});
      }, 35);
    }
  }

  function enable(index = 0) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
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

  window.radioSound = { enable, disable, tune, step, sweep, endSweep };
})();


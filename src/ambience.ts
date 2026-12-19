// In-game audio bed: a motorcycle engine plus distant city noise. Both are
// synthesised with WebAudio — no audio files are shipped, so the bundle size
// does not change. Home-screen music lives in music.ts and never overlaps
// with this: syncMusic() starts one or the other depending on the screen.
import { prefs, ui } from "./game";

let ctx: AudioContext | null = null,
  eng: {
    osc: OscillatorNode;
    filter: BiquadFilterNode;
    gain: GainNode;
  } | null = null,
  city: GainNode | null = null,
  honkAt = 0;

function setup(): AudioContext {
  if (ctx) return ctx;
  const c = (ctx = new AudioContext());

  // Engine: sawtooth through a lowpass, roughened by a square LFO on the
  // cutoff so the idle has a throb instead of a flat hum.
  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = 44;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 230;
  const gain = c.createGain();
  gain.gain.value = 0;
  const lfo = c.createOscillator();
  lfo.type = "square";
  lfo.frequency.value = 12;
  const rough = c.createGain();
  rough.gain.value = 70;
  osc.connect(filter).connect(gain).connect(c.destination);
  lfo.connect(rough).connect(filter.frequency);
  osc.start();
  lfo.start();
  eng = { osc, filter, gain };

  // City: two seconds of noise on loop, band-shaped into a distant wash of
  // traffic and crowd murmur.
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 2), c.sampleRate),
    data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 120;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 640;
  const cg = c.createGain();
  cg.gain.value = 0;
  src.connect(hp).connect(lp).connect(cg).connect(c.destination);
  src.start();
  city = cg;
  honkAt = c.currentTime + 6;
  return c;
}

// Called from syncMusic() on every screen / mute change.
export function syncAmbience() {
  const on = ui.getState().screen === "Game" && !prefs.mute;
  if (!on) {
    ctx?.suspend();
    return;
  }
  setup()
    .resume()
    .catch(() => {});
}

// Called once per rendered frame from the scene loop.
export function updateAmbience(speed: number, ride: number) {
  if (!ctx || ctx.state !== "running" || !eng || !city) return;
  const vol = prefs.mute ? 0 : prefs.sound / 100,
    t = ctx.currentTime,
    s = Math.min(14, Math.abs(speed)),
    bike = ride === 0 ? vol : 0;
  eng.gain.gain.setTargetAtTime(bike * (0.013 + (s / 14) * 0.05), t, 0.09);
  eng.osc.frequency.setTargetAtTime(44 + s * 9.5, t, 0.07);
  eng.filter.frequency.setTargetAtTime(230 + s * 62, t, 0.09);
  city.gain.setTargetAtTime(vol * 0.05, t, 0.5);
  if (vol > 0 && t >= honkAt) {
    honkAt = t + 8 + Math.random() * 12;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(540 + Math.random() * 340, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.011 * vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.19);
  }
}

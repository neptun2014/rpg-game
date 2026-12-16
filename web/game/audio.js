const themes = {
  haven:    { root: 55, bpm: 82, major: true, chords: [0, 4, 5, 3], melody: [0, 2, 4, 2, 1, 4, 6, 4, 5, 4, 2, 0, 3, 5, 4, 2] },
  wildwood: { root: 50, bpm: 76, major: false, chords: [0, 5, 2, 6], melody: [0, 2, 4, 7, 5, 7, 5, 4, 2, 4, 6, 4, 6, 4, 2, 1] },
  deepdelve:{ root: 48, bpm: 65, major: false, chords: [0, 3, 5, 4], melody: [0, 4, 2, 1, 3, 7, 5, 4, 5, 2, 3, 2, 4, 6, 5, 1] },
  highpass: { root: 53, bpm: 75, major: true, chords: [0, 2, 3, 4], melody: [0, 4, 7, 6, 4, 2, 4, 6, 5, 7, 5, 3, 4, 6, 4, 1] },
  duskhall: { root: 52, bpm: 70, major: false, chords: [0, 6, 5, 4], melody: [0, 2, 4, 2, 1, 3, 6, 3, 2, 5, 4, 2, 4, 6, 7, 4] },
  sunken:   { root: 57, bpm: 74, major: false, chords: [0, 2, 3, 4], melody: [0, 4, 2, 7, 6, 4, 2, 4, 3, 5, 7, 5, 4, 6, 5, 1] },
  eclipse:  { root: 47, bpm: 68, major: false, chords: [0, 5, 3, 4], melody: [0, 4, 2, 0, 5, 7, 4, 2, 3, 2, 4, 5, 4, 6, 2, 1] },
};

const majorScale = [0, 2, 4, 5, 7, 9, 11];
const minorScale = [0, 2, 3, 5, 7, 8, 10];
export const audioDefaults = { musicVolume: .65, effectsVolume: .8 };
const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
const asVolume = (value, fallback) => {
  const mix = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
  return mix * mix;
};

export class GameAudio {
  constructor(context, settings) {
    this.context = context;
    this.master = context.createGain();
    this.music = context.createGain();
    this.duck = context.createGain();
    this.effects = context.createGain();
    this.ambience = context.createGain();
    this.master.gain.value = .72;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 12;
    limiter.ratio.value = 4;
    this.master.connect(limiter);
    limiter.connect(context.destination);
    this.music.connect(this.duck);
    this.duck.connect(this.master);
    this.effects.connect(this.master);
    this.ambience.connect(this.master);

    // A quiet echo leaves room for effects in the center of the mix.
    const delay = context.createDelay(.5);
    const echo = context.createGain();
    delay.delayTime.value = .29;
    echo.gain.value = .17;
    this.music.connect(delay);
    delay.connect(echo);
    echo.connect(this.duck);

    this.noiseBuffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const samples = this.noiseBuffer.getChannelData(0);
    let smoothed = 0;
    for (let i = 0; i < samples.length; i++) {
      smoothed = smoothed * .78 + (Math.random() * 2 - 1) * .22;
      samples[i] = smoothed;
    }

    this.enabled = false;
    this.timer = null;
    this.step = 0;
    this.next = 0;
    this.currentScene = { zone: "haven", battle: false };
    this.requestedScene = this.currentScene;
    this.lastCue = new Map();
    this.updateSettings(settings);
  }

  updateSettings(settings) {
    const wasEnabled = this.enabled;
    this.enabled = settings.sound !== false;
    const t = this.context.currentTime;
    const music = asVolume(settings.musicVolume, audioDefaults.musicVolume);
    const effects = asVolume(settings.effectsVolume, audioDefaults.effectsVolume);
    this.music.gain.setTargetAtTime(this.enabled ? music : 0, t, .04);
    this.effects.gain.setTargetAtTime(this.enabled ? effects : 0, t, .025);
    this.ambience.gain.setTargetAtTime(this.enabled ? music * .45 : 0, t, .08);
    if (this.enabled && !wasEnabled) this.next = 0;
  }

  start() {
    if (!this.enabled) return;
    if (this.context.state !== "running" && this.context.state !== "closed") this.context.resume().catch(() => {});
    if (this.timer === null) this.timer = setInterval(() => this.schedule(), 55);
    this.schedule();
  }

  dispose() {
    clearInterval(this.timer);
    this.timer = null;
    if (this.context.state !== "closed") this.context.close().catch(() => {});
  }

  setScene(zone, battle) {
    if (this.requestedScene.zone !== zone || this.requestedScene.battle !== battle) {
      this.requestedScene = { zone, battle };
    }
  }

  schedule() {
    if (!this.enabled || this.context.state !== "running") return;
    const now = this.context.currentTime;
    if (this.next < now) {
      this.next = now + .035;
      this.step = 0;
    }
    while (this.next < now + .19) {
      if (this.step % 8 === 0 && this.currentScene !== this.requestedScene) {
        this.currentScene = this.requestedScene;
        this.step = 0;
      }
      const theme = themes[this.currentScene.zone] || themes.haven;
      const beat = 60 / (theme.bpm + (this.currentScene.battle ? 24 : 0));
      this.playStep(theme, beat);
      this.next += beat / 2;
      this.step++;
    }
  }

  playStep(theme, beat) {
    const { battle } = this.currentScene;
    const scale = theme.major ? majorScale : minorScale;
    const note = (degree, octave = 0) => hz(theme.root + scale[degree % 7] + 12 * (octave + Math.floor(degree / 7)));
    const bar = Math.floor(this.step / 8) % 4;
    const within = this.step % 8;
    const chord = theme.chords[bar];
    const phrase = Math.floor(this.step / 32) % 2;
    const t = this.next;
    if (within === 0) {
      for (const degree of [0, 2, 4]) {
        this.tone(note(chord + degree), t, beat * 3.8, .026, this.music, "sine", .20);
      }
      if (!battle && bar % 2 === 0 && this.currentScene.zone !== "haven") {
        this.noise(t, 2.2, .024, this.ambience, "lowpass", this.currentScene.zone === "highpass" ? 780 : 410, .5);
      }
    }
    if (within === 0 || within === 4 || (battle && (within === 3 || within === 6))) {
      this.tone(note(chord + (within === 6 ? 4 : 0), -1), t, beat * (battle ? .52 : 1.7), battle ? .115 : .068, this.music, "triangle", .025);
    }
    if (within % 2 === 0 || (phrase && within === 7)) {
      const lead = within === 7 ? chord + 4 : theme.melody[bar * 4 + within / 2];
      const lifted = phrase && !battle && within === 4 ? lead + 7 : lead;
      this.tone(note(lifted, battle ? 0 : 1), t, beat * (within === 7 ? .46 : .83), battle ? .072 : .063, this.music, battle ? "triangle" : "sine");
      if (!battle && within < 6) this.tone(note(lifted, 2), t, .15, .019, this.music, "triangle");
    }
    if (battle && (within === 0 || within === 3 || within === 4 || within === 6)) {
      this.tone(105, t, .23, .17, this.music, "sine", .006, 42);
      if (within === 3 || within === 6) this.noise(t, .12, .085, this.music, "bandpass", 1350);
    }
    if (battle && within % 2 === 1) this.noise(t, .06, .045, this.music, "highpass", 4000);
  }

  envelope(node, bus, at, seconds, volume, attack) {
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + Math.min(attack, seconds * .45));
    gain.gain.exponentialRampToValueAtTime(.0001, at + seconds);
    node.connect(gain);
    gain.connect(bus);
    return () => { node.disconnect(); gain.disconnect(); };
  }

  tone(frequency, at, seconds, volume, bus, wave = "sine", attack = .014, endFrequency = null) {
    const oscillator = this.context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, at);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, at + seconds * .78);
    oscillator.onended = this.envelope(oscillator, bus, at, seconds, volume, attack);
    oscillator.start(at);
    oscillator.stop(at + seconds + .015);
  }

  noise(at, seconds, volume, bus, filterType, cutoff, attack = .01) {
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    source.buffer = this.noiseBuffer;
    filter.type = filterType;
    filter.frequency.value = cutoff;
    source.connect(filter);
    const disconnect = this.envelope(filter, bus, at, seconds, volume, attack);
    source.onended = () => { source.disconnect(); disconnect(); };
    source.start(at, Math.random() * .4, seconds + .02);
  }

  playTone(frequency, duration, wave) {
    if (!this.enabled || this.context.state !== "running") return;
    this.tone(frequency, this.context.currentTime + .008, duration, .084, this.effects, wave);
  }

  cue(name) {
    if (!this.enabled || this.context.state !== "running") return;
    const t = this.context.currentTime + .008;
    if (t - (this.lastCue.get(name) ?? -1) < .08) return;
    this.lastCue.set(name, t);
    const pitch = .93 + Math.random() * .14;
    const tone = (f, d, v, type = "sine", delay = 0, end = null) =>
      this.tone(f * pitch, t + delay, d, v, this.effects, type, .008, end ? end * pitch : null);
    const noise = (duration, volume, cutoff, type = "bandpass") => this.noise(t, duration, volume, this.effects, type, cutoff);
    const notes = (frequencies, delay, v, type = "sine") => frequencies.forEach((f, i) => tone(f, .28, v, type, delay * i));
    switch (name) {
      case "forge": noise(.09,.14,2410); notes([475,945,1410],.034,.095,"triangle"); break;
      case "distill": tone(340,.14,.08,"sine",0,740); notes([660,880,990],.065,.063); break;
      case "inscribe": notes([277,415,554,830],.09,.095); break;
      case "compose": notes([392,494,587,784],.035,.09,"triangle"); break;
      case "swing": noise(.13, .16, 1040); tone(245, .12, .06, "triangle", 0, 100); break;
      case "strike": noise(.11, .25, 1620); tone(146, .17, .18, "triangle", 0, 66); break;
      case "spell-hit": noise(.12, .15, 2100); tone(329, .20, .12, "sine", 0, 110); break;
      case "hurt": noise(.23, .26, 470, "lowpass"); tone(109, .26, .22, "triangle", 0, 44); break;
      case "block": noise(.12, .24, 2700); notes([583, 819, 1250], .017, .13, "triangle"); break;
      case "dodge": noise(.24, .24, 1150); tone(338, .17, .074, "sine", 0, 175); break;
      case "foot": noise(.075, .076, 380, "lowpass"); break;
      case "danger": tone(135, .20, .13, "triangle", 0, 95); tone(205, .20, .068, "sine", .065, 116); break;
      case "fire": noise(.25, .28, 920); tone(234, .29, .14, "triangle", 0, 77); break;
      case "ice": notes([988, 784, 1319], .025, .105, "triangle"); noise(.13, .095, 3500, "highpass"); break;
      case "lightning": noise(.15, .25, 2000, "highpass"); tone(520, .14, .18, "triangle", 0, 108); break;
      case "arrow": noise(.19, .19, 1900); tone(740, .11, .10, "sine", 0, 240); break;
      case "heal": notes([392, 494, 659, 784], .055, .15); break;
      case "shield": notes([293, 440, 587], .043, .13, "triangle"); break;
      case "magic": notes([330, 493, 659], .029, .115); noise(.13, .06, 1690); break;
      case "pickup": notes([659, 880], .066, .14); break;
      case "reward": notes([392, 493, 587, 784], .078, .14, "triangle"); this.duckMusic(t); break;
      case "victory": notes([392, 494, 587, 698, 784, 988], .112, .18, "triangle"); this.duckMusic(t); break;
      case "defeat": notes([392, 311, 262, 196], .135, .16, "triangle"); this.duckMusic(t); break;
      default: break;
    }
  }

  duckMusic(at) {
    this.duck.gain.cancelScheduledValues(at);
    this.duck.gain.setTargetAtTime(.34, at, .04);
    this.duck.gain.setTargetAtTime(1, at + .78, .28);
  }
}

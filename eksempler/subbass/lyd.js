// Subbass: klokke, mønster og lyd. Alt syntetiseres her, ingen lydfiler.
export const SPOR = ['hatt', 'klapp', 'stikk', 'sub', 'spark'];
const m = s => [...s.replace(/ /g, '')].map(c => c === 'x' ? 1 : 0);
// En groove per natt. sub = halvtoner fra grunntonen, akk = akkordtype, gang = akkordgang per takt.
export const NETTER = [
  { navn: 'Mørketid Lydlag', bpm: 142, rot: 41, swing: 0, vei: [0, 0, 3, -2], akk: [0, 3, 7, 10], sub: [0,0,0,0,0,0,12,0,0,0,0,3,0,0,-2,0],
    hatt: m('x.x. x.xx x.x. x.x.'), klapp: m('.... .... x... ...x'), stikk: m('.... x... .... x...'), subm: m('x... ..x. ...x ..x.'), spark: m('x... .... ..x. ....') },
  { navn: 'Kari Kjeller', bpm: 122, rot: 45, swing: .12, vei: [0, 0, -4, -2], akk: [0, 3, 7, 10, 14], sub: [0,0,0,0,0,0,0,7,0,0,0,0,0,0,10,12],
    hatt: m('..x. ..x. ..x. ..xx'), klapp: m('.... x... .... x...'), stikk: m('x..x ..x. .... ....'), subm: m('..x. ..xx ..x. ..x.'), spark: m('x... x... x... x...') },
  { navn: 'Betongblanda', bpm: 135, rot: 40, swing: 0, vei: [0, 0, 0, 1], akk: [0, 1, 7, 12], sub: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
    hatt: m('..x. ..x. ..x. ..x.'), klapp: m('.... .... .... x...'), stikk: m('...x .... ..x. ....'), subm: m('.xxx .xxx .xxx .xxx'), spark: m('x... x... x... x...') },
  { navn: 'DJ Fryseboks', bpm: 128, rot: 43, swing: 0, vei: [0, 0, 5, 3], akk: [0, 3, 7, 14], sub: [0,0,0,0,0,0,0,12,0,0,0,0,0,10,0,3],
    hatt: m('x.xx x.x. x.xx x.x.'), klapp: m('.... x... .... x...'), stikk: m('.... ..x. ...x ....'), subm: m('x..x ...x ..x. .x..'), spark: m('x..x .... ..x. ....') },
  { navn: 'Tante Trykk', bpm: 132, rot: 41, swing: .26, vei: [0, -2, -4, -2], akk: [0, 3, 7, 10, 14], sub: [0,0,0,0,0,0,0,3,0,0,0,0,0,0,-2,0],
    hatt: m('..x. ..xx ..x. .xx.'), klapp: m('.... x... .... x...'), stikk: m('..x. ...x .... ..x.'), subm: m('x..x .... .x.. ..x.'), spark: m('x... .... ..x. ....') },
  { navn: 'Stille natt', bpm: 60, rot: 38, swing: 0, vei: [0, -2, -5, 0], akk: [0, 7, 12, 14], sub: new Array(16).fill(0),
    hatt: m('.... .... .... ....'), klapp: m('.... .... .... ....'), stikk: m('x... .... .... ....'), subm: m('x... .... x... ....'), spark: m('.... .... .... ....') },
];
const hz = n => 440 * 2 ** ((n - 69) / 12), kl = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---- Instrumentene. Virker likt mot AudioContext og OfflineAudioContext. ---- */
export function byggAnlegg(ctx, vol = .6) {
  const G = (v, til) => { const g = ctx.createGain(); g.gain.value = v; til && g.connect(til); return g; };
  const F = (type, f, q, til) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; til && b.connect(til); return b; };
  const kurve = k => { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * k) / Math.tanh(k); } return c; };
  const vri = (k, til) => { const w = ctx.createWaveShaper(); w.curve = kurve(k); w.oversample = '2x'; til && w.connect(til); return w; };
  // master: musikk -> DJ-filter -> lim -> limiter -> volum
  const master = G(vol, ctx.destination);
  const tak = ctx.createDynamicsCompressor(); tak.threshold.value = -7; tak.knee.value = 2; tak.ratio.value = 20; tak.attack.value = .002; tak.release.value = .12;
  const myk = vri(1.15, master); tak.connect(myk);
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -16; lim.knee.value = 10; lim.ratio.value = 2.4; lim.attack.value = .018; lim.release.value = .2; lim.connect(tak);
  const inn = G(.33, lim), hp = F('highpass', 12, .7, inn), lp = F('lowpass', 20000, .7, hp), buss = G(1, lp), fx = G(.42, lim);
  const pump = G(1, buss), trommer = G(1.35, buss), kick = G(1, buss);
  // støy
  const N = ctx.sampleRate * 2, stoy = ctx.createBuffer(1, N, ctx.sampleRate), sd = stoy.getChannelData(0); let s = 9; for (let i = 0; i < N; i++) { s = (s * 16807) % 2147483647; sd[i] = s / 1073741824 - 1; }
  // kjellerrommet: kort, mørk klang
  const kl2 = ctx.createBuffer(2, ctx.sampleRate * 1.7, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = kl2.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; s = (s * 16807) % 2147483647; const k = .5 - u * .42; l += (s / 1073741824 - 1 - l) * k; d[i] = l * (1 - u) ** 2 * Math.exp(-u * 4); } }
  const rom = ctx.createConvolver(); rom.buffer = kl2; const romHp = F('highpass', 220, .5, rom); rom.connect(G(.55, pump)); const tilRom = G(1, romHp);
  // punktert åttendedels-delay i stereo
  const dl = ctx.createDelay(2), dr = ctx.createDelay(2), tb = G(.46), dlp = F('lowpass', 2300, .4), dhp = F('highpass', 320, .4), sam = ctx.createChannelMerger(2);
  const tilDelay = G(1, dhp); dhp.connect(dlp); dlp.connect(dl); dl.connect(dr); dr.connect(tb); tb.connect(dhp); dl.connect(sam, 0, 0); dr.connect(sam, 0, 1); sam.connect(G(.5, pump)); sam.connect(G(.25, tilRom));
  // sub: mettes så den høres på små høyttalere også
  const subUt = G(.46, pump), subLp = F('lowpass', 420, .5, subUt), subV = vri(2.4, subLp);
  const kv = vri(1.9, kick);
  let dropp = fx; // egen buss per drop, så den kan avbrytes
  const kjor = (n, t, l) => { n.start(t); n.stop(t + l); };
  const A = {
    buss, master, lp, hp,
    tempo(sd) { const t = ctx.currentTime; dl.delayTime.setTargetAtTime(kl(sd * 3, .02, 1.9), t, .03); dr.delayTime.setTargetAtTime(kl(sd * 3, .02, 1.9), t, .03); },
    volum(v) { master.gain.setTargetAtTime(v, ctx.currentTime, .05); },
    filter(v) { const t = ctx.currentTime; lp.frequency.setTargetAtTime(v < -.02 ? 20000 * (110 / 20000) ** Math.pow(-v, .75) : 20000, t, .025); hp.frequency.setTargetAtTime(v > .02 ? 12 * (3800 / 12) ** Math.pow(v, .7) : 12, t, .025); const q = .7 + Math.min(1, Math.abs(v) * 2) * 3.2; lp.Q.setTargetAtTime(v < 0 ? q : .7, t, .03); hp.Q.setTargetAtTime(v > 0 ? q : .7, t, .03); },
    spark(t, v = 1) {
      const o = ctx.createOscillator(), g = G(0, kv); o.connect(g);
      o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(74, t + .035); o.frequency.exponentialRampToValueAtTime(46, t + .13); o.frequency.exponentialRampToValueAtTime(41, t + .4);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.95 * v, t + .002); g.gain.setValueAtTime(.95 * v, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .42); kjor(o, t, .45);
      const n = ctx.createBufferSource(); n.buffer = stoy; const nf = F('bandpass', 3400, .7, null), ng = G(0, kick); n.connect(nf); nf.connect(ng); ng.gain.setValueAtTime(.32 * v, t); ng.gain.exponentialRampToValueAtTime(.001, t + .016); n.start(t, .3); n.stop(t + .03);
      pump.gain.cancelScheduledValues(t); pump.gain.setValueAtTime(1, t); pump.gain.linearRampToValueAtTime(.26, t + .012); pump.gain.setTargetAtTime(1, t + .07, .075);
    },
    sub(t, note, len, v = 1) {
      const f = hz(note), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = G(0, subV), g2 = G(.16, g); o.connect(g); o2.type = 'triangle'; o2.connect(g2); o.frequency.value = f; o2.frequency.value = f * 2;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.62 * v, t + .012); g.gain.setValueAtTime(.62 * v, t + Math.max(.02, len - .04)); g.gain.linearRampToValueAtTime(0, t + len); kjor(o, t, len + .02); kjor(o2, t, len + .02);
    },
    hatt(t, v = 1, lang = false) {
      const L = lang ? .19 : .05, n = ctx.createBufferSource(); n.buffer = stoy; const f = F('highpass', 7600, .8), g = G(0, trommer); n.connect(f); f.connect(g);
      for (const q of [5170, 6840, 8210]) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = q; const og = G(.05, f); o.connect(og); kjor(o, t, L + .05); }
      g.gain.setValueAtTime(.21 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + L); n.start(t, (t * 7.3) % 1.4); n.stop(t + L + .02);
    },
    klapp(t, v = 1) {
      const n = ctx.createBufferSource(); n.buffer = stoy; const f = F('bandpass', 1500, .9), h = F('highpass', 700, .5), g = G(0, trommer); n.connect(f); f.connect(h); h.connect(g); g.connect(G(.28, tilRom));
      const a = g.gain; for (const [d, x] of [[0, .6], [.011, .5], [.023, .85]]) { a.setValueAtTime(x * v, t + d); a.exponentialRampToValueAtTime(x * v * .2, t + d + .009); } a.setValueAtTime(.8 * v, t + .034); a.exponentialRampToValueAtTime(.001, t + .2); n.start(t, .1); n.stop(t + .24);
    },
    stikk(t, noter, v = 1, len = .22) {
      const g = G(0, pump), f = F('lowpass', 400, 5, g); g.connect(G(.55, tilDelay)); g.connect(G(.22, tilRom));
      const lang = len > 1; f.frequency.setValueAtTime(lang ? 260 : 500, t); f.frequency.exponentialRampToValueAtTime(lang ? 1100 : 3000, t + (lang ? len * .5 : .012)); f.frequency.exponentialRampToValueAtTime(300, t + len);
      const topp = .15 * v; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(topp, t + (lang ? .6 : .004)); g.gain.exponentialRampToValueAtTime(.001, t + len + .04);
      noter.forEach((n, i) => { for (const d of [-7, 7]) { const o = ctx.createOscillator(); o.type = i % 2 ? 'square' : 'sawtooth'; o.frequency.value = hz(n + 12); o.detune.value = d + i; o.connect(i % 2 ? G(.45, f) : f); kjor(o, t, len + .06); } });
    },
    avbryt() { if (dropp === fx) return; const t = ctx.currentTime; dropp.gain.setTargetAtTime(0, t, .02); dropp = fx; hp.frequency.cancelScheduledValues(t); hp.frequency.setTargetAtTime(12, t, .03); },
    sug(t, slutt) { // oppbygging: støy som stiger
      dropp = G(1, fx); hp.Q.setValueAtTime(.7, t);
      const n = ctx.createBufferSource(); n.buffer = stoy; n.loop = true; const f = F('bandpass', 300, 1.6), g = G(0, dropp); n.connect(f); f.connect(g); f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(7200, slutt); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, slutt - .02); g.gain.linearRampToValueAtTime(0, slutt); kjor(n, t, slutt - t + .05);
      const o = ctx.createOscillator(), og = G(0, dropp), of = F('lowpass', 1800, 1, og); o.type = 'sawtooth'; o.connect(of); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(660, slutt); og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.075, slutt - .02); og.gain.linearRampToValueAtTime(0, slutt); kjor(o, t, slutt - t + .05);
      hp.frequency.cancelScheduledValues(t); hp.frequency.setValueAtTime(20, t); hp.frequency.exponentialRampToValueAtTime(700, slutt); hp.frequency.setValueAtTime(12, slutt + .001);
    },
    smell(t) {
      const o = ctx.createOscillator(), g = G(0, dropp), w = vri(1.6, g); o.connect(w); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(43, t + .18); o.frequency.exponentialRampToValueAtTime(27, t + 1.7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.6, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + 1.8); kjor(o, t, 1.9);
      const n = ctx.createBufferSource(); n.buffer = stoy; n.loop = true; const f = F('lowpass', 9000, .4), ng = G(0, dropp); n.connect(f); f.connect(ng); ng.connect(G(.4, tilRom)); f.frequency.setValueAtTime(9000, t); f.frequency.exponentialRampToValueAtTime(500, t + 1.8); ng.gain.setValueAtTime(.24, t); ng.gain.exponentialRampToValueAtTime(.001, t + 1.9); kjor(n, t, 2);
    },
  };
  return A;
}

/* ---- Klokka. Går på lydklokka når lyden er på, ellers på skjermklokka. ---- */
export class Klokke {
  constructor() { this.t0 = 0; this.p0 = 0; this.gaar = true; this.lyd = false; this.ctx = null; this.A = null; this.vol = .55; this.fil = 0; this.drop = null; this.neste = 0; this.demo = null; this.last(1); this.t0 = this.naa(); }
  stopp() { if (this.drop && this.raa() < this.drop.hit + 2) this.A?.avbryt(); this.drop = null; this.A?.filter(this.fil); }
  bygger() { return !!this.drop && this.raa() < this.drop.hit; }
  naa() { return this.lyd ? this.ctx.currentTime : performance.now() / 1000; }
  get sd() { return 15 / this.bpm; }
  pos() { if (this.demo != null) return this.demo; return this.gaar ? this.p0 + (this.naa() - this.t0 - (this.lyd ? Math.min(.25, this.ctx.outputLatency || .02) : 0)) / this.sd : this.p0; }
  raa() { return this.gaar ? this.p0 + (this.naa() - this.t0) / this.sd : this.p0; }
  anker() { const p = this.raa(); this.p0 = p; this.t0 = this.naa(); return p; }
  last(i) { if (this.bpm) this.stopp(); const n = NETTER[i]; this.natt = i; if (this.bpm) this.anker(); this.bpm = n.bpm; this.swing = n.swing; this.n = n; this.m = [n.hatt, n.klapp, n.stikk, n.subm, n.spark].map(a => a.slice()); this.A?.tempo(this.sd); }
  tempo(b) { if (this.bygger()) this.stopp(); this.anker(); this.bpm = b; this.A?.tempo(this.sd); }
  spill(v) { if (v === this.gaar) return; if (v) { this.t0 = this.naa(); this.p0 = Math.ceil(this.p0 / 16) * 16; this.neste = this.p0; this.gaar = true; } else { this.p0 = this.raa(); this.gaar = false; this.stopp(); } }
  async paa() {
    if (!this.ctx) { this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); this.A = byggAnlegg(this.ctx, 0); this.A.tempo(this.sd); this.A.filter(this.fil); }
    await this.ctx.resume(); const p = this.raa(); this.lyd = true; this.p0 = p; this.t0 = this.naa(); this.neste = Math.ceil(p + .01); this.drop = null; this.A.volum(this.vol * .8); this.pumpen ??= setInterval(() => this.planlegg(), 25);
  }
  av() { if (!this.lyd) return; const p = this.raa(); this.A.volum(0); this.stopp(); this.lyd = false; this.p0 = p; this.t0 = this.naa(); clearInterval(this.pumpen); this.pumpen = null; setTimeout(() => { if (!this.lyd) this.ctx.suspend(); }, 250); }
  volum(v) { this.vol = v; if (this.lyd) this.A.volum(v * .8); }
  filter(v) { this.fil = v; this.A?.filter(v); }
  // trykker du midt i takta, bygger den til første taktstart som er minst sju slag unna
  slipp() { if (this.drop && this.raa() < this.drop.hit + 8) return this.drop; if (!this.gaar) this.spill(true); const s = Math.ceil(this.raa() + .3), hit = Math.ceil((s + (this.bpm < 80 ? 6 : 27)) / 16) * 16; this.drop = { start: s, hit }; if (this.lyd) { const t = this.tid(s), h = this.tid(hit); this.A.sug(t, h - this.sd * 1.5); this.A.smell(h); } return this.drop; }
  tid(p) { return this.t0 + (p - this.p0) * this.sd; }
  dempet(s) { return this.drop && s >= this.drop.start && s < this.drop.hit; }
  aktiv(tr, s) { const i = ((s % 16) + 16) % 16; if (!this.m[tr][i]) return false; if (this.dempet(s) && (tr >= 3 || s >= this.drop.hit - 2)) return false; return true; }
  // tid siden sporet sist slo, i sekunder
  alder(tr, p) { const s0 = Math.floor(p); for (let k = 0; k < 17; k++) if (this.aktiv(tr, s0 - k)) return (p - s0 + k) * this.sd; return 99; }
  sublengde(i) { let l = 1; while (l < 8 && !this.m[3][(i + l) % 16]) l++; return this.bpm < 80 ? l : Math.min(l, 4); }
  planlegg() { if (!this.lyd || !this.gaar) return; const til = this.ctx.currentTime + .14; while (this.tid(this.neste) < til) { const s = this.neste++, t = this.tid(s); if (t < this.ctx.currentTime - .02) continue; this.slaa(s, Math.max(t, this.ctx.currentTime)); } }
  slaa(s, t, A = this.A) {
    const i = s % 16, n = this.n, tr = n.vei[Math.floor(s / 16) % 4], sw = i % 2 ? this.swing * this.sd : 0; t += sw;
    if (this.aktiv(4, s)) A.spark(t, i % 4 ? .86 : 1);
    if (this.aktiv(3, s)) A.sub(t, n.rot + tr - 12 + n.sub[i], this.sublengde(i) * this.sd * .94);
    if (this.aktiv(2, s)) A.stikk(t, n.akk.map(a => n.rot + 12 + tr + a), 1, this.bpm < 80 ? 16 * this.sd : .24);
    if (this.aktiv(1, s)) A.klapp(t);
    if (this.aktiv(0, s)) A.hatt(t, i % 4 === 2 ? 1 : .6, i % 4 === 2 && !this.m[0][(i + 1) % 16]);
    if (this.dempet(s)) { const u = (s - this.drop.start) / (this.drop.hit - this.drop.start), hver = u < .4 ? 4 : u < .72 ? 2 : 1; if (s < this.drop.hit - 2 && s % hver === 0) A.klapp(t, .25 + u * .55); }
  }
}

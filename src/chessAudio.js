// =========================================================================
// Amir Temur Shaxmati — Sof Web Audio API Ovoz Effektlari
// Tashqi mp3 fayllarsiz brauzerda toza yog'och/tosh/oltin tovushlar chiqaradi.
// =========================================================================

let soundEnabled = true;
let audioCtx = null;

function ensureCtx() {
  if (!soundEnabled) return null;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) {
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundEnabled(val) {
  soundEnabled = Boolean(val);
}

export function isSoundEnabled() {
  return soundEnabled;
}

function playTone(freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.14, delay = 0) {
  const ctx = ensureCtx();
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playMoveSound() {
  // Marmar donaning taxtaga yumshoq qo'yilishi
  playTone(320, 140, 0.09, 'triangle', 0.16, 0);
  playTone(620, 260, 0.045, 'sine', 0.06, 0.008);
}

export function playCaptureSound() {
  // Kuchliroq zarba va tosh chirsillashi
  playTone(210, 72, 0.18, 'sawtooth', 0.11, 0);
  playTone(460, 120, 0.14, 'triangle', 0.16, 0.015);
}

export function playCheckSound() {
  // Oltin qo'ng'iroqcha ogohlantirishi (Shoh!)
  playTone(880, 880, 0.22, 'sine', 0.10, 0);
  playTone(1175, 1175, 0.28, 'triangle', 0.09, 0.08);
}

export function playGameEndSound(isDraw = false) {
  if (isDraw) {
    playTone(440, 440, 0.26, 'sine', 0.10, 0);
    playTone(554, 554, 0.34, 'sine', 0.09, 0.16);
    return;
  }
  playTone(392, 392, 0.22, 'triangle', 0.11, 0);
  playTone(494, 494, 0.22, 'triangle', 0.11, 0.14);
  playTone(587, 587, 0.28, 'triangle', 0.12, 0.28);
  playTone(784, 784, 0.52, 'sine', 0.12, 0.44);
}

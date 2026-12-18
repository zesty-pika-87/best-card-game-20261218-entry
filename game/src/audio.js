// Tiny synthesized chimes; no audio files needed.
let context = null;
export function chime(freq = 660, seconds = 0.12) {
  try {
    context = context || new (window.AudioContext || window.webkitAudioContext)();
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.frequency.value = freq;
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + seconds);
    osc.connect(gain).connect(context.destination);
    osc.start();
    osc.stop(context.currentTime + seconds);
  } catch { /* sound is optional */ }
}
export function fanfare() {
  [523, 659, 784, 1046].forEach((freq, i) => setTimeout(() => chime(freq, 0.22), i * 130));
}

// Sound: tiny WebAudio synth blips, made in code. No audio files, no network.
// M toggles mute; the first user gesture creates the audio context.
let context = null;

function ctx() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function blip(freq, ms, type, gainValue) {
  const audio = ctx();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + ms / 1000);
}

export function playSound(kind, muted) {
  if (muted) return;
  try {
    if (kind === 'pick') blip(520, 60, 'sine', 0.08);
    else if (kind === 'good') { blip(660, 120, 'triangle', 0.12); setTimeout(() => blip(880, 160, 'triangle', 0.12), 90); }
    else if (kind === 'bonus') { blip(660, 100, 'triangle', 0.12); setTimeout(() => blip(880, 100, 'triangle', 0.12), 80); setTimeout(() => blip(1320, 180, 'triangle', 0.12), 160); }
    else if (kind === 'bad') blip(160, 180, 'sawtooth', 0.08);
    else if (kind === 'round') { blip(523, 120, 'triangle', 0.1); setTimeout(() => blip(784, 200, 'triangle', 0.1), 120); }
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}

export function unlockAudio() {
  try { ctx(); } catch { /* no audio available */ }
}

/**
 * CodeLingo Synthesized Sound Engine (100% offline via Web Audio API)
 */
(function (global) {
  'use strict';

  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(freq, duration, type, delay, volume) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  const audio = {
    setEnabled(val) {
      enabled = !!val;
    },
    isEnabled() {
      return enabled;
    },
    correct() {
      playTone(523.25, 0.11, 'triangle', 0, 0.14);
      playTone(659.25, 0.16, 'triangle', 0.08, 0.14);
    },
    wrong() {
      playTone(220, 0.14, 'sawtooth', 0, 0.09);
      playTone(175, 0.22, 'sawtooth', 0.1, 0.09);
    },
    complete() {
      playTone(523.25, 0.12, 'triangle', 0, 0.14);
      playTone(659.25, 0.12, 'triangle', 0.1, 0.14);
      playTone(783.99, 0.14, 'triangle', 0.2, 0.14);
      playTone(1046.5, 0.35, 'triangle', 0.32, 0.16);
    },
    tap() {
      playTone(440, 0.04, 'sine', 0, 0.05);
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = audio;
  } else {
    global.CodeLingoAudio = audio;
  }
})(typeof window !== 'undefined' ? window : globalThis);

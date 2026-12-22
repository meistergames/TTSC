// Shared by the football-IQ games: the app's dark look, the language from the app, short sounds,
// and the level/XP line on the end screen (the app works out the XP and sends it back).
(function () {
  const root = document.documentElement, g = document.currentScript?.dataset.g || '';
  root.dataset.g = g; root.dataset.theme = 'dark';
  const inApp = window.parent !== window;
  if (inApp) root.classList.add('in-app');
  try { const c = getComputedStyle(parent.document.documentElement).getPropertyValue('--red').trim(); if (c) root.style.setProperty('--club', c); } catch (e) { /* not inside the app */ }
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* older phones */ }

  // ---- sounds (made in the browser, no files) ----
  const KEY = 'ttsc_iq_sound';
  let on = true; try { on = localStorage.getItem(KEY) !== '0'; } catch (e) { /* private mode */ }
  let ac = null;
  const ctx = () => {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  addEventListener('pointerdown', ctx, { passive: true });
  function tone(f, d, type = 'sine', v = 0.14, at = 0, f2 = 0) {
    const a = on && ctx(); if (!a) return;
    const t0 = a.currentTime + at, o = a.createOscillator(), gn = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v, t0 + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(gn).connect(a.destination); o.start(t0); o.stop(t0 + d + 0.05);
  }
  function whistle(at = 0, d = 0.28) { // referee whistle: a high tone with a fast trill
    const a = on && ctx(); if (!a) return;
    const t0 = a.currentTime + at, o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), gn = a.createGain();
    o.type = 'sine'; o.frequency.value = 2650; lfo.frequency.value = 38; lg.gain.value = 140;
    lfo.connect(lg).connect(o.frequency);
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.09, t0 + 0.02); gn.gain.setValueAtTime(0.09, t0 + d - 0.04); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(gn).connect(a.destination); o.start(t0); lfo.start(t0); o.stop(t0 + d + 0.05); lfo.stop(t0 + d + 0.05);
  }
  window.SFX = {
    ok() { tone(660, 0.12, 'triangle'); tone(990, 0.2, 'triangle', 0.14, 0.09); },
    bad() { tone(220, 0.3, 'sawtooth', 0.06, 0, 120); },
    tap() { tone(700, 0.05, 'square', 0.04); },
    start() { whistle(0, 0.22); },
    end() { whistle(0, 0.2); whistle(0.3, 0.2); whistle(0.6, 0.55); },
    up() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.13, i * 0.1)); },
  };

  // sound on/off next to the level picker
  addEventListener('DOMContentLoaded', () => {
    const h = document.querySelector('header'); if (!h) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'iq-snd';
    const show = () => { b.textContent = on ? '🔊' : '🔇'; b.setAttribute('aria-label', on ? 'Sound off' : 'Sound on'); };
    b.onclick = () => { on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* ignore */ } show(); if (on) SFX.tap(); };
    show(); (h.querySelector('#lvl')?.parentNode || h).appendChild(b);
  });

  // the app answers a finished game with the XP it gave: { source:'ttsc-app', xp:{ gain, lv, pct, up, label } }
  addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || !d || d.source !== 'ttsc-app' || !d.xp) return;
    const x = d.xp, box = document.querySelector('#endBox:not([hidden])') || document.getElementById('qNarr'); if (!box) return;
    box.querySelector('.iq-xp')?.remove();
    const el = document.createElement('div'); el.className = 'iq-xp';
    el.innerHTML = '<b></b><span></span><i><span style="width:0"></span></i>' + (x.up ? '<em></em>' : '');
    el.querySelector('b').textContent = '+' + x.gain + ' XP';
    el.querySelector('span').textContent = x.label;
    if (x.up) el.querySelector('em').textContent = '⬆️ ' + x.up;
    box.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.querySelector('i span').style.width = Math.round(x.pct) + '%'; }));
    if (x.up) SFX.up();
  });
})();

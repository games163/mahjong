/* sfx.js — P-001 «Маджонг+» | Версия: 4.0 (Анти-клиппинг, мягкий тон ошибки, задержка победного аккорда) */
'use strict';
(function () {
  if (typeof window === 'undefined') { return; }
  var ctx = null;
  var lastPlayMs = {};

  function getCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { ctx = new AC(); }
    }
    if (ctx && ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
    return ctx;
  }

  function unlockAudio() {
    var c = getCtx();
    if (c && c.state === 'suspended') { c.resume().catch(function () {}); }
  }
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });

  function tone(freq, type, duration, gainVal, delay) {
    var c = getCtx();
    if (!c) { return; }
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.onended = function () {
      try { osc.disconnect(); gain.disconnect(); } catch (e) {}
    };
    osc.start(now);
    osc.stop(now + duration);
  }

  function slideTone(fStart, fEnd, type, duration, gainVal, delay) {
    var c = getCtx();
    if (!c) { return; }
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.onended = function () {
      try { osc.disconnect(); gain.disconnect(); } catch (e) {}
    };
    osc.start(now);
    osc.stop(now + duration);
  }

  window.PAP_SFX = {
    suspend: function () {
      try { if (ctx && ctx.state === 'running') { ctx.suspend().catch(function () {}); } } catch (e) {}
    },
    resume: function () {
      try { if (ctx && ctx.state === 'suspended') { ctx.resume().catch(function () {}); } } catch (e) {}
    },
    play: function (kind, combo) {
      try {
        var now = Date.now();
        if (lastPlayMs[kind] && (now - lastPlayMs[kind]) < 55) { return; }
        lastPlayMs[kind] = now;

        if (kind === 'select') {
          tone(520, 'triangle', 0.055, 0.14, 0);
        } else if (kind === 'error') {
          slideTone(220, 150, 'triangle', 0.12, 0.11, 0);
        } else if (kind === 'pair') {
          var step = Math.max(0, Math.min((combo || 1) - 1, 8));
          var mult = Math.pow(1.06, step);
          tone(660 * mult, 'triangle', 0.08, 0.18, 0);
          tone(990 * mult, 'sine', 0.14, 0.16, 0.05);
        } else if (kind === 'buy') {
          tone(784, 'sine', 0.09, 0.16, 0);
          tone(1174.66, 'triangle', 0.18, 0.16, 0.06);
        } else if (kind === 'win') {
          var notes = [523.25, 659.25, 783.99, 1046.5];
          for (var i = 0; i < notes.length; i++) {
            tone(notes[i], 'triangle', 0.35, 0.18, i * 0.11 + 0.12);
          }
        }
      } catch (e) {}
    }
  };
})();
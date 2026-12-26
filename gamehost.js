/* gamehost.js — P-001 «Маджонг+» | Версия: 6.0 (SafeArea, точные пропорции, iOS orientationchange, авто-сброс touch hover) */
'use strict';
var PAPHost = (function () {
  var canvas = null, ctx = null, cfg = null;
  var updaters = [], renderers = [], resizers = [];
  var last = 0, dpr = 1, forceRender = true;
  var pointer = { x: -1000, y: -1000, down: false, isTouch: false };
  var view = { w: 1024, h: 768, scale: 1, cssW: 1024, cssH: 768, portrait: false };

  function fit() {
    var bw = document.body && document.body.clientWidth;
    var bh = document.body && document.body.clientHeight;
    var vw = bw || window.innerWidth || document.documentElement.clientWidth || 1024;
    var vh = bh || window.innerHeight || document.documentElement.clientHeight || 768;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);

    var isPortrait = vh > vw * 1.05;
    var logW, logH, s;

    if (isPortrait) {
      logW = 600;
      logH = Math.max(820, Math.round(600 * (vh / Math.max(1, vw))));
      s = vw / logW;
      if (logH * s > vh) {
        s = vh / logH;
        logW = Math.round(vw / s);
      }
    } else {
      logH = 768;
      logW = Math.max(960, Math.round(768 * (vw / Math.max(1, vh))));
      s = vh / logH;
      if (logW * s > vw) {
        s = vw / logW;
        logH = Math.round(vh / s);
      }
    }

    view.w = logW;
    view.h = logH;
    view.scale = Math.max(0.1, s);
    view.cssW = vw;
    view.cssH = vh;
    view.portrait = isPortrait;
    forceRender = true;

    for (var i = 0; i < resizers.length; i++) {
      try { resizers[i](view); } catch (e) {}
    }
  }

  function clientToLogical(clientX, clientY) {
    if (!canvas || !view.scale) { return { x: -1000, y: -1000 }; }
    var rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / view.scale,
      y: (clientY - rect.top) / view.scale
    };
  }

  function updatePointer(e) {
    if (!canvas || !cfg) { return; }
    var p = clientToLogical(e.clientX, e.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.isTouch = (e.pointerType === 'touch' || e.pointerType === 'pen');
  }

  function loop() {
    window.requestAnimationFrame(loop);
    var now = Date.now();
    var dt = Math.min(now - last, 100);
    last = now;
    for (var i = 0; i < updaters.length; i++) {
      try { updaters[i](dt); } catch (e) {}
    }

    var shouldDraw = forceRender;
    for (var j = 0; j < renderers.length; j++) {
      if (!renderers[j].needsRender || renderers[j].needsRender()) { shouldDraw = true; break; }
    }
    if (shouldDraw) {
      forceRender = false;
      ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, 0, 0);
      for (var k = 0; k < renderers.length; k++) {
        try { renderers[k](ctx, view); } catch (e) {}
      }
    }
  }

  return {
    init: function (c) {
      cfg = c;
      canvas = document.getElementById('pap-canvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'pap-canvas';
        document.body.appendChild(canvas);
      }
      ctx = canvas.getContext('2d');
      window.addEventListener('resize', fit);
      window.addEventListener('orientationchange', function () {
        fit();
        setTimeout(fit, 180);
      });
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      canvas.addEventListener('pointermove', updatePointer);
      canvas.addEventListener('pointerdown', function (e) { pointer.down = true; updatePointer(e); forceRender = true; });
      window.addEventListener('pointerup', function (e) {
        pointer.down = false;
        if (e && (e.pointerType === 'touch' || e.pointerType === 'pen')) {
          pointer.x = -1000;
          pointer.y = -1000;
          forceRender = true;
        }
      });
      window.addEventListener('pointercancel', function () {
        pointer.down = false;
        pointer.x = -1000;
        pointer.y = -1000;
        forceRender = true;
      });
      canvas.addEventListener('pointerleave', function () { pointer.x = -1000; pointer.y = -1000; });

      fit();
      last = Date.now();
      window.requestAnimationFrame(loop);
    },
    getCanvas: function () { return canvas; },
    getPointer: function () { return pointer; },
    getView: function () { return view; },
    toLogical: clientToLogical,
    invalidate: function () { forceRender = true; },
    onUpdate: function (cb) { updaters.push(cb); },
    onRender: function (cb) { renderers.push(cb); },
    onResize: function (cb) { resizers.push(cb); }
  };
})();

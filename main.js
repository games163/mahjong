/* main.js — P-001 «Маджонг+» | Версия: 3.0 (Пауза таймеров при скрытии + защита звука во время рекламы) */
'use strict';
(function () {
  function boot() {
    PAPSdk.init().then(function (bridge) {
      PAPSave.init(bridge, PAPBus);
      PAPHost.init(PAPConfig);
      return PAPGame.init({ host: PAPHost, bridge: bridge, bus: PAPBus, save: PAPSave, config: PAPConfig }).then(function () {
        return bridge;
      });
    }).then(function (bridge) {
      var nos = document.getElementById('pap-noscript');
      if (nos && nos.parentNode) { nos.parentNode.removeChild(nos); }
      window.requestAnimationFrame(function () {
        if (bridge && typeof bridge.loadingReady === 'function') { bridge.loadingReady(); }
      });

      var onVisChange = function () {
        var sfx = (typeof window !== 'undefined' && window.PAP_SFX) || null;
        if (document.visibilityState === 'hidden') {
          PAPSave.flushOnHide();
          if (typeof PAPGame.onPause === 'function') { PAPGame.onPause(true); }
          if (bridge && typeof bridge.gameplayStop === 'function') { bridge.gameplayStop(); }
          if (sfx && typeof sfx.suspend === 'function') { sfx.suspend(); }
        } else if (document.visibilityState === 'visible') {
          var adActive = (typeof PAPGame.isAdBusy === 'function' && PAPGame.isAdBusy());
          if (!adActive && sfx && typeof sfx.resume === 'function') { sfx.resume(); }
          if (typeof PAPGame.onPause === 'function') { PAPGame.onPause(false); }
          if (typeof PAPGame.isPlaying === 'function' && PAPGame.isPlaying()) {
            if (bridge && typeof bridge.gameplayStart === 'function') { bridge.gameplayStart(); }
          }
        }
      };
      document.addEventListener('visibilitychange', onVisChange);
      window.addEventListener('pagehide', function () { PAPSave.flushOnHide(); });
    }).catch(function (e) {
      var nos = document.getElementById('pap-noscript');
      if (nos) {
        nos.className = 'pap-err';
        nos.textContent = 'Ошибка запуска: ' + (e && e.message ? e.message : e);
      }
    });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); }
  else { boot(); }
})();

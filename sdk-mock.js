/* sdk-mock.js — P-001 «Маджонг+» | Версия: 1.2 (Поддержка VK Bridge) */
'use strict';
(function () {
  if (typeof window === 'undefined') { return; }
  if (window.YaGames || window.vkBridge) { return; }
  window.PAP_NO_SDK = true;
})();

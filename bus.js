/* bus.js — P-001 «Маджонг+» | Версия: 1.3 (Чистая шина игровых событий) */
'use strict';
var PAPBus = (function () {
  var EV = {
    COINS_CHANGED: 'coins-changed',
    PAIR_MATCHED: 'pair-matched',
    LEVEL_COMPLETE: 'level-complete',
    UNDO_USED: 'undo-used',
    HINT_USED: 'hint-used',
    SHUFFLE_USED: 'shuffle-used',
    DAILY_CLAIMED: 'daily-claimed',
    REWARD_GRANTED: 'reward-granted'
  };
  var handlers = {};
  function on(ev, cb) {
    if (typeof cb !== 'function') { return; }
    (handlers[ev] = handlers[ev] || []).push(cb);
  }
  function emit(ev, payload) {
    var list = handlers[ev] || [];
    for (var i = 0; i < list.length; i++) {
      try { list[i](payload || {}); } catch (e) {}
    }
  }
  return { events: EV, on: on, emit: emit };
})();

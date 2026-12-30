/* save.js — P-001 «Маджонг+» | Версия: 10.0 (Сжатие starsStr, 30д сезон, анти-перевод часов 15м, защита заморозки и токенов) */
'use strict';
var PAPSave = (function () {
  var KEY = 'pap_save_v1';
  var bridge = null, bus = null;
  var state = null;
  var timer = null;

  var SUPPORTED_LANGS = new Array('ru', 'en', 'tr', 'es', 'de', 'fr', 'zh', 'hi', 'ar');
  var LANG_TO_COUNTRY = {
    ru: 'RU', en: 'US', tr: 'TR', es: 'ES', de: 'DE', fr: 'FR', zh: 'CN', hi: 'IN', ar: 'SA'
  };

  function nowMs() {
    var t = (bridge && typeof bridge.nowMs === 'function') ? bridge.nowMs() : Date.now();
    var maxAllowed = t + 900000;
    if (state && typeof state.lastServerMs === 'number' && state.lastServerMs > maxAllowed) {
      state.lastServerMs = t;
      if (state.wheel && state.wheel.lastFreeMs > t) { state.wheel.lastFreeMs = 0; }
      if (state.lastGiftMs > t) { state.lastGiftMs = 0; }
      if (state.lastHappyAdMs > t) { state.lastHappyAdMs = 0; }
      if (state.happyUntilMs > t + 900000) { state.happyUntilMs = 0; }
    }
    if (state && typeof state.lastServerMs === 'number' && t < state.lastServerMs) {
      return state.lastServerMs;
    }
    if (state) { state.lastServerMs = t; }
    return t;
  }

  function todayUTC() {
    var d = new Date(nowMs());
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return d.getUTCFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  function yesterdayUTC() {
    var p = todayUTC().split('-');
    var d = new Date(Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)) - 86400000);
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return d.getUTCFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  function twoDaysAgoUTC() {
    var p = todayUTC().split('-');
    var d = new Date(Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)) - 172800000);
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return d.getUTCFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  function monthKeyUTC() { return todayUTC().slice(0, 7); }

  function weekKeyUTC() {
    var d = new Date(nowMs());
    var day = d.getUTCDay();
    var diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
    var mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), diff));
    var m = mon.getUTCMonth() + 1, dt = mon.getUTCDate();
    return mon.getUTCFullYear() + '-W' + (m < 10 ? '0' + m : m) + '-' + (dt < 10 ? '0' + dt : dt);
  }

  function isDateStr(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function isMonthStr(s) { return typeof s === 'string' && /^\d{4}-\d{2}$/.test(s); }

  function clampInt(v, lo, hi, def) {
    v = parseInt(v, 10);
    if (isNaN(v)) { return def; }
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function clampFloat(v, lo, hi, def) {
    v = parseFloat(v);
    if (isNaN(v)) { return def; }
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function detectDefaultCountry() {
    var l = (bridge && typeof bridge.getLang === 'function') ? bridge.getLang() : 'ru';
    return LANG_TO_COUNTRY[l] || 'RU';
  }

  function defaultState() {
    return {
      coins: 100,
      maxLevel: 0,
      levelEntered: 0,
      hintCount: 0,
      ddaSkill: 0.5,
      lastServerMs: 0,
      happyUntilMs: 0,
      lastHappyAdMs: 0,
      lastGiftMs: 0,
      vipNoAds: false,
      starterBought: false,
      seasonMonth: '',
      seasonUntilMs: 0,
      piggyCoins: 250,
      tutGoldShown: false,
      tutFogShown: false,
      processedTokens: new Array(),
      settings: {
        sound: true,
        fx: true,
        theme: 0,
        tileStyle: 0,
        iconSet: 0,
        difficulty: 1,
        highlightFree: false,
        lang: '',
        country: detectDefaultCountry()
      },
      owned: {
        styles: new Array(0),
        themes: new Array(0),
        iconSets: new Array(0)
      },
      inv: {
        hint: 1,
        undo: 1,
        shuffle: 1,
        magnet: 1,
        lantern: 1,
        bolt: 0,
        freeze: 0
      },
      daily: {
        streak: 0,
        prevStreakBeforeLoss: 0,
        lastUTC: '',
        x2: '',
        frozenUsedDate: ''
      },
      shareMeta: {
        day: todayUTC(),
        countToday: 0,
        streak: 0,
        lastDay: '',
        lastShareMs: 0,
        claimedKeys: {},
        claimedAchKeys: {}
      },
      duel: {
        wins: 0,
        gamesPlayed: 0,
        streak: 0,
        rating: 1000,
        friendWins: 0,
        friendGames: 0,
        completedCodes: new Array()
      },
      calendar: {
        month: monthKeyUTC(),
        days: {},
        cups: 0
      },
      quests: {
        day: todayUTC(),
        pairs: 0,
        combo: 0,
        wins: 0,
        claimed: false,
        streak: 0,
        lastClaimedDay: ''
      },
      wheel: {
        lastFreeMs: 0,
        adDay: todayUTC(),
        adCount: 0,
        pendingPrizeIdx: -1
      },
      league: {
        week: weekKeyUTC(),
        tier: 0,
        weeklyScore: 0
      },
      stats: {
        totalPairs: 0,
        bestCombo: 0,
        totalScore: 0,
        totalCoinsEarned: 100,
        goldPairs: 0,
        noHintWins: 0,
        masterWins: 0,
        zenWins: 0,
        wheelSpins: 0,
        boostersUsed: 0,
        threeStarLevels: 0,
        unlockedAch: {},
        starsStr: '',
        starChests: 0
      },
      round: null
    };
  }

  function sanitizeIntArray(arr, maxVal, defArr) {
    if (!Array.isArray(arr)) { return defArr.slice(); }
    var out = new Array();
    for (var i = 0; i < arr.length; i++) {
      var n = parseInt(arr[i], 10);
      if (!isNaN(n) && n >= 0 && n <= maxVal && out.indexOf(n) === -1) { out.push(n); }
    }
    return out.length > 0 ? out : defArr.slice();
  }

  function sanitizeStrArray(arr, maxLen) {
    if (!Array.isArray(arr)) { return new Array(); }
    var out = new Array();
    for (var i = 0; i < arr.length; i++) {
      if (typeof arr[i] === 'string' && arr[i].length > 0 && arr[i].length <= 120) {
        out.push(arr[i]);
      }
    }
    return out.slice(-maxLen);
  }

  function sanitizeRound(r) {
    if (!r || typeof r !== 'object') { return null; }
    if (r.mode !== 'level' && r.mode !== 'daily' && r.mode !== 'zen') { return null; }
    var codes = r.codes;
    if (!Array.isArray(codes) || codes.length < 12 || codes.length > 160 || codes.length % 2 !== 0) { return null; }
    var out = new Array();
    for (var i = 0; i < codes.length; i++) {
      var c = parseInt(codes[i], 10);
      if (isNaN(c) || c < -1 || c > 71) { return null; }
      out.push(c);
    }
    var gold = new Array();
    if (Array.isArray(r.goldCodes)) {
      for (var g = 0; g < r.goldCodes.length; g++) {
        var gc = parseInt(r.goldCodes[g], 10);
        if (!isNaN(gc) && gc >= 0 && gc <= 71) { gold.push(gc); }
      }
    }
    var fog = new Array();
    if (Array.isArray(r.fogSlots)) {
      for (var f = 0; f < r.fogSlots.length; f++) {
        var fs = parseInt(r.fogSlots[f], 10);
        if (!isNaN(fs) && fs >= 0 && fs < codes.length) { fog.push(fs); }
      }
    }
	
	    var ice = new Array();
    if (Array.isArray(r.iceSlots)) {
      for (var ic = 0; ic < r.iceSlots.length; ic++) {
        var is = parseInt(r.iceSlots[ic], 10);
        if (!isNaN(is) && is >= 0 && is < codes.length) { ice.push(is); }
      }
    }

       return {
      mode: r.mode,
      level: clampInt(r.level, 0, 99999, 0),
      formIdx: clampInt(r.formIdx, 0, 20, 0),
      day: isDateStr(r.day) ? r.day : todayUTC(),
      codes: out,
      goldCodes: gold,
      fogSlots: fog,
      iceSlots: ice,
      hintsUsed: clampInt(r.hintsUsed, 0, 99, 0),

      elapsedMs: clampInt(r.elapsedMs, 0, 86400000, 0),
      difficulty: clampInt(r.difficulty, 0, 2, 1)
    };
  }

  function getLevelStar(st, lvl) {
    if (!st || !st.stats || lvl < 1) { return 0; }
    var s = st.stats.starsStr || '';
    if (lvl <= s.length) {
      var ch = parseInt(s.charAt(lvl - 1), 10);
      return isNaN(ch) ? 0 : ch;
    }
    return 0;
  }

  function setLevelStar(st, lvl, val) {
    if (!st || !st.stats || lvl < 1 || lvl > 99999) { return; }
    var v = clampInt(val, 0, 3, 0);
    var s = st.stats.starsStr || '';
    while (s.length < lvl) { s += '0'; }
    st.stats.starsStr = s.slice(0, lvl - 1) + String(v) + s.slice(lvl);
  }

  function sanitize(raw) {
    var st = defaultState();
    if (!raw || typeof raw !== 'object') { return st; }
    var baseNow = (bridge && typeof bridge.nowMs === 'function') ? bridge.nowMs() : Date.now();
    var maxTimeCeiling = baseNow + 900000;
    var maxFutureSeason = baseNow + 35 * 86400000;

    st.coins = clampInt(raw.coins, 0, 99999999, 100);
    st.maxLevel = clampInt(raw.maxLevel, 0, 99999, 0);
    st.levelEntered = clampInt(raw.levelEntered, 0, 99999, 0);
    st.hintCount = clampInt(raw.hintCount, 0, 20, 0);
    st.ddaSkill = clampFloat(raw.ddaSkill, 0.15, 0.95, 0.5);
    st.lastServerMs = clampInt(raw.lastServerMs, 0, maxTimeCeiling, 0);
    st.happyUntilMs = clampInt(raw.happyUntilMs, 0, maxTimeCeiling, 0);
    st.lastHappyAdMs = clampInt(raw.lastHappyAdMs, 0, maxTimeCeiling, 0);
    st.lastGiftMs = clampInt(raw.lastGiftMs, 0, maxTimeCeiling, 0);
    st.vipNoAds = !!raw.vipNoAds;
    st.starterBought = !!raw.starterBought;
    if (isMonthStr(raw.seasonMonth)) { st.seasonMonth = raw.seasonMonth; }
    st.seasonUntilMs = clampInt(raw.seasonUntilMs, 0, maxFutureSeason, 0);
    if (st.seasonUntilMs === 0 && st.seasonMonth === monthKeyUTC()) {
      st.seasonUntilMs = baseNow + 30 * 86400000;
    }
    st.piggyCoins = clampInt(raw.piggyCoins, 0, 4500, 250);
    st.tutGoldShown = !!raw.tutGoldShown;
    st.tutFogShown = !!raw.tutFogShown;
    st.processedTokens = sanitizeStrArray(raw.processedTokens, 25);

    if (raw.settings && typeof raw.settings === 'object') {
      if (typeof raw.settings.sound === 'boolean') { st.settings.sound = raw.settings.sound; }
      if (typeof raw.settings.fx === 'boolean') { st.settings.fx = raw.settings.fx; }
      st.settings.theme = clampInt(raw.settings.theme, 0, 9, 0);
      st.settings.tileStyle = clampInt(raw.settings.tileStyle, 0, 11, 0);
st.settings.iconSet = clampInt(raw.settings.iconSet, 0, 11, 0);
st.settings.difficulty = clampInt(raw.settings.difficulty, 0, 2, 1);
if (typeof raw.settings.highlightFree === 'boolean') { st.settings.highlightFree = raw.settings.highlightFree; }
if (typeof raw.settings.lang === 'string' && SUPPORTED_LANGS.indexOf(raw.settings.lang) !== -1) {
st.settings.lang = raw.settings.lang;
}
if (typeof raw.settings.country === 'string' && /^[A-Z]{2}$/.test(raw.settings.country)) {
st.settings.country = raw.settings.country;
}
}
if (raw.owned && typeof raw.owned === 'object') {
st.owned.styles = sanitizeIntArray(raw.owned.styles, 11, new Array(0));
st.owned.themes = sanitizeIntArray(raw.owned.themes, 9, new Array(0));
st.owned.iconSets = sanitizeIntArray(raw.owned.iconSets, 11, new Array(0));
}
if (st.owned.styles.indexOf(st.settings.tileStyle) === -1) { st.settings.tileStyle = 0; }
if (st.owned.themes.indexOf(st.settings.theme) === -1) { st.settings.theme = 0; }
if (st.owned.iconSets.indexOf(st.settings.iconSet) === -1) { st.settings.iconSet = 0; }
if (raw.inv && typeof raw.inv === 'object') {
st.inv.hint = clampInt(raw.inv.hint, 0, 999, 1);
st.inv.undo = clampInt(raw.inv.undo, 0, 999, 1);
st.inv.shuffle = clampInt(raw.inv.shuffle, 0, 999, 1);
st.inv.magnet = clampInt(raw.inv.magnet, 0, 999, 1);
st.inv.lantern = clampInt(raw.inv.lantern, 0, 999, 1);
st.inv.bolt = clampInt(raw.inv.bolt, 0, 999, 0);
st.inv.freeze = clampInt(raw.inv.freeze, 0, 10, 0);
}
if (raw.daily && typeof raw.daily === 'object') {
st.daily.streak = clampInt(raw.daily.streak, 0, 36500, 0);
st.daily.prevStreakBeforeLoss = clampInt(raw.daily.prevStreakBeforeLoss, 0, 36500, 0);
if (isDateStr(raw.daily.lastUTC)) { st.daily.lastUTC = raw.daily.lastUTC; }
if (isDateStr(raw.daily.x2)) { st.daily.x2 = raw.daily.x2; }
if (isDateStr(raw.daily.frozenUsedDate)) { st.daily.frozenUsedDate = raw.daily.frozenUsedDate; }
}
var today = todayUTC();
var yest = yesterdayUTC();
if (raw.shareMeta && typeof raw.shareMeta === 'object') {
st.shareMeta.streak = clampInt(raw.shareMeta.streak, 0, 3650, 0);
st.shareMeta.lastShareMs = clampInt(raw.shareMeta.lastShareMs, 0, maxTimeCeiling, 0);
if (isDateStr(raw.shareMeta.lastDay)) { st.shareMeta.lastDay = raw.shareMeta.lastDay; }
if (raw.shareMeta.claimedAchKeys && typeof raw.shareMeta.claimedAchKeys === 'object') {
for (var ak in raw.shareMeta.claimedAchKeys) {
if (raw.shareMeta.claimedAchKeys[ak] === true) { st.shareMeta.claimedAchKeys[ak] = true; }
}
}
if (raw.shareMeta.day === today) {
st.shareMeta.day = today;
st.shareMeta.countToday = clampInt(raw.shareMeta.countToday, 0, 50, 0);
if (raw.shareMeta.claimedKeys && typeof raw.shareMeta.claimedKeys === 'object') {
st.shareMeta.claimedKeys = raw.shareMeta.claimedKeys;
}
}
}
if (raw.duel && typeof raw.duel === 'object') {
st.duel.wins = clampInt(raw.duel.wins, 0, 999999, 0);
st.duel.gamesPlayed = clampInt(raw.duel.gamesPlayed, 0, 999999, 0);
st.duel.streak = clampInt(raw.duel.streak, 0, 999, 0);
st.duel.rating = clampInt(raw.duel.rating, 100, 99999, 1000);
st.duel.friendWins = clampInt(raw.duel.friendWins, 0, 999999, 0);
st.duel.friendGames = clampInt(raw.duel.friendGames, 0, 999999, 0);
st.duel.completedCodes = sanitizeStrArray(raw.duel.completedCodes, 30);
}
var curMonth = monthKeyUTC();
if (raw.calendar && typeof raw.calendar === 'object') {
st.calendar.cups = clampInt(raw.calendar.cups, 0, 999, 0);
if (isMonthStr(raw.calendar.month) && raw.calendar.month === curMonth && raw.calendar.days && typeof raw.calendar.days === 'object') {
st.calendar.month = curMonth;
for (var dKey in raw.calendar.days) {
if (isDateStr(dKey) && raw.calendar.days[dKey] === true) { st.calendar.days[dKey] = true; }
}
}
}
if (raw.quests && typeof raw.quests === 'object') {
var qLast = isDateStr(raw.quests.lastClaimedDay) ? raw.quests.lastClaimedDay : '';
st.quests.lastClaimedDay = qLast;
if (qLast === today || qLast === yest) {
st.quests.streak = clampInt(raw.quests.streak, 0, 3650, 0);
} else {
st.quests.streak = 0;
}
if (raw.quests.day === today) {
st.quests.day = today;
st.quests.pairs = clampInt(raw.quests.pairs, 0, 9999, 0);
st.quests.combo = clampInt(raw.quests.combo, 0, 99, 0);
st.quests.wins = clampInt(raw.quests.wins, 0, 999, 0);
st.quests.claimed = !!raw.quests.claimed;
}
}
if (raw.wheel && typeof raw.wheel === 'object') {
st.wheel.lastFreeMs = clampInt(raw.wheel.lastFreeMs, 0, maxTimeCeiling, 0);
st.wheel.pendingPrizeIdx = clampInt(raw.wheel.pendingPrizeIdx, -1, 7, -1);
if (raw.wheel.adDay === today) {
st.wheel.adDay = today;
st.wheel.adCount = clampInt(raw.wheel.adCount, 0, 10, 0);
}
}
var curWeek = weekKeyUTC();
if (raw.league && typeof raw.league === 'object') {
st.league.tier = clampInt(raw.league.tier, 0, 6, 0);
if (raw.league.week === curWeek) {
st.league.week = curWeek;
st.league.weeklyScore = clampInt(raw.league.weeklyScore, 0, 99999999, 0);
} else if (raw.league.week) {
var prevScore = clampInt(raw.league.weeklyScore, 0, 99999999, 0);
var leagueBases = new Array(500, 1500, 3500, 7500, 15000, 28000, 50000);
var goalPrev = (leagueBases[st.league.tier] || 500) * 3;
if (st.league.tier > 0 && prevScore < Math.round(goalPrev * 0.2)) {
st.league.tier = Math.max(0, st.league.tier - 1);
}
st.league.week = curWeek;
st.league.weeklyScore = Math.min(500, Math.round(prevScore * 0.15));
}
}
if (raw.stats && typeof raw.stats === 'object') {
st.stats.totalPairs = clampInt(raw.stats.totalPairs, 0, 999999999, 0);
st.stats.bestCombo = clampInt(raw.stats.bestCombo, 0, 999, 0);
st.stats.totalCoinsEarned = clampInt(raw.stats.totalCoinsEarned, 0, 999999999, 100);
st.stats.goldPairs = clampInt(raw.stats.goldPairs, 0, 9999999, 0);
st.stats.noHintWins = clampInt(raw.stats.noHintWins, 0, 999999, 0);
st.stats.masterWins = clampInt(raw.stats.masterWins, 0, 999999, 0);
st.stats.zenWins = clampInt(raw.stats.zenWins, 0, 999999, 0);
st.stats.wheelSpins = clampInt(raw.stats.wheelSpins, 0, 999999, 0);
st.stats.boostersUsed = clampInt(raw.stats.boostersUsed, 0, 999999, 0);
st.stats.starChests = clampInt(raw.stats.starChests, 0, 9999, 0);
var maxTheoreticalScore = (st.stats.totalPairs * 200) + (st.maxLevel * 5000) + (st.duel.wins * 500) + (st.duel.friendGames * 200) + 250000;
st.stats.totalScore = clampInt(raw.stats.totalScore, 0, Math.min(9999999999, maxTheoreticalScore), 0);
if (raw.stats.unlockedAch && typeof raw.stats.unlockedAch === 'object') {
for (var k in raw.stats.unlockedAch) {
if (raw.stats.unlockedAch[k] === true) { st.stats.unlockedAch[k] = true; }
}
}
if (typeof raw.stats.starsStr === 'string' && /^[0-3]*$/.test(raw.stats.starsStr)) {
st.stats.starsStr = raw.stats.starsStr.slice(0, 99999);
} else if (raw.stats.levelStars && typeof raw.stats.levelStars === 'object') {
for (var lv in raw.stats.levelStars) {
var lNum = parseInt(lv, 10);
if (lNum >= 1 && lNum <= 99999) {
setLevelStar(st, lNum, clampInt(raw.stats.levelStars[lv], 0, 3, 0));
}
}
}
var realThreeStars = 0;
var sStr = st.stats.starsStr || '';
for (var si = 0; si < sStr.length; si++) {
if (sStr.charAt(si) === '3') { realThreeStars++; }
}
st.stats.threeStarLevels = realThreeStars;
}
st.round = sanitizeRound(raw.round);
return st;
}
function verifyStreakIntegrity() {
if (!state || !state.daily || state.daily.streak <= 0) { return 'none'; }
var last = state.daily.lastUTC;
var today = todayUTC();
var yest = yesterdayUTC();
if (!last || last === today || last === yest) { return 'ok'; }
if (last === twoDaysAgoUTC() && state.daily.frozenUsedDate !== yest && state.daily.frozenUsedDate !== today) {
if (state.inv && state.inv.freeze > 0) {
state.inv.freeze--;
state.daily.lastUTC = yest;
state.daily.frozenUsedDate = today;
persist(true);
return 'frozen';
}
}
state.daily.prevStreakBeforeLoss = state.daily.streak;
state.daily.streak = 0;
persist(true);
return 'lost';
}
function load() {
var raw = null;
if (bridge && typeof bridge.getSave === 'function') {
try { raw = bridge.getSave(); } catch (e) { raw = null; }
}
if (typeof raw === 'string') {
try { raw = JSON.parse(raw); } catch (e) { raw = null; }
}
state = sanitize(raw && typeof raw === 'object' ? raw : null);
}
function write() {
var str = JSON.stringify(state);
if (bridge && typeof bridge.setSave === 'function') {
try { return Promise.resolve(bridge.setSave(str)); } catch (e) {}
} else {
try { localStorage.setItem(KEY, str); } catch (e) {}
}
return Promise.resolve();
}
function persist(immediate) {
if (timer) { clearTimeout(timer); timer = null; }
if (immediate) { return write(); }
timer = setTimeout(function () { timer = null; write(); }, 1500);
return Promise.resolve();
}
function flushOnHide() {
if (timer) { clearTimeout(timer); timer = null; }
write();
}
function dailyRewardOf(streak) { return 40 + 10 * Math.min(streak, 6); }

function isDailyClaimedToday() { return state.daily.lastUTC === todayUTC(); }
return {
init: function (b, bb) { bridge = b; bus = bb; load(); },
get: function () { return state; },
nowMs: nowMs,
persist: persist,
flushOnHide: flushOnHide,
todayUTC: todayUTC,
yesterdayUTC: yesterdayUTC,
monthKeyUTC: monthKeyUTC,
weekKeyUTC: weekKeyUTC,
dailyRewardOf: dailyRewardOf,
isDailyClaimedToday: isDailyClaimedToday,
verifyStreakIntegrity: verifyStreakIntegrity,
getLevelStar: getLevelStar,
setLevelStar: setLevelStar,
LANG_TO_COUNTRY: LANG_TO_COUNTRY
};
})();

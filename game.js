/* game.js — P-001 «Маджонг+» | Версия: 23.0 (Дивизион лиги, виджет копилки, каскад костей, индикатор 1 хода, мини-пирамида, честные дуэли, ледяной Мастер) */
'use strict';
var PAPGame = (function () {
  var host = null, bridge = null, bus = null, save = null, CFG = null;

  var C_BLUE = '#3a7bd5', C_GREEN = '#27ae60', C_MUTED = '#a6b3c6';
  var FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'Noto Sans CJK SC', 'Noto Sans Symbols', 'Apple Color Emoji', 'Segoe UI Emoji', Arial, sans-serif";

  var TILE_STYLES = [
    { id: 'white',     freeTop: '#ffffff', freeBot: '#edf1f7', lockTop: '#b8c0cc', lockBot: '#9aa3b2', selTop: '#fff3a1', selBot: '#ffd24c', sideFree: '#c2cad6', sideLock: '#7f8999', strokeFree: '#d0d7e2', strokeLock: '#8690a0', darkText: false },
    { id: 'bone',      freeTop: '#fdf6e7', freeBot: '#efe1c4', lockTop: '#c4b89e', lockBot: '#a69980', selTop: '#ffe985', selBot: '#ffc93c', sideFree: '#cbbda0', sideLock: '#877b64', strokeFree: '#dccfae', strokeLock: '#8f826a', darkText: false },
    { id: 'jade',      freeTop: '#e3f9ec', freeBot: '#bfead1', lockTop: '#95bfa7', lockBot: '#77a38a', selTop: '#fff199', selBot: '#ffd045', sideFree: '#88ba9d', sideLock: '#5d876f', strokeFree: '#a3d9ba', strokeLock: '#669178', darkText: false },
    { id: 'sakura',    freeTop: '#ffeef4', freeBot: '#fad2e1', lockTop: '#c9a3b2', lockBot: '#ab8494', selTop: '#fff199', selBot: '#ffd045', sideFree: '#d19cb0', sideLock: '#8f6978', strokeFree: '#ebb7ca', strokeLock: '#997181', darkText: false },
    { id: 'amber',     freeTop: '#fff4de', freeBot: '#f7dba1', lockTop: '#c7ae7b', lockBot: '#a89060', selTop: '#fff9b8', selBot: '#ffe052', sideFree: '#cfa85f', sideLock: '#8c703b', strokeFree: '#e6c27c', strokeLock: '#967942', darkText: false },
    { id: 'porcelain', freeTop: '#eef6ff', freeBot: '#cfe3fa', lockTop: '#9cb0c7', lockBot: '#7e93ab', selTop: '#fff199', selBot: '#ffd045', sideFree: '#99b8db', sideLock: '#68829e', strokeFree: '#b4cde8', strokeLock: '#718ba8', darkText: false },
    { id: 'obsidian',  freeTop: '#2e3646', freeBot: '#1b202b', lockTop: '#191e28', lockBot: '#11151d', selTop: '#4c5973', selBot: '#323c52', sideFree: '#11151c', sideLock: '#0a0d12', strokeFree: '#5c6a85', strokeLock: '#3b4559', darkText: true },
    { id: 'amethyst',  freeTop: '#f3e8ff', freeBot: '#dec4fa', lockTop: '#b098c9', lockBot: '#9179ab', selTop: '#fff199', selBot: '#ffd045', sideFree: '#b694db', sideLock: '#7a5d99', strokeFree: '#cbaee8', strokeLock: '#8567a6', darkText: false },
    { id: 'emerald_t', freeTop: '#164e3f', freeBot: '#0d3329', lockTop: '#0c2e25', lockBot: '#081f19', selTop: '#257a63', selBot: '#175444', sideFree: '#081f19', sideLock: '#04120e', strokeFree: '#32967b', strokeLock: '#236654', darkText: true },
    { id: 'royal',     freeTop: '#fff7d6', freeBot: '#f5d77f', lockTop: '#c4aa60', lockBot: '#a38b46', selTop: '#ffffff', selBot: '#ffe66d', sideFree: '#c9a33e', sideLock: '#8a6d22', strokeFree: '#e3be59', strokeLock: '#947729', darkText: false },
    { id: 'dragon_j',  freeTop: '#134e4a', freeBot: '#092e2c', lockTop: '#092625', lockBot: '#051716', selTop: '#1d736d', selBot: '#114d49', sideFree: '#061c1b', sideLock: '#030f0e', strokeFree: '#34d399', strokeLock: '#1e6e5c', darkText: true, edgeGold: true },
    { id: 'platinum',  freeTop: '#f8fafc', freeBot: '#cbd5e1', lockTop: '#94a3b8', lockBot: '#64748b', selTop: '#fef08a', selBot: '#facc15', sideFree: '#94a3b8', sideLock: '#475569', strokeFree: '#fbbf24', strokeLock: '#78879c', darkText: false, edgeGold: true }
  ];

  var THEMES = [
    { id: 'emerald',  bg: '#0a1c17', field: '#12332a', fieldCenter: '#194539', card: '#142923', accent: '#e8be53', pattern: 'lattice', particle: 'rgba(232,190,83,0.16)' },
    { id: 'night',    bg: '#0a101d', field: '#131e36', fieldCenter: '#1c2b4d', card: '#162238', accent: '#68b5ff', pattern: 'stars',   particle: 'rgba(104,181,255,0.18)' },
    { id: 'bordeaux', bg: '#1e0b12', field: '#381422', fieldCenter: '#4d1c2f', card: '#2e111c', accent: '#f0b86e', pattern: 'asanoha', particle: 'rgba(240,184,110,0.16)' },
    { id: 'ocean',    bg: '#071921', field: '#0e303f', fieldCenter: '#154459', card: '#102936', accent: '#5ce1e6', pattern: 'waves',   particle: 'rgba(92,225,230,0.18)' },
    { id: 'bamboo',   bg: '#121c0c', field: '#213316', fieldCenter: '#2e471e', card: '#1c2b13', accent: '#b8e067', pattern: 'bamboo',  particle: 'rgba(184,224,103,0.16)' },
    { id: 'imperial', bg: '#1a0f24', field: '#2d1a40', fieldCenter: '#3e2457', card: '#251533', accent: '#ffd166', pattern: 'clouds',  particle: 'rgba(255,209,102,0.18)' },
    { id: 'sakura_g', bg: '#210f19', field: '#3b1b2d', fieldCenter: '#52263e', card: '#2e1523', accent: '#ff9ebb', pattern: 'petals',  particle: 'rgba(255,158,187,0.20)' },
    { id: 'desert',   bg: '#21160a', field: '#3b2812', fieldCenter: '#523719', card: '#2e1f0e', accent: '#f5b041', pattern: 'dunes',   particle: 'rgba(245,176,65,0.16)' },
    { id: 'celestial',bg: '#091124', field: '#112147', fieldCenter: '#193166', card: '#101d3b', accent: '#7dd3fc', pattern: 'stars',   particle: 'rgba(125,211,252,0.20)' },
    { id: 'dragon_t', bg: '#1c0a0a', field: '#381212', fieldCenter: '#521919', card: '#2b0e0e', accent: '#fbbf24', pattern: 'asanoha', particle: 'rgba(251,191,36,0.20)' }
  ];

  var WHEEL_PRIZES = [
    { type: 'coins',   val: 20,  label: '+20',      color: '#2563eb', weight: 22 },
    { type: 'hint',    val: 1,   labelKey: 'w_hint',color: '#059669', weight: 10 },
    { type: 'coins',   val: 35,  label: '+35',      color: '#d97706', weight: 18 },
    { type: 'shuffle', val: 1,   labelKey: 'w_mix', color: '#7c3aed', weight: 9 },
    { type: 'coins',   val: 55,  label: '+55',      color: '#0284c7', weight: 15 },
    { type: 'magnet',  val: 1,   labelKey: 'w_magnet',color: '#be185d', weight: 6 },
    { type: 'coins',   val: 85,  label: '+85',      color: '#b45309', weight: 13 },
    { type: 'coins',   val: 150, label: '+150',     color: '#dc2626', weight: 7 }
  ];


  var LEAGUES = [
    { name: 'I Bronze',     color: '#cd7f32', base: 500 },
    { name: 'II Silver',    color: '#cbd5e1', base: 1500 },
    { name: 'III Gold',     color: '#fbbf24', base: 3500 },
    { name: 'IV Platinum',  color: '#38bdf8', base: 7500 },
    { name: 'V Emerald',    color: '#34d399', base: 15000 },
    { name: 'VI Diamond',   color: '#c084fc', base: 28000 },
    { name: 'VII Legend',   color: '#f43f5e', base: 50000 }
  ];

var DUEL_FORMATIONS = new Array(2, 5, 7, 11);



    var ACH_BRANCHES = [
    { id: 'levels', titleKey: 'ach_b_lvl',    descKey: 'ach_d_lvl',    val: function (st) { return st.maxLevel; },               tiers: new Array(1, 10, 50, 200, 500, 1500, 5000),            rewards: new Array(25, 70, 180, 450, 1000, 2000, 4500) },
    { id: 'pairs',  titleKey: 'ach_b_pairs',  descKey: 'ach_d_pairs',  val: function (st) { return st.stats.totalPairs; },       tiers: new Array(150, 1000, 5000, 25000, 75000, 200000, 500000), rewards: new Array(25, 80, 220, 550, 1200, 2500, 5000) },
    { id: 'combo',  titleKey: 'ach_b_combo',  descKey: 'ach_d_combo',  val: function (st) { return st.stats.bestCombo; },        tiers: new Array(5, 8, 12, 16, 22, 30, 40),                      rewards: new Array(25, 60, 140, 300, 650, 1400, 3000) },
    { id: 'stars',  titleKey: 'ach_b_stars',  descKey: 'ach_d_stars',  val: function (st) { return totalStarsCount(st); },       tiers: new Array(15, 60, 180, 450, 1200, 3000, 9000),             rewards: new Array(35, 90, 240, 600, 1300, 2600, 5200) },
    { id: 'streak', titleKey: 'ach_b_streak', descKey: 'ach_d_streak', val: function (st) { return st.daily.streak; },           tiers: new Array(3, 7, 30, 90, 180, 365, 1000),                  rewards: new Array(40, 120, 350, 900, 1900, 3800, 7500) },
    { id: 'gold',   titleKey: 'ach_b_gold',   descKey: 'ach_d_gold',   val: function (st) { return st.stats.goldPairs; },        tiers: new Array(5, 25, 100, 300, 800, 2000, 5000),              rewards: new Array(30, 90, 240, 600, 1300, 2600, 5200) },
    { id: 'nohint', titleKey: 'ach_b_clean',  descKey: 'ach_d_clean',  val: function (st) { return st.stats.noHintWins; },       tiers: new Array(1, 10, 50, 150, 400, 1000, 3000),               rewards: new Array(25, 80, 220, 550, 1200, 2400, 4800) },
    { id: 'master', titleKey: 'ach_b_master', descKey: 'ach_d_master', val: function (st) { return st.stats.masterWins; },       tiers: new Array(1, 5, 20, 60, 150, 400, 1000),                  rewards: new Array(45, 130, 350, 850, 1800, 3500, 6500) },
    { id: 'cups',   titleKey: 'ach_b_cups',   descKey: 'ach_d_cups',   val: function (st) { return st.calendar.cups || 0; },     tiers: new Array(1, 3, 6, 12, 20, 32, 48),                       rewards: new Array(60, 180, 450, 1100, 2300, 4500, 8000) },
    { id: 'shop',   titleKey: 'ach_b_shop',   descKey: 'ach_d_shop',   val: function (st) { return Math.max(0, (st.owned.styles.length - 1)) + Math.max(0, (st.owned.themes.length - 1)) + Math.max(0, (st.owned.iconSets.length - 1)); }, tiers: new Array(2, 5, 10, 15, 20, 24, 28), rewards: new Array(40, 110, 280, 700, 1500, 2800, 5000) },
    { id: 'zen',    titleKey: 'ach_b_zen',    descKey: 'ach_d_zen',    val: function (st) { return st.stats.zenWins; },          tiers: new Array(1, 10, 30, 100, 250, 600, 1500),                rewards: new Array(25, 65, 160, 400, 850, 1700, 3500) },
    { id: 'wheel',  titleKey: 'ach_b_wheel',  descKey: 'ach_d_wheel',  val: function (st) { return st.stats.wheelSpins; },       tiers: new Array(1, 10, 30, 100, 250, 600, 1500),                rewards: new Array(25, 65, 160, 400, 850, 1700, 3500) },
    { id: 'boost',  titleKey: 'ach_b_boost',  descKey: 'ach_d_boost',  val: function (st) { return st.stats.boostersUsed; },     tiers: new Array(3, 15, 50, 150, 400, 1000, 2500),               rewards: new Array(25, 75, 200, 480, 1050, 2000, 4000) },
    { id: 'star3',  titleKey: 'ach_b_3star',  descKey: 'ach_d_3star',  val: function (st) { return st.stats.threeStarLevels; },  tiers: new Array(1, 10, 30, 100, 250, 600, 1500),                rewards: new Array(30, 90, 240, 600, 1300, 2600, 5200) },
    { id: 'coins',  titleKey: 'ach_b_coins',  descKey: 'ach_d_coins',  val: function (st) { return st.stats.totalCoinsEarned; }, tiers: new Array(1000, 5000, 15000, 50000, 150000, 400000, 1000000), rewards: new Array(35, 95, 240, 600, 1300, 2700, 5500) }
  ];


var LANG_ITEMS = [
{ lang: 'ru', country: 'RU', native: 'Русский' },
{ lang: 'en', country: 'US', native: 'English' },
{ lang: 'tr', country: 'TR', native: 'Türkçe' },
{ lang: 'es', country: 'ES', native: 'Español' },
{ lang: 'de', country: 'DE', native: 'Deutsch' },
{ lang: 'fr', country: 'FR', native: 'Français' },
{ lang: 'zh', country: 'CN', native: '中文' },
{ lang: 'hi', country: 'IN', native: 'हिन्दी' },
{ lang: 'ar', country: 'SA', native: 'العربية' }
];
var screen = 'menu';
var mode = 'level';
var level = 1;
var currentFormIdx = 0;
var calSelectedDay = '';
var coins = 100;
var hintCount = 0;
var movesCount = 0;
var hintsUsedInRound = 0;
var gameStart = 0;
var roundAnimStart = 0;
var pauseStartedAt = 0;
var duelPauseUsedMs = 0;
var roundDifficultyIdx = 1;
var freeShuffleUsedInRound = false;
var selected = -1;
var modal = null;
var modalData = null;
var pendingAchCelebrate = null;
var hintPair = null;
var hintUntil = 0;
var errorTile = -1;
var blockerSlots = new Array();
var errorUntil = 0;
var adBusy = false;
var adBusyUntil = 0;
var lastFullscreen = 0;
var interstitialCount = 0;
var sessionStart = 0;
var buttons = new Array();
var lastBtnTime = 0;
var initialized = false;
var dirty = true;
var animActive = false;
var lastSecRendered = 0;
var toastMsg = '';
var toastUntil = 0;
var toastQueue = new Array();
var hoveredBtn = null;
var hoveredSlot = -1;
var lastHoverX = -9999;
var lastHoverY = -9999;
var themeIdx = 0;
var tileStyleIdx = 0;
var shopTab = 'styles';
var shopPage = 0;
var shopPreviewIdx = 0;
var shopReturnScreen = 'menu';
var levelPage = 0;
var achPage = 0;
var lbTab = 'top';
var cloudLeaderboard = null;
var cloudDuelLeaderboard = null;
var cloudLeagueLeaderboard = null;
var comboCount = 0;
var maxRoundCombo = 0;
var lastMatchTime = 0;
var COMBO_WINDOW = 3200;
var lanternUntil = 0;
var screenShakeUntil = 0;
var autoCompleting = false;
var autoCompleteTimer = 0;
var lastActionTime = 0;
var softHintSlot = -1;
var softHintPair = null;
var softHintUntil = 0;
var softHintStage = 0;
var duelState = {
active: false, isChallenge: false, isOpenChallenge: false, noRival: false,
seedNum: 0, targetSecs: 0, oppName: '', oppCountry: 'US', oppRemain: 0, stepMs: 2500, lastChallengeCode: ''
};
var duelCodeInput = '';
var wheelAngle = 0;
var wheelVel = 0;
var wheelSpinning = false;
var wheelWonIdx = -1;
var lastWheelSector = -1;
var boardMetrics = { tileW: 54, tileH: 68, offX: 80, offY: 96, layerDX: 5, layerDY: 6 };
var slots = new Array();
var codes = new Array();
var goldCodes = new Array();
var fogSlots = new Array();
var iceSlots = new Array();
var tiles = new Array();
var undoStack = new Array();
var occ = {};
var occSlot = {};
var roundRnd = Math.random;
var t = function (k) { return k; };
var particles = new Array();
var floatingTexts = new Array();
var matchBeams = new Array();
var flyingPairs = new Array();
var flyingCoins = new Array();
var shockwaves = new Array();
var ambientDots = new Array();
var availablePairsCache = 0;
function getView() {
if (host && typeof host.getView === 'function') { return host.getView(); }
return { w: 1024, h: 768, scale: 1, portrait: false };
}
function nowMs() { return (save && typeof save.nowMs === 'function') ? save.nowMs() : Date.now(); }
function todayUTC() { return (save && typeof save.todayUTC === 'function') ? save.todayUTC() : new Date().toISOString().slice(0, 10); }
function yesterdayUTC() { return (save && typeof save.yesterdayUTC === 'function') ? save.yesterdayUTC() : ''; }
function isHappyHour() {
var st = save && save.get();
return !!(st && st.happyUntilMs && st.happyUntilMs > nowMs());
}
function isSeasonActive() {
var st = save && save.get();
return !!(st && ((st.seasonUntilMs && st.seasonUntilMs > nowMs()) || (st.seasonMonth && st.seasonMonth === save.monthKeyUTC())));
}
function isFxEnabled() {
var st = save && save.get();
return !st || !st.settings || st.settings.fx !== false;
}
function setAdBusy(flag) {
adBusy = !!flag;
adBusyUntil = adBusy ? (Date.now() + 8000) : 0;
}
function encodeDuelCode(seedNum, secs) {
var s = Math.max(0, Math.min(46655, Math.floor(seedNum))).toString(36).toUpperCase();
while (s.length < 3) { s = '0' + s; }
var tm = Math.max(0, Math.min(999, Math.round(secs || 0)));
var tStr = String(tm);
while (tStr.length < 3) { tStr = '0' + tStr; }
return s + '-' + tStr;
}
function decodeDuelCode(raw) {
if (!raw || typeof raw !== 'string') { return null; }
var clean = raw.toUpperCase().replace(/[^0-9A-Z]/g, '');
if (clean.length !== 6) { return null; }
var seedPart = parseInt(clean.slice(0, 3), 36);
var secPart = parseInt(clean.slice(3, 6), 10);
if (isNaN(seedPart) || isNaN(secPart)) { return null; }
var validTarget = (secPart >= 10 && secPart <= 240) ? secPart : 0;
return {
seedNum: seedPart,
targetSecs: validTarget,
rawSecs: secPart,
code: clean.slice(0, 3) + '-' + clean.slice(3, 6)
};
}
function getDuelFormIdx(seedNum) {
var idx = Math.abs(Math.floor(seedNum || 0)) % DUEL_FORMATIONS.length;
return DUEL_FORMATIONS[idx];
}
function getDuelTileCount(seedNum) {
var fIdx = getDuelFormIdx(seedNum);
var forms = CFG.layout.formations;
var layers = forms[fIdx % forms.length];
var total = 0;
for (var l = 0; l < layers.length; l++) { total += layers[l].rows * layers[l].cols; }
return total;
}
function formatDuration(ms) {
var sec = Math.max(0, Math.ceil(ms / 1000));
var h = Math.floor(sec / 3600);
var m = Math.floor((sec % 3600) / 60);
var s = sec % 60;
if (h > 0) { return h + ':' + (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s); }
return m + ':' + (s < 10 ? '0' + s : s);
}
function theme() { return THEMES[themeIdx] || THEMES[0]; }
function tileStyle() { return TILE_STYLES[tileStyleIdx] || TILE_STYLES[0]; }
function diffCfg() {
var st = save && save.get();
var idx = (st && st.settings && typeof st.settings.difficulty === 'number') ? st.settings.difficulty : 1;
return CFG.difficulties[idx] || CFG.difficulties[1];
}
function roundDiffCfg() {
return CFG.difficulties[roundDifficultyIdx] || diffCfg();
}
function isHighlightAllowed() {
var st = save && save.get();
if (!st || !st.settings || !st.settings.highlightFree) { return false; }
return roundDiffCfg().id !== 'master';
}
function getToastDurationMs(txt) {
  var len = String(txt || '').length;
  return Math.max(5500, Math.min(8000, 3500 + len * 70));
}
function showToast(txt, delayAllowed) {
  if (!txt) { return; }
  if (delayAllowed && modal !== null) {
    if (toastQueue.indexOf(txt) === -1 && toastQueue.length < 4) {
      toastQueue.push(txt);
    }
    return;
  }
  var now = Date.now();
  if (now < toastUntil && toastMsg && toastMsg !== txt) {
    if (toastQueue.indexOf(txt) === -1 && toastQueue.length < 4) {
      toastQueue.push(txt);
    }
    return;
  }
  toastMsg = txt;
  toastUntil = now + getToastDurationMs(txt);
  dirty = true;
  animActive = true;
}
function pumpToastQueue() {
  if (modal !== null) { return; }
  var now = Date.now();
  if (now >= toastUntil && toastQueue.length > 0) {
    toastMsg = toastQueue.shift();
    toastUntil = now + getToastDurationMs(toastMsg);
    dirty = true;
    animActive = true;
  }
}

function playSfx(kind, combo) {
var st = save && save.get();
if (st && st.settings && !st.settings.sound) { return; }
if (typeof window !== 'undefined' && window.PAP_SFX && typeof window.PAP_SFX.play === 'function') {
window.PAP_SFX.play(kind, combo);
}
}
function vibrate(ms) {
try {
var st = save && save.get();
if (st && st.settings && !st.settings.sound) { return; }
if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') { navigator.vibrate(ms); }
} catch (e) {}
}
function mulberry32(a) {
return function () {
var tVal = a += 0x6D2B79F5;
tVal = Math.imul(tVal ^ (tVal >>> 15), tVal | 1);
tVal ^= tVal + Math.imul(tVal ^ (tVal >>> 7), tVal | 61);
return ((tVal ^ (tVal >>> 14)) >>> 0) / 4294967296;
};
}
function seedFrom(str) {
var h = 2166136261;
for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
return h >>> 0;
}
function chooseFormIdx(m, lvl, customDay) {
if (m === 'duel') { return getDuelFormIdx(duelState.seedNum || 0); }
var dId = roundDiffCfg().id;
var diffShift = dId === 'master' ? 2 : (dId === 'classic' ? 1 : 0);
if (m === 'daily') {
var dStr = customDay || todayUTC();
return ((seedFrom('form_' + dStr) + diffShift) % 9) + 3;
}
if (m === 'zen') { return Math.floor(Math.random() * 9) + 3; }
var baseIdx = 0;
if (lvl <= 1) { baseIdx = 0; }
else if (lvl === 2) { baseIdx = 1; }
else if (lvl === 3) { baseIdx = 2; }
else if (lvl === 4) { baseIdx = 3; }
else if (lvl === 5) { baseIdx = 4; }
else { baseIdx = ((lvl - 6) % 7) + 5; }
return Math.min(CFG.layout.formations.length - 1, baseIdx + diffShift);
}
function buildSlotsByForm(formIdx) {
currentFormIdx = formIdx;
slots = new Array();
var forms = CFG.layout.formations;
var layers = forms[formIdx % forms.length];
for (var l = 0; l < layers.length; l++) {
var L = layers[l];
for (var r = 0; r < L.rows; r++) {
for (var c = 0; c < L.cols; c++) { slots.push({ layer: l, row: L.offY + r, col: L.offX + c }); }
}
}
}
function keyOf(l, r, c) { return l + ':' + r + ':' + c; }
function rebuildOcc() {
occ = {}; occSlot = {};
for (var i = 0; i < slots.length; i++) {
if (codes[i] !== -1) {
var k = keyOf(slots[i].layer, slots[i].row, slots[i].col);
occ[k] = true; occSlot[k] = i;
}
}
recalcAvailablePairs();
}
function hasTopCover(l, r, c) {
for (var dr = -1; dr <= 1; dr++) {
for (var dc = -1; dc <= 1; dc++) {
if (Math.abs(dr) <= 0.5 && Math.abs(dc) <= 0.5 && occ[keyOf(l + 1, r + dr, c + dc)]) { return true; }
}
}
return !!occ[keyOf(l + 1, r, c)];
}
function isSlotFree(l, r, c) {
if (hasTopCover(l, r, c)) { return false; }
return !occ[keyOf(l, r, c - 1)] || !occ[keyOf(l, r, c + 1)];
}
function getBlockers(l, r, c) {
var out = new Array();
var top = occSlot[keyOf(l + 1, r, c)];
if (typeof top === 'number') { out.push(top); }
var left = occSlot[keyOf(l, r, c - 1)];
var right = occSlot[keyOf(l, r, c + 1)];
if (typeof left === 'number' && typeof right === 'number') { out.push(left); out.push(right); }
return out;
}
function existsFreeSlotList() {
var res = new Array();
for (var i = 0; i < slots.length; i++) {
if (codes[i] !== -1 && isSlotFree(slots[i].layer, slots[i].row, slots[i].col)) { res.push(i); }
}
return res;
}
function recalcAvailablePairs() {
var free = existsFreeSlotList();
var seen = {};
var cnt = 0;
for (var i = 0; i < free.length; i++) {
var c = codes[free[i]];
if (seen[c]) { cnt++; seen[c] = false; }
else { seen[c] = true; }
}
availablePairsCache = cnt;
return cnt;
}
function existsMove() { return recalcAvailablePairs() > 0; }
function aliveSlots() {
var a = new Array();
for (var i = 0; i < codes.length; i++) { if (codes[i] !== -1) { a.push(i); } }
return a;
}
function assembleByRemoval(slotIndices, rnd, pool, forceNeutral) {
occ = {}; occSlot = {};
var i, s;
for (i = 0; i < slotIndices.length; i++) {
s = slots[slotIndices[i]];
occ[keyOf(s.layer, s.row, s.col)] = true;
}
var st = save && save.get();
var dCfg = roundDiffCfg();
var skill = forceNeutral ? 0.5 : (dCfg.id === 'master' ? Math.max(0.7, (st && st.ddaSkill) || 0.7) : ((st && st.ddaSkill) || 0.5));
var pIdx = 0;
while (pIdx < pool.length) {
var free = new Array();
for (i = 0; i < slotIndices.length; i++) {
var idx = slotIndices[i];
s = slots[idx];
if (occ[keyOf(s.layer, s.row, s.col)] && isSlotFree(s.layer, s.row, s.col)) { free.push(idx); }
}
if (free.length < 2) { return false; }
for (i = free.length - 1; i > 0; i--) {
var j = Math.floor(rnd() * (i + 1));
var tmp = free[i]; free[i] = free[j]; free[j] = tmp;
}
if (forceNeutral) {
free.sort(function (x, y) { return slots[y].layer - slots[x].layer; });
} else if (skill < 0.45) {
free.sort(function (x, y) { return slots[y].layer - slots[x].layer; });
} else if (skill > 0.65) {
free.sort(function (x, y) { return slots[x].layer - slots[y].layer; });
}
var a = free[0], b = free[1];
codes[a] = pool[pIdx]; codes[b] = pool[pIdx + 1];
pIdx += 2;
occ[keyOf(slots[a].layer, slots[a].row, slots[a].col)] = false;
occ[keyOf(slots[b].layer, slots[b].row, slots[b].col)] = false;
}
return true;
}
function pickSpecialTiles(rnd) {
goldCodes = new Array();
fogSlots = new Array();
iceSlots = new Array();
if (mode === 'zen') { return; }
var uniq = new Array();
for (var i = 0; i < codes.length; i++) {
if (codes[i] !== -1 && uniq.indexOf(codes[i]) === -1) { uniq.push(codes[i]); }
}
for (var u = uniq.length - 1; u > 0; u--) {
var j = Math.floor(rnd() * (u + 1));
var tmp = uniq[u]; uniq[u] = uniq[j]; uniq[j] = tmp;
}
var st = save && save.get();
var skillBonus = (st && st.ddaSkill > 0.75) ? 1 : 0;
var goldCount = Math.min(4, Math.max(1, Math.floor(uniq.length / 10)) + skillBonus);
for (var g = 0; g < goldCount && g < uniq.length; g++) { goldCodes.push(uniq[g]); }
var dCfg = roundDiffCfg();
var fogPairs = dCfg.fogPairs || 0;
if (fogPairs > 0 && (dCfg.id === 'master' || mode !== 'level' || level > 2)) {
var lockedByCode = {};
for (var s = 0; s < slots.length; s++) {
if (codes[s] !== -1 && !isSlotFree(slots[s].layer, slots[s].row, slots[s].col)) {
var c = codes[s];
if (!lockedByCode[c]) { lockedByCode[c] = new Array(); }
lockedByCode[c].push(s);
}
}
var candCodes = Object.keys(lockedByCode);
for (var k = candCodes.length - 1; k > 0; k--) {
var r = Math.floor(rnd() * (k + 1));
var tCode = candCodes[k]; candCodes[k] = candCodes[r]; candCodes[r] = tCode;
}
var added = 0;
for (var ci = 0; ci < candCodes.length && added < fogPairs; ci++) {
var arr = lockedByCode[candCodes[ci]];
if (arr && arr.length >= 2) {
fogSlots.push(arr[0]); fogSlots.push(arr[1]);
added++;
}
}
}
var icePairs = dCfg.icePairs || 0;
if (icePairs > 0 && mode !== 'duel') {
var allByCode = {};
for (var si = 0; si < slots.length; si++) {
if (codes[si] !== -1 && fogSlots.indexOf(si) === -1) {
var ic = codes[si];
if (!allByCode[ic]) { allByCode[ic] = new Array(); }
allByCode[ic].push(si);
}
}
var iceCands = Object.keys(allByCode);
for (var ik = iceCands.length - 1; ik > 0; ik--) {
var ir = Math.floor(rnd() * (ik + 1));
var itmp = iceCands[ik]; iceCands[ik] = iceCands[ir]; iceCands[ir] = itmp;
}
var iceAdded = 0;
for (var ici = 0; ici < iceCands.length && iceAdded < icePairs; ici++) {
var iarr = allByCode[iceCands[ici]];
if (iarr && iarr.length >= 2) {
iceSlots.push(iarr[0]);
iceSlots.push(iarr[1]);
iceAdded++;
}
}
}
}
function revealUnlockedFog() {
if (fogSlots.length === 0) { return; }
var nextFog = new Array();
for (var i = 0; i < fogSlots.length; i++) {
var sl = fogSlots[i];
if (codes[sl] !== -1 && !isSlotFree(slots[sl].layer, slots[sl].row, slots[sl].col)) {
nextFog.push(sl);
}
}
fogSlots = nextFog;
}
function generateLayout(rnd) {
var total = slots.length;
var pairCount = total / 2;
var kindCount = Math.min(36, Math.max(12, Math.floor(pairCount * 0.72)));
var kinds = new Array();
for (var k = 0; k < kindCount; k++) { kinds.push(k); }
var allIdx = new Array();
for (var idx = 0; idx < total; idx++) { allIdx.push(idx); }
codes = new Array(total);
for (var attempt = 0; attempt < 60; attempt++) {
var pool = new Array();
for (var p = 0; p < pairCount; p++) {
var code = kinds[p % kinds.length];
pool.push(code); pool.push(code);
}
for (var i = pool.length - 1; i > 0; i--) {
var j = Math.floor(rnd() * (i + 1));
var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
}
for (var z = 0; z < total; z++) { codes[z] = -1; }
var forceNeutral = (mode === 'duel') || (attempt >= 45);
if (assembleByRemoval(allIdx, rnd, pool, forceNeutral)) {
rebuildOcc();
if (existsMove()) {
pickSpecialTiles(rnd);
revealUnlockedFog();
return;
}
}
}
}
function buildTiles() {
tiles = new Array();
for (var i = 0; i < slots.length; i++) {
tiles.push({
slot: i,
layer: slots[i].layer,
row: slots[i].row,
col: slots[i].col,
code: codes[i],
alive: codes[i] !== -1,
fade: false,
alpha: 1,
popScale: 1
});
}
tiles.sort(function (a, b) {
if (a.layer !== b.layer) { return a.layer - b.layer; }
if (a.row !== b.row) { return a.row - b.row; }
return a.col - b.col;
});
roundAnimStart = Date.now();
animActive = true;
}
function calcStars(secs, hintsUsed, bestCombo, totalTiles) {
if (hintsUsed > 0) {
if (totalTiles >= 108 && hintsUsed === 1 && bestCombo >= 6 && secs <= totalTiles * 2.0) {
return 3;
}
return 2;
}
var timeLimit = Math.max(40, Math.round(totalTiles * 2.2));
if (bestCombo >= 4 || secs <= timeLimit) { return 3; }
return 2;
}
function spawnIceShatter(slotIdx) {
var pos = slotPos(slotIdx);
var midX = pos.x + boardMetrics.tileW / 2;
var midY = pos.y + boardMetrics.tileH / 2;
if (isFxEnabled()) {
shockwaves.push({ x: midX, y: midY, r: 6, maxR: 54, gold: false, life: 280, maxLife: 280 });
var cols = ['#bae6fd', '#38bdf8', '#ffffff', '#7dd3fc'];
for (var i = 0; i < 12; i++) {
var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
var spd = 60 + Math.random() * 110;
particles.push({
x: midX, y: midY,
vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35,
r: 2.5 + Math.random() * 2.5,
color: cols[i % cols.length],
life: 420, maxLife: 420
});
}
}
playSfx('select');
vibrate(18);
animActive = true;
}
  function spawnMatchEffects(posA, posB, pairCode, bonus, combo, isGold) {
    var v = getView();
    var midX = (posA.x + posB.x + boardMetrics.tileW) / 2;
    var midY = (posA.y + posB.y + boardMetrics.tileH) / 2;
    var fxOn = isFxEnabled();
    matchBeams.push({
      x1: posA.x + boardMetrics.tileW / 2, y1: posA.y + boardMetrics.tileH / 2,
      x2: posB.x + boardMetrics.tileW / 2, y2: posB.y + boardMetrics.tileH / 2,
      gold: isGold, life: 280, maxLife: 280
    });
    if (fxOn) {
      shockwaves.push({ x: midX, y: midY, r: 8, maxR: isGold ? 96 : 64, gold: isGold, life: 360, maxLife: 360 });
    }
    flyingPairs.push({
      ax: posA.x, ay: posA.y, bx: posB.x, by: posB.y,
      tx: midX - boardMetrics.tileW / 2, ty: midY - boardMetrics.tileH / 2,
      w: boardMetrics.tileW, h: boardMetrics.tileH,
      code: pairCode, gold: isGold, t: 0, dur: 220
    });
    if (fxOn) {
      var pCount = isGold ? 22 : (combo >= 3 ? 14 : 9);
      var cols = isGold ? ['#ffd700', '#fff59d', '#ffb300'] : ['#ffd700', '#4cd964', '#5ce1e6', '#ffffff'];
      for (var i = 0; i < pCount; i++) {
        var ang = (Math.PI * 2 * i) / pCount + Math.random() * 0.3;
        var spd = 70 + Math.random() * 140;
        particles.push({
          x: midX, y: midY,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 40,
          r: 2.5 + Math.random() * 3,
          color: cols[i % cols.length],
          life: 520, maxLife: 520
        });
      }
    }
    if (bonus > 0) {
      var cCount = Math.min(5, Math.max(1, Math.ceil(bonus / 3)));
      for (var c = 0; c < cCount; c++) {
        flyingCoins.push({
          sx: midX + (Math.random() - 0.5) * 24,
          sy: midY + (Math.random() - 0.5) * 24,
          t: -c * 45, dur: 540
        });
      }
    }
    var label = bonus > 0 ? ('+' + bonus) : '';
    if (combo >= 2) { label = (label ? label + ' ' : '') + 'x' + combo; }
    if (isGold) { label = '★ ' + label; }
    if (label) {
      floatingTexts.push({ x: midX, y: midY - 12, text: label, color: isGold ? '#ffe066' : (combo >= 2 ? '#ffd700' : '#7ef29a'), life: 920, maxLife: 920 });
    }
    if (combo === 5 || combo === 10 || combo === 15) {
      floatingTexts.push({ x: v.w / 2, y: v.h * 0.42, text: 'COMBO x' + combo + '!', color: '#ffd700', life: 1100, maxLife: 1100 });
    }
    animActive = true;
  }

  function ensureStats(st) {
    if (!st.stats) { st.stats = {}; }
    if (typeof st.stats.totalPairs !== 'number') { st.stats.totalPairs = 0; }
    if (typeof st.stats.bestCombo !== 'number') { st.stats.bestCombo = 0; }
    if (typeof st.stats.totalScore !== 'number') { st.stats.totalScore = 0; }
    if (typeof st.stats.totalCoinsEarned !== 'number') { st.stats.totalCoinsEarned = 100; }
    if (typeof st.stats.goldPairs !== 'number') { st.stats.goldPairs = 0; }
    if (typeof st.stats.noHintWins !== 'number') { st.stats.noHintWins = 0; }
    if (typeof st.stats.masterWins !== 'number') { st.stats.masterWins = 0; }
    if (typeof st.stats.zenWins !== 'number') { st.stats.zenWins = 0; }
    if (typeof st.stats.wheelSpins !== 'number') { st.stats.wheelSpins = 0; }
    if (typeof st.stats.boostersUsed !== 'number') { st.stats.boostersUsed = 0; }
    if (typeof st.stats.threeStarLevels !== 'number') { st.stats.threeStarLevels = 0; }
    if (!st.stats.unlockedAch || typeof st.stats.unlockedAch !== 'object') { st.stats.unlockedAch = {}; }
    if (typeof st.stats.starsStr !== 'string') { st.stats.starsStr = ''; }
    if (typeof st.stats.starChests !== 'number') { st.stats.starChests = 0; }
    return st.stats;
  }

  function totalStarsCount(st) {
    if (!st || !st.stats) { return 0; }
    var s = st.stats.starsStr || '';
    var sum = 0;
    for (var i = 0; i < s.length; i++) {
      var v = parseInt(s.charAt(i), 10);
      if (!isNaN(v)) { sum += v; }
    }
    return sum;
  }

  function addCoins(n) {
    var st = save.get();
    coins = Math.max(0, Math.min(99999999, coins + n));
    st.coins = coins;
    if (n > 0) {
      ensureStats(st).totalCoinsEarned += n;
    }
    save.persist();
    dirty = true;
  }

  function trackBoosterUsed(isFastUndo) {
    var st = save.get();
    if (!isFastUndo) {
      ensureStats(st).boostersUsed += 1;
    }
  }


  function checkWeeklyLeagueRollover(st) {
    var curW = save.weekKeyUTC();
    if (!st.league) { st.league = { week: curW, tier: 0, weeklyScore: 0 }; return; }
    if (!st.league.week || st.league.week === curW) { return; }

    var prevScore = st.league.weeklyScore || 0;
    var oldTier = st.league.tier || 0;
    var lgOld = LEAGUES[oldTier] || LEAGUES[0];
    var goalPrev = lgOld.base * 3;
    var prize = 0;

    if (prevScore >= Math.round(goalPrev * 1.15)) {
      prize = (oldTier + 1) * 350;
      if (st.league.tier < 6) { st.league.tier++; }
    } else if (prevScore >= Math.round(goalPrev * 0.95)) {
      prize = (oldTier + 1) * 220;
      if (st.league.tier < 6) { st.league.tier++; }
    } else if (prevScore >= Math.round(goalPrev * 0.80)) {
      prize = (oldTier + 1) * 140;
      if (st.league.tier < 6) { st.league.tier++; }
    } else if (st.league.tier > 0 && prevScore < Math.round(goalPrev * 0.25)) {
      st.league.tier = Math.max(0, st.league.tier - 1);
    }

    st.league.week = curW;
    st.league.weeklyScore = Math.min(500, Math.round(prevScore * 0.15));
    if (prize > 0) {
      addCoins(prize);
      showToast((LEAGUES[st.league.tier] || lgOld).name + ': +' + prize + ' ' + t('coins'), true);
    }
    save.persist();
  }

  function addLeaguePoints(pts) {
    if (pts <= 0) { return; }
    var st = save.get();
    checkWeeklyLeagueRollover(st);
    var mult = isSeasonActive() ? 1.5 : 1;
    st.league.weeklyScore += Math.round(pts * mult);
    var lg = LEAGUES[st.league.tier] || LEAGUES[0];
    if (st.league.tier < 6 && st.league.weeklyScore >= lg.base * 3) {
      st.league.tier++;
      showToast(lg.name + ' -> ' + LEAGUES[st.league.tier].name + '!', true);
    }
	if (bridge && typeof bridge.submitLeagueScore === 'function') {
  var lgKey = 'league_' + (st.league.tier || 0) + '_' + st.league.week;
  bridge.submitLeagueScore(lgKey, st.league.weeklyScore);
}

  }

  function updateQuests(pairsAdd, comboVal, winAdd) {
    var st = save.get();
    var today = todayUTC();
    var yest = yesterdayUTC();
    if (!st.quests || st.quests.day !== today) {
      var keepStreak = (st.quests && (st.quests.lastClaimedDay === today || st.quests.lastClaimedDay === yest)) ? (st.quests.streak || 0) : 0;
      st.quests = { day: today, pairs: 0, combo: 0, wins: 0, claimed: false, streak: keepStreak, lastClaimedDay: (st.quests && st.quests.lastClaimedDay) || '' };
    }
    st.quests.pairs = Math.max(0, st.quests.pairs + (pairsAdd || 0));
    if (comboVal > st.quests.combo) { st.quests.combo = comboVal; }
    st.quests.wins = Math.max(0, st.quests.wins + (winAdd || 0));
    if (!st.quests.claimed && st.quests.pairs >= 60 && st.quests.combo >= 5 && st.quests.wins >= 3) {
      st.quests.claimed = true;
      var streakBonus = Math.min(7, st.quests.streak || 0) * 15;
      st.quests.streak = (st.quests.streak || 0) + 1;
      st.quests.lastClaimedDay = today;
      var totalQBonus = (CFG.economy.QUEST_BONUS || 200) + streakBonus;
      addCoins(totalQBonus);
      showToast(t('quests_title') + ': +' + totalQBonus, true);
    }
  }

  function checkAchievements(fromModalWin) {
    var st = save.get();
    var stats = ensureStats(st);
    var newlyUnlocked = new Array();

    for (var b = 0; b < ACH_BRANCHES.length; b++) {
      var br = ACH_BRANCHES[b];
      var curVal = br.val(st);
      for (var tierIdx = 0; tierIdx < br.tiers.length; tierIdx++) {
        var key = br.id + '_' + tierIdx;
        if (!stats.unlockedAch[key] && curVal >= br.tiers[tierIdx]) {
          stats.unlockedAch[key] = true;
          var rew = br.rewards[tierIdx];
          addCoins(rew);
          newlyUnlocked.push({ key: key, title: t(br.titleKey), tier: tierIdx + 1, reward: rew });
        }
      }
    }

    var stars = totalStarsCount(st);
    var earnedChests = Math.floor(stars / 15);
    if (earnedChests > stats.starChests) {
      var diff = earnedChests - stats.starChests;
      stats.starChests = earnedChests;
      addCoins(diff * 200);
      st.inv.magnet = (st.inv.magnet || 0) + diff;
      showToast(t('star_chest'), true);
    }

    if (newlyUnlocked.length > 0) {
      playSfx('buy');
      var last = newlyUnlocked[newlyUnlocked.length - 1];
      if (!fromModalWin && screen !== 'game' && modal === null) {
        modal = 'ach_celebrate';
modalData = last;
setGameplayState(false);
} else {
pendingAchCelebrate = last;
}
}
}
function setGameplayState(playing) {
var st = save && save.get();
if (bridge) {
if (playing && typeof bridge.gameplayStart === 'function') { bridge.gameplayStart(); }
else if (!playing && typeof bridge.gameplayStop === 'function') { bridge.gameplayStop(); }
if (st && st.vipNoAds) {
if (typeof bridge.hideBanner === 'function') { bridge.hideBanner(); }
} else if (typeof bridge.showBanner === 'function') {
bridge.showBanner();
}
}
}
function trackMetrikaGoal(goalName) {
try {
if (typeof window !== 'undefined' && typeof window.ym === 'function' && window.PAP_YM_ID) {
window.ym(window.PAP_YM_ID, 'reachGoal', goalName);
}
} catch (e) {}
}
function getNextShareBonus(eventKey) {
var st = save.get();
var today = todayUTC();
if (!st.shareMeta) {
st.shareMeta = { day: today, countToday: 0, streak: 0, lastDay: '', lastShareMs: 0, claimedKeys: {}, claimedAchKeys: {} };
}
var sm = st.shareMeta;
if (sm.day !== today) { sm.day = today; sm.countToday = 0; sm.claimedKeys = {}; }
if (eventKey && eventKey.indexOf('ach_') === 0 && sm.claimedAchKeys && sm.claimedAchKeys[eventKey]) { return 0; }
if (eventKey && sm.claimedKeys[eventKey]) { return 0; }
if (sm.countToday >= 3) { return 0; }
if ((nowMs() - (sm.lastShareMs || 0)) < (CFG.economy.SHARE_COOLDOWN_MS || 300000)) { return 0; }
var arr = CFG.economy.SHARE_REWARDS || new Array(30, 50, 75);
return arr[Math.min(sm.countToday, arr.length - 1)] || 30;
}
function applyShareReward(eventKey) {
var bonus = getNextShareBonus(eventKey);
if (bonus <= 0) { return 0; }
var st = save.get();
var sm = st.shareMeta;
var today = todayUTC();
var yest = yesterdayUTC();
if (sm.lastDay !== today) {
sm.streak = (sm.lastDay === yest) ? ((sm.streak || 0) + 1) : 1;
sm.lastDay = today;
}
sm.countToday += 1;
sm.lastShareMs = nowMs();
if (eventKey) {
if (eventKey.indexOf('ach_') === 0) {
if (!sm.claimedAchKeys) { sm.claimedAchKeys = {}; }
sm.claimedAchKeys[eventKey] = true;
} else {
sm.claimedKeys[eventKey] = true;
}
}
addCoins(bonus);
save.persist(true);
return bonus;
}
function drawMiniTilePreview(ctx, stObj, x, y, w, h, code, iconSetIdx, isSelected) {
renderSingle3DTile(ctx, x, y, w, h, code, {
style: stObj,
free: true,
selected: !!isSelected,
iconSet: iconSetIdx,
perspDX: Math.max(3, Math.round(w * 0.08)),
perspDY: Math.max(4, Math.round(h * 0.08))
});
}
function buildShareCardCanvas(cardTitle, subLine, extraLine) {
var c = document.createElement('canvas');
c.width = 600;
c.height = 360;
var g = c.getContext('2d');
var th = theme();
var st = save.get();
var lg = LEAGUES[(st.league && st.league.tier) || 0] || LEAGUES[0];
var country = (st.settings && st.settings.country) || 'RU';
var grad = g.createLinearGradient(0, 0, 600, 360);
grad.addColorStop(0, th.fieldCenter || th.field);
grad.addColorStop(1, th.bg);
g.fillStyle = grad;
g.fillRect(0, 0, 600, 360);
g.strokeStyle = th.accent;
g.lineWidth = 4;
roundRect(g, 14, 14, 572, 332, 22);
g.stroke();
drawMiniTilePreview(g, tileStyle(), 38, 44, 62, 74, 14, st.settings.iconSet, false);
drawMiniTilePreview(g, tileStyle(), 500, 44, 62, 74, 29, st.settings.iconSet, true);
g.fillStyle = th.accent;
g.font = 'bold 34px ' + FONT;
g.textAlign = 'center';
g.textBaseline = 'middle';
g.fillText(t('title'), 300, 66);
drawFlag(g, country, 286, 94, 28, 19);
g.fillStyle = '#ffffff';
g.font = 'bold 24px ' + FONT;
g.fillText(cardTitle, 300, 152, 520);
g.fillStyle = '#e5e9f0';
g.font = 'bold 18px ' + FONT;
g.fillText(subLine, 300, 194, 520);
g.fillStyle = lg.color;
g.font = 'bold 16px ' + FONT;
g.fillText(extraLine || (lg.name + '  •  ' + totalStarsCount(st) + ' ★'), 300, 232, 520);
g.fillStyle = 'rgba(0,0,0,0.35)';
roundRect(g, 40, 266, 520, 56, 14);
g.fill();
g.fillStyle = '#ffd700';
g.font = 'bold 15px ' + FONT;
g.fillText(t('share_cta'), 300, 294, 496);
return c;
}
function shareDuelChallenge(codeStr, targetSecs, tilesCnt) {
var parsedC = decodeDuelCode(codeStr);
var tCount = tilesCnt || (parsedC ? getDuelTileCount(parsedC.seedNum) : 64);
var shareUrl = (bridge && typeof bridge.getAppUrl === 'function') ? bridge.getAppUrl(codeStr) : '';
var tpl = (targetSecs && targetSecs > 0) ? t('duel_post_tpl') : t('duel_post_open_tpl');
var msg = tpl
.replace('{tiles}', String(tCount))
.replace('{sec}', String(targetSecs || 0))
.replace('{code}', codeStr) + (shareUrl ? (' ' + shareUrl) : '');
trackMetrikaGoal('duel_challenge_shared');
if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
navigator.clipboard.writeText(msg).catch(function () {});
}
showToast(t('duel_code_copied') + ' ' + codeStr);
if (bridge && typeof bridge.showShareDialog === 'function' && bridge.showShareDialog(shareUrl)) {
return;
}
if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
var shareData = { title: t('title') + ' — ' + t('duel_title'), text: msg };
if (shareUrl) { shareData.url = shareUrl; }
navigator.share(shareData).catch(function () {});
}
}
function shareProgress(customTitle, customSub, eventKey) {
  var st = save.get();
  var stats = ensureStats(st);
  var uKey = eventKey || ('general_' + ((st.shareMeta && st.shareMeta.countToday) || 0));
  var cTitle = customTitle || (t('level') + ' ' + (st.maxLevel + 1) + '  •  ' + totalStarsCount(st) + ' ★');
  var cSub = customSub || (t('score') + ': ' + stats.totalScore + '  •  ' + t('best_combo') + ': x' + stats.bestCombo);
  var shareUrl = (bridge && typeof bridge.getAppUrl === 'function') ? bridge.getAppUrl('') : '';
  var shareText = t('title') + ' — ' + cTitle + ' (' + cSub + '). ' + t('share_cta') + (shareUrl ? (' ' + shareUrl) : '');

  if (bridge && typeof bridge.showShareDialog === 'function') {
    var handled = bridge.showShareDialog(shareUrl, function (sharedOk) {
      if (sharedOk) {
        var bonus = applyShareReward(uKey);
        showToast(bonus > 0 ? (t('copied') + ' +' + bonus) : t('copied'));
        dirty = true;
      }
    });
    if (handled) { return; }
  }

  var bonusLocal = applyShareReward(uKey);
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(shareText).catch(function () {});
  }
  showToast(bonusLocal > 0 ? (t('copied') + ' +' + bonusLocal) : t('copied'));
  try {
    var cardCanvas = buildShareCardCanvas(cTitle, cSub, null);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && cardCanvas.toBlob) {
      cardCanvas.toBlob(function (blob) {
        if (blob && typeof File === 'function') {
          var file = new File([blob], 'mahjong-plus.png', { type: 'image/png' });
          var shareObj = { title: t('title'), text: shareText, files: [file] };
          if (!navigator.canShare || navigator.canShare(shareObj)) {
            navigator.share(shareObj).catch(function () {
              navigator.share({ title: t('title'), text: shareText }).catch(function () {});
            });
            return;
          }
        }
        navigator.share({ title: t('title'), text: shareText }).catch(function () {});
      }, 'image/png');
    }
  } catch (e) {}
}

function persistRound() {
  var st = save.get();
  if (screen === 'game' && (mode === 'level' || mode === 'daily')) {
    st.round = {
      mode: mode,
      level: level,
      formIdx: currentFormIdx,
      day: calSelectedDay,
      codes: codes.slice(),
      goldCodes: goldCodes.slice(),
      fogSlots: fogSlots.slice(),
      iceSlots: iceSlots.slice(),
      hintsUsed: hintsUsedInRound,
      elapsedMs: Math.max(0, Date.now() - gameStart),
      difficulty: roundDifficultyIdx
    };
  } else {
    st.round = null;
  }
  save.persist();
}

function onPause(paused) {
if (screen !== 'game') { return; }
if (paused) {
if (!pauseStartedAt) { pauseStartedAt = Date.now(); }
} else if (pauseStartedAt) {
var delta = Math.max(0, Date.now() - pauseStartedAt);
pauseStartedAt = 0;
if (mode !== 'duel') {
gameStart += delta;
} else if (duelPauseUsedMs < 15000) {
var allow = Math.min(delta, 15000 - duelPauseUsedMs);
duelPauseUsedMs += allow;
gameStart += allow;
}
}
}
function startDuelMatch(challengeData) {
var isIncoming = !!(challengeData && typeof challengeData.seedNum === 'number');
var seedNum = isIncoming ? challengeData.seedNum : (Math.floor(nowMs() / 1000) % 46656);
var targetSecs = (isIncoming && challengeData.targetSecs > 0) ? challengeData.targetSecs : 0;
var hasRival = (targetSecs > 0);
var codeStr = (challengeData && challengeData.code) ? challengeData.code : encodeDuelCode(seedNum, targetSecs);
mode = 'duel'; level = 0; calSelectedDay = '';
roundDifficultyIdx = 1;
freeShuffleUsedInRound = false;
duelPauseUsedMs = 0;
selected = -1; modal = null; hintPair = null; errorTile = -1; blockerSlots = new Array(); undoStack = new Array();
hintCount = 0; movesCount = 0; hintsUsedInRound = 0; gameStart = Date.now(); pauseStartedAt = 0;
comboCount = 0; maxRoundCombo = 0; lastMatchTime = 0; lanternUntil = 0; autoCompleting = false;
lastActionTime = Date.now(); softHintSlot = -1; softHintPair = null; softHintStage = 0;
particles = new Array(); floatingTexts = new Array(); matchBeams = new Array(); flyingPairs = new Array(); flyingCoins = new Array(); shockwaves = new Array();
duelState = {
active: true,
isChallenge: isIncoming,
isOpenChallenge: isIncoming && !hasRival,
noRival: !hasRival,
seedNum: seedNum,
targetSecs: targetSecs,
oppName: '',
oppCountry: 'US',
oppRemain: 0,
stepMs: 2500,
lastChallengeCode: codeStr
};
var fIdx = getDuelFormIdx(seedNum);
buildSlotsByForm(fIdx);
roundRnd = mulberry32(seedFrom('duel_seed_' + seedNum));
generateLayout(roundRnd);
fogSlots = new Array();
iceSlots = new Array();
buildTiles();
duelState.oppName = hasRival ? (t('duel_target') + ' (' + targetSecs + 's)') : t('duel_open_banner');
duelState.oppRemain = slots.length;
duelState.stepMs = hasRival ? Math.round((targetSecs * 1000) / (slots.length / 2)) : 999999;
screen = 'game';
setGameplayState(true);
trackMetrikaGoal('duel_started');
dirty = true;
}
function startRound(newMode, newLevel, customDay) {
var st = save.get();
duelState.active = false;
mode = newMode; level = newLevel || 0;
roundDifficultyIdx = (st && st.settings && typeof st.settings.difficulty === 'number') ? st.settings.difficulty : 1;
freeShuffleUsedInRound = false;
if (mode === 'daily') { calSelectedDay = customDay || todayUTC(); }
else { calSelectedDay = ''; }
selected = -1; modal = null; hintPair = null; errorTile = -1; blockerSlots = new Array(); undoStack = new Array();
hintCount = 0; movesCount = 0; hintsUsedInRound = 0; gameStart = Date.now(); pauseStartedAt = 0;
comboCount = 0; maxRoundCombo = 0; lastMatchTime = 0; lanternUntil = 0; autoCompleting = false;
lastActionTime = Date.now(); softHintSlot = -1; softHintPair = null; softHintStage = 0;
particles = new Array(); floatingTexts = new Array(); matchBeams = new Array(); flyingPairs = new Array(); flyingCoins = new Array(); shockwaves = new Array();
var fIdx = chooseFormIdx(mode, level, calSelectedDay);
buildSlotsByForm(fIdx);
var seedStr = mode === 'daily' ? ('daily_' + calSelectedDay) : (mode === 'zen' ? ('zen_' + Date.now()) : ('lvl_' + level));
roundRnd = mulberry32(seedFrom(seedStr));
generateLayout(roundRnd);
buildTiles();
if (mode === 'level' && level === 1) {
var p1 = findHintPair();
if (p1) { hintPair = p1; hintUntil = Date.now() + 60000; }
showToast(t('tut_step1'));
} else if (goldCodes.length > 0 && !st.tutGoldShown) {
  st.tutGoldShown = true;
  showToast(t('ux_tut_gold'));
} else if (fogSlots.length > 0 && !st.tutFogShown) {
  st.tutFogShown = true;
  showToast(t('ux_tut_fog'));
} else if (iceSlots.length > 0 && !st.tutIceShown) {
  st.tutIceShown = true;
  showToast(t('ux_tut_ice'));
}

if (mode === 'level' && level > (st.levelEntered || 0)) {
st.levelEntered = level;
trackMetrikaGoal('level_start_' + level);
}
screen = 'game';
persistRound();
setGameplayState(true);
dirty = true;
}
function restoreRound(r) {
var st = save.get();
duelState.active = false;
mode = r.mode; level = r.level; calSelectedDay = r.day || todayUTC();
roundDifficultyIdx = (typeof r.difficulty === 'number') ? r.difficulty : ((st && st.settings && typeof st.settings.difficulty === 'number') ? st.settings.difficulty : 1);
freeShuffleUsedInRound = false;
buildSlotsByForm(typeof r.formIdx === 'number' ? r.formIdx : chooseFormIdx(mode, level, calSelectedDay));
if (!Array.isArray(r.codes) || r.codes.length !== slots.length) {
startRound(r.mode || 'level', r.level || 1, r.day);
return;
}
codes = r.codes.slice();
goldCodes = Array.isArray(r.goldCodes) ? r.goldCodes.slice() : new Array();
fogSlots = Array.isArray(r.fogSlots) ? r.fogSlots.slice() : new Array();
iceSlots = Array.isArray(r.iceSlots) ? r.iceSlots.slice() : new Array();

roundRnd = mulberry32(seedFrom('res_' + level + '_' + Date.now()));
rebuildOcc();
revealUnlockedFog();
buildTiles();
selected = -1; modal = null; hintPair = null; errorTile = -1; blockerSlots = new Array(); undoStack = new Array();
hintCount = 0; movesCount = 0;
hintsUsedInRound = r.hintsUsed || 0;
gameStart = Date.now() - (r.elapsedMs || 0);
pauseStartedAt = 0;
comboCount = 0; maxRoundCombo = 0; lastMatchTime = 0; lanternUntil = 0; autoCompleting = false;
lastActionTime = Date.now(); softHintSlot = -1; softHintPair = null; softHintStage = 0;
screen = 'game';
setGameplayState(true);
dirty = true;
}
function aliveCount() {
var n = 0;
for (var i = 0; i < tiles.length; i++) { if (tiles[i].alive) { n++; } }
return n;
}
function findHintPair() {
var free = existsFreeSlotList();
for (var i = 0; i < free.length; i++) {
for (var j = i + 1; j < free.length; j++) {
if (codes[free[i]] === codes[free[j]]) { return new Array(free[i], free[j]); }
}
}
return null;
}
function canAutoComplete() {
if (iceSlots.length > 0) { return false; }
var alive = aliveSlots();
if (alive.length === 0 || alive.length > 10) { return false; }
for (var i = 0; i < alive.length; i++) {
var s = slots[alive[i]];
if (!isSlotFree(s.layer, s.row, s.col)) { return false; }
}
return true;
}
  function removePair(i, j) {
    if (codes[i] === -1 || codes[j] === -1) { return; }
    var ta = null, tb = null;
    for (var k = 0; k < tiles.length; k++) {
      if (tiles[k].slot === i) { ta = tiles[k]; }
      if (tiles[k].slot === j) { tb = tiles[k]; }
    }
    if (!ta || !tb) { return; }
    var pairCode = codes[i];
    var gIdx = goldCodes.indexOf(pairCode);
    var isGold = (gIdx !== -1);
    if (isGold) { goldCodes.splice(gIdx, 1); }

    var iceIdxA = iceSlots.indexOf(i);
    if (iceIdxA !== -1) { iceSlots.splice(iceIdxA, 1); }
    var iceIdxB = iceSlots.indexOf(j);
    if (iceIdxB !== -1) { iceSlots.splice(iceIdxB, 1); }

    ta.alive = false; ta.fade = false;
    tb.alive = false; tb.fade = false;
    codes[i] = -1; codes[j] = -1;
    selected = -1; hintPair = null; softHintSlot = -1; softHintPair = null;
    movesCount++;
    lastActionTime = Date.now();

    var now = Date.now();
    if (!autoCompleting) {
      if (now - lastMatchTime <= COMBO_WINDOW) { comboCount++; }
      else { comboCount = 1; }
      lastMatchTime = now;
      if (comboCount > maxRoundCombo) { maxRoundCombo = comboCount; }
    }
    var st = save.get();
    var stats = ensureStats(st);
    stats.totalPairs += 1;
    if (!autoCompleting && comboCount > stats.bestCombo) { stats.bestCombo = comboCount; }
    if (isGold) { stats.goldPairs += 1; }

    var dCfg = roundDiffCfg();
    var isReplayLevel = (mode === 'level' && level <= st.maxLevel && (starsEarnedPreview() <= save.getLevelStar(st, level)));
    var scoreMultEff = isReplayLevel ? (dCfg.scoreMult * 0.5) : dCfg.scoreMult;
    var ptsGain = Math.round((10 + Math.min(comboCount, 15) * 4) * scoreMultEff);
    stats.totalScore += ptsGain;
    addLeaguePoints(ptsGain);
    updateQuests(1, comboCount, 0);

  var bonus = 0;
 if (mode !== 'zen') {
   var coinBonusMult = 1 + (dCfg.coinMult - 1) + (isHappyHour() ? 1.0 : 0);
   var comboExtra = comboCount >= 3 ? Math.min(comboCount - 2, 2) : 0;
   var baseBonus = Math.max(1, Math.round((CFG.economy.PAIR_COIN + comboExtra) * coinBonusMult));
   bonus = isGold ? (baseBonus * 2 + 6) : baseBonus;
   addCoins(bonus);
 }

    if (isGold) {
      if (isFxEnabled()) { screenShakeUntil = now + 220; }
      playSfx('buy');
      showToast(t('gold_pair') + (bonus > 0 ? (' +' + bonus) : ''));
    } else {
      playSfx('pair', comboCount);
    }
    vibrate(comboCount >= 3 ? 25 : 15);
    undoStack.push({
      a: i, b: j, code: pairCode, earned: bonus, pts: ptsGain, wasGold: isGold, ts: now
    });
    spawnMatchEffects(slotPos(i), slotPos(j), pairCode, bonus, comboCount, isGold);
    rebuildOcc();
    revealUnlockedFog();
    dirty = true;

    if (aliveCount() === 0) { autoCompleting = false; onWin(); return; }
    if (aliveCount() === 2 && !existsMove()) {
      var rem2 = aliveSlots();
      if (rem2.length === 2 && codes[rem2[0]] === codes[rem2[1]]) {
        iceSlots = new Array();
        removePair(rem2[0], rem2[1]);
        return;
      }
    }
    if (!autoCompleting && canAutoComplete()) {
      autoCompleting = true;
      autoCompleteTimer = 180;
      showToast(t('auto_win'));
      return;
    }
    if (!existsMove()) {
      autoCompleting = false;
      if (mode === 'level' && level <= 3 && !freeShuffleUsedInRound) {
        freeShuffleUsedInRound = true;
        showToast(t('shuffle') + '!');
        shuffleBoard(true);
        return;
      }
      st.ddaSkill = Math.max(0.15, (st.ddaSkill || 0.5) - 0.12);
      modal = 'nomoves';
      setGameplayState(false);
    } else {
      persistRound();
    }
  }

  function starsEarnedPreview() {
    var secs = Math.max(1, Math.round((Date.now() - gameStart) / 1000));
    return calcStars(secs, hintsUsedInRound, maxRoundCombo, slots.length);
  }

  function trySelect(slotIdx) {
    if (modal !== null || codes[slotIdx] === -1 || autoCompleting) { return; }
    lastActionTime = Date.now();
    softHintSlot = -1;
    softHintPair = null;
    softHintStage = 0;
    var s = slots[slotIdx];
    if (!isSlotFree(s.layer, s.row, s.col)) {
      errorTile = slotIdx;
      blockerSlots = getBlockers(s.layer, s.row, s.col);
      errorUntil = Date.now() + 750;
      playSfx('error');
      vibrate(30);
      if (mode === 'level' && level <= 2) { showToast(t('tut_blocked')); }
      dirty = true; animActive = true;
      return;
    }

    var iceIdx = iceSlots.indexOf(slotIdx);
    if (iceIdx !== -1) {
      iceSlots.splice(iceIdx, 1);
      for (var ik = 0; ik < tiles.length; ik++) {
        if (tiles[ik].slot === slotIdx) { tiles[ik].popScale = 1.12; break; }
      }
      spawnIceShatter(slotIdx);
      dirty = true;
      return;
    }

    if (selected === slotIdx) { selected = -1; playSfx('select'); dirty = true; return; }
    if (selected === -1) {
      selected = slotIdx;
      for (var k = 0; k < tiles.length; k++) { if (tiles[k].slot === slotIdx) { tiles[k].popScale = 1.08; break; } }
      playSfx('select');
      dirty = true; animActive = true;
      return;
    }
    if (codes[selected] === codes[slotIdx]) {
      removePair(selected, slotIdx);
    } else {
      selected = slotIdx;
      for (var m = 0; m < tiles.length; m++) { if (tiles[m].slot === slotIdx) { tiles[m].popScale = 1.08; break; } }
      playSfx('select');
      dirty = true; animActive = true;
    }
  }

  function offerAdForBooster(kind) {
    if (adBusy) { return; }
    setAdBusy(true);
    var ok = bridge.showRewarded(function (success) {
      setAdBusy(false);
      if (!success) {
        if (screen === 'game' && modal === null) { setGameplayState(true); }
        return;
      }
      trackMetrikaGoal('ad_rewarded_ok');
      var st = save.get();
      if (kind === 'shuffle') {
        var bonusSh = CFG.economy.SHUFFLE_AD_BONUS || 20;
        addCoins(bonusSh);
        if (modal === 'nomoves') { modal = null; setGameplayState(true); }
        shuffleBoard(true);
        showToast('+' + bonusSh + ' ' + t('coins'));
      } else {
        st.inv[kind] = (st.inv[kind] || 0) + 1;
        save.persist(true);
        if (screen === 'game' && modal === null) { setGameplayState(true); }
        if (kind === 'hint') { useHint(true); }
        else if (kind === 'magnet') { useMagnet(true); }
        else if (kind === 'lantern') { useLantern(true); }
        else if (kind === 'bolt') { useBolt(true); }
      }
      dirty = true;
    });
    if (!ok) {
      setAdBusy(false);
      showToast(t('ad_unavail'));
      if (screen === 'game' && modal === null) { setGameplayState(true); }
    }
  }

  function undoMove(freeUse) {
    if (undoStack.length === 0 || autoCompleting) { return; }
    var st = save.get();
    var m = undoStack[undoStack.length - 1];
    var earnedRollback = m.earned || 0;
    if (!freeUse) {
      if (st.inv.undo > 0) {
        st.inv.undo--;
        if (coins < earnedRollback) { return; }
        addCoins(-earnedRollback);
      } else {
        var totalCost = CFG.economy.UNDO_PRICE + earnedRollback;
        if (coins < totalCost) { openNeedCoinsOffer(totalCost - coins, t('undo')); return; }
        addCoins(-totalCost);
      }
    } else if (earnedRollback > 0) {
      addCoins(-earnedRollback);
    }

    var now = Date.now();
    trackBoosterUsed((now - (m.ts || 0)) < 2000);
    undoStack.pop();
    codes[m.a] = m.code; codes[m.b] = m.code;
    if (m.wasGold && goldCodes.indexOf(m.code) === -1) { goldCodes.push(m.code); }

    var stats = ensureStats(st);
    if (m.pts > 0) {
      stats.totalScore = Math.max(0, stats.totalScore - m.pts);
      if (st.league && st.league.week === save.weekKeyUTC()) {
        var mult = isSeasonActive() ? 1.5 : 1;
        st.league.weeklyScore = Math.max(0, st.league.weeklyScore - Math.round(m.pts * mult));
      }
    }
    if (m.wasGold && stats.goldPairs > 0) { stats.goldPairs -= 1; }
    if (st.quests && st.quests.day === todayUTC() && !st.quests.claimed && st.quests.pairs > 0) {
      st.quests.pairs -= 1;
    }

    for (var k = 0; k < tiles.length; k++) {
      if (tiles[k].slot === m.a || tiles[k].slot === m.b) { tiles[k].alive = true; tiles[k].fade = false; tiles[k].alpha = 1; }
    }
    selected = -1;
    hintPair = null;
    softHintSlot = -1;
    softHintPair = null;
    comboCount = 0;
    lastActionTime = now;
    rebuildOcc();
    persistRound();
    dirty = true;
  }

  function useHint(freeUse) {
    if (autoCompleting) { return; }
    var pair = findHintPair();
    if (!pair) { return; }
    var st = save.get();
    if (!freeUse) {
      if (st.inv.hint > 0) {
        st.inv.hint--;
      } else {
        var price = CFG.economy.HINT_PRICES[Math.min(hintCount, CFG.economy.HINT_PRICES.length - 1)];
        if (coins < price) { offerAdForBooster('hint'); return; }
        addCoins(-price);
      }
    }
    trackBoosterUsed(false);
    hintCount++; hintsUsedInRound++;
    selected = -1;
    softHintSlot = -1;
    softHintPair = null;
    lastActionTime = Date.now();
    hintPair = pair; hintUntil = Date.now() + 2600;
    playSfx('select');
    dirty = true; animActive = true;
  }

  function useMagnet(freeUse) {
    if (autoCompleting) { return; }
    var pair = findHintPair();
    if (!pair) { return; }
    var st = save.get();
    if (!freeUse) {
      if (st.inv.magnet > 0) { st.inv.magnet--; }
      else {
        if (coins < CFG.economy.MAGNET_PRICE) { offerAdForBooster('magnet'); return; }
        addCoins(-CFG.economy.MAGNET_PRICE);
      }
    }
    trackBoosterUsed(false);
    hintsUsedInRound++;
    removePair(pair[0], pair[1]);
  }

  function useLantern(freeUse) {
    if (autoCompleting) { return; }
    var st = save.get();
    if (!freeUse) {
      if (st.inv.lantern > 0) { st.inv.lantern--; }
      else {
        if (coins < CFG.economy.LANTERN_PRICE) { offerAdForBooster('lantern'); return; }
        addCoins(-CFG.economy.LANTERN_PRICE);
      }
    }
    trackBoosterUsed(false);
    hintsUsedInRound++;
    selected = -1;
    fogSlots = new Array();
    if (iceSlots.length > 0) {
for (var ii = 0; ii < iceSlots.length; ii++) {
spawnIceShatter(iceSlots[ii]);
}
iceSlots = new Array();
}
lastActionTime = Date.now();
lanternUntil = Date.now() + 10000;
playSfx('buy');
dirty = true; animActive = true;
}
function useBolt(freeUse) {
if (autoCompleting) { return; }
var firstPair = findHintPair();
if (!firstPair) { return; }
var st = save.get();
if (!freeUse) {
if (st.inv.bolt > 0) { st.inv.bolt--; }
else {
if (coins < CFG.economy.BOLT_PRICE) { offerAdForBooster('bolt'); return; }
addCoins(-CFG.economy.BOLT_PRICE);
}
}
trackBoosterUsed(false);
hintsUsedInRound++;
if (isFxEnabled()) { screenShakeUntil = Date.now() + 280; }
for (var k = 0; k < 3; k++) {
if (modal !== null || autoCompleting) { break; }
var p = findHintPair();
if (!p) { break; }
removePair(p[0], p[1]);
}
}
function shuffleBoard(freeUse) {
if (autoCompleting) { return; }
var alive = aliveSlots();
if (alive.length < 2) { return; }
var st = save.get();
if (!freeUse) {
if (st.inv.shuffle > 0) { st.inv.shuffle--; }
else {
if (coins < CFG.economy.SHUFFLE_PRICE) { offerAdForBooster('shuffle'); return; }
addCoins(-CFG.economy.SHUFFLE_PRICE);
}
}
trackBoosterUsed(false);
var pool = new Array();
for (var i = 0; i < alive.length; i++) { pool.push(codes[alive[i]]); }
var ok = false;
for (var attempt = 0; attempt < 50; attempt++) {
for (var m = pool.length - 1; m > 0; m--) {
var j = Math.floor(roundRnd() * (m + 1));
var tmp = pool[m]; pool[m] = pool[j]; pool[j] = tmp;
}
for (var z = 0; z < alive.length; z++) { codes[alive[z]] = -1; }
if (assembleByRemoval(alive, roundRnd, pool, attempt >= 35)) {
rebuildOcc();
if (existsMove()) { ok = true; break; }
}
}
if (!ok) {
var sortedAlive = alive.slice().sort(function (a, b) {
return slots[b].layer - slots[a].layer;
});
pool.sort(function (x, y) { return x - y; });
for (var sa = 0; sa < sortedAlive.length; sa++) {
codes[sortedAlive[sa]] = pool[sa];
}
rebuildOcc();
}
revealUnlockedFog();
for (var tIdx = 0; tIdx < tiles.length; tIdx++) { tiles[tIdx].code = codes[tiles[tIdx].slot]; }
selected = -1; hintPair = null; softHintSlot = -1; softHintPair = null;
if (modal === 'nomoves') { modal = null; setGameplayState(true); }
lastActionTime = Date.now();
playSfx('select');
persistRound();
dirty = true;
}
function onWin() {
var st = save.get();
var stats = ensureStats(st);
var secs = Math.max(1, Math.round((Date.now() - gameStart) / 1000));
var reward = 0, first = false, starsEarned = 0;
var dCfg = roundDiffCfg();
var isNonZen = (mode === 'level' || mode === 'daily');
if (isNonZen && hintsUsedInRound === 0) { stats.noHintWins += 1; }
if (isNonZen && dCfg.id === 'master') { stats.masterWins += 1; }
if (isNonZen) {
if (hintsUsedInRound === 0) {
st.ddaSkill = Math.min(0.95, (st.ddaSkill || 0.5) + 0.04);
} else {
st.ddaSkill = Math.min(0.95, (st.ddaSkill || 0.5) + 0.015);
}
}
updateQuests(0, 0, 1);
if (mode === 'duel') {
var isOpenSet = !!duelState.noRival;
var playerWon = isOpenSet ? true : (secs <= duelState.targetSecs && duelState.oppRemain > 0);
var wasFriendChallenge = !!duelState.isChallenge;
var prevTargetSecs = duelState.targetSecs || 0;
var myCode = encodeDuelCode(duelState.seedNum, secs);
var inCode = duelState.lastChallengeCode || '';
var isFirstTimeCode = !inCode || !st.duel.completedCodes || st.duel.completedCodes.indexOf(inCode) === -1;
var duelTilesTotal = slots.length;
if (inCode && isFirstTimeCode) {
if (!st.duel.completedCodes) { st.duel.completedCodes = new Array(); }
st.duel.completedCodes.push(inCode);
if (st.duel.completedCodes.length > 30) { st.duel.completedCodes.shift(); }
}
duelState.active = false;
st.duel.gamesPlayed = (st.duel.gamesPlayed || 0) + 1;
if (wasFriendChallenge && prevTargetSecs > 0 && isFirstTimeCode) {
st.duel.friendGames = (st.duel.friendGames || 0) + 1;
if (playerWon) { st.duel.friendWins = (st.duel.friendWins || 0) + 1; }
}
if (isOpenSet) {
reward = CFG.economy.DUEL_OPEN_COINS || 80;
stats.totalScore += Math.round((CFG.economy.DUEL_WIN_PTS || 120) * 0.6);
addLeaguePoints(Math.round((CFG.economy.DUEL_WIN_PTS || 120) * 0.6));
} else if (playerWon) {
if (isFirstTimeCode) {
st.duel.wins = (st.duel.wins || 0) + 1;
st.duel.streak = (st.duel.streak || 0) + 1;
st.duel.rating = (st.duel.rating || 1000) + 25;
}
var stepBonus = CFG.economy.DUEL_STREAK_STEP || 15;
var streakExtra = isFirstTimeCode ? Math.min(60, Math.max(0, (st.duel.streak - 1) * stepBonus)) : 0;
reward = (CFG.economy.DUEL_WIN_COINS || 90) + streakExtra;
stats.totalScore += CFG.economy.DUEL_WIN_PTS;
addLeaguePoints(CFG.economy.DUEL_WIN_PTS);
} else {
st.duel.streak = 0;
var isQualifying = (st.duel.gamesPlayed <= 3);
if (!isQualifying) {
st.duel.rating = Math.max(100, (st.duel.rating || 1000) - 10);
}
reward = isQualifying ? 20 : 15;
}

if (bridge && typeof bridge.submitScore === 'function') { bridge.submitScore(stats.totalScore); }
if (!isOpenSet && playerWon && isFirstTimeCode && bridge && typeof bridge.submitDuelWins === 'function') {
bridge.submitDuelWins(st.duel.wins || 1);
}
if (wasFriendChallenge && prevTargetSecs > 0) {
trackMetrikaGoal(playerWon ? 'duel_friend_won' : 'duel_friend_lost');
}
if (bridge && typeof bridge.setStats === 'function') {
try { var prDuel = bridge.setStats({ max_level: st.maxLevel, stars: totalStarsCount(st), score: stats.totalScore }); if (prDuel && prDuel.catch) { prDuel.catch(function () {}); } } catch (e) {}
}
addCoins(reward);
modal = 'win';
modalData = {
reward: reward, first: playerWon, duelResult: playerWon ? 'win' : 'lose',
duelIsChallenge: wasFriendChallenge, duelIsOpen: isOpenSet,
duelRating: st.duel.rating, duelCode: myCode, duelSecs: secs, duelSeed: duelState.seedNum,
duelTargetSecs: prevTargetSecs, duelTiles: duelTilesTotal,
x2Available: (!isOpenSet && playerWon),
moves: movesCount, seconds: secs, score: stats.totalScore, stars: playerWon ? 3 : 1
};
checkAchievements(true);
save.persist(true);
playSfx(playerWon ? 'win' : 'error');
dirty = true;
return;
}
if (mode === 'zen') {
stats.zenWins += 1;
modal = 'win';
modalData = { reward: 0, first: false, x2Available: false, moves: movesCount, seconds: secs, score: stats.totalScore, stars: 0 };
checkAchievements(true);
save.persist(true);
playSfx('win');
dirty = true;
return;
}
var canOfferX2 = false;
if (mode === 'level') {
starsEarned = calcStars(secs, hintsUsedInRound, maxRoundCombo, slots.length);
var prevStars = save.getLevelStar(st, level);
var improvedStars = (starsEarned > prevStars);
if (improvedStars) {
save.setLevelStar(st, level, starsEarned);
if (starsEarned === 3 && prevStars < 3) { stats.threeStarLevels += 1; }
}
var piggyAdd = (level > st.maxLevel) ? (CFG.economy.PIGGY_STEP || 40) : (CFG.economy.PIGGY_REPLAY_STEP || 10);
st.piggyCoins = Math.min(CFG.economy.PIGGY_MAX || 4500, (st.piggyCoins || 0) + piggyAdd);
var sizeBonusNew = Math.round(slots.length / 2);
var sizeBonusRep = Math.floor(slots.length / 4);
var multTotal = 1 + (dCfg.coinMult - 1) + (isHappyHour() ? 0.5 : 0) + (isSeasonActive() ? 0.25 : 0);
if (level > st.maxLevel) {
st.maxLevel = level;
var baseNew = (CFG.economy.LEVEL_FIRST || 80) + sizeBonusNew;
reward = Math.max(10, Math.round(baseNew * multTotal));
if (starsEarned === 3) { reward += (CFG.economy.STAR3_BONUS || 50); }
first = true;
canOfferX2 = true;
if (level === 2 && bridge && typeof bridge.promptShortcut === 'function') { bridge.promptShortcut(); }
if ((level === 3 || level === 10 || level === 25) && bridge && typeof bridge.requestReview === 'function') { bridge.requestReview(); }
} else {
var baseRep = (CFG.economy.LEVEL_REPLAY || 15) + sizeBonusRep;
reward = Math.max(10, Math.round(baseRep * multTotal));
if (starsEarned === 3 && prevStars < 3) { reward += Math.round((CFG.economy.STAR3_BONUS || 50) * 0.5); }
canOfferX2 = true;
}
} else if (mode === 'daily') {
var targetDay = calSelectedDay || todayUTC();
var alreadyDoneDay = !!st.calendar.days[targetDay];
if (!alreadyDoneDay) {
st.calendar.days[targetDay] = true;
var daysDone = Object.keys(st.calendar.days).length;
var seasonMult = isSeasonActive() ? 2 : 1;
if (daysDone === 7 || daysDone === 14 || daysDone === 21 || daysDone === 28) {
st.calendar.cups = (st.calendar.cups || 0) + 1;
reward += 120 * seasonMult;
if (daysDone === 14) { st.inv.magnet = (st.inv.magnet || 0) + 1; }
if (daysDone === 21) { st.inv.lantern = (st.inv.lantern || 0) + 1; }
}
}
var isTodayMatch = (targetDay === todayUTC());
var isMidnightCarry = (targetDay === yesterdayUTC() && st.daily.lastUTC !== todayUTC() && st.daily.lastUTC !== yesterdayUTC());
if ((isTodayMatch || isMidnightCarry) && st.daily.lastUTC !== todayUTC()) {
var prevStreak = (st.daily.lastUTC === yesterdayUTC() || isMidnightCarry) ? st.daily.streak : 0;
reward += save.dailyRewardOf(prevStreak);
st.daily.streak = prevStreak + 1;
st.daily.prevStreakBeforeLoss = 0;
st.daily.lastUTC = todayUTC();
if (st.daily.streak % 7 === 0) { reward += 150; showToast(t('chest_7'), true); }
} else if (!alreadyDoneDay) {
reward += 35;
} else {
reward += 15;
}
canOfferX2 = (reward > 0);
bus.emit(bus.events.DAILY_CLAIMED, { reward: reward, day: targetDay });
}
if (bridge && typeof bridge.setStats === 'function') {
try { var pr = bridge.setStats({ max_level: st.maxLevel, stars: totalStarsCount(st), score: stats.totalScore }); if (pr && pr.catch) { pr.catch(function () {}); } } catch (e) {}
}
if (bridge && typeof bridge.submitScore === 'function') { bridge.submitScore(stats.totalScore); }
addCoins(reward);
modal = 'win';
modalData = { reward: reward, first: first, x2Available: canOfferX2, moves: movesCount, seconds: secs, score: stats.totalScore, stars: starsEarned };
checkAchievements(true);
bus.emit(bus.events.LEVEL_COMPLETE, { reward: reward, mode: mode, level: level });
save.persist(true);
persistRound();
playSfx('win');
vibrate(new Array(30, 50, 60));
dirty = true;
}
function claimX2() {
if (!modalData || !modalData.x2Available || modalData.reward <= 0 || adBusy) { return; }
setAdBusy(true);
var ok = bridge.showRewarded(function (success) {
setAdBusy(false);
if (!success || !modalData || modal !== 'win') { return; }
trackMetrikaGoal('ad_rewarded_ok');
var bonus = modalData.reward;
addCoins(bonus);
modalData.reward += bonus;
modalData.x2Available = false;
bus.emit(bus.events.REWARD_GRANTED, { type: 'x2', amount: bonus });
save.persist(true);
dirty = true;
});
if (!ok) { setAdBusy(false); showToast(t('ad_unavail')); }
}
function activateHappyHour() {
var st = save.get();
if (adBusy || isHappyHour() || (nowMs() - (st.lastHappyAdMs || 0)) < (CFG.economy.HAPPY_HOUR_COOLDOWN_MS || 7200000)) { return; }
setAdBusy(true);
var ok = bridge.showRewarded(function (success) {
setAdBusy(false);
if (!success) { return; }
trackMetrikaGoal('ad_rewarded_ok');
st.lastHappyAdMs = nowMs();
st.happyUntilMs = nowMs() + CFG.economy.HAPPY_HOUR_MS;
save.persist(true);
showToast(t('happy_active'));
dirty = true;
});
if (!ok) { setAdBusy(false); showToast(t('ad_unavail')); }
}
function claimFreeGiftAd() {
var st = save.get();
if (adBusy || (nowMs() - (st.lastGiftMs || 0)) < (CFG.economy.GIFT_COOLDOWN_MS || 7200000)) { return; }
setAdBusy(true);
var ok = bridge.showRewarded(function (success) {
setAdBusy(false);
if (!success) { return; }
trackMetrikaGoal('ad_rewarded_ok');
st.lastGiftMs = nowMs();
var pool = new Array('hint', 'hint', 'hint', 'hint', 'undo', 'undo', 'undo', 'shuffle', 'shuffle', 'magnet');
var pick = pool[Math.floor(Math.random() * pool.length)];
if ((st.inv[pick] || 0) >= 15) {
addCoins(60);
showToast('+60 ' + t('coins'));
} else {
st.inv[pick] = (st.inv[pick] || 0) + 1;
showToast('+1 ' + t(pick));
}
save.persist(true);
dirty = true;
});
if (!ok) { setAdBusy(false); showToast(t('ad_unavail')); }
}
function getNextMissedCalendarDay() {
var st = save.get();
var now = new Date(nowMs());
var year = now.getUTCFullYear(), month = now.getUTCMonth(), todayNum = now.getUTCDate();
var mStr = (month + 1) < 10 ? '0' + (month + 1) : String(month + 1);
for (var d = todayNum - 1; d >= 1; d--) {
var dStr = d < 10 ? '0' + d : String(d);
var key = year + '-' + mStr + '-' + dStr;
if (!st.calendar.days[key]) { return { key: key, dayNum: d }; }
}
return null;
}
function restoreCalendarDay() {
if (adBusy) { return; }
var missed = getNextMissedCalendarDay();
if (!missed) { return; }
var st = save.get();
setAdBusy(true);
var ok = bridge.showRewarded(function (success) {
setAdBusy(false);
if (!success) { return; }
trackMetrikaGoal('ad_rewarded_ok');
st.calendar.days[missed.key] = true;
addCoins(35);
if (missed.key === yesterdayUTC() && st.daily.streak === 0 && st.daily.prevStreakBeforeLoss > 0) {
st.daily.streak = st.daily.prevStreakBeforeLoss;
st.daily.prevStreakBeforeLoss = 0;
st.daily.lastUTC = yesterdayUTC();
showToast(t('freeze_saved'));
}
var daysDone = Object.keys(st.calendar.days).length;
var seasonMult = isSeasonActive() ? 2 : 1;
if (daysDone === 7 || daysDone === 14 || daysDone === 21 || daysDone === 28) {
st.calendar.cups = (st.calendar.cups || 0) + 1;
addCoins(120 * seasonMult);

if (daysDone === 14) { st.inv.magnet = (st.inv.magnet || 0) + 1; }
if (daysDone === 21) { st.inv.lantern = (st.inv.lantern || 0) + 1; }
}
checkAchievements(false);
save.persist(true);
dirty = true;
});
if (!ok) { setAdBusy(false); showToast(t('ad_unavail')); }
}
function grantYanProduct(productId, token) {
var st = save.get();
if (token) {
if (!st.processedTokens) { st.processedTokens = new Array(); }
if (st.processedTokens.indexOf(token) !== -1) { return; }
st.processedTokens.push(token);
if (st.processedTokens.length > 25) { st.processedTokens.shift(); }
}
var list = CFG.shop.yans;
var pk = null;
for (var i = 0; i < list.length; i++) { if (list[i].id === productId) { pk = list[i]; break; } }
if (!pk) { return; }
if (pk.once && pk.id === 'yan_starter' && st.starterBought) { return; }
if (pk.once && pk.vip && st.vipNoAds) { return; }
if (pk.piggy) {
var pCoins = (st.piggyCoins && st.piggyCoins >= 1000) ? st.piggyCoins : (CFG.economy.PIGGY_MIN_OPEN || 1500);
addCoins(pCoins);
st.piggyCoins = 0;
} else if (pk.coins > 0) {
addCoins(pk.coins);
}
if (pk.boosters > 0) {
var bKeys = new Array('hint', 'undo', 'shuffle', 'magnet', 'lantern', 'bolt');
for (var b = 0; b < bKeys.length; b++) { st.inv[bKeys[b]] = (st.inv[bKeys[b]] || 0) + pk.boosters; }
}
if (pk.freeze > 0) { st.inv.freeze = Math.min(10, (st.inv.freeze || 0) + pk.freeze); }
if (pk.id === 'yan_starter') { st.starterBought = true; }
if (pk.vip) {
st.vipNoAds = true;
if (bridge && typeof bridge.hideBanner === 'function') { bridge.hideBanner(); }
}
if (pk.season) {
var curEnd = (st.seasonUntilMs && st.seasonUntilMs > nowMs()) ? st.seasonUntilMs : nowMs();
st.seasonUntilMs = curEnd + 30 * 86400000;
st.seasonMonth = save.monthKeyUTC();
}
playSfx('buy');
save.persist(true);
showToast(t(pk.nameKey) + '!');
dirty = true;
}
function isYanItemLocked(pk) {
var st = save.get();
if (pk.id === 'yan_starter') { return !!st.starterBought; }
if (pk.vip) { return !!st.vipNoAds; }
if (pk.piggy) { return (st.piggyCoins || 0) < (CFG.economy.PIGGY_MIN_OPEN || 1500); }
return false;
}
function openNeedCoinsOffer(deficit, itemName) {
modal = 'need_coins_offer';
modalData = { deficit: Math.max(10, Math.round(deficit)), itemName: itemName || '' };
setGameplayState(false);
dirty = true;
}
function buyOrEquipShopItem(tab, idx) {
var st = save.get();
if (tab === 'yans') {
var yItem = CFG.shop.yans[idx];
if (!yItem || adBusy || isYanItemLocked(yItem)) { return; }
setAdBusy(true);
bridge.purchase(yItem.id, function (ok, tok) {
setAdBusy(false);
if (ok) { grantYanProduct(yItem.id, tok); }
dirty = true;
});
return;
}
if (tab === 'styles') {
var sItem = CFG.shop.tileStyles[idx];
if (!sItem) { return; }
if (st.owned.styles.indexOf(idx) === -1) {
if (coins < sItem.price) { openNeedCoinsOffer(sItem.price - coins, t(sItem.nameKey)); return; }
addCoins(-sItem.price);
st.owned.styles.push(idx);
playSfx('buy');
} else { playSfx('select'); }
tileStyleIdx = idx; st.settings.tileStyle = idx;
} else if (tab === 'themes') {
var tItem = CFG.shop.themes[idx];
if (!tItem) { return; }
if (st.owned.themes.indexOf(idx) === -1) {
if (coins < tItem.price) { openNeedCoinsOffer(tItem.price - coins, t(tItem.nameKey)); return; }
addCoins(-tItem.price);
st.owned.themes.push(idx);
playSfx('buy');
} else { playSfx('select'); }
themeIdx = idx; st.settings.theme = idx;
} else if (tab === 'icons') {
var iItem = CFG.shop.iconSets[idx];
if (!iItem) { return; }
if (st.owned.iconSets.indexOf(idx) === -1) {
if (coins < iItem.price) { openNeedCoinsOffer(iItem.price - coins, t(iItem.nameKey)); return; }
addCoins(-iItem.price);
st.owned.iconSets.push(idx);
playSfx('buy');
} else { playSfx('select'); }
st.settings.iconSet = idx;
} else if (tab === 'packs') {
var pItem = CFG.shop.packs[idx];
if (!pItem) { return; }
if (pItem.item === 'freeze' && (st.inv.freeze || 0) >= 10) { return; }
if (coins < pItem.price) { openNeedCoinsOffer(pItem.price - coins, t(pItem.nameKey)); return; }
addCoins(-pItem.price);
if (pItem.item === 'all') {
var keys = new Array('hint', 'undo', 'shuffle', 'magnet', 'lantern', 'bolt');
for (var k = 0; k < keys.length; k++) { st.inv[keys[k]] = (st.inv[keys[k]] || 0) + pItem.qty; }
} else if (pItem.item === 'freeze') {
st.inv.freeze = Math.min(10, (st.inv.freeze || 0) + pItem.qty);
} else {
st.inv[pItem.item] = (st.inv[pItem.item] || 0) + pItem.qty;
}
playSfx('buy');
}
checkAchievements(false);
save.persist(true);
dirty = true;
}
function pickWeightedWheelSector() {
var totalW = 0;
for (var i = 0; i < WHEEL_PRIZES.length; i++) { totalW += (WHEEL_PRIZES[i].weight || 10); }
var r = Math.random() * totalW;
for (var j = 0; j < WHEEL_PRIZES.length; j++) {
r -= (WHEEL_PRIZES[j].weight || 10);
if (r <= 0) { return j; }
}
return 0;
}
function getWheelCooldownMs() {
var baseCd = CFG.economy.WHEEL_COOLDOWN_MS || 14400000;
return isSeasonActive() ? Math.round(baseCd / 2) : baseCd;
}
function spinWheel(useAd) {
if (wheelSpinning || adBusy) { return; }
var st = save.get();
var today = todayUTC();
if (st.wheel.adDay !== today) { st.wheel.adDay = today; st.wheel.adCount = 0; }
var cdMs = getWheelCooldownMs();
var startSpin = function () {
var targetIdx = pickWeightedWheelSector();
st.wheel.pendingPrizeIdx = targetIdx;
save.persist(true);
var slice = (Math.PI * 2) / WHEEL_PRIZES.length;
var desiredNorm = ((Math.PI * 1.5 - (targetIdx + 0.5) * slice) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
var curNorm = ((wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
var delta = (desiredNorm - curNorm + Math.PI * 2) % (Math.PI * 2) + Math.PI * 2 * 5;
wheelVel = delta * (1 - 0.985) + 0.0035;
      wheelSpinning = true;
      wheelWonIdx = -1;
      lastWheelSector = -1;
      toastMsg = '';
      toastUntil = 0;
      dirty = true;

animActive = true;
};
if (!useAd) {
if ((nowMs() - (st.wheel.lastFreeMs || 0)) < cdMs) { return; }
st.wheel.lastFreeMs = nowMs();
startSpin();
} else {
if (st.wheel.adCount >= 5) { return; }
setAdBusy(true);
var ok = bridge.showRewarded(function (success) {
setAdBusy(false);
if (!success) { return; }
trackMetrikaGoal('ad_rewarded_ok');
st.wheel.adCount++;
startSpin();
});
if (!ok) { setAdBusy(false); showToast(t('ad_unavail')); }
}
}
function grantWheelPrizeByIdx(idx) {
var st = save.get();
var prize = WHEEL_PRIZES[idx] || WHEEL_PRIZES[0];
if (prize.type === 'coins') {
addCoins(prize.val);
showToast('+' + prize.val + ' ' + t('coins'));
} else {
if ((st.inv[prize.type] || 0) >= 15) {
addCoins(60);
showToast('+60 ' + t('coins'));
} else {
st.inv[prize.type] = (st.inv[prize.type] || 0) + prize.val;
showToast('+' + prize.val + ' ' + t(prize.labelKey));
}
}
ensureStats(st).wheelSpins += 1;
checkAchievements(false);
save.persist(true);
}
function finishWheelSpin() {
wheelSpinning = false;
var st = save.get();
var idx = (typeof st.wheel.pendingPrizeIdx === 'number' && st.wheel.pendingPrizeIdx >= 0)
? st.wheel.pendingPrizeIdx
: (Math.floor((((Math.PI * 1.5 - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / ((Math.PI * 2) / WHEEL_PRIZES.length)) % WHEEL_PRIZES.length);
st.wheel.pendingPrizeIdx = -1;
wheelWonIdx = idx;
grantWheelPrizeByIdx(idx);
playSfx('buy');
dirty = true;
}
function maybeInterstitial() {
var st = save.get();
if (st.vipNoAds || interstitialCount >= 4) { return; }
var now = Date.now();
if (now - sessionStart < 150000) { return; }
if (mode === 'level' && level <= 3) { return; }
if ((now - lastFullscreen) / 1000 < CFG.economy.ADS_FULLSCREEN_COOLDOWN) { return; }
lastFullscreen = now;
interstitialCount++;
bridge.showFullscreen();
}
function toMenu() {
if (screen === 'game' && modal === 'nomoves' && movesCount > 0) {
var stExit = save.get();
var halfPts = Math.round(movesCount * 6 * roundDiffCfg().scoreMult);
if (halfPts > 0) {
ensureStats(stExit).totalScore += halfPts;
addLeaguePoints(halfPts);
}
}
autoCompleting = false;
duelState.active = false;
persistRound();
screen = 'menu'; modal = null; selected = -1; hintPair = null; errorTile = -1; blockerSlots = new Array();
softHintSlot = -1; softHintPair = null;
setGameplayState(false);
dirty = true;
}
function roundRect(ctx, x, y, w, h, r) {
r = Math.min(r, w / 2, h / 2);
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.arcTo(x + w, y, x + w, y + h, r);
ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r);
ctx.arcTo(x, y, x + w, y, r);
ctx.closePath();
}
function drawFlag(ctx, code, x, y, w, h) {
ctx.save();
roundRect(ctx, x, y, w, h, 3);
ctx.clip();
if (code === 'RU') {
ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, h / 3);
ctx.fillStyle = '#0039a6'; ctx.fillRect(x, y + h / 3, w, h / 3);
ctx.fillStyle = '#d52b1e'; ctx.fillRect(x, y + (h * 2) / 3, w, h / 3);
} else if (code === 'TR') {
ctx.fillStyle = '#e30a17'; ctx.fillRect(x, y, w, h);
ctx.fillStyle = '#ffffff';
ctx.beginPath(); ctx.arc(x + w * 0.42, y + h * 0.5, h * 0.28, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#e30a17';
ctx.beginPath(); ctx.arc(x + w * 0.48, y + h * 0.5, h * 0.22, 0, Math.PI * 2); ctx.fill();
} else if (code === 'ES') {
ctx.fillStyle = '#aa151b'; ctx.fillRect(x, y, w, h * 0.25);
ctx.fillStyle = '#f1bf00'; ctx.fillRect(x, y + h * 0.25, w, h * 0.5);
ctx.fillStyle = '#aa151b'; ctx.fillRect(x, y + h * 0.75, w, h * 0.25);
} else if (code === 'DE') {
ctx.fillStyle = '#000000'; ctx.fillRect(x, y, w, h / 3);
ctx.fillStyle = '#dd0000'; ctx.fillRect(x, y + h / 3, w, h / 3);
ctx.fillStyle = '#ffce00'; ctx.fillRect(x, y + (h * 2) / 3, w, h / 3);
} else if (code === 'FR') {
ctx.fillStyle = '#002395'; ctx.fillRect(x, y, w / 3, h);
ctx.fillStyle = '#ffffff'; ctx.fillRect(x + w / 3, y, w / 3, h);
ctx.fillStyle = '#ed2939'; ctx.fillRect(x + (w * 2) / 3, y, w / 3, h);
} else if (code === 'CN') {
ctx.fillStyle = '#de2910'; ctx.fillRect(x, y, w, h);
ctx.fillStyle = '#ffde00'; ctx.beginPath(); ctx.arc(x + w * 0.26, y + h * 0.34, h * 0.16, 0, Math.PI * 2); ctx.fill();
} else if (code === 'IN') {
ctx.fillStyle = '#ff9933'; ctx.fillRect(x, y, w, h / 3);
ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + h / 3, w, h / 3);
ctx.fillStyle = '#138808'; ctx.fillRect(x, y + (h * 2) / 3, w, h / 3);
ctx.fillStyle = '#000080';
ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.12, 0, Math.PI * 2); ctx.fill();
} else if (code === 'SA') {
ctx.fillStyle = '#006c35'; ctx.fillRect(x, y, w, h);
ctx.fillStyle = '#ffffff'; ctx.fillRect(x + w * 0.22, y + h * 0.44, w * 0.56, h * 0.14);
} else {
ctx.fillStyle = '#b22234'; ctx.fillRect(x, y, w, h);
ctx.fillStyle = '#ffffff';
for (var s = 1; s < 7; s += 2) { ctx.fillRect(x, y + (h * s) / 7, w, h / 7); }
ctx.fillStyle = '#3c3b6e'; ctx.fillRect(x, y, w * 0.45, (h * 4) / 7);
}
ctx.strokeStyle = 'rgba(255,255,255,0.35)';
ctx.lineWidth = 1;
roundRect(ctx, x, y, w, h, 3);
ctx.stroke();
ctx.restore();
}
function updateBoardMetrics(v) {
var minCol = 999, maxCol = 0, minRow = 999, maxRow = 0, maxLayer = 0;
for (var i = 0; i < slots.length; i++) {
if (slots[i].col < minCol) { minCol = slots[i].col; }
if (slots[i].col + 1 > maxCol) { maxCol = slots[i].col + 1; }
if (slots[i].row < minRow) { minRow = slots[i].row; }
if (slots[i].row + 1 > maxRow) { maxRow = slots[i].row + 1; }
if (slots[i].layer > maxLayer) { maxLayer = slots[i].layer; }
}
if (minCol > maxCol) { minCol = 0; minRow = 0; }
var spanCols = Math.max(2, maxCol - minCol);
var spanRows = Math.max(2, maxRow - minRow);
var topPad = duelState.active ? (v.portrait ? 114 : 102) : (v.portrait ? 78 : 68);
var botPad = v.portrait ? 188 : 132;


var sidePad = v.portrait ? 20 : 40;
var availW = Math.max(240, v.w - sidePad * 2);
var availH = Math.max(240, v.h - topPad - botPad);
var tw = Math.floor(availW / (spanCols + maxLayer * 0.14));
var th = Math.floor(availH / (spanRows + maxLayer * 0.14));
if (th > Math.round(tw * 1.36)) { th = Math.round(tw * 1.36); }
if (tw > Math.round(th * 0.86)) { tw = Math.round(th * 0.86); }
var maxTileW = v.portrait ? 110 : 96;
if (tw > maxTileW) { tw = maxTileW; th = Math.round(tw * 1.28); }
boardMetrics.tileW = Math.max(26, tw);
boardMetrics.tileH = Math.max(34, th);
boardMetrics.layerDX = Math.max(3, Math.round(boardMetrics.tileW * 0.09));
boardMetrics.layerDY = Math.max(4, Math.round(boardMetrics.tileH * 0.09));
var boardW = spanCols * boardMetrics.tileW;
var boardH = spanRows * boardMetrics.tileH;
boardMetrics.offX = Math.round((v.w - boardW) / 2 - minCol * boardMetrics.tileW + (maxLayer * boardMetrics.layerDX) / 2);
boardMetrics.offY = Math.round(topPad + (availH - boardH) / 2 - minRow * boardMetrics.tileH + (maxLayer * boardMetrics.layerDY) / 2);
}
function slotPos(slotIdx) {
var s = slots[slotIdx];
return {
x: boardMetrics.offX + s.col * boardMetrics.tileW - s.layer * boardMetrics.layerDX,
y: boardMetrics.offY + s.row * boardMetrics.tileH - s.layer * boardMetrics.layerDY
};
}
var GLYPH_BANKS = {
senior:    ['一','二','三','四','五','六','七','八','九','東','南','西','北','中','發','白','竹','梅','蘭','菊','春','夏','秋','冬','龍','鳳','虎','龜','鶴','松','日','月','山','水','火','風'],
classic:   ['一','二','三','四','五','六','七','八','九','①','②','③','④','⑤','⑥','⑦','⑧','⑨','║','═','╬','┼','╫','╪','╨','╥','╦','東','南','西','北','中','發','白','春','夏'],
gems:      ['◆','◈','❖','✦','✧','✪','❂','❁','❀','✿','✾','✽','✼','✻','✺','✹','✸','✷','✶','✵','✴','✳','✲','✱','✰','✯','✮','✭','✬','✫','✩','✪','❖','◈','◆','✦'],
dynasty:   ['👑','🏮','🐉','🐅','🦚','🐢','🎋','🌸','🌺','🍁','🍂','🌿','扇','鼓','琴','棋','書','畫','玉','璽','鼎','鐘','劍','盾','弓','箭','馬','車','舟','橋','塔','閣','宮','殿','城','門'],
astro:     ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','☉','☽','☿','♀','⊕','♂','♃','♄','♅','♆','♇','☄','★','☆','☼','☾','✦','✧','✩','✪','✫','✬','✭','✮'],
runes:     ['ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ','ᚷ','ᚹ','ᚺ','ᚾ','ᛁ','ᛃ','ᛇ','ᛈ','ᛉ','ᛊ','ᛏ','ᛒ','ᛖ','ᛗ','ᛚ','ᛜ','ᛞ','ᛟ','⊕','⊗','⊙','⊚','⊛','⊜','⊝','⊞','⊟','⊠','⊡','◈'],
tea:       ['🍵','🫖','🍶','🍡','🥟','🥠','🥢','🥣','🌿','🍃','🌸','🎋','🪷','🏵','🌺','🌻','🌼','🌷','🌱','🌲','🌳','🌴','🌵','🌾','🍁','🍂','🍄','🌰','🍯','🍊','🍋','🍑','🍒','🍓','🍇','🍉'],
samurai:   ['⚔','🗡','🛡','🏹','🏯','⛩','🎌','🎎','👺','👹','🐉','🐅','🦅','🐺','🦊','🐗','🐎','🐢','🐍','🦂','🕷','🔥','⚡','❄','🌊','🌪','🌋','⛰','🌙','☀','⭐','💫','💥','💠','🔰','⚜'],
neon:      ['⚡','🔥','💎','🌟','🔮','🎯','🎲','🎵','🎶','💫','✨','🌈','🚀','🛸','🪐','🌌','☄','🌠','🎇','🎆','🧨','🎐','🎏','🎎','🏮','🪩','🎭','🎨','🎬','🎤','🎧','🎷','🎸','🎹','🎺','🎻'],
starlight: ['✦','✧','★','☆','✪','✫','✬','✭','✮','✯','✰','✱','✲','✳','✴','✵','✶','✷','✸','✹','✺','✻','✼','✽','✾','✿','❀','❁','❂','❃','❄','❅','❆','❇','❈','❉'],
dragon_a:  ['🐉','🐲','🔥','⚡','💎','👑','🏮','⛩','🏯','🗡','🛡','🏹','🐅','🦅','🦚','🐢','🐍','🦂','🌊','🌪','🌋','☀','🌙','⭐','💫','✨','💥','💠','⚜','🔱','🧿','🪬','🎐','🎏','🎋','🌸'],
imperial_a:['👑','💎','🏆','🥇','🎖','🏅','🎗','🏵','⚜','🔱','💠','🔮','🧿','🪬','✨','🌟','💫','⭐','☀','🌙','🐉','🦚','🐅','🦅','🏯','⛩','🏮','🎎','🎐','🎏','🌸','🪷','🌺','🎋','🔥','⚡']
};
var SUIT_COLORS_LIGHT = ['#b91c1c', '#1d4ed8', '#15803d', '#6d28d9', '#b45309', '#0f766e'];
var SUIT_COLORS_DARK  = ['#fca5a5', '#93c5fd', '#86efac', '#d8b4fe', '#fcd34d', '#5eead4'];
function drawTileArt(ctx, x, y, w, h, code, free, darkCard, iconSetIdx) {
var sets = CFG.shop.iconSets;
var icObj = sets[iconSetIdx] || sets[0];
var bank = GLYPH_BANKS[icObj.id] || GLYPH_BANKS.senior;
var ch = bank[code % bank.length];
var suit = Math.floor(code / 6) % 6;
var palette = darkCard ? SUIT_COLORS_DARK : SUIT_COLORS_LIGHT;
var col = palette[suit];
ctx.save();
if (!free) { ctx.globalAlpha = 0.62; }
var pulseScale = 1;
if (icObj.anim && free) {
var pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.004 + code);
pulseScale = 1 + 0.035 * pulse;
animActive = true;
}
var isSenior = (icObj.id === 'senior');
var fontSize = Math.max(13, Math.round(Math.min(w * (isSenior ? 0.66 : 0.58), h * (isSenior ? 0.58 : 0.50)) * pulseScale));
ctx.font = 'bold ' + fontSize + 'px ' + FONT;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
if (darkCard) {
ctx.fillStyle = 'rgba(255,255,255,0.22)';
ctx.fillText(ch, x + w / 2, y + h * 0.53 + 1, w - 4);
}
ctx.fillStyle = col;
ctx.fillText(ch, x + w / 2, y + h * 0.53, w - 4);
if (free) {
var num = (code % 9) + 1;
ctx.font = 'bold ' + Math.max(9, Math.round(w * 0.21)) + 'px ' + FONT;
ctx.textAlign = 'left';
ctx.textBaseline = 'top';
ctx.fillStyle = darkCard ? 'rgba(255,255,255,0.68)' : 'rgba(15,23,42,0.58)';
ctx.fillText(String(num), x + 4, y + 3);
}
ctx.restore();
}
function renderSingle3DTile(ctx, x, y, w, h, code, opts) {
var st = opts.style || tileStyle();
var free = opts.free !== false;
var isSel = !!opts.selected;
var isGold = !!opts.gold;
var isFog = !!opts.fog;
var pDX = opts.perspDX || 4;
var pDY = opts.perspDY || 5;
var r = Math.max(5, Math.round(w * 0.13));
ctx.save();
ctx.fillStyle = 'rgba(0,0,0,0.34)';
roundRect(ctx, x + pDX + 2, y + pDY + 3, w, h, r);
ctx.fill();
ctx.fillStyle = isGold ? '#b45309' : (free ? st.sideFree : st.sideLock);
roundRect(ctx, x + pDX, y + pDY, w, h, r);
ctx.fill();
var grad = ctx.createLinearGradient(x, y, x, y + h);
if (isFog && !free) {
grad.addColorStop(0, '#1e293b');
grad.addColorStop(1, '#0f172a');
} else if (isSel) {
grad.addColorStop(0, st.selTop);
grad.addColorStop(1, st.selBot);
} else if (isGold && free) {
grad.addColorStop(0, '#fffbeb');
grad.addColorStop(1, '#fde68a');
} else if (free) {
grad.addColorStop(0, st.freeTop);
grad.addColorStop(1, st.freeBot);
} else {
grad.addColorStop(0, st.lockTop);
grad.addColorStop(1, st.lockBot);
}
ctx.fillStyle = grad;
roundRect(ctx, x, y, w, h, r);
ctx.fill();
ctx.strokeStyle = isGold ? '#f59e0b' : (isSel ? '#ff9800' : (free ? st.strokeFree : st.strokeLock));
ctx.lineWidth = (isSel || isGold || st.edgeGold) ? 2 : 1.1;
roundRect(ctx, x, y, w, h, r);
ctx.stroke();
if (free && !st.darkText && !isFog) {
ctx.strokeStyle = 'rgba(255,255,255,0.65)';
ctx.lineWidth = 1;
roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, Math.max(3, r - 1));
ctx.stroke();
}
if (isFog && !free) {
ctx.fillStyle = '#94a3b8';
ctx.font = 'bold ' + Math.max(14, Math.round(w * 0.48)) + 'px ' + FONT;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('?', x + w / 2, y + h / 2);
} else {
drawTileArt(ctx, x, y, w, h, code, free, !!st.darkText && !isSel && !isGold, opts.iconSet || 0);
}
ctx.restore();
}
function drawTile(ctx, tile) {
var pos = slotPos(tile.slot);
var x = pos.x, y = pos.y, w = boardMetrics.tileW, h = boardMetrics.tileH;
var free = isSlotFree(tile.layer, tile.row, tile.col);
var isSel = selected === tile.slot;
var isHint = hintPair && (hintPair[0] === tile.slot || hintPair[1] === tile.slot) && Date.now() < hintUntil;
var isSoftHint = (softHintSlot === tile.slot || (softHintPair && (softHintPair[0] === tile.slot || softHintPair[1] === tile.slot))) && Date.now() < softHintUntil;
var isErr = errorTile === tile.slot && Date.now() < errorUntil;
var isBlocker = blockerSlots.indexOf(tile.slot) !== -1 && Date.now() < errorUntil;
var isHov = hoveredSlot === tile.slot && free && modal === null;
var isGold = goldCodes.indexOf(tile.code) !== -1;
var isFog = fogSlots.indexOf(tile.slot) !== -1 && Date.now() >= lanternUntil;
var isIce = iceSlots.indexOf(tile.slot) !== -1;
var st = save.get();
var flyAlpha = 1;
if (roundAnimStart > 0) {
var elapsedAnim = Date.now() - roundAnimStart - tile.layer * 55;
if (elapsedAnim < 320) {
var prog = Math.max(0, Math.min(1, elapsedAnim / 320));
var easeOut = 1 - Math.pow(1 - prog, 3);
y -= (1 - easeOut) * 140;
flyAlpha = easeOut;
animActive = true;
}
}
if (isErr) { x += Math.sin(Date.now() * 0.06) * 5; }
if (isSel || isHov) { y -= 3; }
ctx.save();
if (flyAlpha < 0.999) { ctx.globalAlpha = flyAlpha; }
if (tile.popScale && tile.popScale > 1.001) {
var cxT = x + w / 2, cyT = y + h / 2;
ctx.translate(cxT, cyT);
ctx.scale(tile.popScale, tile.popScale);
ctx.translate(-cxT, -cyT);
}
renderSingle3DTile(ctx, x, y, w, h, tile.code, {
style: tileStyle(),
free: free,
selected: isSel,
gold: isGold,
fog: isFog,
iconSet: st.settings.iconSet,
perspDX: boardMetrics.layerDX,
perspDY: boardMetrics.layerDY
});
if (isIce) {
var rIce = Math.max(5, Math.round(w * 0.13));
ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
roundRect(ctx, x, y, w, h, rIce);
ctx.fill();
ctx.strokeStyle = '#bae6fd';
ctx.lineWidth = 2.2;
roundRect(ctx, x + 1, y + 1, w - 2, h - 2, Math.max(4, rIce - 1));
ctx.stroke();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
ctx.lineWidth = 1.3;
ctx.beginPath();
ctx.moveTo(x + w * 0.18, y + h * 0.22);
ctx.lineTo(x + w * 0.44, y + h * 0.46);
ctx.lineTo(x + w * 0.36, y + h * 0.68);
ctx.moveTo(x + w * 0.78, y + h * 0.28);
ctx.lineTo(x + w * 0.56, y + h * 0.52);
ctx.stroke();
ctx.fillStyle = '#e0f2fe';
ctx.font = 'bold ' + Math.max(10, Math.round(w * 0.24)) + 'px ' + FONT;
ctx.textAlign = 'right';
ctx.textBaseline = 'top';
ctx.fillText('❄', x + w - 4, y + 3);
}
if (free && isHighlightAllowed() && !isSel) {
ctx.strokeStyle = 'rgba(76, 217, 100, 0.72)';
ctx.lineWidth = 2;
roundRect(ctx, x + 1, y + 1, w - 2, h - 2, Math.max(4, Math.round(w * 0.12)));
ctx.stroke();
}
if (free && Date.now() < lanternUntil && availablePairsCache > 0) {
var freeAll = existsFreeSlotList();
var cntSame = 0;
for (var m = 0; m < freeAll.length; m++) { if (codes[freeAll[m]] === tile.code) { cntSame++; } }
if (cntSame >= 2) {
ctx.fillStyle = 'rgba(20, 184, 166, 0.24)';
roundRect(ctx, x, y, w, h, Math.max(5, Math.round(w * 0.13)));
ctx.fill();
ctx.strokeStyle = '#2dd4bf';
ctx.lineWidth = 2.5;
roundRect(ctx, x, y, w, h, Math.max(5, Math.round(w * 0.13)));
ctx.stroke();
}
}
if (isSoftHint && free && !isSel) {
var sp = 0.45 + 0.45 * Math.sin(Date.now() * 0.008);
ctx.strokeStyle = 'rgba(92, 225, 230, ' + sp.toFixed(2) + ')';
ctx.lineWidth = 2.6;
roundRect(ctx, x - 1, y - 1, w + 2, h + 2, Math.max(5, Math.round(w * 0.13)));
ctx.stroke();
}
if (isHint) {
ctx.strokeStyle = '#00e676';
ctx.lineWidth = 3.2;
roundRect(ctx, x - 2, y - 2, w + 4, h + 4, Math.max(6, Math.round(w * 0.14)));
ctx.stroke();
}
if (isBlocker) {
ctx.fillStyle = 'rgba(255, 77, 79, 0.28)';
roundRect(ctx, x, y, w, h, Math.max(5, Math.round(w * 0.13)));
ctx.fill();
ctx.strokeStyle = '#ff4d4f';
ctx.lineWidth = 2.5;
roundRect(ctx, x, y, w, h, Math.max(5, Math.round(w * 0.13)));
ctx.stroke();
}
ctx.restore();
}
  function drawThemedBackground(ctx, v, topOffset) {
    var th = theme();
    var y0 = topOffset || 0;
    var h = v.h - y0;
    var grad = ctx.createRadialGradient(v.w * 0.5, y0 + h * 0.48, 30, v.w * 0.5, y0 + h * 0.5, Math.max(v.w, h) * 0.75);
    grad.addColorStop(0, th.fieldCenter || th.field);
    grad.addColorStop(1, th.field);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, v.w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y0, v.w, h);
    ctx.clip();
    ctx.strokeStyle = th.particle;
    ctx.lineWidth = 1;
    if (th.pattern === 'lattice' || th.pattern === 'asanoha') {
      var step = 64;
      for (var gx = 0; gx < v.w + step; gx += step) {
        for (var gy = y0; gy < v.h + step; gy += step) {
          ctx.strokeRect(gx + 8, gy + 8, step - 16, step - 16);
          if (th.pattern === 'asanoha') {
            ctx.beginPath();
            ctx.moveTo(gx, gy); ctx.lineTo(gx + step, gy + step);
            ctx.moveTo(gx + step, gy); ctx.lineTo(gx, gy + step);
            ctx.stroke();
          }
        }
      }
    } else if (th.pattern === 'waves' || th.pattern === 'dunes') {
      var rStep = 56;
      for (var wy = y0 + 20; wy < v.h + rStep; wy += rStep) {
        for (var wx = 0; wx < v.w + rStep; wx += rStep) {
          ctx.beginPath();
          ctx.arc(wx, wy, rStep * 0.5, Math.PI, 0);
          ctx.stroke();
        }
      }
    } else if (th.pattern === 'bamboo') {
      for (var bx = 36; bx < v.w; bx += 72) {
        ctx.beginPath(); ctx.moveTo(bx, y0); ctx.lineTo(bx, v.h); ctx.stroke();
      }
    } else {
      for (var cx = 48; cx < v.w; cx += 96) {
        for (var cy = y0 + 48; cy < v.h; cy += 96) {
          ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }
    if (isFxEnabled()) {
      if (ambientDots.length === 0) {
        for (var d = 0; d < 20; d++) {
          ambientDots.push({
            x: Math.random() * v.w, y: Math.random() * v.h,
            r: 1.5 + Math.random() * 2.5,
            vx: (Math.random() - 0.5) * 10, vy: -4 - Math.random() * 8
          });
        }
      }
      ctx.fillStyle = th.particle;
      for (var i = 0; i < ambientDots.length; i++) {
        var dot = ambientDots[i];
        ctx.beginPath(); ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (screen === 'game' && Date.now() < lanternUntil) {
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, y0 + 3, v.w - 6, h - 6);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, y0 + 8, v.w - 20, h - 16);
    ctx.restore();
  }

  function drawButton(ctx, b) {
    var isHov = (hoveredBtn === b.id && b.active !== false);
    var r = Math.min(13, b.h / 2);
    ctx.save();
    if (b.active === false) { ctx.globalAlpha = 0.42; }
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    roundRect(ctx, b.x, b.y + 3, b.w, b.h, r);
    ctx.fill();
    ctx.fillStyle = b.color || C_BLUE;
    roundRect(ctx, b.x, isHov ? b.y - 1 : b.y, b.w, b.h, r);
    ctx.fill();
    if (isHov) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      roundRect(ctx, b.x, b.y - 1, b.w, b.h, r);
      ctx.fill();
    }
    if (b.pulseGold) {
      var pulseA = 0.45 + 0.5 * Math.sin(Date.now() * 0.008);
      ctx.strokeStyle = 'rgba(251, 191, 36, ' + pulseA.toFixed(2) + ')';
      ctx.lineWidth = 2.6;
      animActive = true;
    } else {
      ctx.strokeStyle = isHov ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.2;
    }
    roundRect(ctx, b.x, isHov ? b.y - 1 : b.y, b.w, b.h, r);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + (b.fontSize || 16) + 'px ' + FONT;
    ctx.textBaseline = 'middle';
    var cy = (isHov ? b.y - 1 : b.y) + (b.subLabel ? b.h * 0.38 : b.h / 2 + 1);
    if (b.flag) {
      var fw = 22, fh = 15;
      ctx.textAlign = 'left';
      var txtW = Math.min(b.w - fw - 18, ctx.measureText(b.label).width);
      var startX = b.x + (b.w - (fw + 7 + txtW)) / 2;
      drawFlag(ctx, b.flag, startX, cy - fh / 2, fw, fh);
      ctx.fillText(b.label, startX + fw + 7, cy, b.w - fw - 16);
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + b.w / 2, cy, b.w - 14);
    }
    if (b.subLabel) {
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '11px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(b.subLabel, b.x + b.w / 2, (isHov ? b.y - 1 : b.y) + b.h * 0.74, b.w - 12);
    }
    ctx.restore();
  }

  function drawHud(ctx, v) {
    var th = theme();
    var pad = 12, top = 10, hh = v.portrait ? 48 : 44;
    var elapsed = Math.max(0, Math.floor((Date.now() - gameStart) / 1000));
    var mins = Math.floor(elapsed / 60), secs = elapsed % 60;
    var timerTxt = (mins < 10 ? '0' + mins : mins) + ':' + (secs < 10 ? '0' + secs : secs);
    var dCfg = roundDiffCfg();
    var isMaster = (dCfg.id === 'master');
    var hlOn = isHighlightAllowed();
    var cx = v.w / 2;
    var leftTitle = mode === 'daily' ? (t('daily_title') + ' ' + calSelectedDay.slice(5))
      : (mode === 'zen' ? t('zen') : (mode === 'duel' ? t('duel_btn') : (t('level') + ' ' + level)));
    var rightW = v.portrait ? 112 : 136;
    var leftW = v.portrait ? 156 : 196;

    ctx.fillStyle = th.card;
    roundRect(ctx, pad, top, leftW, hh, 12); ctx.fill();
    ctx.fillStyle = th.accent;
    ctx.font = 'bold ' + (v.portrait ? 15 : 16) + 'px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(leftTitle, pad + 12, top + hh * 0.34, leftW - 20);
    ctx.fillStyle = isMaster ? '#fca5a5' : '#d8dee9';
    ctx.font = (isMaster ? 'bold ' : '') + '12px ' + FONT;
    var diffBadge = t(dCfg.nameKey) + (dCfg.coinMult !== 1 ? (' ' + dCfg.coinMult + 'x') : '');
    ctx.fillText(diffBadge + ' • ⏱ ' + timerTxt, pad + 12, top + hh * 0.72, leftW - 20);

    var hlW = v.portrait ? 56 : 68;
    var midLeft = pad + leftW + 6;
    var midRight = v.w - pad - rightW - (!isMaster ? (hlW + 12) : 6);
    var midW = midRight - midLeft;
    var remTiles = aliveCount();
    var oneMoveLeft = (!isMaster && availablePairsCache === 1 && remTiles > 2);

    if (midW >= 120) {
      ctx.fillStyle = th.card;
      roundRect(ctx, midLeft, top, midW, hh, 12); ctx.fill();
      if (oneMoveLeft) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.8;
        roundRect(ctx, midLeft, top, midW, hh, 12); ctx.stroke();
      }
      var midX = midLeft + midW / 2;
      ctx.fillStyle = oneMoveLeft ? '#fbbf24' : '#e5e9f0';
      ctx.font = 'bold ' + (v.portrait ? 14 : 15) + 'px ' + FONT; ctx.textAlign = 'center';
       var availTxt = isMaster ? '?' : String(availablePairsCache);
      ctx.fillText(t('pairs') + ': ' + (remTiles / 2) + '  •  ' + t('moves') + ': ' + availTxt, midX, top + hh / 2 + 1, midW - 12);
    }

    ctx.fillStyle = th.card;

    roundRect(ctx, v.w - pad - rightW, top, rightW, hh, 12); ctx.fill();
    ctx.fillStyle = th.accent;
    ctx.font = 'bold ' + (v.portrait ? 15 : 17) + 'px ' + FONT; ctx.textAlign = 'right';
    var coinStr = coins + (isHappyHour() ? ' [2x]' : '');
    ctx.fillText(coinStr, v.w - pad - 12, top + hh / 2 + 1, rightW - 20);

    var duelInviteBtn = null;
    if (duelState.active) {
      var dy = top + hh + 6;
      var dw = Math.min(560, v.w - 24);
      var dx = cx - dw / 2;
      var invW = v.portrait ? 116 : 136;
      ctx.fillStyle = 'rgba(15, 23, 36, 0.88)';
      roundRect(ctx, dx, dy, dw - invW - 6, 28, 10); ctx.fill();
      drawFlag(ctx, duelState.oppCountry, dx + 10, dy + 6, 22, 15);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'left';
      var oppLabel = duelState.noRival ? duelState.oppName : (duelState.oppName + ': ' + duelState.oppRemain);
      ctx.fillText(oppLabel, dx + 40, dy + 15, dw - invW - 120);
      if (!duelState.noRival) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#4cd964';
        ctx.fillText(t('duel_you') + ': ' + remTiles, dx + dw - invW - 16, dy + 15, 80);
      }
      duelInviteBtn = {
        id: 'duel_invite_live',
        x: dx + dw - invW,
        y: dy,
        w: invW,
        h: 28,
        label: duelState.lastChallengeCode || t('share'),
        color: '#be185d',
        fontSize: 12
      };
    }

    return {
      hlBtn: !isMaster ? {
        id: 'toggle_hl',
        x: v.w - pad - rightW - hlW - 6,
        y: top + 3,
        w: hlW,
        h: hh - 6,
        label: '◉',
        subLabel: t('highlight_btn'),
        color: hlOn ? '#1f7a5c' : '#2b394a',
        fontSize: 15
      } : null,
      duelBtn: duelInviteBtn
    };
  }

  function drawGameButtons(ctx, v, hudExtras) {
    var st = save.get();
    var inv = st.inv || { hint: 0, undo: 0, shuffle: 0, magnet: 0, lantern: 0, bolt: 0 };
    var eco = CFG.economy || {};
    var hPrices = eco.HINT_PRICES || new Array(90, 150, 240);
    var pHint = hPrices[Math.min(hintCount, hPrices.length - 1)];
    var pad = 12;
    buttons = new Array();

    if (hudExtras && hudExtras.hlBtn) { buttons.push(hudExtras.hlBtn); }
    if (hudExtras && hudExtras.duelBtn) { buttons.push(hudExtras.duelBtn); }

    var isMaster = (roundDiffCfg().id === 'master');
    var warnShuffle = (!isMaster && availablePairsCache === 1 && aliveCount() > 2);

    var lblHint    = inv.hint > 0    ? (t('hint') + ' [' + inv.hint + ']')       : (t('hint') + ' (' + pHint + ')');
    var lblMagnet  = st.inv.magnet > 0  ? (t('magnet') + ' [' + st.inv.magnet + ']')   : (t('magnet') + ' (' + CFG.economy.MAGNET_PRICE + ')');
    var lblLantern = st.inv.lantern > 0 ? (t('lantern') + ' [' + st.inv.lantern + ']') : (t('lantern') + ' (' + CFG.economy.LANTERN_PRICE + ')');
var lblBolt    = st.inv.bolt > 0    ? (t('bolt') + ' [' + st.inv.bolt + ']')       : (t('bolt') + ' (' + CFG.economy.BOLT_PRICE + ')');
var lblUndo    = st.inv.undo > 0    ? (t('undo') + ' [' + st.inv.undo + ']')       : (t('undo') + ' (' + CFG.economy.UNDO_PRICE + ')');
var lblShuf    = st.inv.shuffle > 0 ? (t('shuffle') + ' [' + st.inv.shuffle + ']') : (t('shuffle') + ' (' + CFG.economy.SHUFFLE_PRICE + ')');
  if (v.portrait) {
    var gap = 8;
    var bh = 50;
    var row2Y = v.h - bh - 54;
    var row1Y = row2Y - bh - 8;
    var bw4 = Math.floor((v.w - pad * 2 - gap * 3) / 4);
    buttons.push({ id: 'hint',    x: pad,                 y: row1Y, w: bw4, h: bh, label: lblHint,    fontSize: 13 });
    buttons.push({ id: 'magnet',  x: pad + (bw4 + gap),   y: row1Y, w: bw4, h: bh, label: lblMagnet,  color: '#0e7490', fontSize: 13 });
    buttons.push({ id: 'lantern', x: pad + (bw4 + gap)*2, y: row1Y, w: bw4, h: bh, label: lblLantern, color: '#0f766e', fontSize: 13 });
    buttons.push({ id: 'bolt',    x: pad + (bw4 + gap)*3, y: row1Y, w: bw4, h: bh, label: lblBolt,    color: '#b45309', fontSize: 13 });
    var bw3 = Math.floor((v.w - pad * 2 - gap * 2) / 3);
    buttons.push({ id: 'undo',    x: pad,                 y: row2Y, w: bw3, h: bh, label: lblUndo,    active: undoStack.length > 0, fontSize: 13 });
    buttons.push({ id: 'shuffle', x: pad + (bw3 + gap),   y: row2Y, w: bw3, h: bh, label: lblShuf,    pulseGold: warnShuffle, fontSize: 13 });
    buttons.push({ id: 'menu',    x: pad + (bw3 + gap)*2, y: row2Y, w: bw3, h: bh, label: t('to_menu'), color: '#3b4859', fontSize: 14 });
  } else {
    var gapL = 8;
    var bw = Math.floor((v.w - pad * 2 - gapL * 6) / 7);
    var by = v.h - 104, bhL = 48;
    buttons.push({ id: 'hint',    x: pad,                 y: by, w: bw, h: bhL, label: lblHint,    fontSize: 13 });
    buttons.push({ id: 'magnet',  x: pad + (bw + gapL),   y: by, w: bw, h: bhL, label: lblMagnet,  color: '#0e7490', fontSize: 13 });
    buttons.push({ id: 'lantern', x: pad + (bw + gapL)*2, y: by, w: bw, h: bhL, label: lblLantern, color: '#0f766e', fontSize: 13 });
    buttons.push({ id: 'bolt',    x: pad + (bw + gapL)*3, y: by, w: bw, h: bhL, label: lblBolt,    color: '#b45309', fontSize: 13 });
    buttons.push({ id: 'undo',    x: pad + (bw + gapL)*4, y: by, w: bw, h: bhL, label: lblUndo,    active: undoStack.length > 0, fontSize: 13 });
    buttons.push({ id: 'shuffle', x: pad + (bw + gapL)*5, y: by, w: bw, h: bhL, label: lblShuf,    pulseGold: warnShuffle, fontSize: 13 });
    buttons.push({ id: 'menu',    x: pad + (bw + gapL)*6, y: by, w: bw, h: bhL, label: t('to_menu'), color: '#3b4859', fontSize: 14 });
  }


for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
function drawMenu(ctx, v) {
var th = theme();
var st = save.get();
var cx = v.w / 2;
var activeLangCode = (st.settings && st.settings.lang) ? st.settings.lang : bridge.getLang();
var curLangItem = LANG_ITEMS[0];
for (var li = 0; li < LANG_ITEMS.length; li++) {
if (LANG_ITEMS[li].lang === activeLangCode) { curLangItem = LANG_ITEMS[li]; break; }
}
var userCountry = (st.settings && st.settings.country) || curLangItem.country;
buttons = new Array();
var topY = 14;
var pillW = v.portrait ? 92 : 116;
var fxW = v.portrait ? 82 : 104;
buttons.push({ id: 'open_lang', x: 14, y: topY, w: pillW, h: 38, label: curLangItem.lang.toUpperCase(), flag: userCountry, color: '#243447', fontSize: 12 });
buttons.push({ id: 'toggle_sound', x: 14 + pillW + 5, y: topY, w: pillW, h: 38, label: st.settings.sound ? t('sound_on') : t('sound_off'), color: st.settings.sound ? '#1f7a5c' : '#3b4859', fontSize: 11 });
buttons.push({ id: 'toggle_fx', x: 14 + (pillW + 5) * 2, y: topY, w: fxW, h: 38, label: isFxEnabled() ? t('fx_on') : t('fx_off'), color: isFxEnabled() ? '#0e7490' : '#3b4859', fontSize: 11 });
var piggyVal = st.piggyCoins || 0;
var piggyMin = CFG.economy.PIGGY_MIN_OPEN || 1500;
var piggyMax = CFG.economy.PIGGY_MAX || 4500;
var piggyReady = piggyVal >= piggyMin;
var piggyLbl = piggyVal >= piggyMax ? (t('ux_piggy_short') + ' MAX') : (t('ux_piggy_short') + ' ' + piggyVal + '/' + piggyMin);
var coinBoxW = v.portrait ? 112 : 148;
var piggyW = v.portrait ? 122 : 148;
ctx.fillStyle = th.card;
roundRect(ctx, v.w - coinBoxW - 14, topY, coinBoxW, 38, 12); ctx.fill();
ctx.fillStyle = th.accent;
ctx.font = 'bold ' + (v.portrait ? 15 : 16) + 'px ' + FONT; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
ctx.fillText(coins + (isHappyHour() ? ' [2x]' : ''), v.w - 24, topY + 20, coinBoxW - 16);
buttons.push({
id: 'open_piggy',
x: v.w - coinBoxW - piggyW - 20,
y: topY,
w: piggyW,
h: 38,
label: piggyLbl,
color: piggyReady ? '#b45309' : '#243447',
pulseGold: piggyReady,
fontSize: v.portrait ? 12 : 13
});
var startY = v.portrait ? Math.max(66, Math.round((v.h - 790) / 2) + 22) : Math.max(66, Math.round((v.h - 650) / 2) + 20);
ctx.fillStyle = th.accent;
ctx.font = 'bold ' + (v.portrait ? 48 : 56) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('title'), cx, startY + 24);
var lg = LEAGUES[(st.league && st.league.tier) || 0] || LEAGUES[0];
var cups = (st.calendar && st.calendar.cups) || 0;
var starsTot = totalStarsCount(st);
ctx.fillStyle = '#e5e9f0';
ctx.font = 'bold ' + (v.portrait ? 14 : 16) + 'px ' + FONT;
ctx.fillText(lg.name + '  •  ' + starsTot + ' ★  •  ' + t('cal_cups') + ': ' + cups + '  •  ' + t('streak') + ': ' + st.daily.streak, cx, startY + 62, v.w - 32);
var q = st.quests || { pairs: 0, combo: 0, wins: 0, claimed: false };
var qw = v.portrait ? (v.w - 32) : 640;
ctx.fillStyle = 'rgba(0,0,0,0.34)';
roundRect(ctx, cx - qw / 2, startY + 82, qw, 64, 14); ctx.fill();
ctx.strokeStyle = q.claimed ? '#4cd964' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2;
roundRect(ctx, cx - qw / 2, startY + 82, qw, 64, 14); ctx.stroke();
ctx.fillStyle = q.claimed ? '#4cd964' : th.accent;
ctx.font = 'bold 14px ' + FONT;
ctx.fillText(t('quests_title') + ' — ' + t('q_bonus'), cx, startY + 102, qw - 24);
ctx.fillStyle = '#d8dee9';
ctx.font = '13px ' + FONT;
ctx.fillText(t('q_pairs') + ': ' + Math.min(q.pairs, 60) + '/60   •   ' + t('q_combo') + ': ' + Math.min(q.combo, 5) + '/5   •   ' + t('q_wins') + ': ' + Math.min(q.wins, 3) + '/3', cx, startY + 126, qw - 24);
var dY = startY + 158;
var dW = v.portrait ? Math.floor((v.w - 48) / 3) : 186;
var dGap = 8;
var dStartX = cx - (dW * 3 + dGap * 2) / 2;
var curDiff = (st.settings && typeof st.settings.difficulty === 'number') ? st.settings.difficulty : 1;
for (var d = 0; d < CFG.difficulties.length; d++) {
  var df = CFG.difficulties[d];
  var multTxt = df.coinMult === 1 ? '1.0x' : (df.coinMult + 'x');
  buttons.push({
    id: 'diff_' + d, x: dStartX + d * (dW + dGap), y: dY, w: dW, h: 42,
    label: t(df.nameKey) + ' (' + multTxt + ')',
    color: curDiff === d ? '#d97706' : '#243447', fontSize: 13
  });
}
var curDiffObj = CFG.difficulties[curDiff] || CFG.difficulties[1];
ctx.fillStyle = '#a6b3c6';
ctx.font = '12px ' + FONT;
ctx.textAlign = 'center';
ctx.fillText(t('ux_diff_' + curDiffObj.id), cx, dY + 52, v.w - 32);

var savedRound = (st.round && st.round.mode === 'level') ? st.round : null;
var playLbl = t('play') + ' (' + t('level') + ' ' + (savedRound ? savedRound.level : (st.maxLevel + 1)) + ')';
if (isHappyHour()) { playLbl += ' [2x]'; }
var dStreak = st.daily.streak || 0;
var todayRew = save.dailyRewardOf(dStreak) + ((dStreak + 1) % 7 === 0 ? 150 : 0);
var dailySub = save.isDailyClaimedToday() ? (t('streak') + ': ' + dStreak) : ('+' + todayRew + ' • ' + t('streak') + ' ' + (dStreak + 1));
var freeWheelReady = (nowMs() - (st.wheel.lastFreeMs || 0)) >= getWheelCooldownMs();
if (v.portrait) {
  var pw = v.w - 36;
  var hw = Math.floor((pw - 10) / 2);
  var bx = 18;
  var y0 = dY + 66;
  buttons.push({ id: 'play',   x: bx,           y: y0,       w: pw, h: 64, label: playLbl, fontSize: 22 });
  buttons.push({ id: 'duel',   x: bx,           y: y0 + 74,  w: hw, h: 56, label: t('duel_btn'), subLabel: t('duel_stat') + ': ' + ((st.duel && st.duel.rating) || 1000), color: '#be185d', fontSize: 17 });
  buttons.push({ id: 'daily',  x: bx + hw + 10, y: y0 + 74,  w: hw, h: 56, label: t('daily'), subLabel: dailySub, color: save.isDailyClaimedToday() ? '#2b4c7e' : C_GREEN, fontSize: 17 });
  buttons.push({ id: 'shop',   x: bx,           y: y0 + 140, w: hw, h: 56, label: t('shop_btn'), subLabel: t('tab_yans'), color: '#8e44ad', fontSize: 17 });
  buttons.push({ id: 'wheel',  x: bx + hw + 10, y: y0 + 140, w: hw, h: 56, label: t('wheel_btn'), subLabel: freeWheelReady ? 'FREE!' : '', color: freeWheelReady ? '#d97706' : '#2b4c7e', fontSize: 17 });
  buttons.push({ id: 'levels', x: bx,           y: y0 + 206, w: hw, h: 52, label: t('levels_btn'), color: '#2b4c7e', fontSize: 16 });
  buttons.push({ id: 'zen',    x: bx + hw + 10, y: y0 + 206, w: hw, h: 52, label: t('zen'), color: '#1f7a5c', fontSize: 16 });
  buttons.push({ id: 'ach',    x: bx,           y: y0 + 268, w: hw, h: 52, label: t('ach_btn'), color: '#2b4c7e', fontSize: 16 });
  buttons.push({ id: 'top',    x: bx + hw + 10, y: y0 + 268, w: hw, h: 52, label: t('top_btn'), color: '#2b4c7e', fontSize: 16 });
  buttons.push({ id: 'shortcut', x: bx,         y: y0 + 330, w: hw, h: 42, label: t('shortcut_btn'), color: '#243447', fontSize: 14 });
  buttons.push({ id: 'rate',   x: bx + hw + 10, y: y0 + 330, w: hw, h: 42, label: t('rate_btn'), color: '#243447', fontSize: 14 });
} else {
  var cw = 212, ch = 58, gapL = 12;
  var gx = cx - (cw * 3 + gapL * 2) / 2;
  var y0L = dY + 66;

buttons.push({ id: 'play',   x: gx,                  y: y0L,       w: cw * 3 + gapL * 2, h: 64, label: playLbl, fontSize: 23 });
buttons.push({ id: 'duel',   x: gx,                  y: y0L + 76,  w: cw, h: ch, label: t('duel_btn'), subLabel: t('duel_stat') + ': ' + ((st.duel && st.duel.rating) || 1000), color: '#be185d', fontSize: 17 });
buttons.push({ id: 'daily',  x: gx + cw + gapL,      y: y0L + 76,  w: cw, h: ch, label: t('daily'), subLabel: dailySub, color: save.isDailyClaimedToday() ? '#2b4c7e' : C_GREEN, fontSize: 17 });
buttons.push({ id: 'shop',   x: gx + (cw + gapL)*2,  y: y0L + 76,  w: cw, h: ch, label: t('shop_btn'), subLabel: t('tab_yans'), color: '#8e44ad', fontSize: 17 });
buttons.push({ id: 'wheel',  x: gx,                  y: y0L + 146, w: cw, h: ch, label: t('wheel_btn'), subLabel: freeWheelReady ? 'FREE!' : '', color: freeWheelReady ? '#d97706' : '#2b4c7e', fontSize: 17 });
buttons.push({ id: 'levels', x: gx + cw + gapL,      y: y0L + 146, w: cw, h: ch, label: t('levels_btn'), color: '#2b4c7e', fontSize: 17 });
buttons.push({ id: 'zen',    x: gx + (cw + gapL)*2,  y: y0L + 146, w: cw, h: ch, label: t('zen'), color: '#1f7a5c', fontSize: 17 });
buttons.push({ id: 'ach',    x: gx,                  y: y0L + 216, w: cw, h: 52, label: t('ach_btn'), color: '#2b4c7e', fontSize: 16 });
buttons.push({ id: 'top',    x: gx + cw + gapL,      y: y0L + 216, w: cw, h: 52, label: t('top_btn'), color: '#2b4c7e', fontSize: 16 });
var sw2 = Math.floor((cw - 6) / 2);
buttons.push({ id: 'shortcut', x: gx + (cw + gapL)*2,          y: y0L + 216, w: sw2, h: 52, label: t('shortcut_btn'), color: '#243447', fontSize: 13 });
buttons.push({ id: 'rate',     x: gx + (cw + gapL)*2 + sw2 + 6, y: y0L + 216, w: sw2, h: 52, label: t('rate_btn'), color: '#243447', fontSize: 13 });
}
for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
  function drawLangScreen(ctx, v) {
    var th = theme();
    var st = save.get();
    var cx = v.w / 2;
    var cardW = v.portrait ? (v.w - 24) : 720;
    var cardH = v.portrait ? 760 : 540;
    var topY = Math.max(16, Math.round((v.h - cardH) / 2));
    ctx.fillStyle = th.card;
    roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.fill();
    ctx.strokeStyle = th.accent; ctx.lineWidth = 1.5;
    roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.stroke();
    ctx.fillStyle = th.accent;
    ctx.font = 'bold 26px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t('lang_title'), cx, topY + 34, cardW - 32);
    ctx.fillStyle = '#d8dee9';
    ctx.font = '13px ' + FONT;
    ctx.fillText(t('ux_lang_sub'), cx, topY + 60, cardW - 32);
    var curLang = (st.settings && st.settings.lang) ? st.settings.lang : bridge.getLang();

    var cols = v.portrait ? 1 : 3;
    var gx = 12, gy = 12;
    var bw = Math.floor((cardW - 40 - (cols - 1) * gx) / cols);
    var bh = v.portrait ? 54 : 74;
    var ox = cx - (cols * bw + (cols - 1) * gx) / 2;
    var oy = topY + 84;
    buttons = new Array();
    for (var i = 0; i < LANG_ITEMS.length; i++) {
      var item = LANG_ITEMS[i];
      var r = Math.floor(i / cols), c = i % cols;
      var activeL = (curLang === item.lang);
      buttons.push({
        id: 'set_lang_' + item.lang + '_' + item.country,
        x: ox + c * (bw + gx), y: oy + r * (bh + gy), w: bw, h: bh,
        label: item.native,
        subLabel: item.country,
        flag: item.country,
        color: activeL ? '#1f7a5c' : '#243447',
        fontSize: 17
      });
    }
    buttons.push({ id: 'to_menu', x: cx - 150, y: topY + cardH - 64, w: 300, h: 48, label: t('to_menu'), color: '#3b4859', fontSize: 17 });
    for (var b = 0; b < buttons.length; b++) { drawButton(ctx, buttons[b]); }
  }

  function drawShopScreen(ctx, v) {
    var th = theme();
    var st = save.get();
    var cx = v.w / 2;
    var cardW = v.portrait ? (v.w - 20) : 840;
    var cardH = v.portrait ? 790 : 710;
    var topY = Math.max(12, Math.round((v.h - cardH) / 2));
    ctx.fillStyle = th.card;
    roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1.5;
    roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.stroke();
    ctx.fillStyle = th.accent;
    ctx.font = 'bold 26px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(t('shop_btn'), cx - cardW / 2 + 20, topY + 30);
    ctx.textAlign = 'right';
    ctx.fillText(t('coins') + ': ' + coins, cx + cardW / 2 - 20, topY + 30);

    var giftWaitMs = Math.max(0, (CFG.economy.GIFT_COOLDOWN_MS || 7200000) - (nowMs() - (st.lastGiftMs || 0)));
    var happyActive = isHappyHour();
    var happyCdMs = Math.max(0, (CFG.economy.HAPPY_HOUR_COOLDOWN_MS || 7200000) - (nowMs() - (st.lastHappyAdMs || 0)));
    var promoW = Math.floor((cardW - 44) / 2);
    buttons = [
      { id: 'free_gift',  x: cx - cardW / 2 + 16, y: topY + 52, w: promoW, h: 40, label: giftWaitMs <= 0 ? t('free_gift_btn') : (t('gift_wait') + ' ' + formatDuration(giftWaitMs)), active: giftWaitMs <= 0, color: '#0f766e', fontSize: 13 },
      { id: 'happy_hour', x: cx + 6,              y: topY + 52, w: promoW, h: 40, label: happyActive ? (t('happy_active') + ' (' + formatDuration(st.happyUntilMs - nowMs()) + ')') : (happyCdMs <= 0 ? t('happy_hour') : formatDuration(happyCdMs)), active: !happyActive && happyCdMs <= 0, color: '#d97706', fontSize: 13 }
    ];

    var tabs = [
      { id: 'tab_styles', key: 'styles', lbl: t('tab_styles') },
      { id: 'tab_themes', key: 'themes', lbl: t('tab_themes') },
      { id: 'tab_icons',  key: 'icons',  lbl: t('tab_icons') },
      { id: 'tab_packs',  key: 'packs',  lbl: t('tab_packs') },
      { id: 'tab_yans',   key: 'yans',   lbl: t('tab_yans') }
    ];
    var tGap = 6;
    var tabW = Math.floor((cardW - 32 - tGap * (tabs.length - 1)) / tabs.length);
    for (var tb = 0; tb < tabs.length; tb++) {
      var isCurTab = (shopTab === tabs[tb].key);
      buttons.push({
        id: tabs[tb].id,
        x: cx - cardW / 2 + 16 + tb * (tabW + tGap),
        y: topY + 100, w: tabW, h: 40,
        label: tabs[tb].lbl,
        color: isCurTab ? (tabs[tb].key === 'yans' ? '#be185d' : '#d97706') : '#243447',
        fontSize: v.portrait ? 12 : 14
      });
    }

    var list = shopTab === 'styles' ? CFG.shop.tileStyles
      : (shopTab === 'themes' ? CFG.shop.themes
      : (shopTab === 'icons' ? CFG.shop.iconSets
      : (shopTab === 'packs' ? CFG.shop.packs : CFG.shop.yans)));
    var perPage = 4;
    var maxPage = Math.max(0, Math.ceil(list.length / perPage) - 1);
    if (shopPage > maxPage) { shopPage = maxPage; }
    var startIdx = shopPage * perPage;

    var prevH = 124;
    var prevY = topY + 148;
    var prevW = cardW - 32;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    roundRect(ctx, cx - prevW / 2, prevY, prevW, prevH, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2;
    roundRect(ctx, cx - prevW / 2, prevY, prevW, prevH, 16); ctx.stroke();

    var pIdx = Math.max(startIdx, Math.min(list.length - 1, shopPreviewIdx));
    var pItem = list[pIdx] || list[0];
    if (shopTab === 'styles' || shopTab === 'themes' || shopTab === 'icons') {
      var pStyle = shopTab === 'styles' ? TILE_STYLES[pIdx] : tileStyle();
      var pTheme = shopTab === 'themes' ? THEMES[pIdx] : theme();
      var pIcon  = shopTab === 'icons'  ? pIdx : st.settings.iconSet;
      var swBoxW = v.portrait ? 176 : 240;
      var swBoxX = cx - prevW / 2 + 12;
      ctx.fillStyle = pTheme.fieldCenter || pTheme.field;
      roundRect(ctx, swBoxX, prevY + 12, swBoxW, prevH - 24, 12); ctx.fill();
      ctx.strokeStyle = pTheme.accent; ctx.lineWidth = 1.5;
      roundRect(ctx, swBoxX, prevY + 12, swBoxW, prevH - 24, 12); ctx.stroke();
      var tw = v.portrait ? 44 : 52, thTile = v.portrait ? 56 : 66;
      drawMiniTilePreview(ctx, pStyle, swBoxX + 14, prevY + 24, tw, thTile, 12, pIcon, false);
      drawMiniTilePreview(ctx, pStyle, swBoxX + 14 + tw + 10, prevY + 24, tw, thTile, 27, pIcon, true);
      if (!v.portrait) {
        drawMiniTilePreview(ctx, pStyle, swBoxX + 14 + (tw + 10) * 2, prevY + 24, tw, thTile, 33, pIcon, false);
      }
      var infoX = swBoxX + swBoxW + 16;
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 19px ' + FONT; ctx.textAlign = 'left';
      ctx.fillText(t(pItem.nameKey), infoX, prevY + 34, prevW - swBoxW - 36);
      ctx.fillStyle = '#7ef29a';
      ctx.font = 'bold 13px ' + FONT;
      ctx.fillText(t('ux_shop_perm'), infoX, prevY + 62, prevW - swBoxW - 36);
      ctx.fillStyle = th.accent;
      ctx.font = 'bold 15px ' + FONT;
      var ownedArr = shopTab === 'styles' ? st.owned.styles : (shopTab === 'themes' ? st.owned.themes : st.owned.iconSets);
      var isOwnedP = ownedArr.indexOf(pIdx) !== -1;
      ctx.fillText(isOwnedP ? t('in_bag') : (pItem.price + ' ' + t('coins')), infoX, prevY + 90, prevW - swBoxW - 36);
    } else {
      ctx.fillStyle = th.accent;
      ctx.font = 'bold 20px ' + FONT; ctx.textAlign = 'left';
      ctx.fillText(t(pItem.nameKey), cx - prevW / 2 + 18, prevY + 34, prevW - 36);
      ctx.fillStyle = '#e5e9f0';
      ctx.font = '15px ' + FONT;
      var descTxt = pItem.descKey ? t(pItem.descKey) : '';
      if (pItem.piggy) { descTxt += ' (' + (st.piggyCoins || 0) + ' / ' + (CFG.economy.PIGGY_MAX || 4500) + ')'; }
      ctx.fillText(descTxt, cx - prevW / 2 + 18, prevY + 68, prevW - 36);
      ctx.fillStyle = '#7ef29a';
      ctx.font = 'bold 15px ' + FONT;
      var isVkPlat = (bridge && typeof bridge.getPlatform === 'function' && bridge.getPlatform() === 'vk');
      var curLabel = isVkPlat ? 'гол.' : 'Ян';
      var priceTxt = shopTab === 'yans' ? (pItem.yans + ' ' + curLabel) : (pItem.price + ' ' + t('coins'));
      ctx.fillText(priceTxt, cx - prevW / 2 + 18, prevY + 100, prevW - 36);
    }

    var rowW = cardW - 32;
    var rowY = prevY + prevH + 12;
    var rowH = v.portrait ? 78 : 72;
    for (var i = startIdx; i < Math.min(list.length, startIdx + perPage); i++) {
      var it = list[i];
      var rx = cx - rowW / 2;
      var isPrev = (i === pIdx);
      ctx.fillStyle = isPrev ? 'rgba(232,190,83,0.16)' : 'rgba(255,255,255,0.06)';
      roundRect(ctx, rx, rowY, rowW, rowH, 12); ctx.fill();
      ctx.strokeStyle = isPrev ? th.accent : 'rgba(255,255,255,0.1)'; ctx.lineWidth = isPrev ? 1.8 : 1;
      roundRect(ctx, rx, rowY, rowW, rowH, 12); ctx.stroke();
      buttons.push({ id: 'shop_prev_pick_' + i, x: rx, y: rowY, w: rowW - 150, h: rowH, label: '', color: 'rgba(0,0,0,0)' });
      if (shopTab === 'styles') {
        drawMiniTilePreview(ctx, TILE_STYLES[i], rx + 12, rowY + 10, 40, 50, 14, st.settings.iconSet, false);
      } else if (shopTab === 'themes') {
        ctx.fillStyle = THEMES[i].field;
        roundRect(ctx, rx + 12, rowY + 12, 46, 48, 8); ctx.fill();
        ctx.strokeStyle = THEMES[i].accent; ctx.lineWidth = 2;
        roundRect(ctx, rx + 12, rowY + 12, 46, 48, 8); ctx.stroke();
      } else if (shopTab === 'icons') {
        drawMiniTilePreview(ctx, tileStyle(), rx + 12, rowY + 10, 40, 50, 29, i, false);
      }
      var textX = (shopTab === 'styles' || shopTab === 'themes' || shopTab === 'icons') ? (rx + 68) : (rx + 16);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold ' + (v.portrait ? 16 : 17) + 'px ' + FONT; ctx.textAlign = 'left';
      ctx.fillText(t(it.nameKey), textX, rowY + 25, rowW - 225);
      ctx.fillStyle = '#cfd8e3';
      ctx.font = '13px ' + FONT;
      var subLine = '';
      if (shopTab === 'packs') {
        var curQty = it.item === 'all' ? '' : (' [' + (st.inv[it.item] || 0) + ']');
        subLine = t(it.descKey) + curQty;
      } else if (shopTab === 'yans') {
        subLine = it.piggy ? (t(it.descKey) + ' — ' + (st.piggyCoins || 0) + ' ' + t('coins')) : t(it.descKey);
      } else {
subLine = t('ux_shop_perm');
}
ctx.fillText(subLine, textX, rowY + 51, rowW - 225);
var btnLbl = '', btnCol = C_BLUE, btnAct = true;
if (shopTab === 'styles' || shopTab === 'themes' || shopTab === 'icons') {
var ownedList = shopTab === 'styles' ? st.owned.styles : (shopTab === 'themes' ? st.owned.themes : st.owned.iconSets);
var activeIdx = shopTab === 'styles' ? tileStyleIdx : (shopTab === 'themes' ? themeIdx : st.settings.iconSet);
var isOwned = ownedList.indexOf(i) !== -1;
var isEquipped = activeIdx === i;
btnLbl = isEquipped ? t('selected') : (isOwned ? t('select') : (it.price + ' ★'));
btnCol = isEquipped ? '#1f7a5c' : (isOwned ? '#2b4c7e' : '#d97706');
} else if (shopTab === 'packs') {
var maxFreeze = (it.item === 'freeze' && (st.inv.freeze || 0) >= 10);
btnLbl = maxFreeze ? 'MAX' : (it.price + ' ★');
btnCol = maxFreeze ? '#3b4859' : '#d97706';
btnAct = !maxFreeze;
} else {
var locked = isYanItemLocked(it);
var isVkBtn = (bridge && typeof bridge.getPlatform === 'function' && bridge.getPlatform() === 'vk');
btnLbl = (it.once && locked) ? t('in_bag') : (it.yans + ' ' + (isVkBtn ? 'гол.' : 'Ян'));
btnCol = locked ? '#3b4859' : '#be185d';
btnAct = !locked;
}
buttons.push({
id: 'shop_buy_' + shopTab + '_' + i,
x: rx + rowW - 142, y: rowY + 13, w: 130, h: rowH - 26,
label: btnLbl, color: btnCol, active: btnAct, fontSize: 15
});
rowY += rowH + 8;
}
var navY = topY + cardH - 114;
buttons.push({ id: 'shop_prev', x: cx - rowW / 2, y: navY, w: 120, h: 42, label: '<', active: shopPage > 0, color: '#2b394a', fontSize: 18 });
buttons.push({ id: 'shop_next', x: cx + rowW / 2 - 120, y: navY, w: 120, h: 42, label: '>', active: shopPage < maxPage, color: '#2b394a', fontSize: 18 });
buttons.push({ id: 'back_from_shop', x: cx - 150, y: navY + 52, w: 300, h: 46, label: t('to_menu'), color: '#3b4859', fontSize: 17 });
ctx.fillStyle = C_MUTED; ctx.font = 'bold 16px ' + FONT; ctx.textAlign = 'center';
ctx.fillText((shopPage + 1) + ' / ' + (maxPage + 1), cx, navY + 21);
for (var b = 0; b < buttons.length; b++) { drawButton(ctx, buttons[b]); }
}
function drawCalendarScreen(ctx, v) {
var th = theme();
var st = save.get();
var cx = v.w / 2;
var cardW = v.portrait ? (v.w - 24) : 760;
var cardH = v.portrait ? 785 : 680;
var topY = Math.max(16, Math.round((v.h - cardH) / 2));
ctx.fillStyle = th.card;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1.5;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.stroke();
var daysDone = Object.keys(st.calendar.days).length;
ctx.fillStyle = th.accent;
ctx.font = 'bold 26px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('cal_title') + ' (' + st.calendar.month + ')', cx, topY + 34, cardW - 32);
ctx.fillStyle = '#e5e9f0';
ctx.font = 'bold 14px ' + FONT;
ctx.fillText(t('cal_cups') + ': ' + (st.calendar.cups || 0) + '   |   ' + t('streak') + ': ' + st.daily.streak + '   |   ' + daysDone + ' / 28', cx, topY + 62, cardW - 32);
ctx.fillStyle = '#7ef29a';
ctx.font = '13px ' + FONT;
ctx.fillText(t('ux_cal_sub'), cx, topY + 86, cardW - 32);
var now = new Date(nowMs());
var year = now.getUTCFullYear(), month = now.getUTCMonth();
var daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
var firstDow = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
var todayNum = now.getUTCDate();
var cols = 7, gx = 8, gy = 8;
var bw = Math.floor((cardW - 44 - (cols - 1) * gx) / cols);
var bh = v.portrait ? 54 : 46;
var ox = cx - (cols * bw + (cols - 1) * gx) / 2;
var oy = topY + 112;
buttons = new Array();
var mStr = (month + 1) < 10 ? '0' + (month + 1) : String(month + 1);
for (var d = 1; d <= daysInMonth; d++) {
var cellIdx = firstDow + (d - 1);
var r = Math.floor(cellIdx / 7), c = cellIdx % 7;
var dStr = d < 10 ? '0' + d : String(d);
var key = year + '-' + mStr + '-' + dStr;
var done = !!st.calendar.days[key];
var isFuture = d > todayNum;
var isToday = d === todayNum;
var lbl = done ? (d + ' ✓') : (isToday ? (d + ' ★') : String(d));
buttons.push({
id: 'cal_day_' + key,
x: ox + c * (bw + gx), y: oy + r * (bh + gy), w: bw, h: bh,
label: lbl,
subLabel: isToday ? t('ux_today') : '',
active: !isFuture,
color: done ? '#1f7a5c' : (isToday ? '#d97706' : '#243447'),
fontSize: 15
});
}
var chestY = topY + cardH - 166;
var chests = [
  { days: 7,  prize: '+120 & +1 ' + t('cal_cups'), icon: '★ 7' },
  { days: 14, prize: '+120 & ' + t('magnet'),    icon: '★ 14' },
  { days: 21, prize: '+120 & ' + t('lantern'),   icon: '★ 21' },
  { days: 28, prize: '+120 & +1 ' + t('cal_cups'), icon: '★ 28' }
];


var rowW = cardW - 44;
var cx0 = cx - rowW / 2;
var cw = Math.floor((rowW - 24) / 4);
for (var ch = 0; ch < chests.length; ch++) {
var chItem = chests[ch];
var bx = cx0 + ch * (cw + 8);
var ok = daysDone >= chItem.days;
ctx.fillStyle = ok ? 'rgba(31,122,92,0.5)' : 'rgba(255,255,255,0.07)';
roundRect(ctx, bx, chestY, cw, 90, 12); ctx.fill();
ctx.strokeStyle = ok ? '#4cd964' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.5;
roundRect(ctx, bx, chestY, cw, 90, 12); ctx.stroke();
ctx.fillStyle = th.accent;
ctx.font = 'bold 16px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(chItem.icon, bx + cw / 2, chestY + 20);
ctx.fillStyle = '#fff';
ctx.font = 'bold 14px ' + FONT;
ctx.fillText(Math.min(daysDone, chItem.days) + ' / ' + chItem.days, bx + cw / 2, chestY + 46);
ctx.fillStyle = ok ? '#7ef29a' : '#e5e9f0';
ctx.font = 'bold 12px ' + FONT;
ctx.fillText(chItem.prize, bx + cw / 2, chestY + 70, cw - 8);
}
var missed = getNextMissedCalendarDay();
var botY = topY + cardH - 62;
if (missed) {
var hw = Math.floor((rowW - 10) / 2);
buttons.push({ id: 'cal_restore', x: cx0, y: botY, w: hw, h: 46, label: t('cal_restore') + ' ' + missed.dayNum + ' (▶)', color: '#d97706', fontSize: 14 });
buttons.push({ id: 'to_menu', x: cx0 + hw + 10, y: botY, w: hw, h: 46, label: t('to_menu'), color: '#3b4859', fontSize: 15 });
} else {
buttons.push({ id: 'to_menu', x: cx - 140, y: botY, w: 280, h: 46, label: t('to_menu'), color: '#3b4859', fontSize: 16 });
}
for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
function drawWheelScreen(ctx, v) {
var th = theme();
var st = save.get();
var today = todayUTC();
if (st.wheel.adDay !== today) { st.wheel.adDay = today; st.wheel.adCount = 0; }
var cx = v.w / 2;
var cardW = v.portrait ? (v.w - 24) : 640;
var cardH = v.portrait ? 740 : 660;
var topY = Math.max(16, Math.round((v.h - cardH) / 2));
ctx.fillStyle = th.card;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1.5;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.stroke();
ctx.fillStyle = th.accent;
ctx.font = 'bold 28px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('wheel_title'), cx, topY + 34);
ctx.fillStyle = '#d8dee9';
ctx.font = '13px ' + FONT;
ctx.fillText(t('ux_wheel_sub'), cx, topY + 62, cardW - 32);
var r = v.portrait ? 175 : 165;
var wy = topY + 76 + r + 14;
var slice = (Math.PI * 2) / WHEEL_PRIZES.length;
ctx.save();
ctx.translate(cx, wy);
ctx.rotate(wheelAngle);
for (var i = 0; i < WHEEL_PRIZES.length; i++) {
var p = WHEEL_PRIZES[i];
var a0 = i * slice, a1 = a0 + slice;
ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
ctx.fillStyle = p.color; ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.stroke();
ctx.save();
ctx.rotate(a0 + slice / 2);
ctx.fillStyle = '#fff';
ctx.font = 'bold 17px ' + FONT; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
var lbl = p.labelKey ? t(p.labelKey) : p.label;
ctx.fillText(lbl, r - 18, 0, r * 0.65);
ctx.restore();
}
ctx.restore();
ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 6;
ctx.beginPath(); ctx.arc(cx, wy, r + 3, 0, Math.PI * 2); ctx.stroke();
ctx.fillStyle = '#fff';
ctx.beginPath(); ctx.arc(cx, wy, 24, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#d97706';
ctx.beginPath(); ctx.arc(cx, wy, 14, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#ffd700';
ctx.beginPath();
ctx.moveTo(cx - 16, wy - r - 18); ctx.lineTo(cx + 16, wy - r - 18); ctx.lineTo(cx, wy - r + 10);
ctx.closePath(); ctx.fill();
var cdMs = getWheelCooldownMs();
var waitMs = Math.max(0, cdMs - (nowMs() - (st.wheel.lastFreeMs || 0)));
var canFree = waitMs <= 0;
var adLeft = Math.max(0, 5 - (st.wheel.adCount || 0));
var bw = Math.min(340, cardW - 48);
var by = wy + r + 26;
buttons = [
{ id: 'spin_free', x: cx - bw / 2, y: by,       w: bw, h: 52, label: canFree ? t('spin_free') : formatDuration(waitMs), active: canFree && !wheelSpinning, color: C_GREEN, fontSize: 17 },
{ id: 'spin_ad',   x: cx - bw / 2, y: by + 62,  w: bw, h: 52, label: t('spin_ad') + ' (' + adLeft + '/5)', active: adLeft > 0 && !wheelSpinning, color: '#d97706', fontSize: 17 },
{ id: 'to_menu',   x: cx - bw / 2, y: by + 124, w: bw, h: 48, label: t('to_menu'), active: !wheelSpinning, color: '#3b4859', fontSize: 17 }
];
for (var b = 0; b < buttons.length; b++) { drawButton(ctx, buttons[b]); }
}
function drawLevelsScreen(ctx, v) {
var th = theme();
var st = save.get();
var cx = v.w / 2;
var cardW = v.portrait ? (v.w - 24) : 760;
var cardH = v.portrait ? 760 : 620;
var topY = Math.max(16, Math.round((v.h - cardH) / 2));
ctx.fillStyle = th.card;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1.5;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.stroke();
var chapTitle = (levelPage >= 3) ? (t('master_path') + ' • ' + (levelPage - 2)) : (t('chapter') + ' ' + (levelPage + 1));
ctx.fillStyle = th.accent;
ctx.font = 'bold 26px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('levels_btn') + ' — ' + chapTitle, cx, topY + 34, cardW - 32);
var starsTot = totalStarsCount(st);
var chestProgress = starsTot % 15;
ctx.fillStyle = '#e5e9f0';
ctx.font = 'bold 14px ' + FONT;
ctx.fillText(t('ux_star_chest') + ': ' + chestProgress + ' / 15 ★   (' + t('star_chest') + ')', cx, topY + 62, cardW - 32);
ctx.fillStyle = '#a6b3c6';
ctx.font = '13px ' + FONT;
ctx.fillText(t('ux_star_rule'), cx, topY + 86, cardW - 32);
var cols = v.portrait ? 4 : 5, rows = v.portrait ? 5 : 4;
var perPage = cols * rows;
var gx = 10, gy = 10;
var bw = Math.floor((cardW - 44 - (cols - 1) * gx) / cols);
var bh = v.portrait ? 84 : 78;
var ox = cx - (cols * bw + (cols - 1) * gx) / 2;
var oy = topY + 112;
buttons = new Array();
for (var i = 0; i < perPage; i++) {
var lvlNum = levelPage * perPage + i + 1;
var r = Math.floor(i / cols), c = i % cols;
var unlocked = lvlNum <= st.maxLevel + 1;
var stars = save.getLevelStar(st, lvlNum);
var starStr = stars > 0 ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : (unlocked ? '☆☆☆' : '🔒');
buttons.push({
id: 'pick_lvl_' + lvlNum,
x: ox + c * (bw + gx), y: oy + r * (bh + gy), w: bw, h: bh,
label: String(lvlNum),
subLabel: starStr,
active: unlocked,
color: lvlNum <= st.maxLevel ? '#1f7a5c' : (unlocked ? '#d97706' : '#243447'),
fontSize: 21
});
}
var navY = topY + cardH - 122;
var maxPage = Math.max(2, Math.floor((st.maxLevel + 20) / perPage));
if (maxPage >= 5) {
buttons.push({ id: 'lvl_prev5', x: ox, y: navY, w: 66, h: 44, label: '<<', active: levelPage > 0, color: '#243447', fontSize: 16 });
buttons.push({ id: 'lvl_prev', x: ox + 72, y: navY, w: 72, h: 44, label: '<', active: levelPage > 0, color: '#2b394a', fontSize: 20 });
buttons.push({ id: 'lvl_next', x: ox + cols * bw + (cols - 1) * gx - 144, y: navY, w: 72, h: 44, label: '>', active: levelPage < maxPage, color: '#2b394a', fontSize: 20 });
buttons.push({ id: 'lvl_next5', x: ox + cols * bw + (cols - 1) * gx - 66, y: navY, w: 66, h: 44, label: '>>', active: levelPage < maxPage, color: '#243447', fontSize: 16 });
} else {
buttons.push({ id: 'lvl_prev', x: ox, y: navY, w: 120, h: 44, label: '<', active: levelPage > 0, color: '#2b394a', fontSize: 20 });
buttons.push({ id: 'lvl_next', x: ox + cols * bw + (cols - 1) * gx - 120, y: navY, w: 120, h: 44, label: '>', active: levelPage < maxPage, color: '#2b394a', fontSize: 20 });
}
buttons.push({ id: 'to_menu', x: cx - 150, y: navY + 56, w: 300, h: 48, label: t('to_menu'), color: '#3b4859', fontSize: 17 });
ctx.fillStyle = C_MUTED; ctx.font = 'bold 17px ' + FONT; ctx.textAlign = 'center';
ctx.fillText((levelPage + 1) + ' / ' + (maxPage + 1), cx, navY + 22);
for (var b = 0; b < buttons.length; b++) { drawButton(ctx, buttons[b]); }
}
function drawAchievementsScreen(ctx, v) {
var th = theme();
var st = save.get();
var stats = ensureStats(st);
var cx = v.w / 2;
var cardW = v.portrait ? (v.w - 24) : 780;
var cardH = v.portrait ? 780 : 660;
var topY = Math.max(16, Math.round((v.h - cardH) / 2));
ctx.fillStyle = th.card;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1.5;
roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.stroke();
var totalUnlocked = Object.keys(stats.unlockedAch).length;
ctx.fillStyle = th.accent;
ctx.font = 'bold 26px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('ach_btn') + ' (' + totalUnlocked + ' / ' + (ACH_BRANCHES.length * 7) + ')', cx, topY + 34, cardW - 32);
ctx.fillStyle = '#d8dee9';
ctx.font = '13px ' + FONT;
ctx.fillText(t('ux_ach_sub'), cx, topY + 60, cardW - 32);
var perPage = 5;
var startIdx = achPage * perPage;
var rowW = cardW - 40;
var rowY = topY + 84;
var rowH = v.portrait ? 104 : 84;
for (var i = startIdx; i < Math.min(ACH_BRANCHES.length, startIdx + perPage); i++) {
  var br = ACH_BRANCHES[i];
  var curVal = br.val(st);
  var activeTier = 6;
  var allDone = true;
  for (var tIdx = 0; tIdx < br.tiers.length; tIdx++) {
    if (!stats.unlockedAch[br.id + '_' + tIdx]) { activeTier = tIdx; allDone = false; break; }
  }
  var target = br.tiers[activeTier];
  var rew = br.rewards[activeTier];
  var pct = allDone ? 1 : Math.max(0, Math.min(1, curVal / target));
  ctx.fillStyle = allDone ? 'rgba(31,122,92,0.42)' : 'rgba(255,255,255,0.06)';
  roundRect(ctx, cx - rowW / 2, rowY, rowW, rowH, 12); ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px ' + FONT; ctx.textAlign = 'left';
  ctx.fillText(t(br.titleKey) + '  [' + t('ach_step') + ' ' + (allDone ? 7 : (activeTier + 1)) + '/7]', cx - rowW / 2 + 14, rowY + 22, rowW - 140);

  ctx.fillStyle = th.accent;
  ctx.font = 'bold 16px ' + FONT; ctx.textAlign = 'right';
  ctx.fillText(allDone ? t('ach_done') : ('+' + rew), cx + rowW / 2 - 14, rowY + 22);

  var leftVal = Math.max(0, target - curVal);
  var progStr = curVal + ' / ' + target + (allDone ? '' : (' (' + t('ach_left') + ': ' + leftVal + ')'));

  ctx.fillStyle = '#a6b3c6';
  ctx.font = '12px ' + FONT; ctx.textAlign = 'left';
  ctx.fillText(t(br.descKey), cx - rowW / 2 + 14, rowY + 46, rowW - 175);

  ctx.fillStyle = '#7ef29a';
  ctx.font = 'bold 12px ' + FONT; ctx.textAlign = 'right';
  ctx.fillText(progStr, cx + rowW / 2 - 14, rowY + 46, 165);

  var barX = cx - rowW / 2 + 14, barY = rowY + rowH - 16, barW = rowW - 28, barH = 8;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, barX, barY, barW, barH, 4); ctx.fill();
  if (pct > 0) {
    ctx.fillStyle = allDone ? '#4cd964' : '#3a7bd5';
    roundRect(ctx, barX, barY, Math.max(8, barW * pct), barH, 4); ctx.fill();
  }
  rowY += rowH + 10;
}

var navY = topY + cardH - 122;
buttons = [
{ id: 'ach_prev', x: cx - rowW / 2, y: navY, w: 120, h: 44, label: '<', active: achPage > 0, color: '#2b394a', fontSize: 20 },
{ id: 'ach_next', x: cx + rowW / 2 - 120, y: navY, w: 120, h: 44, label: '>', active: achPage < 2, color: '#2b394a', fontSize: 20 },
{ id: 'to_menu', x: cx - 150, y: navY + 56, w: 300, h: 48, label: t('to_menu'), color: '#3b4859', fontSize: 17 }
];
ctx.fillStyle = C_MUTED; ctx.font = 'bold 17px ' + FONT; ctx.textAlign = 'center';
ctx.fillText((achPage + 1) + ' / 3', cx, navY + 22);
for (var b = 0; b < buttons.length; b++) { drawButton(ctx, buttons[b]); }
}
  function drawLeaderboardScreen(ctx, v) {
    var th = theme();
    var st = save.get();
    var stats = ensureStats(st);
    checkWeeklyLeagueRollover(st);

    var cx = v.w / 2;
    var cardW = v.portrait ? (v.w - 24) : 760;
    var cardH = v.portrait ? 780 : 660;
    var topY = Math.max(16, Math.round((v.h - cardH) / 2));

    ctx.fillStyle = th.card;
    roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1.5;
    roundRect(ctx, cx - cardW / 2, topY, cardW, cardH, 20); ctx.stroke();

    ctx.fillStyle = th.accent;
    ctx.font = 'bold 26px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t('top_btn'), cx, topY + 34);

    var rowW = cardW - 40;
    var tabW = Math.floor((rowW - 16) / 3);
    buttons = [
      { id: 'lb_tab_top',    x: cx - rowW / 2,                y: topY + 62, w: tabW, h: 42, label: t('lb_tab_top'),    color: lbTab === 'top'    ? '#d97706' : '#243447', fontSize: 14 },
      { id: 'lb_tab_duel',   x: cx - rowW / 2 + tabW + 8,     y: topY + 62, w: tabW, h: 42, label: t('lb_tab_duel'),   color: lbTab === 'duel'   ? '#be185d' : '#243447', fontSize: 14 },
      { id: 'lb_tab_league', x: cx - rowW / 2 + (tabW + 8)*2, y: topY + 62, w: tabW, h: 42, label: t('lb_tab_league'), color: lbTab === 'league' ? '#1f7a5c' : '#243447', fontSize: 14 }
    ];

    var rowY = topY + 118;
    var myCountry = (st.settings && st.settings.country) || 'RU';
    if (lbTab === 'top' || lbTab === 'duel') {
      var isDuelBoard = (lbTab === 'duel');
      var myVal = isDuelBoard ? ((st.duel && st.duel.wins) || 0) : stats.totalScore;
      var srcBoard = isDuelBoard ? cloudDuelLeaderboard : cloudLeaderboard;
      var listData = new Array();
      if (srcBoard && srcBoard.length > 0) {
        var foundMe = false;
        for (var i = 0; i < srcBoard.length; i++) {
          var item = srcBoard[i];
          var copy = { rank: item.rank, name: item.name, score: item.score, country: item.country, me: item.me };
          if (copy.me) {
            foundMe = true;
            if (myVal > copy.score) { copy.score = myVal; }
          }
          listData.push(copy);
        }
        if (!foundMe && myVal > 0) {
          listData.push({ rank: listData.length + 1, name: t('you'), score: myVal, country: myCountry, me: true });
        }
        listData.sort(function (a, b) { return b.score - a.score; });
        for (var rk = 0; rk < listData.length; rk++) { listData[rk].rank = rk + 1; }
      } else if (myVal > 0) {
        listData.push({ rank: 1, name: t('you'), score: myVal, country: myCountry, me: true });
      }

      if (listData.length === 0) {
        ctx.fillStyle = '#e5e9f0';
        ctx.font = 'bold 17px ' + FONT; ctx.textAlign = 'center';
        ctx.fillText(t('lb_empty'), cx, topY + 300, rowW - 32);
      } else {
        var displayRows = listData.slice(0, 10);
        if (listData.length > 10) {
          var hasMe = false;
          for (var c = 0; c < displayRows.length; c++) { if (displayRows[c].me) { hasMe = true; break; } }
          if (!hasMe) {
            for (var m = 10; m < listData.length; m++) {
              if (listData[m].me) { displayRows[9] = listData[m]; break; }
            }
          }
        }
        var rowH = v.portrait ? 48 : 42;
        for (var r = 0; r < displayRows.length; r++) {
          var row = displayRows[r];
          ctx.fillStyle = row.me ? 'rgba(232,190,83,0.22)' : 'rgba(255,255,255,0.06)';
          roundRect(ctx, cx - rowW / 2, rowY, rowW, rowH, 10); ctx.fill();
          if (row.me) {
            ctx.strokeStyle = th.accent; ctx.lineWidth = 1.5;
            roundRect(ctx, cx - rowW / 2, rowY, rowW, rowH, 10); ctx.stroke();
          }
          ctx.fillStyle = row.rank <= 3 ? '#ffd700' : '#cfd8e3';
          ctx.font = 'bold 15px ' + FONT; ctx.textAlign = 'left';
          ctx.fillText('#' + row.rank, cx - rowW / 2 + 14, rowY + rowH / 2 + 1);
          drawFlag(ctx, row.country || 'RU', cx - rowW / 2 + 64, rowY + rowH / 2 - 8, 24, 16);
          ctx.fillStyle = row.me ? th.accent : '#fff';
          ctx.font = (row.me ? 'bold ' : '') + '15px ' + FONT;
          var dispName = row.name ? row.name : (row.me ? t('you') : ('#' + row.rank));
          ctx.fillText(dispName, cx - rowW / 2 + 98, rowY + rowH / 2 + 1, rowW - 210);
          ctx.fillStyle = row.me ? '#7ef29a' : '#e5e9f0';
          ctx.font = 'bold 15px ' + FONT; ctx.textAlign = 'right';
          ctx.fillText(String(row.score), cx + rowW / 2 - 14, rowY + rowH / 2 + 1);
          rowY += rowH + 6;
        }
      }
      } else {
      var tier = (st.league && st.league.tier) || 0;
      var lg = LEAGUES[tier] || LEAGUES[0];
      var goal = lg.base * 3;
      var wScore = (st.league && st.league.weeklyScore) || 0;
      var pct = Math.max(0, Math.min(1, wScore / goal));

      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      roundRect(ctx, cx - rowW / 2, rowY, rowW, 92, 14); ctx.fill();
      ctx.strokeStyle = lg.color; ctx.lineWidth = 1.6;
      roundRect(ctx, cx - rowW / 2, rowY, rowW, 92, 14); ctx.stroke();

      ctx.fillStyle = lg.color;
      ctx.font = 'bold 20px ' + FONT; ctx.textAlign = 'left';
      ctx.fillText(lg.name, cx - rowW / 2 + 16, rowY + 22);

      ctx.fillStyle = '#4cd964';
      ctx.font = 'bold 12px ' + FONT; ctx.textAlign = 'right';
      ctx.fillText('▲ ' + t('league_promo') + '   •   ▼ ' + t('league_demo'), cx + rowW / 2 - 16, rowY + 22, rowW - 180);

      var bX = cx - rowW / 2 + 16, bY = rowY + 42, bW = rowW - 32;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      roundRect(ctx, bX, bY, bW, 12, 6); ctx.fill();
      if (pct > 0) {
        ctx.fillStyle = lg.color;
        roundRect(ctx, bX, bY, Math.max(12, bW * pct), 12, 6); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px ' + FONT; ctx.textAlign = 'center';
      ctx.fillText(t('league_goal') + ': ' + wScore + ' / ' + goal, cx, bY + 6);

      ctx.fillStyle = '#ffd700';
      ctx.font = '11px ' + FONT; ctx.textAlign = 'center';
      ctx.fillText(t('ux_league_prize'), cx, rowY + 74, rowW - 24);

      rowY += 100;

            var divList = new Array();
      var myCountryL = (st.settings && st.settings.country) || 'RU';
      if (cloudLeagueLeaderboard && cloudLeagueLeaderboard.length > 0) {
        var foundMeL = false;
        for (var li = 0; li < cloudLeagueLeaderboard.length; li++) {
          var itL = cloudLeagueLeaderboard[li];
          var cpL = { name: itL.name, country: itL.country || 'RU', score: itL.score || 0, me: !!itL.me };
          if (cpL.me) {
            foundMeL = true;
            if (wScore > cpL.score) { cpL.score = wScore; }
          }
          divList.push(cpL);
        }
        if (!foundMeL && wScore > 0) {
          divList.push({ name: t('you'), country: myCountryL, score: wScore, me: true });
        }
      } else if (wScore > 0) {
        divList.push({ name: t('you'), country: myCountryL, score: wScore, me: true });
      }
      divList.sort(function (a, b) { return b.score - a.score; });
      for (var rkL = 0; rkL < divList.length; rkL++) { divList[rkL].rank = rkL + 1; }
      if (divList.length === 0) {
        ctx.fillStyle = '#e5e9f0';
        ctx.font = 'bold 16px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText(t('lb_empty'), cx, rowY + 120, rowW - 32);
      }

      var lrH = v.portrait ? 31 : 25;
      var lrGap = v.portrait ? 3 : 2;
      for (var dl = 0; dl < Math.min(15, divList.length); dl++) {
        var dRow = divList[dl];
        var isPromo = dRow.rank <= 3;
        var isDemo = dRow.rank >= 13 && tier > 0;
        if (dRow.me) {
          ctx.fillStyle = 'rgba(232,190,83,0.26)';
        } else if (isPromo) {
          ctx.fillStyle = 'rgba(39,174,96,0.16)';
        } else if (isDemo) {
          ctx.fillStyle = 'rgba(239,68,68,0.15)';
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.05)';
        }
        roundRect(ctx, cx - rowW / 2, rowY, rowW, lrH, 7); ctx.fill();
        if (dRow.me) {
          ctx.strokeStyle = th.accent; ctx.lineWidth = 1.4;
          roundRect(ctx, cx - rowW / 2, rowY, rowW, lrH, 7); ctx.stroke();
        }

        ctx.fillStyle = isPromo ? '#4cd964' : (isDemo ? '#f87171' : '#cfd8e3');
        ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'left';
        var rkMark = isPromo ? ('▲#' + dRow.rank) : (isDemo ? ('▼#' + dRow.rank) : ('#' + dRow.rank));
        ctx.fillText(rkMark, cx - rowW / 2 + 10, rowY + lrH / 2 + 1);

        drawFlag(ctx, dRow.country || 'RU', cx - rowW / 2 + 64, rowY + lrH / 2 - 7, 21, 14);

        ctx.fillStyle = dRow.me ? th.accent : '#fff';
        ctx.font = (dRow.me ? 'bold ' : '') + '13px ' + FONT;
        ctx.fillText(dRow.name, cx - rowW / 2 + 94, rowY + lrH / 2 + 1, rowW - 190);

        ctx.fillStyle = dRow.me ? '#7ef29a' : '#e5e9f0';
        ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'right';
        ctx.fillText(String(dRow.score), cx + rowW / 2 - 12, rowY + lrH / 2 + 1);

        rowY += lrH + lrGap;
      }
    }

    var botY = topY + cardH - 64;
    var hw = Math.floor((rowW - 12) / 2);
    var shBonus = getNextShareBonus('top_' + stats.totalScore);
    var shLbl = shBonus > 0 ? (t('share') + ' (+' + shBonus + ')') : t('share');
    buttons.push({ id: 'share_top', x: cx - rowW / 2, y: botY, w: hw, h: 48, label: shLbl, color: '#1f7a5c', fontSize: 15 });
    buttons.push({ id: 'to_menu', x: cx + 6, y: botY, w: hw, h: 48, label: t('to_menu'), color: '#3b4859', fontSize: 16 });
    for (var b = 0; b < buttons.length; b++) { drawButton(ctx, buttons[b]); }
  }

  function drawMiniPyramidBadge(ctx, cx, cy, formIdx) {
    var forms = CFG.layout.formations;
    var layers = forms[formIdx % forms.length];
    if (!layers || layers.length === 0) { return; }
    var layerCols = ['#10b981', '#38bdf8', '#fbbf24', '#f472b6'];
    var cw = 9, ch = 7;
    var maxW = 12 * cw, maxH = 8 * ch;
    var ox = cx - maxW / 2, oy = cy - maxH / 2;

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    roundRect(ctx, ox - 10, oy - 6, maxW + 20, maxH + 12, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    roundRect(ctx, ox - 10, oy - 6, maxW + 20, maxH + 12, 10);
    ctx.stroke();

    for (var l = 0; l < layers.length; l++) {
      var L = layers[l];
      ctx.fillStyle = layerCols[l % layerCols.length];
      for (var r = 0; r < L.rows; r++) {
        for (var c = 0; c < L.cols; c++) {
          var px = ox + (L.offX + c) * cw - l * 1.5;
          var py = oy + (L.offY + r) * ch - l * 1.5;
          ctx.fillRect(px + 0.8, py + 0.8, cw - 1.6, ch - 1.6);
        }
      }
    }
    ctx.restore();
  }

  function drawModalNomoves(ctx, v) {
    var th = theme();
    var st = save.get();
    var mw = Math.min(440, v.w - 32), mh = 330, cx = v.w / 2, cy = v.h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(0, 0, v.w, v.h);
    ctx.fillStyle = th.card; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.fill();
    ctx.strokeStyle = th.accent; ctx.lineWidth = 2; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 24px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('no_moves'), cx, cy - 116, mw - 24);
var hasInvShuf = (st.inv && st.inv.shuffle > 0);
var canBuy = hasInvShuf || (coins >= CFG.economy.SHUFFLE_PRICE);
var shufLbl = hasInvShuf ? (t('shuffle') + ' [' + st.inv.shuffle + ']') : (canBuy ? (t('shuffle_for_coins') + ' (' + CFG.economy.SHUFFLE_PRICE + ')') : t('need_coins'));
var bw = mw - 48;
buttons = [
{ id: 'shuffle_paid', x: cx - bw / 2, y: cy - 72, w: bw, h: 52, label: shufLbl, active: canBuy, fontSize: 16 },
{ id: 'shuffle_ad',   x: cx - bw / 2, y: cy - 10, w: bw, h: 52, label: t('watch_ad_shuffle'), color: C_GREEN, fontSize: 16 },
{ id: 'undo_nomoves', x: cx - bw / 2, y: cy + 52, w: bw, h: 46, label: t('undo'), active: undoStack.length > 0, color: '#2b4c7e', fontSize: 15 },
{ id: 'menu_nomoves', x: cx - bw / 2, y: cy + 106, w: bw, h: 44, label: t('to_menu'), color: '#3b4859', fontSize: 15 }
];
for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
function drawModalNeedCoins(ctx, v) {
var th = theme();
var mw = Math.min(440, v.w - 32), mh = 290, cx = v.w / 2, cy = v.h / 2;
ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, v.w, v.h);
ctx.fillStyle = th.card; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.fill();
ctx.strokeStyle = th.accent; ctx.lineWidth = 2; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.stroke();
ctx.fillStyle = th.accent;
ctx.font = 'bold 24px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('offer_title'), cx, cy - 102, mw - 24);
ctx.fillStyle = '#fff';
ctx.font = '16px ' + FONT;
var defVal = (modalData && modalData.deficit) || 80;
ctx.fillText(t('offer_need') + ': ' + defVal + ' ' + t('coins'), cx, cy - 64, mw - 24);
var bw = mw - 48;
buttons = [
{ id: 'offer_watch_ad', x: cx - bw / 2, y: cy - 30, w: bw, h: 52, label: t('offer_ad_coins'), color: C_GREEN, fontSize: 16 },
{ id: 'offer_go_yans',  x: cx - bw / 2, y: cy + 32, w: bw, h: 52, label: t('offer_open_yans'), color: '#be185d', fontSize: 16 },
{ id: 'close_modal',    x: cx - bw / 2, y: cy + 94, w: bw, h: 42, label: t('to_menu'), color: '#3b4859', fontSize: 15 }
];
for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
function drawModalAchCelebrate(ctx, v) {
var th = theme();
var mw = Math.min(440, v.w - 32), mh = 260, cx = v.w / 2, cy = v.h / 2;
ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, v.w, v.h);
ctx.fillStyle = th.card; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.fill();
ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2.5; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.stroke();
ctx.fillStyle = '#ffd700';
ctx.font = 'bold 24px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText('🏆 ' + t('ach_btn') + '!', cx, cy - 86, mw - 24);
ctx.fillStyle = '#fff';
ctx.font = 'bold 19px ' + FONT;
ctx.fillText((modalData && modalData.title) + ' [' + (modalData && modalData.tier) + '/7]', cx, cy - 42, mw - 24);
ctx.fillStyle = '#7ef29a';
ctx.font = 'bold 20px ' + FONT;
ctx.fillText('+' + ((modalData && modalData.reward) || 0) + ' ' + t('coins'), cx, cy - 4, mw - 24);
var bw = Math.floor((mw - 56) / 2);
var shBonus = getNextShareBonus('ach_' + ((modalData && modalData.key) || ''));
var shLbl = shBonus > 0 ? (t('share') + ' (+' + shBonus + ')') : t('share');
buttons = [
{ id: 'share_ach', x: cx - bw - 6, y: cy + 56, w: bw, h: 52, label: shLbl, color: '#1f7a5c', fontSize: 15 },
{ id: 'close_modal', x: cx + 6, y: cy + 56, w: bw, h: 52, label: 'OK', color: C_BLUE, fontSize: 17 }
];
for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
function drawModalDuelMenu(ctx, v) {
var th = theme();
var st = save.get();
var mw = Math.min(460, v.w - 32), mh = 396, cx = v.w / 2, cy = v.h / 2;
ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, v.w, v.h);
ctx.fillStyle = th.card; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.fill();
ctx.strokeStyle = '#be185d'; ctx.lineWidth = 2; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.stroke();
ctx.fillStyle = th.accent; ctx.font = 'bold 26px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('duel_title'), cx, cy - 162, mw - 24);
ctx.fillStyle = '#e5e9f0'; ctx.font = 'bold 14px ' + FONT;
var fWins = (st.duel && st.duel.friendWins) || 0;
var fGames = (st.duel && st.duel.friendGames) || 0;
ctx.fillText(t('duel_stat') + ': ' + ((st.duel && st.duel.rating) || 1000) + '   •   ' + t('duel_friend_stat') + ': ' + fWins + '/' + fGames, cx, cy - 132, mw - 24);
var bw = mw - 48;
ctx.fillStyle = 'rgba(0,0,0,0.34)';
roundRect(ctx, cx - bw / 2, cy - 110, bw, 94, 12); ctx.fill();
ctx.fillStyle = '#cfd8e3'; ctx.font = '13px ' + FONT; ctx.textAlign = 'left';
ctx.fillText(t('duel_how_1').replace('{tiles}', '64–144'), cx - bw / 2 + 14, cy - 90, bw - 28);
ctx.fillText(t('duel_how_2'), cx - bw / 2 + 14, cy - 64, bw - 28);
ctx.fillText(t('duel_how_3'), cx - bw / 2 + 14, cy - 38, bw - 28);
buttons = [
{ id: 'duel_start_challenge', x: cx - bw / 2, y: cy - 2,   w: bw, h: 52, label: t('duel_create'), color: '#be185d', fontSize: 17 },
{ id: 'duel_share_open',      x: cx - bw / 2, y: cy + 58,  w: bw, h: 48, label: t('duel_invite_btn'), color: '#0e7490', fontSize: 15 },
{ id: 'duel_open_code',       x: cx - bw / 2, y: cy + 114, w: bw, h: 46, label: t('duel_join'), color: '#2b4c7e', fontSize: 15 },
{ id: 'close_modal',          x: cx - bw / 2, y: cy + 168, w: bw, h: 40, label: t('to_menu'), color: '#3b4859', fontSize: 14 }
];
for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
function drawModalDuelCode(ctx, v) {
var th = theme();
var mw = Math.min(440, v.w - 32), mh = 430, cx = v.w / 2, cy = v.h / 2;
ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, v.w, v.h);
ctx.fillStyle = th.card; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.fill();
ctx.strokeStyle = '#be185d'; ctx.lineWidth = 2; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.stroke();
ctx.fillStyle = th.accent; ctx.font = 'bold 22px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(t('duel_join'), cx, cy - 180, mw - 24);
var bw = mw - 48;
ctx.fillStyle = 'rgba(0,0,0,0.45)';
roundRect(ctx, cx - bw / 2, cy - 150, bw, 46, 12); ctx.fill();
ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 1.5;
roundRect(ctx, cx - bw / 2, cy - 150, bw, 46, 12); ctx.stroke();
var disp = duelCodeInput.length > 3 ? (duelCodeInput.slice(0, 3) + '-' + duelCodeInput.slice(3)) : duelCodeInput;
ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px ' + FONT;
ctx.fillText(disp || '-', cx, cy - 127);
var chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
var cols = 9, gx = 4, gy = 4;
var kw = Math.floor((bw - (cols - 1) * gx) / cols);
var kh = 34;
var ox = cx - (cols * kw + (cols - 1) * gx) / 2;
var oy = cy - 92;
buttons = new Array();
for (var i = 0; i < chars.length; i++) {
var ch = chars.charAt(i);
var r = Math.floor(i / cols), c = i % cols;
buttons.push({
id: 'dcode_ch_' + ch,
x: ox + c * (kw + gx), y: oy + r * (kh + gy), w: kw, h: kh,
label: ch, color: '#243447', fontSize: 14
});
}
var by = oy + 4 * (kh + gy) + 8;
var hw = Math.floor((bw - 8) / 2);
buttons.push({ id: 'dcode_bksp', x: cx - bw / 2, y: by, w: hw, h: 42, label: '⌫', color: '#3b4859', fontSize: 18 });
buttons.push({ id: 'dcode_go',   x: cx + 4,      y: by, w: hw, h: 42, label: 'OK', active: duelCodeInput.length === 6, color: C_GREEN, fontSize: 17 });
buttons.push({ id: 'close_modal', x: cx - bw / 2, y: by + 50, w: bw, h: 40, label: t('to_menu'), color: '#3b4859', fontSize: 15 });
for (var b = 0; b < buttons.length; b++) { drawButton(ctx, buttons[b]); }
}
function drawModalWin(ctx, v) {
var th = theme();
var mw = Math.min(440, v.w - 32), mh = 472, cx = v.w / 2, cy = v.h / 2;
ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(0, 0, v.w, v.h);
ctx.fillStyle = th.card; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.fill();
ctx.strokeStyle = th.accent; ctx.lineWidth = 2; roundRect(ctx, cx - mw / 2, cy - mh / 2, mw, mh, 18); ctx.stroke();
var isDuel = !!(modalData && modalData.duelResult);
var headTitle = isDuel ? (modalData.duelResult === 'win' ? t('duel_win') : t('duel_lose')) : t('win');
ctx.fillStyle = th.accent; ctx.font = 'bold 28px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText(headTitle, cx, cy - 204, mw - 24);
if (modalData && modalData.stars > 0) {
var sStr = '';
for (var s = 0; s < 3; s++) { sStr += (s < modalData.stars ? '★ ' : '☆ '); }
ctx.fillStyle = '#ffd700'; ctx.font = 'bold 26px ' + FONT;
ctx.fillText(sStr.trim(), cx, cy - 170);
}
drawMiniPyramidBadge(ctx, cx, cy - 122, currentFormIdx);
ctx.fillStyle = '#fff'; ctx.font = '15px ' + FONT;
var subText = '';
if (isDuel) {
if (modalData.duelIsOpen) {
subText = t('duel_open_win').replace('{sec}', String(modalData.duelSecs)) + ' ' + modalData.duelCode;
} else if (modalData.duelTargetSecs > 0) {
subText = t('duel_vs_time') + ': ' + modalData.duelSecs + 's / ' + modalData.duelTargetSecs + 's  •  ' + modalData.duelCode;
} else {
subText = t('duel_stat') + ': ' + modalData.duelRating + '  •  ' + modalData.duelCode;
}
} else {
subText = modalData.first ? t('win_first') : (mode === 'daily' ? t('daily') : (mode === 'zen' ? t('zen') : t('win_again')));
}
ctx.fillText(subText, cx, cy - 72, mw - 28);
ctx.fillStyle = '#a6b3c6'; ctx.font = '14px ' + FONT;
ctx.fillText(t('time') + ': ' + modalData.seconds + 's  •  ' + t('moves') + ': ' + modalData.moves + '  •  ' + t('score') + ': ' + modalData.score, cx, cy - 48, mw - 24);
ctx.fillStyle = '#4cd964'; ctx.font = 'bold 22px ' + FONT;
ctx.fillText(t('reward') + ': +' + modalData.reward, cx, cy - 18);
var bw = mw - 48, by = cy + 8;
buttons = new Array();
if (modalData.x2Available) {
buttons.push({ id: 'claim_x2', x: cx - bw / 2, y: by, w: bw, h: 46, label: t('claim_x2') + ' (+' + modalData.reward + ')', color: C_GREEN, fontSize: 16 });
by += 54;
} else if (isDuel && modalData.duelResult === 'lose') {
buttons.push({ id: 'duel_rematch_ad', x: cx - bw / 2, y: by, w: bw, h: 46, label: t('duel_rematch_ad'), color: '#d97706', fontSize: 16 });
by += 54;
}
if (isDuel) {
var shareLabel = modalData.duelIsChallenge ? t('duel_reply_btn') : t('duel_invite_btn');
buttons.push({ id: 'duel_share_code', x: cx - bw / 2, y: by, w: bw, h: 44, label: shareLabel + ' (' + modalData.duelCode + ')', color: '#be185d', fontSize: 14 });
by += 52;
} else {
var shWinKey = 'win_' + mode + '' + level + '' + (modalData.stars || 0);
var shWinBonus = getNextShareBonus(shWinKey);
var shWinLbl = shWinBonus > 0 ? (t('share_win_btn') + ' (+' + shWinBonus + ')') : t('share_win_btn');
buttons.push({ id: 'share_win', x: cx - bw / 2, y: by, w: bw, h: 42, label: shWinLbl, color: '#1f7a5c', fontSize: 15 });
by += 50;
}
var primaryLabel = isDuel ? t('again') : (mode === 'level' ? t('next') : (mode === 'zen' ? t('again') : t('to_menu')));
buttons.push({ id: 'next', x: cx - bw / 2, y: by, w: bw, h: 48, label: primaryLabel, fontSize: 17 });
by += 56;
buttons.push({ id: 'menu_win', x: cx - bw / 2, y: by, w: bw, h: 40, label: t('to_menu'), color: '#3b4859', fontSize: 15 });
for (var i = 0; i < buttons.length; i++) { drawButton(ctx, buttons[i]); }
}
  function renderEffects(ctx, v) {
    var st = save.get();
    var targetCoinX = v.w - (v.portrait ? 78 : 95);
    var targetCoinY = v.portrait ? 34 : 28;

    for (var w = 0; w < shockwaves.length; w++) {
      var sw = shockwaves[w];
      var wp = 1 - (sw.life / sw.maxLife);
      var curR = sw.r + (sw.maxR - sw.r) * wp;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - wp);
      ctx.strokeStyle = sw.gold ? '#ffd700' : '#5ce1e6';
      ctx.lineWidth = sw.gold ? 4 : 2.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, curR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (var b = 0; b < matchBeams.length; b++) {
      var bm = matchBeams[b];
      ctx.save();
      ctx.globalAlpha = Math.max(0, bm.life / bm.maxLife);
      ctx.strokeStyle = bm.gold ? '#ffd700' : '#4cd964';
      ctx.lineWidth = bm.gold ? 6 : 4;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
      ctx.restore();
    }

    for (var fp = 0; fp < flyingPairs.length; fp++) {
      var f = flyingPairs[fp];
      var prog = Math.min(1, f.t / f.dur);
      var ease = prog * prog * (3 - 2 * prog);
      var scale = 1 - ease * 0.35;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - prog * 0.85);
      var ax = f.ax + (f.tx - f.ax) * ease;
      var ay = f.ay + (f.ty - f.ay) * ease;
      var bx = f.bx + (f.tx - f.bx) * ease;
      var by = f.by + (f.ty - f.by) * ease;
      renderSingle3DTile(ctx, ax, ay, f.w * scale, f.h * scale, f.code, { style: tileStyle(), free: true, selected: true, gold: f.gold, iconSet: st.settings.iconSet });
      renderSingle3DTile(ctx, bx, by, f.w * scale, f.h * scale, f.code, { style: tileStyle(), free: true, selected: true, gold: f.gold, iconSet: st.settings.iconSet });
      ctx.restore();
    }

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (var c = 0; c < flyingCoins.length; c++) {
      var fc = flyingCoins[c];
      if (fc.t < 0) { continue; }
      var cp = Math.min(1, fc.t / fc.dur);
      var ce = 1 - Math.pow(1 - cp, 2);
      var cx = fc.sx + (targetCoinX - fc.sx) * ce;
      var cy = fc.sy + (targetCoinY - fc.sy) * ce - Math.sin(cp * Math.PI) * 55;
      ctx.save();
      ctx.globalAlpha = cp > 0.85 ? (1 - cp) / 0.15 : 1;
      ctx.fillStyle = '#ffd700';
      ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.font = 'bold 11px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('★', cx, cy + 0.5);
      ctx.restore();
    }
    for (var j = 0; j < floatingTexts.length; j++) {
      var ft = floatingTexts[j];
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 21px ' + FONT; ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
    if (toastMsg && Date.now() < toastUntil) {
      var twToast = Math.min(500, v.w - 32);
      var ty = v.portrait ? 62 : 66;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 36, 0.90)';
      roundRect(ctx, v.w / 2 - twToast / 2, ty, twToast, 42, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.5;
      roundRect(ctx, v.w / 2 - twToast / 2, ty, twToast, 42, 12);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(toastMsg, v.w / 2, ty + 21, twToast - 24);
      ctx.restore();
    }
  }

  function render(ctx, v) {
    dirty = false;
    var th = theme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, v.w, v.h);
    if (screen === 'menu') { drawThemedBackground(ctx, v, 0); drawMenu(ctx, v); }
    else if (screen === 'lang') { drawThemedBackground(ctx, v, 0); drawLangScreen(ctx, v); }
    else if (screen === 'levels') { drawThemedBackground(ctx, v, 0); drawLevelsScreen(ctx, v); }
    else if (screen === 'daily_cal') { drawThemedBackground(ctx, v, 0); drawCalendarScreen(ctx, v); }
    else if (screen === 'ach') { drawThemedBackground(ctx, v, 0); drawAchievementsScreen(ctx, v); }
    else if (screen === 'top') { drawThemedBackground(ctx, v, 0); drawLeaderboardScreen(ctx, v); }
    else if (screen === 'shop') { drawThemedBackground(ctx, v, 0); drawShopScreen(ctx, v); }
    else if (screen === 'wheel') { drawThemedBackground(ctx, v, 0); drawWheelScreen(ctx, v); }
    else {
      ctx.save();
      if (isFxEnabled() && Date.now() < screenShakeUntil) {
        ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      }
      drawThemedBackground(ctx, v, v.portrait ? 64 : 58);
      var hudExtras = drawHud(ctx, v);
      updateBoardMetrics(v);
      for (var i = 0; i < tiles.length; i++) { if (tiles[i].alive) { drawTile(ctx, tiles[i]); } }
      drawGameButtons(ctx, v, hudExtras);
      ctx.restore();
      if (modal === 'nomoves') { drawModalNomoves(ctx, v); }
      else if (modal === 'win') { drawModalWin(ctx, v); }
      else if (modal === 'need_coins_offer') { drawModalNeedCoins(ctx, v); }
    }
    if (screen === 'menu') {
      if (modal === 'duel_menu') { drawModalDuelMenu(ctx, v); }
      else if (modal === 'duel_code') { drawModalDuelCode(ctx, v); }
      else if (modal === 'ach_celebrate') { drawModalAchCelebrate(ctx, v); }
    } else if (screen === 'shop' && modal === 'need_coins_offer') {
      drawModalNeedCoins(ctx, v);
    } else if (modal === 'ach_celebrate') {
      drawModalAchCelebrate(ctx, v);
    }
    renderEffects(ctx, v);
  }

  function update(dt) {
    var now = Date.now();
    var isHidden = (typeof document !== 'undefined' && document.visibilityState === 'hidden');
    var dtClamped = Math.min(dt, 50);

    pumpToastQueue();

    if (adBusy && adBusyUntil > 0 && now > adBusyUntil) {
      setAdBusy(false);
      if (typeof window !== 'undefined' && window.PAP_SFX && typeof window.PAP_SFX.resume === 'function') {
        window.PAP_SFX.resume();
      }
      if (screen === 'game' && modal === null && !isHidden) {
        setGameplayState(true);
      }
      dirty = true;
    }

    if (toastMsg && now >= toastUntil) { toastMsg = ''; dirty = true; }
    if (errorTile !== -1 && now >= errorUntil) { errorTile = -1; blockerSlots = new Array(); dirty = true; }
    if (hintPair && now >= hintUntil) { hintPair = null; dirty = true; }
    if (softHintSlot !== -1 && now >= softHintUntil) { softHintSlot = -1; softHintPair = null; dirty = true; }
    if (roundAnimStart > 0 && (now - roundAnimStart) > 650) { roundAnimStart = 0; }

    if (screen === 'game' && modal === null && !isHidden) {
      var curSec = Math.floor((now - gameStart) / 1000);
      if (curSec !== lastSecRendered) { lastSecRendered = curSec; dirty = true; }

      if (duelState.active && !duelState.noRival && duelState.targetSecs > 0) {
        var elapsedDuelMs = now - gameStart;
        var pairsRemoved = Math.floor(elapsedDuelMs / Math.max(200, duelState.stepMs));
        duelState.oppRemain = Math.max(0, slots.length - pairsRemoved * 2);
        if (elapsedDuelMs >= duelState.targetSecs * 1000 || duelState.oppRemain === 0) {
          duelState.oppRemain = 0;
          onWin();
          return;
        }
      }

      if (autoCompleting) {
        animActive = true;
        autoCompleteTimer -= dt;
        if (autoCompleteTimer <= 0) {
          var pair = findHintPair();
          if (pair) { removePair(pair[0], pair[1]); autoCompleteTimer = 180; }
          else { autoCompleting = false; }
        }
      }

      if (!autoCompleting && mode !== 'duel' && roundDiffCfg().id !== 'master') {
        var idleMs = now - lastActionTime;
        if (softHintStage === 0 && idleMs > 15000) {
          var pSoft1 = findHintPair();
          if (pSoft1) {
            softHintStage = 1;
            softHintSlot = pSoft1[0];
            softHintPair = null;
            softHintUntil = now + 3500;
            dirty = true; animActive = true;
          }
        } else if (softHintStage === 1 && idleMs > 25000) {
          var pSoft2 = findHintPair();
          if (pSoft2) {
            softHintStage = 2;
            softHintSlot = pSoft2[0];
            softHintPair = pSoft2;
            softHintUntil = now + 3500;
            dirty = true; animActive = true;
          }
        }
      }
    } else if (screen === 'shop') {
      var secShop = Math.floor(now / 1000);
      if (secShop !== lastSecRendered) { lastSecRendered = secShop; dirty = true; }
    } else if (screen === 'wheel') {
      var secWheel = Math.floor(now / 1000);
      if (secWheel !== lastSecRendered) { lastSecRendered = secWheel; dirty = true; }
    }

    if (wheelSpinning && !isHidden) {
      var dtFactor = dtClamped / 16.6667;
      wheelAngle += wheelVel * dtFactor;
      wheelVel *= Math.pow(0.985, dtFactor);
      var slice = (Math.PI * 2) / WHEEL_PRIZES.length;
      var curSecW = Math.floor((((Math.PI * 1.5 - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / slice);
      if (curSecW !== lastWheelSector) { lastWheelSector = curSecW; playSfx('select'); }
      if (wheelVel < 0.0035) { finishWheelSpin(); }
      dirty = true; animActive = true;
    }

    var v = getView();
    if (isFxEnabled() && ambientDots.length > 0 && !isHidden) {
      for (var d = 0; d < ambientDots.length; d++) {
        var dot = ambientDots[d];
        dot.x += (dot.vx * dtClamped) / 1000;
        dot.y += (dot.vy * dtClamped) / 1000;
        if (dot.y < -10) { dot.y = v.h + 10; dot.x = Math.random() * v.w; }
        if (dot.x < -10) { dot.x = v.w + 10; }
if (dot.x > v.w + 10) { dot.x = -10; }
}
animActive = true;
}
var hasActiveAnim = wheelSpinning || autoCompleting || (roundAnimStart > 0) || (toastMsg && now < toastUntil) || (errorTile !== -1 && now < errorUntil) ||
(hintPair && now < hintUntil) || (softHintSlot !== -1 && now < softHintUntil) || (now < lanternUntil) || (now < screenShakeUntil) ||
(isFxEnabled() && ambientDots.length > 0);
for (var tIdx = 0; tIdx < tiles.length; tIdx++) {
var tl = tiles[tIdx];
if (tl.popScale && tl.popScale > 1.001) {
tl.popScale += (1 - tl.popScale) * Math.min(1, dtClamped * 0.02);
if (tl.popScale < 1.002) { tl.popScale = 1; }
hasActiveAnim = true; dirty = true;
}
}
for (var sIdx = shockwaves.length - 1; sIdx >= 0; sIdx--) {
shockwaves[sIdx].life -= dtClamped;
if (shockwaves[sIdx].life <= 0) { shockwaves.splice(sIdx, 1); }
else { hasActiveAnim = true; dirty = true; }
}
for (var b = matchBeams.length - 1; b >= 0; b--) {
matchBeams[b].life -= dtClamped;
if (matchBeams[b].life <= 0) { matchBeams.splice(b, 1); }
else { hasActiveAnim = true; dirty = true; }
}
for (var fp = flyingPairs.length - 1; fp >= 0; fp--) {
flyingPairs[fp].t += dtClamped;
if (flyingPairs[fp].t >= flyingPairs[fp].dur) { flyingPairs.splice(fp, 1); }
else { hasActiveAnim = true; dirty = true; }
}
for (var fc = flyingCoins.length - 1; fc >= 0; fc--) {
flyingCoins[fc].t += dtClamped;
if (flyingCoins[fc].t >= flyingCoins[fc].dur) { flyingCoins.splice(fc, 1); }
else { hasActiveAnim = true; dirty = true; }
}
for (var i = particles.length - 1; i >= 0; i--) {
var p = particles[i];
p.x += (p.vx * dtClamped) / 1000;
p.y += (p.vy * dtClamped) / 1000;
p.vy += 260 * (dtClamped / 1000);
p.life -= dtClamped;
if (p.life <= 0) { particles.splice(i, 1); }
else { hasActiveAnim = true; dirty = true; }
}
for (var j = floatingTexts.length - 1; j >= 0; j--) {
var ft = floatingTexts[j];
ft.y -= 28 * (dtClamped / 1000);
ft.life -= dtClamped;
if (ft.life <= 0) { floatingTexts.splice(j, 1); }
else { hasActiveAnim = true; dirty = true; }
}
animActive = hasActiveAnim;
if (dirty && host && typeof host.invalidate === 'function') { host.invalidate(); }
}
function updateHover() {
var p = host.getPointer();
if (p.x === lastHoverX && p.y === lastHoverY) { return; }
lastHoverX = p.x;
lastHoverY = p.y;
var prevBtn = hoveredBtn, prevSlot = hoveredSlot;
hoveredBtn = null; hoveredSlot = -1;
for (var i = buttons.length - 1; i >= 0; i--) {
var b = buttons[i];
if (b.active !== false && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { hoveredBtn = b.id; break; }
}
if (screen === 'game' && modal === null && hoveredBtn === null) {
var bestLayer = -1;
var bestDist = 999999999;
for (var tIdx = 0; tIdx < tiles.length; tIdx++) {
var tl = tiles[tIdx];
if (!tl.alive) { continue; }
var pos = slotPos(tl.slot);
if (p.x >= pos.x && p.x <= pos.x + boardMetrics.tileW &&
p.y >= pos.y && p.y <= pos.y + boardMetrics.tileH) {
var cxT = pos.x + boardMetrics.tileW / 2;
var cyT = pos.y + boardMetrics.tileH / 2;
var dist = (p.x - cxT) * (p.x - cxT) + (p.y - cyT) * (p.y - cyT);
if (tl.layer > bestLayer || (tl.layer === bestLayer && dist < bestDist)) {
bestLayer = tl.layer;
bestDist = dist;
hoveredSlot = tl.slot;
}
}
}
}
if (prevBtn !== hoveredBtn || prevSlot !== hoveredSlot) { dirty = true; }
}
  function handleButton(id) {
    var now = Date.now();
    if (now - lastBtnTime < 140) { return; }
    lastBtnTime = now;
    var st = save.get();

    if (id === 'toggle_sound') {
      st.settings.sound = !st.settings.sound;
      save.persist();
      if (st.settings.sound) { playSfx('select'); }
      dirty = true;
      return;
    }
    if (id === 'toggle_fx') {
      st.settings.fx = !isFxEnabled();
      if (!st.settings.fx) { ambientDots = new Array(); particles = new Array(); shockwaves = new Array(); }
      save.persist();
      playSfx('select');
      dirty = true;
      return;
    }
    if (id === 'open_lang') { screen = 'lang'; playSfx('select'); dirty = true; return; }
    if (id.indexOf('set_lang_') === 0) {
      var parts = id.split('_');
      var newLang = parts[2] || 'ru';
      var newCountry = parts[3] || 'RU';
      st.settings.lang = newLang;
      st.settings.country = newCountry;
      save.persist(true);
      applyLang();
      playSfx('buy');
      screen = 'menu';
      dirty = true;
      return;
    }
    if (id === 'open_piggy') {
      var piggyIdx = 0;
      for (var pi = 0; pi < CFG.shop.yans.length; pi++) {
        if (CFG.shop.yans[pi].piggy) { piggyIdx = pi; break; }
      }
      shopReturnScreen = 'menu';
      shopTab = 'yans';
      shopPage = Math.floor(piggyIdx / 4);
      shopPreviewIdx = piggyIdx;
      screen = 'shop';
      playSfx('select');
      dirty = true;
      return;
    }
    if (id === 'toggle_hl') {
      if (roundDiffCfg().id === 'master') { return; }
      st.settings.highlightFree = !st.settings.highlightFree;
      save.persist();
      playSfx('select');
      dirty = true;
      return;
    }
    if (id === 'shortcut') {
      if (bridge && typeof bridge.promptShortcut === 'function') { bridge.promptShortcut(); }
      return;
    }
    if (id === 'rate') {
      if (bridge && typeof bridge.requestReview === 'function') { bridge.requestReview(); }
      return;
    }
    if (id.indexOf('diff_') === 0) {
      var dIdx = parseInt(id.slice(5), 10);
      if (!isNaN(dIdx) && CFG.difficulties[dIdx]) {
        st.settings.difficulty = dIdx;
        save.persist();
        playSfx('select');
        dirty = true;
      }
      return;
    }
    if (id === 'play') {
      var savedRound = st.round;
      var curDiffIdx = (st.settings && typeof st.settings.difficulty === 'number') ? st.settings.difficulty : 1;
      if (savedRound && savedRound.mode === 'level' && (typeof savedRound.difficulty !== 'number' || savedRound.difficulty === curDiffIdx)) {
        restoreRound(savedRound);
      } else {
        startRound('level', st.maxLevel + 1);
      }
      return;
    }
    if (id === 'duel') { modal = 'duel_menu'; dirty = true; return; }
    if (id === 'duel_start_challenge') { modal = null; startDuelMatch(null); return; }
    if (id === 'duel_share_open') {
      var rndSeed = Math.floor(nowMs() / 1000) % 46656;
      var openCode = encodeDuelCode(rndSeed, 0);
      shareDuelChallenge(openCode, 0, getDuelTileCount(rndSeed));
      return;
    }
    if (id === 'duel_invite_live') {
      var liveCode = duelState.lastChallengeCode || encodeDuelCode(duelState.seedNum, duelState.targetSecs);
      shareDuelChallenge(liveCode, duelState.targetSecs, slots.length);
      return;
    }
    if (id === 'duel_open_code') { duelCodeInput = ''; modal = 'duel_code'; dirty = true; return; }
    if (id.indexOf('dcode_ch_') === 0) {
      if (duelCodeInput.length < 6) {
        duelCodeInput += id.slice(9);
        playSfx('select');
        dirty = true;
      }
      return;
    }
    if (id === 'dcode_bksp') {
      if (duelCodeInput.length > 0) {
        duelCodeInput = duelCodeInput.slice(0, -1);
        playSfx('select');
        dirty = true;
      }
      return;
    }
    if (id === 'dcode_go') {
      var parsed = decodeDuelCode(duelCodeInput);
      if (!parsed) { showToast(t('duel_code_bad')); playSfx('error'); return; }
      modal = null;
      startDuelMatch(parsed);
      return;
    }
    if (id === 'duel_share_code') {
      if (modalData && modalData.duelCode) {
        shareDuelChallenge(modalData.duelCode, modalData.duelSecs || 0, modalData.duelTiles || getDuelTileCount(modalData.duelSeed || 0));
      }
      return;
    }
    if (id === 'duel_rematch_ad') {
      if (adBusy || !modalData) { return; }
      setAdBusy(true);
      var okRem = bridge.showRewarded(function (success) {
        setAdBusy(false);
        if (!success || !modalData) { return; }
        trackMetrikaGoal('ad_rewarded_ok');
        var retrySeed = modalData.duelSeed;
        var retryTarget = modalData.duelTargetSecs;
        modal = null;
        startDuelMatch({ seedNum: retrySeed, targetSecs: retryTarget, code: encodeDuelCode(retrySeed, retryTarget) });
      });
      if (!okRem) { setAdBusy(false); showToast(t('ad_unavail')); }
      return;
    }
    if (id === 'daily') { screen = 'daily_cal'; dirty = true; return; }
    if (id === 'cal_restore') { restoreCalendarDay(); return; }
    if (id.indexOf('cal_day_') === 0) {
      var dayKey = id.slice(8);
      if (st.round && st.round.mode === 'daily' && st.round.day === dayKey) { restoreRound(st.round); }
      else { startRound('daily', 0, dayKey); }
      return;
    }
    if (id === 'zen') { startRound('zen', 0); return; }
    if (id === 'levels') {
      var perP = getView().portrait ? 20 : 20;
      levelPage = Math.floor(st.maxLevel / perP);
      screen = 'levels'; dirty = true; return;
    }
    if (id === 'ach') { achPage = 0; screen = 'ach'; dirty = true; return; }
     if (id === 'top') {
      lbTab = 'top';
      screen = 'top';
      dirty = true;
      if (bridge && typeof bridge.fetchLeaderboard === 'function') {
        bridge.fetchLeaderboard('mainScore', function (entries) {
          if (entries && entries.length > 0) { cloudLeaderboard = entries; dirty = true; }
        });
        bridge.fetchLeaderboard('duelWins', function (entriesD) {
          if (entriesD && entriesD.length > 0) { cloudDuelLeaderboard = entriesD; dirty = true; }
        });
        var tierTop = (st.league && st.league.tier) || 0;
        var weekTop = (st.league && st.league.week) || save.weekKeyUTC();
        bridge.fetchLeaderboard('league_' + tierTop + '_' + weekTop, function (entriesL) {
          cloudLeagueLeaderboard = entriesL || new Array();
          dirty = true;
        });
      }
      return;
    }
    if (id === 'lb_tab_top') { lbTab = 'top'; dirty = true; return; }
    if (id === 'lb_tab_duel') { lbTab = 'duel'; dirty = true; return; }
    if (id === 'lb_tab_league') {
      lbTab = 'league';
      dirty = true;
      if (bridge && typeof bridge.fetchLeaderboard === 'function') {
        var tierL = (st.league && st.league.tier) || 0;
        var weekL = (st.league && st.league.week) || save.weekKeyUTC();
        bridge.fetchLeaderboard('league_' + tierL + '_' + weekL, function (entriesL) {
          cloudLeagueLeaderboard = entriesL || new Array();
          dirty = true;
        });
      }
      return;
    }
 
    if (id === 'share_top') {
      var statsTop = ensureStats(st);
      shareProgress(t('top_btn') + ' — ' + t('score') + ': ' + statsTop.totalScore, t('level') + ' ' + (st.maxLevel + 1) + ' • ' + totalStarsCount(st) + ' ★', 'top_' + statsTop.totalScore);
      return;
    }
    if (id === 'share_ach') {
      if (modalData) {
        shareProgress('🏆 ' + modalData.title + ' [' + modalData.tier + '/7]', '+' + modalData.reward + ' ' + t('coins'), 'ach_' + modalData.key);
      }
      return;
    }
    if (id === 'shop') { shopReturnScreen = 'menu'; shopTab = 'styles'; shopPage = 0; shopPreviewIdx = 0; screen = 'shop'; dirty = true; return; }
    if (id === 'back_from_shop') {
      if (shopReturnScreen === 'game') {
        screen = 'game';
        modal = null;
        setGameplayState(true);
      } else {
        screen = 'menu';
        modal = null;
      }
      dirty = true;
      return;
    }
    if (id === 'free_gift') { claimFreeGiftAd(); return; }
    if (id === 'happy_hour') { activateHappyHour(); return; }
    if (id === 'wheel') { screen = 'wheel'; dirty = true; return; }
    if (id === 'spin_free') { spinWheel(false); return; }
    if (id === 'spin_ad') { spinWheel(true); return; }
    if (id === 'tab_styles') { shopTab = 'styles'; shopPage = 0; shopPreviewIdx = 0; dirty = true; return; }
    if (id === 'tab_themes') { shopTab = 'themes'; shopPage = 0; shopPreviewIdx = 0; dirty = true; return; }
    if (id === 'tab_icons') { shopTab = 'icons'; shopPage = 0; shopPreviewIdx = 0; dirty = true; return; }
    if (id === 'tab_packs') { shopTab = 'packs'; shopPage = 0; shopPreviewIdx = 0; dirty = true; return; }
    if (id === 'tab_yans') { shopTab = 'yans'; shopPage = 0; shopPreviewIdx = 0; dirty = true; return; }
    if (id === 'shop_prev') { if (shopPage > 0) { shopPage--; shopPreviewIdx = shopPage * 4; dirty = true; } return; }
    if (id === 'shop_next') { shopPage++; shopPreviewIdx = shopPage * 4; dirty = true; return; }
    if (id.indexOf('shop_prev_pick_') === 0) {
      shopPreviewIdx = parseInt(id.slice(15), 10) || 0;
      playSfx('select');
      dirty = true;
      return;
    }
    if (id.indexOf('shop_buy_') === 0) {
      var partsB = id.split('_');
      var tab = partsB[2], idx = parseInt(partsB[3], 10);
      shopPreviewIdx = idx;
      buyOrEquipShopItem(tab, idx);
      return;
    }

    if (id === 'offer_watch_ad') {
      if (adBusy) { return; }
      setAdBusy(true);
      var okOffer = bridge.showRewarded(function (success) {
        setAdBusy(false);
        if (!success) { return; }
        trackMetrikaGoal('ad_rewarded_ok');
        var gain = CFG.economy.OFFER_AD_COINS || 80;
        addCoins(gain);
        showToast('+' + gain + ' ' + t('coins'));
        if (modalData && typeof modalData.deficit === 'number') {
          modalData.deficit = Math.max(0, modalData.deficit - gain);
          if (modalData.deficit <= 0) {
            modal = null;
            if (screen === 'game') { setGameplayState(true); }
          }
        } else {
          modal = null;
          if (screen === 'game') { setGameplayState(true); }
        }
        dirty = true;
      });
      if (!okOffer) { setAdBusy(false); showToast(t('ad_unavail')); }
      return;
    }
    if (id === 'offer_go_yans') {
      var needDef = (modalData && modalData.deficit) || 0;
      var bestYanIdx = 0;
      for (var yi = 0; yi < CFG.shop.yans.length; yi++) {
        var yPk = CFG.shop.yans[yi];
        var yCoins = yPk.piggy ? (st.piggyCoins || 0) : (yPk.coins || 0);
if (!isYanItemLocked(yPk) && yCoins >= needDef) { bestYanIdx = yi; break; }
}
shopReturnScreen = (screen === 'game') ? 'game' : 'menu';
modal = null;
shopTab = 'yans';
shopPage = Math.floor(bestYanIdx / 4);
shopPreviewIdx = bestYanIdx;
screen = 'shop';
dirty = true;
return;
}
if (id === 'close_modal') {
modal = null;
if (screen === 'game') { setGameplayState(true); }
dirty = true;
return;
}
if (id === 'lvl_prev5') { levelPage = Math.max(0, levelPage - 5); dirty = true; return; }
if (id === 'lvl_next5') { levelPage += 5; dirty = true; return; }
if (id === 'lvl_prev') { if (levelPage > 0) { levelPage--; dirty = true; } return; }
if (id === 'lvl_next') { levelPage++; dirty = true; return; }
if (id === 'ach_prev') { if (achPage > 0) { achPage--; dirty = true; } return; }
if (id === 'ach_next') { if (achPage < 2) { achPage++; dirty = true; } return; }
if (id.indexOf('pick_lvl_') === 0) {
var picked = parseInt(id.slice(9), 10);
if (picked >= 1 && picked <= st.maxLevel + 1) { startRound('level', picked); }
return;
}
if (id === 'to_menu' || id === 'menu' || id === 'menu_win' || id === 'menu_nomoves') {
if (id === 'menu_win') { maybeInterstitial(); }
toMenu();
if (pendingAchCelebrate) {
modal = 'ach_celebrate';
modalData = pendingAchCelebrate;
pendingAchCelebrate = null;
dirty = true;
}
return;
}
if (id === 'hint') { useHint(false); return; }
if (id === 'magnet') { useMagnet(false); return; }
if (id === 'lantern') { useLantern(false); return; }
if (id === 'bolt') { useBolt(false); return; }
if (id === 'undo') { undoMove(false); return; }
if (id === 'undo_nomoves') { modal = null; setGameplayState(true); undoMove(false); return; }
if (id === 'shuffle' || id === 'shuffle_paid') { shuffleBoard(false); return; }
if (id === 'shuffle_ad') { offerAdForBooster('shuffle'); return; }
if (id === 'claim_x2') { claimX2(); return; }
if (id === 'share_win') {
var starsW = (modalData && modalData.stars) ? (' • ' + '★'.repeat(modalData.stars)) : '';
var titleW = mode === 'level' ? (t('level') + ' ' + level + starsW) : (mode === 'daily' ? t('daily') : t('zen'));
var subW = t('time') + ': ' + (modalData ? modalData.seconds : 0) + 's • ' + t('score') + ': ' + (modalData ? modalData.score : 0);
var keyW = 'win_' + mode + '' + level + '' + ((modalData && modalData.stars) || 0);
shareProgress(titleW, subW, keyW);
return;
}
if (id === 'next') {
if (pendingAchCelebrate) {
modal = 'ach_celebrate';
modalData = pendingAchCelebrate;
pendingAchCelebrate = null;
dirty = true;
return;
}
var prevMode = mode;
var prevLvl = level;
var wasDuel = !!(modalData && modalData.duelResult);
maybeInterstitial();
if (wasDuel) { startDuelMatch(null); }
else if (prevMode === 'level') { startRound('level', prevLvl + 1); }
else if (prevMode === 'zen') { startRound('zen', 0); }
else { toMenu(); }
}
}
function processTapAt(p) {
if (toastMsg && Date.now() < toastUntil) {
var vT = getView();
var twT = Math.min(500, vT.w - 32);
var tyT = vT.portrait ? 62 : 66;
if (p.x >= vT.w / 2 - twT / 2 && p.x <= vT.w / 2 + twT / 2 && p.y >= tyT && p.y <= tyT + 42) {
toastUntil = 0;
toastMsg = '';
pumpToastQueue();
dirty = true;
}
}
for (var i = buttons.length - 1; i >= 0; i--) {
var b = buttons[i];
if (b.active !== false && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
if (adBusy && b.id !== 'menu' && b.id !== 'to_menu' && b.id !== 'menu_win' && b.id !== 'menu_nomoves') { return; }
if (adBusy) { setAdBusy(false); }
handleButton(b.id);
return;
}
}
if (adBusy) { return; }

if (screen !== 'game' || modal !== null) { return; }
var bestSlot = -1;
var bestLayer = -1;
var bestDist = 999999999;
for (var j = 0; j < tiles.length; j++) {
var tl = tiles[j];
if (!tl.alive) { continue; }
var pos = slotPos(tl.slot);
if (p.x >= pos.x && p.x <= pos.x + boardMetrics.tileW &&
p.y >= pos.y && p.y <= pos.y + boardMetrics.tileH) {
var cxT = pos.x + boardMetrics.tileW / 2;
var cyT = pos.y + boardMetrics.tileH / 2;
var dist = (p.x - cxT) * (p.x - cxT) + (p.y - cyT) * (p.y - cyT);
if (tl.layer > bestLayer || (tl.layer === bestLayer && dist < bestDist)) {
bestLayer = tl.layer;
bestDist = dist;
bestSlot = tl.slot;
}
}
}
if (bestSlot !== -1) { trySelect(bestSlot); }
}
function onPointerUp(e) {
if (!e || typeof e.clientX !== 'number') { return; }
var p = (host && typeof host.toLogical === 'function') ? host.toLogical(e.clientX, e.clientY) : host.getPointer();
processTapAt(p);
}
function onKeyDown(e) {
if (adBusy || !e) { return; }
var code = e.code || '';
var key = e.key || '';
var kc = e.keyCode || 0;
var isEsc = (code === 'Escape' || key === 'Escape' || key === 'GoBack' || key === 'BrowserBack' || kc === 27 || kc === 461 || kc === 10009);
var isBack = (code === 'Backspace' || key === 'Backspace' || kc === 8);
var isEnter = (code === 'Enter' || code === 'NumpadEnter' || key === 'Enter' || kc === 13);
var isSpace = (code === 'Space' || key === ' ' || kc === 32);
if (isSpace || isBack || key.indexOf('Arrow') === 0) {
try { e.preventDefault(); } catch (err) {}
}
if (modal === 'duel_code') {
if (isEsc) { modal = null; dirty = true; return; }
if (isBack) { handleButton('dcode_bksp'); return; }
if (isEnter && duelCodeInput.length === 6) { handleButton('dcode_go'); return; }
if (key && /^[0-9a-zA-Z]$/.test(key) && duelCodeInput.length < 6) {
duelCodeInput += key.toUpperCase();
playSfx('select');
dirty = true;
return;
}
return;
}
if (isEsc || (isBack && screen !== 'menu')) {
if (modal !== null && modal !== 'win' && modal !== 'nomoves') { modal = null; dirty = true; return; }
if (screen === 'game' && modal === null && selected !== -1) {
selected = -1;
playSfx('select');
dirty = true;
return;
}
if (screen !== 'menu' && !wheelSpinning && modal !== 'nomoves') { toMenu(); }
return;
}
if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowUp') {
var activeBtns = new Array();
for (var bi = 0; bi < buttons.length; bi++) {
if (buttons[bi].active !== false && buttons[bi].label) { activeBtns.push(buttons[bi]); }
}
if (activeBtns.length > 0) {
var curIdx = -1;
for (var ci = 0; ci < activeBtns.length; ci++) {
if (activeBtns[ci].id === hoveredBtn) { curIdx = ci; break; }
}
var step = (key === 'ArrowRight' || key === 'ArrowDown') ? 1 : -1;
var nextIdx = curIdx === -1 ? 0 : (curIdx + step + activeBtns.length) % activeBtns.length;
hoveredBtn = activeBtns[nextIdx].id;
playSfx('select');
dirty = true;
}
return;
}
if (isEnter && hoveredBtn) {
handleButton(hoveredBtn);
return;
}
if (modal === 'win' && (isSpace || isEnter)) { handleButton('next'); return; }
if (modal === 'nomoves' && (isSpace || isEnter)) {
var stK = save.get();
if ((stK.inv && stK.inv.shuffle > 0) || coins >= CFG.economy.SHUFFLE_PRICE) { handleButton('shuffle_paid'); }
else { handleButton('shuffle_ad'); }
return;
}
if (screen === 'menu' && modal === null && (isSpace || isEnter)) { handleButton('play'); return; }
if (screen === 'game' && modal === null && !autoCompleting) {
if (code === 'KeyH' || key === 'h' || key === 'H') { useHint(false); }
else if (code === 'KeyM' || key === 'm' || key === 'M') { useMagnet(false); }
else if (code === 'KeyL' || key === 'l' || key === 'L') { useLantern(false); }
else if (code === 'KeyB' || key === 'b' || key === 'B') { useBolt(false); }
else if (code === 'KeyZ' || code === 'KeyU' || key === 'z' || key === 'Z' || key === 'u' || key === 'U') { undoMove(false); }
else if (code === 'KeyR' || key === 'r' || key === 'R') { shuffleBoard(false); }
}
}
function applyLang() {
var st = save.get();
var l = (st.settings && st.settings.lang) ? st.settings.lang : bridge.getLang();
var pack = CFG.i18n[l] || CFG.i18n.ru;
t = function (key) { return pack[key] || (CFG.i18n.en && CFG.i18n.en[key]) || CFG.i18n.ru[key] || key; };
}
function init(opts) {
host = opts.host; bridge = opts.bridge; bus = opts.bus; save = opts.save; CFG = opts.config;
var stInit = save.get();
coins = stInit.coins;
themeIdx = (stInit.settings && typeof stInit.settings.theme === 'number') ? stInit.settings.theme : 0;
tileStyleIdx = (stInit.settings && typeof stInit.settings.tileStyle === 'number') ? stInit.settings.tileStyle : 0;
sessionStart = Date.now();
applyLang();
if (typeof save.verifyStreakIntegrity === 'function') {
var streakRes = save.verifyStreakIntegrity();
if (streakRes === 'frozen') {
setTimeout(function () { showToast(t('freeze_saved')); }, 600);
}
}
if (stInit.wheel && typeof stInit.wheel.pendingPrizeIdx === 'number' && stInit.wheel.pendingPrizeIdx >= 0) {
var pendingIdx = stInit.wheel.pendingPrizeIdx;
stInit.wheel.pendingPrizeIdx = -1;
save.persist(true);
setTimeout(function () { grantWheelPrizeByIdx(pendingIdx); }, 400);
}
if (bridge && typeof bridge.consumePending === 'function') {
bridge.consumePending(function (productId, tok) { grantYanProduct(productId, tok); });
}
if (bridge && typeof bridge.fetchLeaderboard === 'function') {
bridge.fetchLeaderboard('mainScore', function (entries) {
if (entries && entries.length > 0) { cloudLeaderboard = entries; dirty = true; }
});
bridge.fetchLeaderboard('duelWins', function (entriesD) {
if (entriesD && entriesD.length > 0) { cloudDuelLeaderboard = entriesD; dirty = true; }
});
}
var incomingPayload = (typeof bridge.getPayload === 'function') ? bridge.getPayload() : '';
var incomingDuel = incomingPayload ? decodeDuelCode(incomingPayload) : null;
var alreadyPlayedPayload = false;
try {
if (incomingPayload && typeof sessionStorage !== 'undefined' && sessionStorage.getItem('pap_played_payload') === incomingPayload) {
alreadyPlayedPayload = true;
}
} catch (e) {}
if (incomingDuel && !alreadyPlayedPayload) {
try {
if (typeof sessionStorage !== 'undefined') { sessionStorage.setItem('pap_played_payload', incomingPayload); }
if (typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function' && window.location && window.location.search.indexOf('payload=') !== -1) {
window.history.replaceState(null, '', window.location.pathname);
}
} catch (e) {}
trackMetrikaGoal('duel_invite_opened');
startDuelMatch(incomingDuel);
}
if (!initialized) {
initialized = true;
render.needsRender = function () { return dirty || animActive; };
host.onUpdate(function (dt) { updateHover(); update(dt); });
host.onRender(render);
host.onResize(function () { ambientDots = new Array(); dirty = true; });
host.getCanvas().addEventListener('pointerup', onPointerUp);
window.addEventListener('keydown', onKeyDown);
}
setGameplayState(screen === 'game');
dirty = true;
return Promise.resolve();
}
return {
init: init,
onPause: onPause,
isPlaying: function () { return screen === 'game' && modal === null; },
isAdBusy: function () { return adBusy; }
};
})();

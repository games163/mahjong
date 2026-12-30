/* pap-sdk.js — P-001 «Маджонг+» | Версия: 21.0 (Мультиплатформа: Яндекс Игры + Единый SDK VK Bridge для ВК/ОК/Дзен) */
'use strict';
var PAPSdk = (function () {
  var platform = 'none'; // 'yandex' | 'vk' | 'none'
  var sdk = null, player = null, lb = null, payments = null;
  var vk = null, vkParams = {};
    var VK_WORKER_URL = 'https://vk-mahjong-pay.masterok063.workers.dev';
  var vkUserName = '';
  var vkLocationHash = '';
  var KEY = 'pap_save_v1';
  var cloudSaveCache = null;
  var gameplayActive = false;
  var bannerVisible = false;
  var serverOffsetMs = 0;
  var pendingPurchases = new Array();
  var lastSubmittedScore = -1, lastScoreTime = 0, scoreRetryTimer = null;
  var lastSubmittedDuel = -1, lastDuelTime = 0, duelRetryTimer = null;
var lastLeagueKey = '', lastLeagueScore = -1, lastLeagueTime = 0, leagueRetryTimer = null;

  var SUPPORTED = new Array('ru', 'en', 'tr', 'es', 'de', 'fr', 'zh', 'hi', 'ar');
  var LANG_TO_COUNTRY = { ru: 'RU', en: 'US', tr: 'TR', es: 'ES', de: 'DE', fr: 'FR', zh: 'CN', hi: 'IN', ar: 'SA' };

  function parseQueryParams() {
    var out = {};
    try {
      var q = (typeof window !== 'undefined' && window.location && window.location.search) || '';
      if (q.charAt(0) === '?') { q = q.slice(1); }
      var pairs = q.split('&');
      for (var i = 0; i < pairs.length; i++) {
        var idx = pairs[i].indexOf('=');
        if (idx > 0) {
          var k = decodeURIComponent(pairs[i].slice(0, idx));
          var v = decodeURIComponent(pairs[i].slice(idx + 1).replace(/\+/g, ' '));
          out[k] = v;
        }
      }
    } catch (e) {}
    return out;
  }

  function isLocalDev() {
    try {
      if (window.PAP_NO_SDK) { return true; }
      var p = window.location && window.location.protocol;
      var h = window.location && window.location.hostname;
      return p === 'file:' || h === 'localhost' || h === '127.0.0.1';
    } catch (e) { return false; }
  }

  function nowMs() { return Date.now() + serverOffsetMs; }

  function normalizeLang(raw) {
    if (!raw || typeof raw !== 'string') { return ''; }
    var code = raw.toLowerCase().slice(0, 2);
    return SUPPORTED.indexOf(code) !== -1 ? code : '';
  }

  function getLang() {
    if (platform === 'yandex') {
      try {
        var l = sdk && sdk.environment && sdk.environment.i18n && sdk.environment.i18n.lang;
        var norm = normalizeLang(l);
        if (norm) { return norm; }
      } catch (e) {}
    } else if (platform === 'vk') {
      var vkL = normalizeLang(vkParams.vk_language);
      if (vkL) { return vkL; }
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.language) {
        var nav = normalizeLang(navigator.language);
        if (nav) { return nav; }
      }
    } catch (e) {}
    return 'ru';
  }

    function getPayload() {
    if (platform === 'yandex') {
      try {
        if (sdk && sdk.environment && typeof sdk.environment.payload === 'string' && sdk.environment.payload) {
          return sdk.environment.payload;
        }
      } catch (e) {}
    }

    if (vkLocationHash) {
      var vh = vkLocationHash.replace(/^#/, '');
      if (vh.indexOf('duel=') === 0) { return decodeURIComponent(vh.slice(5)); }
      if (vh.indexOf('duel_') === 0) { return decodeURIComponent(vh.slice(5)); }
      if (/^[0-9A-Za-z]{3}-?[0-9]{3}$/.test(vh)) { return vh; }
    }

    try {
      if (vkParams.custom_args) {
        var ca = String(vkParams.custom_args);
        if (ca.indexOf('duel_') === 0) { return ca.slice(5); }
        if (ca.indexOf('duel=') === 0) { return ca.slice(5); }
        if (/^[0-9A-Za-z]{3}-?[0-9]{3}$/.test(ca)) { return ca; }
      }
      if (typeof window !== 'undefined' && window.location) {
        if (window.location.hash) {
          var h = window.location.hash.replace(/^#/, '');
          if (h.indexOf('duel=') === 0) { return decodeURIComponent(h.slice(5)); }
          if (h.indexOf('payload=') === 0) { return decodeURIComponent(h.slice(8)); }
          if (/^[0-9A-Za-z]{3}-?[0-9]{3}$/.test(h)) { return h; }
        }
        if (vkParams.payload) { return vkParams.payload; }
      }
    } catch (e) {}
    return '';
  }


    function isOdnoklassnikiEnv() {
    try {
      var refStr = (typeof document !== 'undefined' && document.referrer) || '';
      var hrefStr = (typeof window !== 'undefined' && window.location && window.location.href) || '';
      var plat = String(vkParams.vk_platform || '');
      var client = String(vkParams.vk_client || '');
      return !!(
        client === 'ok' ||
        vkParams.ok_api_server ||
        vkParams.api_server ||
        vkParams.ok_session_key ||
        vkParams.logged_user_id ||
        plat.indexOf('ok') !== -1 ||
        refStr.indexOf('ok.ru') !== -1 ||
        refStr.indexOf('odnoklassniki.') !== -1 ||
        hrefStr.indexOf('ok.ru') !== -1 ||
        hrefStr.indexOf('odnoklassniki.') !== -1
      );
    } catch (e) { return false; }
  }

    function getAppUrl(payloadStr) {
    if (platform === 'yandex') {
      try {
        var appId = sdk && sdk.environment && sdk.environment.app && sdk.environment.app.id;
        var rawTld = (sdk && sdk.environment && sdk.environment.i18n && sdk.environment.i18n.tld) || 'ru';
        var tld = String(rawTld).replace(/^\.+/, '') || 'ru';
        if (appId) {
          var url = 'https://yandex.' + tld + '/games/app/' + appId;
          if (payloadStr) { url += '?payload=' + encodeURIComponent(payloadStr); }
          return url;
        }
      } catch (e) {}
    } else if (platform === 'vk') {
      var isOk = isOdnoklassnikiEnv();
      if (isOk) {
        var okUrl = 'https://ok.' + 'ru/game/512005250667';
        if (payloadStr) { okUrl += '?custom_args=duel_' + encodeURIComponent(payloadStr); }
        return okUrl;
      }
      var vkUrl = 'https://vk.' + 'com/app' + (vkParams.vk_app_id || '54999757');
      if (payloadStr) { vkUrl += '#duel=' + encodeURIComponent(payloadStr); }
      return vkUrl;
    }

    var base = (typeof window !== 'undefined' && window.location) ? window.location.href.split('#')[0].split('?')[0] : '';
    return payloadStr ? (base + '#duel=' + encodeURIComponent(payloadStr)) : base;
  }



  function calcSaveWeight(obj) {
    var ownedCnt = 0;
    if (obj.owned) {
      ownedCnt += Array.isArray(obj.owned.styles) ? obj.owned.styles.length : 0;
      ownedCnt += Array.isArray(obj.owned.themes) ? obj.owned.themes.length : 0;
      ownedCnt += Array.isArray(obj.owned.iconSets) ? obj.owned.iconSets.length : 0;
    }
    var iapWeight = (obj.vipNoAds ? 5000000 : 0) +
      (obj.starterBought ? 3000000 : 0) +
      ((obj.seasonUntilMs && obj.seasonUntilMs > Date.now()) ? 2500000 : 0);
    return (obj.maxLevel || 0) * 100000 +
      ((obj.stats && obj.stats.totalPairs) || 0) * 10 +
      ownedCnt * 5000 +
      (obj.coins || 0) +
      iapWeight;
  }

  function pickNewestSave(cloudStr, localStr) {
    if (!cloudStr) { return localStr; }
    if (!localStr) { return cloudStr; }
    try {
      var cObj = JSON.parse(cloudStr);
      var lObj = JSON.parse(localStr);
      if (!cObj || typeof cObj !== 'object') { return localStr; }
      if (!lObj || typeof lObj !== 'object') { return cloudStr; }
      var cProg = calcSaveWeight(cObj);
      var lProg = calcSaveWeight(lObj);
      if (lProg !== cProg) {
        return lProg > cProg ? localStr : cloudStr;
      }
      var cTime = cObj.lastServerMs || 0;
      var lTime = lObj.lastServerMs || 0;
      return lTime >= cTime ? localStr : cloudStr;
    } catch (e) {
      return cloudStr || localStr;
    }
  }

  function getSave() {
    var localStr = null;
    try { localStr = localStorage.getItem(KEY); } catch (e) {}
    return pickNewestSave(cloudSaveCache, localStr);
  }

  function setSave(str) {
    var isSame = (cloudSaveCache === str);
    cloudSaveCache = str;
    try { localStorage.setItem(KEY, str); } catch (e) {}
    if (isSame) { return Promise.resolve(); }

    if (platform === 'yandex' && player) {
      try { return player.setData({ save: str }).catch(function () {}); } catch (e) {}
    } else if (platform === 'vk' && vk) {
      // VK Storage имеет лимит ~4096 байт на ключ; разбиваем при необходимости на 2 чанка
      try {
        if (str.length <= 4000) {
          return vk.send('VKWebAppStorageSet', { key: KEY, value: str }).catch(function () {});
        } else if (str.length <= 8000) {
          var p1 = str.slice(0, 4000);
          var p2 = str.slice(4000);
          return Promise.all([
            vk.send('VKWebAppStorageSet', { key: KEY, value: p1 }),
            vk.send('VKWebAppStorageSet', { key: KEY + '_2', value: p2 })
          ]).catch(function () {});
        }
      } catch (e) {}
    }
    return Promise.resolve();
  }

  function setStats(obj) {
    if (platform === 'yandex' && player) {
      try { return player.setStats(obj); } catch (e) {}
    }
    return null;
  }

   function postVkScore(boardName, val) {
    if (!VK_WORKER_URL || typeof fetch !== 'function') { return; }
    var launchStr = (typeof window !== 'undefined' && window.location && window.location.search) || '';
    if (!launchStr) { return; }
    var cCode = LANG_TO_COUNTRY[getLang()] || 'RU';
    fetch(VK_WORKER_URL + '/lb/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        launch: launchStr,
        board: boardName,
        score: val,
        name: vkUserName,
        country: cCode
      })
    }).catch(function () {});
  }

  function submitScore(score) {
    var s = Math.floor(score);
    if (s <= lastSubmittedScore) { return; }
    var now = Date.now();
    var wait = 2000 - (now - lastScoreTime);
    if (wait > 0) {
      if (scoreRetryTimer) { clearTimeout(scoreRetryTimer); }
      scoreRetryTimer = setTimeout(function () { scoreRetryTimer = null; submitScore(s); }, wait + 50);
      return;
    }
    lastSubmittedScore = s;
    lastScoreTime = now;
    if (platform === 'yandex' && lb && typeof lb.setScore === 'function') {
      try { lb.setScore('mainScore', s).catch(function () {}); } catch (e) {}
    } else if (platform === 'vk') {
      postVkScore('mainScore', s);
    }
  }

  function submitDuelWins(wins) {
    var w = Math.floor(wins);
    if (w <= lastSubmittedDuel) { return; }
    var now = Date.now();
    var wait = 2000 - (now - lastDuelTime);
    if (wait > 0) {
      if (duelRetryTimer) { clearTimeout(duelRetryTimer); }
      duelRetryTimer = setTimeout(function () { duelRetryTimer = null; submitDuelWins(w); }, wait + 50);
      return;
    }
    lastSubmittedDuel = w;
    lastDuelTime = now;
    if (platform === 'yandex' && lb && typeof lb.setScore === 'function') {
      try { lb.setScore('duelWins', w).catch(function () {}); } catch (e) {}
    } else if (platform === 'vk') {
      postVkScore('duelWins', w);
    }
  }
function submitLeagueScore(boardKey, score) {
  var s = Math.floor(score);
  if (!boardKey || (boardKey === lastLeagueKey && s <= lastLeagueScore)) { return; }
  var now = Date.now();
  var wait = 2000 - (now - lastLeagueTime);
  if (wait > 0) {
    if (leagueRetryTimer) { clearTimeout(leagueRetryTimer); }
    leagueRetryTimer = setTimeout(function () { leagueRetryTimer = null; submitLeagueScore(boardKey, s); }, wait + 50);
    return;
  }
  lastLeagueKey = boardKey;
  lastLeagueScore = s;
  lastLeagueTime = now;
  if (platform === 'vk') {
    postVkScore(boardKey, s);
  }
}

  function fetchLeaderboard(boardName, cb) {
    if (typeof boardName === 'function') { cb = boardName; boardName = 'mainScore'; }
    var targetBoard = boardName || 'mainScore';
    if (platform === 'yandex' && lb && typeof lb.getEntries === 'function') {
      try {
        lb.getEntries(targetBoard, { quantityTop: 10, includeUser: true })
          .then(function (res) {
            if (!res || !res.entries) { cb(null); return; }
            var out = new Array();
            for (var i = 0; i < res.entries.length; i++) {
              var e = res.entries[i];
              var pLang = normalizeLang(e.player && e.player.lang) || getLang();
              out.push({
                rank: e.rank,
                name: (e.player && e.player.publicName) || '',
                score: e.score,
                lang: pLang,
                country: LANG_TO_COUNTRY[pLang] || 'RU',
                me: res.userRank === e.rank
              });
            }
            cb(out);
          })
          .catch(function () { cb(null); });
        return;
      } catch (e) {}
        } else if (platform === 'vk' && VK_WORKER_URL && typeof fetch === 'function') {
      var rawId = String(vkParams.vk_user_id || vkParams.logged_user_id || '');
      var isOkEnv = isOdnoklassnikiEnv();
      var myPrefixedUid = rawId ? ((isOkEnv ? 'ok_' : 'vk_') + rawId) : '';

      fetch(VK_WORKER_URL + '/lb/top?board=' + encodeURIComponent(targetBoard))
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !Array.isArray(data.entries)) { cb(null); return; }
          var outVk = new Array();
          for (var j = 0; j < data.entries.length; j++) {
            var it = data.entries[j];
            var entryUid = String(it.uid || '');
            outVk.push({
              rank: j + 1,
              name: it.name || '',
              score: it.score || 0,
              country: it.country || 'RU',
              me: myPrefixedUid && (entryUid === myPrefixedUid || entryUid === rawId)
            });
          }

          cb(outVk);
        })
        .catch(function () { cb(null); });
      return;
    }
    cb(null);
  }

  function resumeSfxSafe() {
    try {
      if (typeof window !== 'undefined' && window.PAP_SFX && typeof window.PAP_SFX.resume === 'function') {
        window.PAP_SFX.resume();
      }
    } catch (e) {}
  }

  function consumePending(cb) {
    if (platform !== 'yandex' || !payments || pendingPurchases.length === 0) { return; }
    var list = pendingPurchases.slice();
    pendingPurchases = new Array();
    for (var i = 0; i < list.length; i++) {
      (function (item) {
        if (item && item.productID) {
          if (typeof cb === 'function') { cb(item.productID, item.purchaseToken || ''); }
setTimeout(function () {
if (item.purchaseToken && typeof payments.consumePurchase === 'function') {
payments.consumePurchase(item.purchaseToken).catch(function () {});
}
}, 300);
}
})(list[i]);
}
}
function executeYandexPurchase(payInst, productId, cb) {
gameplayStop();
payInst.purchase({ id: productId })
.then(function (p) {
resumeSfxSafe();
var tok = (p && p.purchaseToken) || '';
cb(true, tok);
setTimeout(function () {
if (tok && typeof payInst.consumePurchase === 'function') {
payInst.consumePurchase(tok).catch(function () {});
}
}, 300);
})
.catch(function () {
if (typeof payInst.getPurchases === 'function') {
payInst.getPurchases().then(function (purchases) {
var found = false;
var token = '';
if (Array.isArray(purchases)) {
for (var i = 0; i < purchases.length; i++) {
if (purchases[i] && purchases[i].productID === productId) {
found = true;
token = purchases[i].purchaseToken || '';
break;
}
}
}
resumeSfxSafe();
cb(found, token);
if (found && token && typeof payInst.consumePurchase === 'function') {
setTimeout(function () { payInst.consumePurchase(token).catch(function () {}); }, 300);
}
}).catch(function () { resumeSfxSafe(); cb(false, ''); });
} else {
resumeSfxSafe();
cb(false, '');
}
});
}
function purchase(productId, cb) {
if (platform === 'yandex') {
if (payments && typeof payments.purchase === 'function') {
executeYandexPurchase(payments, productId, cb);
return;
}
if (sdk && typeof sdk.getPayments === 'function') {
sdk.getPayments({ signed: true }).then(function (pay) {
payments = pay;
executeYandexPurchase(payments, productId, cb);
}).catch(function () { cb(isLocalDev(), ''); });
return;
}
} else if (platform === 'vk' && vk) {
gameplayStop();
vk.send('VKWebAppShowOrderBox', { type: 'item', item: productId })
.then(function (data) {
resumeSfxSafe();
var ok = !!(data && data.success);
var tok = (data && data.order_id) ? String(data.order_id) : ('vk_' + Date.now());
cb(ok, ok ? tok : '');
})
.catch(function () {
resumeSfxSafe();
cb(false, '');
});
return;
}
cb(isLocalDev(), '');
}
function loadingReady() {
try {
if (platform === 'yandex' && sdk && sdk.features && sdk.features.LoadingAPI) {
sdk.features.LoadingAPI.ready();
}
} catch (e) {}
}
function gameplayStart() {
resumeSfxSafe();
if (gameplayActive) { return; }
gameplayActive = true;
try {
if (platform === 'yandex' && sdk && sdk.features && sdk.features.GameplayAPI) {
sdk.features.GameplayAPI.start();
}
} catch (e) {}
}
function gameplayStop() {
try {
if (typeof window !== 'undefined' && window.PAP_SFX && typeof window.PAP_SFX.suspend === 'function') {
window.PAP_SFX.suspend();
}
} catch (e) {}
if (!gameplayActive) { return; }
gameplayActive = false;
try {
if (platform === 'yandex' && sdk && sdk.features && sdk.features.GameplayAPI) {
sdk.features.GameplayAPI.stop();
}
} catch (e) {}
}
function showBanner() {
if (bannerVisible) { return; }
try {
if (platform === 'yandex' && sdk && sdk.adv && typeof sdk.adv.showBannerAdv === 'function') {
sdk.adv.showBannerAdv();
bannerVisible = true;
} else if (platform === 'vk' && vk) {
vk.send('VKWebAppShowBannerAd', { banner_location: 'bottom' })
.then(function (res) { if (res && res.result) { bannerVisible = true; } })
.catch(function () {});
}
} catch (e) {}
}
function hideBanner() {
if (!bannerVisible) { return; }
try {
if (platform === 'yandex' && sdk && sdk.adv && typeof sdk.adv.hideBannerAdv === 'function') {
sdk.adv.hideBannerAdv();
bannerVisible = false;
} else if (platform === 'vk' && vk) {
vk.send('VKWebAppHideBannerAd')
.then(function () { bannerVisible = false; })
.catch(function () { bannerVisible = false; });
}
} catch (e) {}
}
function promptShortcut(cb) {
try {
if (platform === 'yandex' && sdk && sdk.shortcut && typeof sdk.shortcut.canShowPrompt === 'function') {
sdk.shortcut.canShowPrompt().then(function (res) {
if (res && res.canShow) {
sdk.shortcut.showPrompt().then(function (r) {
if (cb) { cb(r && r.outcome === 'accepted'); }
}).catch(function () { if (cb) { cb(false); } });
} else if (cb) { cb(false); }
}).catch(function () { if (cb) { cb(false); } });
return;
} else if (platform === 'vk' && vk) {
vk.send('VKWebAppAddToFavorites')
.then(function (r) { if (cb) { cb(!!(r && r.result)); } })
.catch(function () { if (cb) { cb(false); } });
return;
}
} catch (e) {}
if (cb) { cb(false); }
}
function requestReview(cb) {
try {
if (platform === 'yandex' && sdk && sdk.feedback && typeof sdk.feedback.canReview === 'function') {
sdk.feedback.canReview().then(function (res) {
if (res && res.value) {
sdk.feedback.requestReview().then(function (r) {
if (cb) { cb(!!(r && r.feedbackSent)); }
}).catch(function () { if (cb) { cb(false); } });
} else if (cb) { cb(false); }
}).catch(function () { if (cb) { cb(false); } });
return;
} else if (platform === 'vk' && vk) {
vk.send('VKWebAppRecommend')
.then(function (r) { if (cb) { cb(!!(r && r.result)); } })
.catch(function () { if (cb) { cb(false); } });
return;
}
} catch (e) {}
if (cb) { cb(false); }
}
   function showShareDialog(linkUrl, cb) {
    if (platform === 'vk' && vk) {
      var targetUrl = linkUrl || getAppUrl('');
      if (isOdnoklassnikiEnv()) {
        vk.send('VKWebAppShowWallPostBox', {
          message: 'Маджонг+ — сыграй со мной! ' + targetUrl,
          attachments: targetUrl
        })
          .then(function (r) {
            var shared = !!(r && (r.post_id || r.result));
            if (cb) { cb(shared); }
          })
          .catch(function () {
            vk.send('VKWebAppShare', { link: 'https://ok.' + 'ru/game/512005250667' })
              .then(function (r2) { if (cb) { cb(!!(r2 && r2.result)); } })
              .catch(function () { if (cb) { cb(false); } });
          });
        return true;
      }
      vk.send('VKWebAppShare', { link: targetUrl })
        .then(function (r) {
          var shared = !!(r && (r.result || r.type === 'message' || r.type === 'post' || r.type === 'story'));
          if (cb) { cb(shared); }
        })
        .catch(function () { if (cb) { cb(false); } });
      return true;
    }
    if (cb) { cb(false); }
    return false;
  }


function showRewarded(cb) {
if (platform === 'yandex') {
if (!sdk || !sdk.adv || !sdk.adv.showRewardedVideo) { return false; }
var rewarded = false;
var closed = false;
gameplayStop();
try {
sdk.adv.showRewardedVideo({
callbacks: {
onOpen: function () {},
onRewarded: function () { rewarded = true; },
onClose: function () { if (!closed) { closed = true; resumeSfxSafe(); cb(rewarded); } },
onError: function () { if (!closed) { closed = true; resumeSfxSafe(); cb(false); } }
}
});
return true;
} catch (e) {
resumeSfxSafe();
return false;
}
} else if (platform === 'vk' && vk) {
gameplayStop();
try {
vk.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
.then(function (data) {
resumeSfxSafe();
cb(!!(data && data.result));
})
.catch(function () {
resumeSfxSafe();
cb(false);
});
return true;
} catch (e) {
resumeSfxSafe();
return false;
}
}
return false;
}
function showFullscreen(onDone) {
var done = false;
var finish = function () {
if (done) { return; }
done = true;
resumeSfxSafe();
if (typeof onDone === 'function') { onDone(); }
};
if (platform === 'yandex') {
if (!sdk || !sdk.adv || !sdk.adv.showFullscreenAdv) { finish(); return; }
gameplayStop();
try {
sdk.adv.showFullscreenAdv({ callbacks: { onClose: finish, onError: finish } });
} catch (e) { finish(); }
} else if (platform === 'vk' && vk) {
gameplayStop();
try {
vk.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
.then(finish)
.catch(finish);
} catch (e) { finish(); }
} else {
finish();
}
}
function api() {
return {
getPlatform: function () { return platform; },
nowMs: nowMs, getLang: getLang, getPayload: getPayload, getAppUrl: getAppUrl,
getSave: getSave, setSave: setSave, setStats: setStats,
submitScore: submitScore, submitDuelWins: submitDuelWins, submitLeagueScore: submitLeagueScore, fetchLeaderboard: fetchLeaderboard,
purchase: purchase, consumePending: consumePending,
loadingReady: loadingReady, gameplayStart: gameplayStart, gameplayStop: gameplayStop,
showBanner: showBanner, hideBanner: hideBanner,
promptShortcut: promptShortcut, requestReview: requestReview, showShareDialog: showShareDialog,
showRewarded: showRewarded, showFullscreen: showFullscreen
};
}
function initYandex() {
platform = 'yandex';
return window.YaGames.init().then(function (inst) {
sdk = inst;
try {
if (typeof sdk.serverTime === 'function') {
var st = sdk.serverTime();
if (typeof st === 'number' && st > 0) {
if (st < 1e12) { st *= 1000; }
if (st > 1700000000000) { serverOffsetMs = st - Date.now(); }
}
}
} catch (e) {}
var p1 = Promise.resolve(), p3 = Promise.resolve();
try {
p1 = sdk.getPlayer({ scopes: false }).then(function (p) {
player = p;
return player.getData(new Array('save')).then(function (data) {
if (data && typeof data.save === 'string') { cloudSaveCache = data.save; }
}).catch(function () {});
}).catch(function () {});
} catch (e) {}
try {
if (sdk.leaderboards) { lb = sdk.leaderboards; }
} catch (e) {}
try {
if (typeof sdk.getPayments === 'function') {
p3 = sdk.getPayments({ signed: true }).then(function (pay) {
payments = pay;
if (typeof payments.getPurchases === 'function') {
return payments.getPurchases().then(function (list) {
if (Array.isArray(list)) { pendingPurchases = list; }
}).catch(function () {});
}
}).catch(function () {});
}
} catch (e) {}
return Promise.all(new Array(p1, p3)).then(function () { return api(); });
}).catch(function () { return api(); });
}
    function resolveVkBridge() {
    var b = window.vkBridge || (window.vk && window.vk.Bridge);
    if (b && typeof b.send !== 'function' && b.default && typeof b.default.send === 'function') {
      b = b.default;
    }
    return (b && typeof b.send === 'function') ? b : null;
  }

  function initVK() {
    platform = 'vk';
    vk = resolveVkBridge();
    if (!vk) { return Promise.resolve(api()); }
    vkParams = parseQueryParams();
    try {
      if (typeof vk.subscribe === 'function') {
        vk.subscribe(function (e) {
          if (e && e.detail && e.detail.type === 'VKWebAppLocationChanged' && e.detail.data && e.detail.data.location) {
            vkLocationHash = String(e.detail.data.location);
          }
        });
      }
    } catch (e) {}
    return vk.send('VKWebAppInit')
      .then(function () {
        try { vk.send('VKWebAppCheckNativeAds', { ad_format: 'reward' }).catch(function () {}); } catch (e) {}
        try { vk.send('VKWebAppCheckNativeAds', { ad_format: 'interstitial' }).catch(function () {}); } catch (e) {}
        var pInfo = vk.send('VKWebAppGetUserInfo').then(function (u) {
          if (u && u.first_name) {
            vkUserName = u.first_name + (u.last_name ? (' ' + u.last_name.charAt(0) + '.') : '');
          }
        }).catch(function () {});
        var pHash = vk.send('VKWebAppGetLaunchParams').then(function (lp) {
          if (lp && typeof lp === 'object') {
            for (var k in lp) {
              if (Object.prototype.hasOwnProperty.call(lp, k) && lp[k] !== undefined && lp[k] !== null) {
                vkParams[k] = String(lp[k]);
              }
            }
            if (lp.vk_ref && String(lp.vk_ref).indexOf('duel_') === 0) {
              vkLocationHash = String(lp.vk_ref).slice(5);
            }
          }
        }).catch(function () {});

        var pStore = vk.send('VKWebAppStorageGet', { keys: [KEY, KEY + '_2'] }).then(function (res) {
          if (res && Array.isArray(res.keys)) {
            var part1 = '', part2 = '';
            for (var i = 0; i < res.keys.length; i++) {
              if (res.keys[i].key === KEY) { part1 = res.keys[i].value || ''; }
              if (res.keys[i].key === KEY + '_2') { part2 = res.keys[i].value || ''; }
            }
            if (part1) { cloudSaveCache = part1 + part2; }
          }
        }).catch(function () {});
        return Promise.all([pInfo, pHash, pStore]);
      })
      .then(function () { return api(); })
      .catch(function () { return api(); });
  }

  function init() {
    if (typeof window === 'undefined') { return Promise.resolve(api()); }
    if (window.YaGames) { return initYandex(); }
    if (resolveVkBridge()) { return initVK(); }
    return Promise.resolve(api());
  }

return { init: init };
})();

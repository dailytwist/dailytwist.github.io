/* DailyTwist: the games talk to this small helper for saves, sound and pauses. No ads, no tracking: progress stays in the player's own browser. */
(function () {
  var L = {}, em = { on: function (e, f) { (L[e] = L[e] || []).push(f); }, off: function (e, f) { L[e] = (L[e] || []).filter(function (x) { return x !== f; }); } };
  var emit = function (e, v) { (L[e] || []).slice().forEach(function (f) { try { f(v); } catch (x) {} }); };
  var slug = (location.pathname.match(/\/play\/([^/]+)/) || [])[1] || 'game', P = 'dt_' + slug + '_';
  var get1 = function (k) { try { return localStorage.getItem(P + k); } catch (e) { return null; } };
  var set1 = function (k, v) { try { localStorage.setItem(P + k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} };
  var touch = matchMedia('(pointer: coarse)').matches, lang = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1] || 'en';
  var no = function () { return Promise.reject(new Error('not available')); }, yes = function () { return Promise.resolve(); };
  var b = window.bridge = {
    version: 'site', isInitialized: false,
    initialize: function () { b.isInitialized = true; return Promise.resolve(); },
    setGameLoadingProgress: function (p) { try { parent.postMessage({ dt: 'progress', v: p }, location.origin); } catch (e) {} },
    EVENT_NAME: { INTERSTITIAL_STATE_CHANGED: 'interstitial_state_changed', REWARDED_STATE_CHANGED: 'rewarded_state_changed', BANNER_STATE_CHANGED: 'banner_state_changed', VISIBILITY_STATE_CHANGED: 'visibility_state_changed', AUDIO_STATE_CHANGED: 'audio_state_changed', PAUSE_STATE_CHANGED: 'pause_state_changed' },
    PLATFORM_MESSAGE: { GAME_READY: 'game_ready', IN_GAME_LOADING_STARTED: 'in_game_loading_started', IN_GAME_LOADING_STOPPED: 'in_game_loading_stopped', GAMEPLAY_STARTED: 'gameplay_started', GAMEPLAY_STOPPED: 'gameplay_stopped', PLAYER_GOT_ACHIEVEMENT: 'player_got_achievement', LEVEL_STARTED: 'level_started', LEVEL_COMPLETED: 'level_completed', LEVEL_FAILED: 'level_failed' },
    STORAGE_TYPE: { LOCAL_STORAGE: 'local_storage', PLATFORM_INTERNAL: 'platform_internal' },
    platform: Object.assign({ id: 'site', language: lang, payload: null, tld: null, isAudioEnabled: true, isPaused: false, sendMessage: function (m) { try { parent.postMessage({ dt: String(m) }, location.origin); } catch (e) {} return Promise.resolve(); }, sendCustomMessage: yes, getServerTime: function () { return Promise.resolve(Date.now()); } }, em),
    device: { type: touch ? 'mobile' : 'desktop' },
    game: Object.assign({ visibilityState: 'visible' }, em),
    player: { isAuthorizationSupported: false, isAuthorized: false, id: null, name: null, photos: [], authorize: no },
    storage: { defaultType: 'local_storage', isSupported: function () { return true; }, isAvailable: function () { return true; },
      get: function (k) { return Promise.resolve(Array.isArray(k) ? k.map(get1) : get1(k)); },
      set: function (k, v) { if (Array.isArray(k)) k.forEach(function (x, i) { set1(x, v[i]); }); else if (k && typeof k === 'object') Object.keys(k).forEach(function (x) { set1(x, k[x]); }); else set1(k, v); return Promise.resolve(); },
      delete: function (k) { [].concat(k).forEach(function (x) { try { localStorage.removeItem(P + x); } catch (e) {} }); return Promise.resolve(); } },
    advertisement: Object.assign({ isInterstitialSupported: false, isRewardedSupported: false, isBannerSupported: false, interstitialState: 'closed', rewardedState: 'closed', minimumDelayBetweenInterstitial: 60, setMinimumDelayBetweenInterstitial: function () {}, showInterstitial: function () {}, showRewarded: function () { setTimeout(function () { emit('rewarded_state_changed', 'failed'); }, 0); }, showBanner: function () {}, hideBanner: function () {}, checkAdBlock: function () { return Promise.resolve(false); } }, em),
    social: { isShareSupported: false, isJoinCommunitySupported: false, isInviteFriendsSupported: false, isCreatePostSupported: false, isAddToFavoritesSupported: false, isAddToHomeScreenSupported: false, isRateSupported: false, isExternalLinksAllowed: false, share: no, rate: no },
    leaderboards: { type: 'not_available', setScore: no, getEntries: no, showNativePopup: no },
    payments: { isSupported: false, getCatalog: function () { return Promise.resolve([]); }, getPurchases: function () { return Promise.resolve([]); }, purchase: no, consumePurchase: no },
    achievements: { isSupported: false }, remoteConfig: { isSupported: false, get: no },
    analytics: { send: function () { return Promise.resolve(); } }
  };
  window.playgamaBridge = b;
  document.addEventListener('visibilitychange', function () { b.game.visibilityState = document.hidden ? 'hidden' : 'visible'; emit('visibility_state_changed', b.game.visibilityState); });
  addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.dt === 'pause') { b.platform.isPaused = !!e.data.v; emit('pause_state_changed', !!e.data.v); } });
})();

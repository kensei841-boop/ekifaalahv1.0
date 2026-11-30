/**
 * api.js — Klien REST API GAS-PRO-API + Optimasi GAS-Scale-Turbo
 * - POST wajib menggunakan Content-Type: text/plain;charset=utf-8 (anti-CORS preflight)
 * - Deduplikasi permintaan in-flight + writeEpoch
 * - SWR cache (RAM + localStorage) untuk perpindahan menu 0ms
 * - Background drain antrean notifikasi (res.nq > 0)
 */
(function (global) {
  const SESSION_KEY = 'ekifaalah_session_v1';
  const BOOT_CACHE_KEY = 'ekifaalah_boot_swr_v1';

  const _inflight = {};
  let _writeEpoch = 0;
  let _batchTimer = null;
  let _batchQueue = [];

  function getGasUrl() {
    return (global.KIFAALAH_CONFIG && global.KIFAALAH_CONFIG.GAS_URL) || '';
  }

  function isGasConfigured() {
    const u = getGasUrl();
    return Boolean(u && u.indexOf('YOUR_DEPLOYMENT_ID') === -1 && u.indexOf('script.google.com') > -1);
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !s.token || (s.user && s.user.exp && s.user.exp < Date.now())) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch (e) {
      return null;
    }
  }

  function setSession(sessionData) {
    if (!sessionData) {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(BOOT_CACHE_KEY);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
  }

  function getBootCache() {
    try {
      const raw = localStorage.getItem(BOOT_CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setBootCache(data) {
    try {
      localStorage.setItem(BOOT_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data }));
    } catch (e) {}
  }

  async function rawPost(action, data, customToken) {
    const url = getGasUrl();
    if (!isGasConfigured()) {
      throw new Error('GAS_URL belum dikonfigurasi dalam js/config.js.');
    }
    const sess = getSession();
    const token = customToken !== undefined ? customToken : (sess ? sess.token : '');

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // WAJIB text/plain untuk elak CORS OPTIONS
      body: JSON.stringify({ action: action, token: token, data: data || {} })
    });

    const json = await res.json();

    // Jalankan drain antrean notifikasi secara senyap di latar belakang jika ada antrean baharu
    if (json && json.nq > 0 && token) {
      setTimeout(function () {
        rawPost('notif.drain', {}, token).catch(function () {});
      }, 150);
    }

    if (json && json.code === 'AUTH_REQUIRED') {
      setSession(null);
      if (global.KifaalahApp && typeof global.KifaalahApp.onAuthExpired === 'function') {
        global.KifaalahApp.onAuthExpired();
      }
    }

    return json;
  }

  function isReadAction(action) {
    return /^(boot|auth\.config|public\.formConfig|secrets\.status|crm\.list|get|list|fetch|read)/i.test(action);
  }

  async function call(action, data) {
    if (!isReadAction(action)) {
      _writeEpoch++;
      return rawPost(action, data);
    }
    const key = _writeEpoch + '|' + action + '|' + JSON.stringify(data || {});
    if (_inflight[key]) return _inflight[key];

    const p = rawPost(action, data);
    _inflight[key] = p;
    p.then(
      function () { delete _inflight[key]; },
      function () { delete _inflight[key]; }
    );
    return p;
  }

  // Batcher automatik untuk panggilan baca serentak
  function batchCall(action, data) {
    return new Promise(function (resolve, reject) {
      _batchQueue.push({ action: action, data: data || {}, resolve: resolve, reject: reject });
      if (!_batchTimer) {
        _batchTimer = setTimeout(async function () {
          const items = _batchQueue.splice(0, _batchQueue.length);
          _batchTimer = null;
          if (items.length === 1) {
            call(items[0].action, items[0].data).then(items[0].resolve, items[0].reject);
            return;
          }
          try {
            const res = await rawPost('batch', {
              calls: items.map(function (it) { return { action: it.action, data: it.data }; })
            });
            if (!res.success) {
              items.forEach(function (it) { it.reject(new Error(res.message)); });
              return;
            }
            items.forEach(function (it, idx) {
              it.resolve(res.data[idx]);
            });
          } catch (err) {
            items.forEach(function (it) { it.reject(err); });
          }
        }, 0);
      }
    });
  }

  global.KifaalahAPI = {
    getGasUrl: getGasUrl,
    isGasConfigured: isGasConfigured,
    getSession: getSession,
    setSession: setSession,
    getBootCache: getBootCache,
    setBootCache: setBootCache,
    call: call,
    batchCall: batchCall
  };
})(window);

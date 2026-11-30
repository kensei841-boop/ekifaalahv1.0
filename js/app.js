/**
 * app.js — Pengawal Utama SPA E-Kifaalah
 * - Penghalaan automatik: Borang Awam (?qr=...) vs Login vs Portal Admin/PIC
 * - Simpanan state SWR untuk klik menu 0ms tanpa delay
 * - Pengurusan tema Light/Dark, Google Identity Services & Adaptive Polling
 */
(function (global) {
  const U = global.KifaalahUtils;

  const state = {
    mode: 'loading', // 'public-form' | 'login' | 'portal'
    route: 'dashboard',
    picOrgId: '',
    sidebarOpen: false,
    authConfig: {},
    loginError: '',
    loginLoading: false,
    boot: null,
    secretsStatus: null,
    pollTimer: null
  };

  const THEME_STORAGE_KEY = 'ekifaalah_theme_mode';

  function applyTheme(settings) {
    const savedMode = localStorage.getItem(THEME_STORAGE_KEY);
    const mode = savedMode || (settings && settings.DEFAULT_MODE) || 'light';
    document.documentElement.setAttribute('data-theme', mode === 'dark' ? 'dark' : 'light');
    if (settings && settings.THEME_PRIMARY) {
      document.documentElement.style.setProperty('--primary', settings.THEME_PRIMARY);
    }
    if (settings && settings.THEME_SECONDARY) {
      document.documentElement.style.setProperty('--secondary', settings.THEME_SECONDARY);
    }
  }

  function toggleDarkMode() {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    document.documentElement.setAttribute('data-theme', next);
    render();
  }

  function toast(message, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const t = type || 'info';
    const icon = t === 'success' ? 'check_circle' : (t === 'error' ? 'error' : (t === 'warning' ? 'warning' : 'info'));
    const el = document.createElement('div');
    el.className = 'toast toast-' + t;
    el.innerHTML = `<span class="ms-icon" style="font-size:19px;">${icon}</span><div style="flex:1;">${U.escapeHtml(message)}</div>`;
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4200);
  }

  function openModal(title, bodyHtml) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="backdrop" id="modal-backdrop">
        <div class="modal-box" role="dialog" aria-modal="true">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
            <h2 style="margin:0;font-size:18px;font-weight:700;">${U.escapeHtml(title)}</h2>
            <button type="button" class="icon-btn" onclick="KifaalahApp.closeModal()"><span class="ms-icon">close</span></button>
          </div>
          <div>${bodyHtml}</div>
        </div>
      </div>
    `;
    document.getElementById('modal-backdrop').onclick = function (e) {
      if (e.target.id === 'modal-backdrop') closeModal();
    };
  }

  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  }

  function copyText(txt) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(function () {
        toast('Pautan berjaya disalin.', 'success');
      });
    } else {
      toast('Salin manual: ' + txt, 'info');
    }
  }

  // ============================================
  // GOOGLE OAUTH 2.0 (GIS) INITIALIZATION
  // ============================================
  function mountGoogleSignInButton() {
    const mount = document.getElementById('g_id_signin_mount');
    if (!mount || !state.authConfig.googleClientId) return;
    if (typeof google === 'undefined' || !google.accounts || !google.accounts.id) {
      setTimeout(mountGoogleSignInButton, 250);
      return;
    }
    google.accounts.id.initialize({
      client_id: state.authConfig.googleClientId,
      callback: handleGoogleCredentialResponse
    });
    mount.innerHTML = '';
    google.accounts.id.renderButton(mount, {
      theme: 'outline',
      size: 'large',
      type: 'standard',
      text: 'signin_with',
      shape: 'rectangular',
      width: 340
    });
  }

  async function handleGoogleCredentialResponse(response) {
    if (!response || !response.credential) return;
    state.loginLoading = true;
    state.loginError = '';
    render();
    try {
      const res = await KifaalahAPI.call('auth.google', { idToken: response.credential });
      if (!res.success) {
        state.loginError = res.message || 'Log masuk Google gagal.';
        state.loginLoading = false;
        render();
        return;
      }
      KifaalahAPI.setSession(res.data);
      state.loginLoading = false;
      afterLogin();
    } catch (err) {
      state.loginError = err.message;
      state.loginLoading = false;
      render();
    }
  }

  // ============================================
  // PORTAL SHELL & MENU NAVIGATION (0ms INSTANT)
  // ============================================
  function getNavItems(role) {
    if (role === 'PIC') {
      return [
        { id: 'dashboard', label: 'Dashboard Organisasi', icon: 'dashboard' },
        { id: 'records', label: 'Rekod Pekerja', icon: 'badge' },
        { id: 'qr-periods', label: 'Kod QR Organisasi', icon: 'qr_code_2' }
      ];
    }
    const items = [
      { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
      { id: 'organizations', label: 'Organisasi', icon: 'corporate_fare' },
      { id: 'access', label: 'PIC & Akses', icon: 'admin_panel_settings' },
      { id: 'records', label: 'Rekod Pekerja', icon: 'badge' },
      { id: 'qr-periods', label: 'QR & Tempoh', icon: 'qr_code_2' },
      { id: 'crm', label: 'WA & CRM', icon: 'forum' }
    ];
    if (role === 'Super Admin') {
      items.push({ id: 'branding', label: 'Penjenamaan & Audit', icon: 'palette' });
    }
    return items;
  }

  function renderPortalShell() {
    const boot = state.boot;
    if (!boot) {
      return `
        <div class="app-shell">
          <aside class="sidebar"><div class="skeleton" style="height:100%;"></div></aside>
          <div class="main-area"><div class="page-content"><div class="skeleton" style="height:140px;"></div><div class="skeleton" style="height:260px;"></div></div></div>
        </div>
      `;
    }

    const user = boot.user || {};
    const settings = boot.settings || {};
    const period = boot.period || {};
    const navItems = getNavItems(user.role);
    const initials = (user.name || user.email || 'U').split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();

    let bodyHtml = '';
    if (state.route === 'dashboard') {
      bodyHtml = user.role === 'PIC'
        ? KifaalahDashboardViews.renderPicDashboard(boot, state.picOrgId)
        : KifaalahDashboardViews.renderSuperAdminDashboard(boot);
    } else if (state.route === 'records') {
      bodyHtml = KifaalahAdminViews.renderRecordsView(boot);
    } else if (state.route === 'organizations') {
      bodyHtml = KifaalahAdminViews.renderOrganizationsView(boot);
    } else if (state.route === 'access') {
      bodyHtml = KifaalahAdminViews.renderAccessView(boot);
    } else if (state.route === 'qr-periods') {
      bodyHtml = KifaalahAdminViews.renderQrPeriodsView(boot);
    } else if (state.route === 'crm') {
      bodyHtml = KifaalahCrmViews.renderCrmView();
    } else if (state.route === 'branding') {
      bodyHtml = KifaalahAdminViews.renderBrandingAuditView(boot, state.secretsStatus);
    }

    return `
      <div class="app-shell">
        ${state.sidebarOpen ? `<div class="backdrop" style="z-index:55;" onclick="KifaalahApp.toggleSidebar(false)"></div>` : ''}
        <aside class="sidebar ${state.sidebarOpen ? 'open' : ''}">
          <div>
            <div class="sidebar-brand">
              <div class="brand-mark">
                ${settings.MASTER_LOGO_URL ? `<img src="${U.escapeHtml(settings.MASTER_LOGO_URL)}" alt="Kifaalah" />` : `<span class="ms-icon fill">shield_person</span>`}
              </div>
              <div class="brand-text-wrap">
                <div class="brand-title">E-Kifaalah Portal</div>
                <div class="brand-sub">${U.escapeHtml(settings.NAMA_INSTITUSI || 'Kifaalah Sdn. Bhd.')}</div>
              </div>
            </div>
            <nav class="sidebar-nav">
              ${navItems.map(function (item) {
                return `
                  <button type="button" class="nav-item ${state.route === item.id ? 'active' : ''}" onclick="KifaalahApp.navigate('${item.id}')">
                    <span class="ms-icon">${item.icon}</span>
                    <span>${U.escapeHtml(item.label)}</span>
                  </button>
                `;
              }).join('')}
            </nav>
          </div>

          <div class="sidebar-footer">
            <div class="period-mini-card">
              <div class="period-mini-label">Tetingkap Penyerahan</div>
              <div class="period-mini-status">
                <span class="status-dot dot-${U.escapeHtml(period.status || 'closed')}"></span>
                <span>${U.escapeHtml((period.status || 'closed').toUpperCase())} • MYT</span>
              </div>
            </div>
            <button type="button" class="btn-signout" onclick="KifaalahApp.logout()">
              <span class="ms-icon">logout</span> Log Keluar
            </button>
          </div>
        </aside>

        <div class="main-area">
          <header class="topbar">
            <div class="topbar-left">
              <button type="button" class="mobile-menu-btn" onclick="KifaalahApp.toggleSidebar(true)" aria-label="Menu">
                <span class="ms-icon">menu</span>
              </button>
              <div class="global-search">
                <span class="ms-icon">search</span>
                <input id="global-search-inp" type="text" placeholder="Cari pekerja, organisasi, atau No KP..." value="${U.escapeHtml(KifaalahAdminViews.filterState.search)}" />
              </div>
            </div>

            <div class="topbar-right">
              <button type="button" class="icon-btn" onclick="KifaalahApp.toggleDarkMode()" title="Tukar Light / Dark Mode">
                <span class="ms-icon">${document.documentElement.getAttribute('data-theme') === 'dark' ? 'light_mode' : 'dark_mode'}</span>
              </button>
              <button type="button" class="icon-btn" onclick="KifaalahApp.refreshBoot(true)" title="Segar Semula Data">
                <span class="ms-icon">refresh</span>
              </button>
              <div class="user-pill">
                <div class="user-avatar">${U.escapeHtml(initials)}</div>
                <div class="user-meta">
                  <span class="user-name">${U.escapeHtml(user.name || user.email)}</span>
                  <span class="user-role">${U.escapeHtml(user.role)}</span>
                </div>
              </div>
            </div>
          </header>

          <main class="page-content">${bodyHtml}</main>
        </div>
      </div>
    `;
  }

  function render(preserveFocus) {
    const activeId = preserveFocus && document.activeElement ? document.activeElement.id : null;
    const selStart = preserveFocus && document.activeElement && document.activeElement.selectionStart;
    const app = document.getElementById('app');

    if (state.mode === 'public-form') {
      app.innerHTML = KifaalahAuthViews.renderPublicFormView();
      KifaalahAuthViews.bindPublicFormEvents(function () { render(); });
    } else if (state.mode === 'login') {
      app.innerHTML = KifaalahAuthViews.renderLoginView(state);
      mountGoogleSignInButton();
    } else if (state.mode === 'portal') {
      app.innerHTML = renderPortalShell();
      bindPortalGlobalEvents();
      if (state.route === 'records') KifaalahAdminViews.bindRecordsEvents();
      if (state.route === 'qr-periods') KifaalahAdminViews.bindQrPeriodsEvents();
      if (state.route === 'branding') KifaalahAdminViews.bindBrandingEvents();
      if (state.route === 'crm') KifaalahCrmViews.bindCrmEvents();
    }

    if (activeId) {
      const el = document.getElementById(activeId);
      if (el) {
        el.focus();
        if (typeof selStart === 'number' && el.setSelectionRange) {
          el.setSelectionRange(selStart, selStart);
        }
      }
    }
  }

  function bindPortalGlobalEvents() {
    const gs = document.getElementById('global-search-inp');
    if (gs) {
      gs.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          KifaalahAdminViews.filterState.search = this.value;
          KifaalahAdminViews.filterState.page = 1;
          navigate('records');
        }
      });
    }
  }

  function navigate(route, opts) {
    state.route = route;
    state.sidebarOpen = false;
    if (opts && opts.onlyDuplicates !== undefined) {
      KifaalahAdminViews.filterState.onlyDuplicates = Boolean(opts.onlyDuplicates);
    }
    window.location.hash = '#/' + route;
    render(); // Paparan serta-merta 0ms dari cache RAM/SWR

    // Muat data khusus modul di latar belakang bila perlu
    if (route === 'crm') KifaalahCrmViews.loadCrmData(false);
    if (route === 'branding' && !state.secretsStatus) loadSecretsStatus();
  }

  async function loadSecretsStatus() {
    try {
      const res = await KifaalahAPI.call('secrets.status', {});
      if (res.success) {
        state.secretsStatus = res.data;
        if (state.route === 'branding') render();
      }
    } catch (e) {}
  }

  async function refreshBoot(showToast) {
    try {
      const res = await KifaalahAPI.call('boot', {});
      if (!res.success) {
        if (showToast) toast(res.message, 'error');
        return;
      }
      state.boot = res.data;
      KifaalahAPI.setBootCache(res.data);
      applyTheme(res.data.settings);
      if (showToast) toast('Data terkini dimuat (' + (res.ms || 0) + ' ms).', 'success');
      render();
    } catch (err) {
      if (showToast) toast(err.message, 'error');
    }
  }

  function startAdaptivePolling() {
    if (state.pollTimer) clearInterval(state.pollTimer);
    state.pollTimer = setInterval(function () {
      if (document.visibilityState === 'visible' && state.mode === 'portal' && KifaalahAPI.getSession()) {
        refreshBoot(false);
      }
    }, 45000);
  }

  function afterLogin() {
    state.mode = 'portal';
    const swr = KifaalahAPI.getBootCache();
    if (swr && swr.data) {
      state.boot = swr.data;
      applyTheme(swr.data.settings);
    }
    const hashRoute = window.location.hash.replace(/^#\/?/, '');
    state.route = hashRoute && hashRoute !== 'login' ? hashRoute : 'dashboard';
    render();
    refreshBoot(false);
    startAdaptivePolling();
  }

  function logout() {
    KifaalahAPI.call('auth.logout', {}).catch(function () {});
    KifaalahAPI.setSession(null);
    state.boot = null;
    state.secretsStatus = null;
    state.mode = 'login';
    window.location.hash = '#/login';
    render();
  }

  async function init() {
    applyTheme(null);
    const params = new URLSearchParams(window.location.search);
    const qrToken = params.get('qr') || params.get('token');

    // Laluan 1: Borang Awam Pekerja melalui QR (Tanpa Log Masuk)
    if (qrToken !== null) {
      state.mode = 'public-form';
      KifaalahAuthViews.loadPublicForm(qrToken, function () { render(); });
      return;
    }

    // Laluan 2: Sesi Aktif Admin / PIC
    const session = KifaalahAPI.getSession();
    if (session) {
      afterLogin();
      return;
    }

    // Laluan 3: Skrin Log Masuk Google OAuth 2.0
    state.mode = 'login';
    render();
    if (KifaalahAPI.isGasConfigured()) {
      try {
        const cfgRes = await KifaalahAPI.call('auth.config', {});
        if (cfgRes.success) {
          state.authConfig = cfgRes.data;
          render();
        }
      } catch (e) {}
    }
  }

  global.KifaalahApp = {
    init: init,
    renderCurrentView: render,
    navigate: navigate,
    refreshBoot: refreshBoot,
    toggleDarkMode: toggleDarkMode,
    toggleSidebar: function (open) { state.sidebarOpen = open; render(); },
    setPicOrg: function (id) { state.picOrgId = id; render(); },
    getBoot: function () { return state.boot || {}; },
    getCurrentRoute: function () { return state.route; },
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    copyText: copyText,
    afterLogin: afterLogin,
    logout: logout,
    loadSecretsStatus: loadSecretsStatus,
    onAuthExpired: function () {
      toast('Sesi anda telah tamat. Sila log masuk semula.', 'warning');
      logout();
    }
  };

  window.addEventListener('DOMContentLoaded', init);
})(window);

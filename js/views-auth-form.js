/**
 * views-auth-form.js — Skrin 1 (Split-Screen Google OAuth 2.0 Login)
 * & Skrin 8 (Borang Awam Pekerja QR Mobile-First Tanpa Log Masuk)
 */
(function (global) {
  const U = global.KifaalahUtils;

  // ============================================
  // 1. LOGIN PAGE (SPLIT-SCREEN)
  // ============================================
  function renderLoginView(state) {
    const configured = KifaalahAPI.isGasConfigured();
    const authCfg = state.authConfig || {};
    const authErr = state.loginError || '';
    const loading = state.loginLoading || false;

    return `
      <div class="login-page">
        <div class="login-shell">
          <div class="login-left">
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:22px;">
                <div class="brand-mark"><span class="ms-icon fill">shield_person</span></div>
                <div>
                  <div style="font-weight:700;font-size:15px;">Kifaalah Sdn. Bhd.</div>
                  <div style="font-size:12px;color:var(--text-secondary);">Enterprise Data Portal</div>
                </div>
              </div>
              <span class="badge badge-success" style="margin-bottom:14px;">
                <span class="status-dot dot-open"></span> Secure Institutional Access
              </span>
              <h1 style="font-size:32px;font-weight:700;margin:0 0 10px;letter-spacing:-0.02em;">Selamat Datang</h1>
              <p style="margin:0;color:var(--text-secondary);font-size:14.5px;line-height:1.55;">
                E-Kifaalah Employee &amp; Family Data Management Portal — Pengumpulan, pemantauan dan pelaporan data pekerja serta keluarga secara berpusat untuk PBT dan organisasi berdaftar.
              </p>
            </div>

            <div class="login-left-illu">
              <div style="padding:12px 16px;background:var(--bg-surface);border-radius:12px;border:1px solid var(--border);display:flex;align-items:center;gap:8px;">
                <span class="ms-icon" style="color:var(--primary)">qr_code_2</span>
                <span style="font-size:12px;font-weight:600;">QR Pekerja</span>
              </div>
              <span class="ms-icon" style="color:var(--primary)">arrow_forward</span>
              <div style="width:54px;height:54px;border-radius:14px;background:var(--primary-deep);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-md);">
                <span class="ms-icon fill" style="font-size:28px;">verified_user</span>
              </div>
              <span class="ms-icon" style="color:var(--secondary)">arrow_forward</span>
              <div style="padding:12px 16px;background:var(--bg-surface);border-radius:12px;border:1px solid var(--border);display:flex;align-items:center;gap:8px;">
                <span class="ms-icon" style="color:var(--secondary)">analytics</span>
                <span style="font-size:12px;font-weight:600;">Portal Admin</span>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary);">
              <span>OAuth 2.0 Verified Gateway</span>
              <span>PBT &amp; Organization Network</span>
            </div>
          </div>

          <div class="login-right">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
              <div class="brand-mark" style="width:42px;height:42px;"><span class="ms-icon fill" style="font-size:24px;">shield_person</span></div>
              <button type="button" class="icon-btn" onclick="KifaalahApp.toggleDarkMode()" title="Tukar Light / Dark Mode">
                <span class="ms-icon">${document.documentElement.getAttribute('data-theme') === 'dark' ? 'light_mode' : 'dark_mode'}</span>
              </button>
            </div>

            <h2 style="margin:0 0 8px;font-size:24px;font-weight:700;">Portal Sign In</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:13.5px;line-height:1.5;">
              Akses terhad untuk <strong>Super Admin</strong>, <strong>Pentadbir</strong>, dan <strong>PIC Organisasi</strong> yang telah didaftarkan sahaja.
            </p>

            ${!configured ? `
              <div class="card" style="margin-top:18px;background:var(--warning-tint);border-color:var(--warning);color:var(--warning-text);padding:14px;">
                <div style="font-weight:700;font-size:13px;display:flex;align-items:center;gap:6px;">
                  <span class="ms-icon" style="font-size:18px;">info</span> Konfigurasi Backend Diperlukan
                </div>
                <div style="font-size:12.5px;margin-top:4px;">
                  Sila deploy folder <code>gas-backend/</code> ke Google Apps Script dan masukkan URL <code>/exec</code> ke dalam fail <code>frontend/js/config.js</code>.
                </div>
              </div>
            ` : ''}

            ${authErr ? `
              <div role="alert" style="margin-top:16px;padding:12px 14px;border-radius:10px;background:var(--danger-tint);color:var(--danger-text);font-size:13px;display:flex;align-items:flex-start;gap:8px;">
                <span class="ms-icon" style="font-size:18px;flex-shrink:0;">error</span>
                <span>${U.escapeHtml(authErr)}</span>
              </div>
            ` : ''}

            <div class="google-btn-wrap">
              ${authCfg.hasGoogleClientId ? `
                <div id="g_id_signin_mount" style="min-height:44px;display:flex;justify-content:center;"></div>
                <button type="button" id="btn-google-fallback" class="btn btn-secondary btn-lg" style="width:100%;display:${loading ? 'flex' : 'none'};" disabled>
                  Memproses log masuk Google...
                </button>
              ` : `
                <button type="button" class="btn btn-secondary btn-lg" style="width:100%;" onclick="KifaalahApp.toast('Sila log masuk menggunakan Akses Darurat terlebih dahulu untuk menetapkan GOOGLE_CLIENT_ID.', 'info')">
                  <span class="ms-icon">login</span> Sign in with Google (Belum Dikonfigurasi)
                </button>
              `}
            </div>

            <div style="margin-top:18px;display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text-secondary);">
              <span class="ms-icon" style="font-size:17px;color:var(--primary);">verified_user</span>
              <span>Dilindungi oleh pengesahan Google OAuth 2.0 &amp; kawalan akses berasaskan peranan.</span>
            </div>

            <div style="margin-top:26px;padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-secondary);">
              <span>&copy; 2026 Kifaalah Sdn. Bhd.</span>
              <button type="button" class="btn btn-ghost btn-sm" style="font-size:12px;" onclick="KifaalahAuthViews.openEmergencyModal()">
                <span class="ms-icon" style="font-size:15px;">key</span> Akses Darurat
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openEmergencyModal() {
    KifaalahApp.openModal('Akses Darurat Pentadbir', `
      <p style="margin:0 0 14px;color:var(--text-secondary);font-size:13px;">
        Gunakan kredensial darurat yang dijana oleh <code>setupAppEnvironment()</code> dalam Log Google Apps Script (hanya untuk pemulihan atau penetapan awal <code>GOOGLE_CLIENT_ID</code>).
      </p>
      <form id="emergency-login-form" style="display:flex;flex-direction:column;gap:14px;">
        <div class="field">
          <label for="em-user">Nama Pengguna</label>
          <input id="em-user" class="input" type="text" value="darurat" required autocomplete="username" />
        </div>
        <div class="field">
          <label for="em-pass">Kata Laluan Darurat</label>
          <input id="em-pass" class="input" type="password" placeholder="Masukkan kata laluan 16 aksara" required autocomplete="current-password" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:4px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary" id="em-submit-btn">Log Masuk</button>
        </div>
      </form>
    `);

    const form = document.getElementById('emergency-login-form');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const btn = document.getElementById('em-submit-btn');
      btn.disabled = true;
      btn.textContent = 'Mengesahkan...';
      try {
        const res = await KifaalahAPI.call('auth.darurat', {
          username: document.getElementById('em-user').value.trim(),
          password: document.getElementById('em-pass').value
        });
        if (!res.success) {
          KifaalahApp.toast(res.message || 'Log masuk gagal.', 'error');
          btn.disabled = false;
          btn.textContent = 'Log Masuk';
          return;
        }
        KifaalahAPI.setSession(res.data);
        KifaalahApp.closeModal();
        KifaalahApp.toast('Log masuk darurat berjaya.', 'success');
        KifaalahApp.afterLogin();
      } catch (err) {
        KifaalahApp.toast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Log Masuk';
      }
    });
  }

  // ============================================
  // 2. BORANG AWAM QR PEKERJA (MOBILE-FIRST)
  // ============================================
  const formState = {
    qrToken: '',
    loading: true,
    config: null,
    submitting: false,
    submittedReceipt: null,
    employee: { full_name: '', identification_number: '', gender: '', relationship: '' },
    hasSpouse: false,
    spouse: { full_name: '', identification_number: '', gender: '', relationship: '' },
    hasChildren: false,
    children: [{ full_name: '', identification_number: '', gender: '' }],
    consentAccepted: false
  };

  function renderPublicFormView() {
    if (formState.loading) {
      return `
        <div class="public-page">
          <div class="public-container">
            <div class="card">
              <div class="skeleton" style="height:24px;width:60%;margin-bottom:12px;"></div>
              <div class="skeleton" style="height:14px;width:85%;"></div>
            </div>
            <div class="card">
              <div class="skeleton" style="height:44px;margin-bottom:12px;"></div>
              <div class="skeleton" style="height:44px;margin-bottom:12px;"></div>
              <div class="skeleton" style="height:44px;"></div>
            </div>
          </div>
        </div>
      `;
    }

    if (formState.submittedReceipt) {
      const rec = formState.submittedReceipt;
      return `
        <div class="public-page">
          <div class="public-container" style="padding-top:32px;">
            <div class="card" style="text-align:center;padding:36px 24px;">
              <div style="width:68px;height:68px;border-radius:999px;background:var(--success-tint);color:var(--primary);display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
                <span class="ms-icon fill" style="font-size:36px;">check_circle</span>
              </div>
              <h1 class="page-h1" style="margin-bottom:8px;">Penyerahan Berjaya</h1>
              <p class="page-sub" style="margin-bottom:20px;">
                Terima kasih. Maklumat pekerja dan keluarga anda untuk <strong>${U.escapeHtml(rec.organizationName)}</strong> telah direkodkan.
              </p>
              ${rec.referenceNumber ? `
                <div style="background:var(--bg-subtle);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:18px;">
                  <div style="font-size:11.5px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.05em;">Nombor Rujukan</div>
                  <div style="font-size:22px;font-weight:700;color:var(--primary-deep);margin-top:4px;">${U.escapeHtml(rec.referenceNumber)}</div>
                </div>
              ` : ''}
              <div style="font-size:12.5px;color:var(--text-secondary);">Dihantar pada: ${U.escapeHtml(rec.submittedAt)}</div>
              <p style="font-size:12px;color:var(--text-secondary);margin-top:16px;">Anda boleh menutup halaman ini sekarang.</p>
            </div>
          </div>
        </div>
      `;
    }

    const cfg = formState.config;
    if (!cfg || cfg.qrStatus !== 'VALID' || !cfg.period || !cfg.period.isOpen) {
      const isQrErr = !cfg || cfg.qrStatus !== 'VALID';
      const pStatus = cfg && cfg.period ? cfg.period.status : 'closed';
      const title = isQrErr
        ? 'Kod QR Tidak Sah / Dinyahaktifkan'
        : (pStatus === 'scheduled' ? 'Borang Belum Dibuka' : (pStatus === 'paused' ? 'Borang Ditangguhkan Sementara' : 'Tempoh Penyerahan Telah Tamat'));
      const msg = isQrErr
        ? (cfg && cfg.message ? cfg.message : 'Sila imbas kod QR rasmi yang sah daripada organisasi anda.')
        : cfg.period.message;
      const iconName = isQrErr ? 'qr_code_scanner' : (pStatus === 'scheduled' ? 'schedule' : (pStatus === 'paused' ? 'pause_circle' : 'event_busy'));

      return `
        <div class="public-page">
          <div class="public-container" style="padding-top:32px;">
            <div class="card" style="text-align:center;padding:36px 24px;">
              <div style="width:64px;height:64px;border-radius:16px;background:var(--warning-tint);color:var(--warning-text);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px;">
                <span class="ms-icon" style="font-size:34px;">${iconName}</span>
              </div>
              <h1 style="margin:0 0 8px;font-size:21px;font-weight:700;">${U.escapeHtml(title)}</h1>
              <p style="margin:0;color:var(--text-secondary);font-size:14px;line-height:1.5;">${U.escapeHtml(msg)}</p>
              ${cfg && cfg.organization ? `<div class="badge badge-neutral" style="margin-top:16px;">${U.escapeHtml(cfg.organization.name)}</div>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    const org = cfg.organization;
    const settings = cfg.settings || {};
    const empIc = formState.employee.identification_number ? U.validateIc(formState.employee.identification_number, 'adult') : null;
    const spIc = formState.spouse.identification_number ? U.validateIc(formState.spouse.identification_number, 'adult') : null;

    return `
      <div class="public-page">
        <div class="public-container">
          <!-- Header Organisasi & Stepper -->
          <div class="card" style="padding:16px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                ${org.logo_url ? `<img src="${U.escapeHtml(org.logo_url)}" alt="${U.escapeHtml(org.name)}" style="width:42px;height:42px;border-radius:10px;object-fit:contain;border:1px solid var(--border);background:#fff;" />` : `<div class="brand-mark" style="width:42px;height:42px;"><span class="ms-icon fill">corporate_fare</span></div>`}
                <div style="min-width:0;">
                  <div style="font-size:11.5px;color:var(--text-secondary);">E-Kifaalah Portal</div>
                  <div style="font-size:15.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Borang Data Pekerja</div>
                </div>
              </div>
              <span class="badge badge-success">
                <span class="ms-icon fill" style="font-size:15px;">verified</span>
                ${U.escapeHtml(org.name)}
              </span>
            </div>

            <div class="stepper">
              <div class="step-item active"><span class="step-num">1</span> Pekerja</div>
              <span class="ms-icon" style="font-size:16px;color:var(--text-muted);">chevron_right</span>
              <div class="step-item ${formState.hasSpouse || formState.hasChildren ? 'active' : ''}"><span class="step-num">2</span> Keluarga</div>
              <span class="ms-icon" style="font-size:16px;color:var(--text-muted);">chevron_right</span>
              <div class="step-item"><span class="step-num">3</span> Semak &amp; Hantar</div>
            </div>
          </div>

          <form id="public-qr-form" novalidate style="display:flex;flex-direction:column;gap:14px;">
            <!-- SEKSYEN A: MAKLUMAT PEKERJA -->
            <section class="card" style="display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div style="width:34px;height:34px;border-radius:10px;background:var(--primary-tint);color:var(--primary-tint-text);display:flex;align-items:center;justify-content:center;">
                  <span class="ms-icon">badge</span>
                </div>
                <div>
                  <h2 class="card-title">Seksyen A — Maklumat Pekerja</h2>
                  <div style="font-size:12px;color:var(--text-secondary);">Butiran organisasi &amp; pengenalan diri</div>
                </div>
              </div>

              <div class="field">
                <label>Nama Syarikat / Organisasi</label>
                <div style="position:relative;">
                  <input class="input locked" type="text" value="${U.escapeHtml(org.name)}" readonly />
                  <span class="ms-icon" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:17px;color:var(--text-secondary);">lock</span>
                </div>
              </div>

              <div class="field">
                <label for="pf-emp-name">Nama Penuh <span style="color:var(--danger)">*</span></label>
                <input id="pf-emp-name" class="input" type="text" placeholder="Contoh: Ahmad bin Abdullah" value="${U.escapeHtml(formState.employee.full_name)}" required />
              </div>

              <div class="field">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <label for="pf-emp-ic">No Kad Pengenalan <span style="color:var(--danger)">*</span></label>
                  <span class="hint">Format: YYMMDD-PB-####</span>
                </div>
                <input id="pf-emp-ic" class="input" type="text" inputmode="numeric" maxlength="14" placeholder="900514-10-5231" value="${U.escapeHtml(formState.employee.identification_number)}" required />
                ${empIc && !empIc.valid ? `<div class="field-error">${U.escapeHtml(empIc.message)}</div>` : ''}
              </div>

              <div class="field">
                <label>Tarikh Lahir <span class="hint">(Dijana automatik daripada No KP)</span></label>
                <div class="input locked" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <span id="pf-emp-dob">${empIc && empIc.valid ? empIc.dobDisplay : 'Auto-dijana daripada No KP'}</span>
                  ${empIc && empIc.valid ? `<span class="badge badge-success"><span class="ms-icon fill" style="font-size:14px;">check_circle</span> Umur: ${empIc.ageYears} thn (Sah 18–64)</span>` : ''}
                </div>
              </div>

              <div class="field">
                <label>Jantina <span style="color:var(--danger)">*</span></label>
                <div class="pill-choice-grid">
                  <button type="button" class="pill-choice ${formState.employee.gender === 'Lelaki' ? 'selected' : ''}" data-pf-set="emp.gender" data-val="Lelaki">
                    <span class="ms-icon" style="font-size:18px;">male</span> Lelaki
                  </button>
                  <button type="button" class="pill-choice ${formState.employee.gender === 'Perempuan' ? 'selected' : ''}" data-pf-set="emp.gender" data-val="Perempuan">
                    <span class="ms-icon" style="font-size:18px;">female</span> Perempuan
                  </button>
                </div>
              </div>

              <div class="field">
                <label>Hubungan <span style="color:var(--danger)">*</span></label>
                <div class="pill-choice-grid">
                  <button type="button" class="pill-choice ${formState.employee.relationship === 'Suami' ? 'selected' : ''}" data-pf-set="emp.relationship" data-val="Suami">Suami</button>
                  <button type="button" class="pill-choice ${formState.employee.relationship === 'Isteri' ? 'selected' : ''}" data-pf-set="emp.relationship" data-val="Isteri">Isteri</button>
                </div>
              </div>
            </section>

            <!-- SEKSYEN B: MAKLUMAT PASANGAN (TOGGLE ON/OFF) -->
            <section class="card" style="display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <div style="width:34px;height:34px;border-radius:10px;background:var(--secondary-tint);color:var(--secondary-tint-text);display:flex;align-items:center;justify-content:center;">
                    <span class="ms-icon">favorite</span>
                  </div>
                  <div>
                    <h2 class="card-title">Seksyen B — Maklumat Pasangan</h2>
                    <div style="font-size:12px;color:var(--text-secondary);">Pilihan: Aktifkan untuk mengisi butiran pasangan</div>
                  </div>
                </div>
                <button type="button" id="pf-toggle-spouse" class="switch-btn" role="switch" aria-checked="${formState.hasSpouse}">
                  <span class="switch-knob"></span>
                </button>
              </div>

              ${formState.hasSpouse ? `
                <div style="display:flex;flex-direction:column;gap:14px;padding-top:8px;border-top:1px solid var(--border);">
                  <div class="field">
                    <label for="pf-sp-name">Nama Penuh Pasangan <span style="color:var(--danger)">*</span></label>
                    <input id="pf-sp-name" class="input" type="text" placeholder="Contoh: Siti Nurhaliza binti Hassan" value="${U.escapeHtml(formState.spouse.full_name)}" />
                  </div>
                  <div class="field">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <label for="pf-sp-ic">No Kad Pengenalan <span style="color:var(--danger)">*</span></label>
                      <span class="hint">YYMMDD-PB-####</span>
                    </div>
                    <input id="pf-sp-ic" class="input" type="text" inputmode="numeric" maxlength="14" placeholder="920821-10-5412" value="${U.escapeHtml(formState.spouse.identification_number)}" />
                    ${spIc && !spIc.valid ? `<div class="field-error">${U.escapeHtml(spIc.message)}</div>` : ''}
                  </div>
                  <div class="field">
                    <label>Tarikh Lahir</label>
                    <div class="input locked" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                      <span>${spIc && spIc.valid ? spIc.dobDisplay : 'Auto-dijana daripada No KP'}</span>
                      ${spIc && spIc.valid ? `<span class="badge badge-success">Umur: ${spIc.ageYears} thn (Sah 18–64)</span>` : ''}
                    </div>
                  </div>
                  <div class="field">
                    <label>Jantina <span style="color:var(--danger)">*</span></label>
                    <div class="pill-choice-grid">
                      <button type="button" class="pill-choice ${formState.spouse.gender === 'Lelaki' ? 'selected' : ''}" data-pf-set="sp.gender" data-val="Lelaki">Lelaki</button>
                      <button type="button" class="pill-choice ${formState.spouse.gender === 'Perempuan' ? 'selected' : ''}" data-pf-set="sp.gender" data-val="Perempuan">Perempuan</button>
                    </div>
                  </div>
                  <div class="field">
                    <label>Hubungan <span style="color:var(--danger)">*</span></label>
                    <div class="pill-choice-grid">
                      <button type="button" class="pill-choice ${formState.spouse.relationship === 'Suami' ? 'selected' : ''}" data-pf-set="sp.relationship" data-val="Suami">Suami</button>
                      <button type="button" class="pill-choice ${formState.spouse.relationship === 'Isteri' ? 'selected' : ''}" data-pf-set="sp.relationship" data-val="Isteri">Isteri</button>
                    </div>
                  </div>
                </div>
              ` : ''}
            </section>

            <!-- SEKSYEN C: MAKLUMAT ANAK (TOGGLE ON/OFF, MAKSIMUM 3) -->
            <section class="card" style="display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <div style="width:34px;height:34px;border-radius:10px;background:var(--tertiary-tint);color:var(--tertiary-tint-text);display:flex;align-items:center;justify-content:center;">
                    <span class="ms-icon">child_care</span>
                  </div>
                  <div>
                    <h2 class="card-title">Seksyen C — Maklumat Anak ${formState.hasChildren ? `<span class="badge badge-info">${formState.children.length}/3</span>` : ''}</h2>
                    <div style="font-size:12px;color:var(--text-secondary);">Pilihan: Maksimum 3 orang anak (30 hari – 23 tahun)</div>
                  </div>
                </div>
                <button type="button" id="pf-toggle-children" class="switch-btn" role="switch" aria-checked="${formState.hasChildren}">
                  <span class="switch-knob"></span>
                </button>
              </div>

              ${formState.hasChildren ? `
                <div style="display:flex;flex-direction:column;gap:12px;padding-top:8px;border-top:1px solid var(--border);">
                  ${formState.children.map(function (ch, idx) {
                    const chIc = ch.identification_number ? U.validateIc(ch.identification_number, 'child') : null;
                    return `
                      <div style="background:var(--bg-subtle);border:1px solid var(--border);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px;">
                        <div style="display:flex;align-items:center;justify-content:space-between;">
                          <strong>Anak ${idx + 1}</strong>
                          <div style="display:flex;align-items:center;gap:8px;">
                            <span class="badge badge-neutral"><span class="ms-icon" style="font-size:13px;">lock</span> Hubungan: Anak</span>
                            ${formState.children.length > 1 ? `<button type="button" class="btn btn-danger-soft btn-sm" data-pf-del-child="${idx}">Buang</button>` : ''}
                          </div>
                        </div>
                        <div class="field">
                          <label>Nama Penuh Anak <span style="color:var(--danger)">*</span></label>
                          <input class="input" style="background:var(--bg-surface);" type="text" data-pf-child-name="${idx}" placeholder="Contoh: Muhammad Adam bin Ahmad" value="${U.escapeHtml(ch.full_name)}" />
                        </div>
                        <div class="field">
                          <label>No Kad Pengenalan / MyKid <span style="color:var(--danger)">*</span></label>
                          <input class="input" style="background:var(--bg-surface);" type="text" inputmode="numeric" maxlength="14" data-pf-child-ic="${idx}" placeholder="180412-10-1123" value="${U.escapeHtml(ch.identification_number)}" />
                          ${chIc && !chIc.valid ? `<div class="field-error">${U.escapeHtml(chIc.message)}</div>` : ''}
                        </div>
                        <div class="field">
                          <label>Tarikh Lahir</label>
                          <div class="input locked" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                            <span>${chIc && chIc.valid ? chIc.dobDisplay : 'Auto-dijana daripada MyKid / KP'}</span>
                            ${chIc && chIc.valid ? `<span class="badge badge-success">Umur: ${chIc.ageYears > 0 ? chIc.ageYears + ' thn' : chIc.ageDays + ' hari'} (Sah)</span>` : ''}
                          </div>
                        </div>
                        <div class="field">
                          <label>Jantina <span style="color:var(--danger)">*</span></label>
                          <div class="pill-choice-grid">
                            <button type="button" class="pill-choice ${ch.gender === 'Lelaki' ? 'selected' : ''}" data-pf-child-gender="${idx}" data-val="Lelaki">Lelaki</button>
                            <button type="button" class="pill-choice ${ch.gender === 'Perempuan' ? 'selected' : ''}" data-pf-child-gender="${idx}" data-val="Perempuan">Perempuan</button>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}

                  ${formState.children.length < 3 ? `
                    <button type="button" id="pf-add-child" class="btn btn-secondary" style="width:100%;">
                      <span class="ms-icon">add_circle</span> Tambah Anak (${formState.children.length}/3)
                    </button>
                  ` : `<div style="text-align:center;font-size:12px;color:var(--text-secondary);">Had maksimum 3 orang anak dicapai.</div>`}
                </div>
              ` : ''}
            </section>

            <!-- SEKSYEN D: PERAKUAN & PDPA -->
            <section class="card" style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;align-items:flex-start;gap:10px;background:var(--bg-subtle);padding:12px;border-radius:10px;">
                <span class="ms-icon" style="color:var(--primary);margin-top:2px;">verified_user</span>
                <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.5;">
                  <strong style="color:var(--text-primary);display:block;margin-bottom:4px;">Notis Privasi &amp; PDPA</strong>
                  ${U.escapeHtml(settings.CONSENT_TEXT || 'Maklumat peribadi anda dan keluarga dilindungi di bawah Akta Perlindungan Data Peribadi 2010 (PDPA) dan hanya digunakan untuk pengurusan data pekerja Kifaalah Sdn. Bhd.')}
                </div>
              </div>

              <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;font-size:13.5px;">
                <input id="pf-consent" type="checkbox" ${formState.consentAccepted ? 'checked' : ''} style="width:18px;height:18px;margin-top:2px;accent-color:var(--primary);" />
                <span>Saya mengesahkan bahawa semua maklumat yang diberikan adalah tepat dan bersetuju dengan terma privasi di atas.</span>
              </label>

              <button type="submit" class="btn btn-primary btn-lg" style="width:100%;" ${formState.submitting ? 'disabled' : ''}>
                <span>Semak &amp; Hantar</span>
                <span class="ms-icon">arrow_forward</span>
              </button>
            </section>
          </form>
        </div>
      </div>
    `;
  }

  function bindPublicFormEvents(rerender) {
    const empName = document.getElementById('pf-emp-name');
    if (empName) empName.addEventListener('input', function () { formState.employee.full_name = this.value; });

    const empIc = document.getElementById('pf-emp-ic');
    if (empIc) {
      empIc.addEventListener('input', function () {
        const formatted = U.formatIcInput(this.value);
        this.value = formatted;
        formState.employee.identification_number = formatted;
        if (U.normalizeIc(formatted).length === 12) {
          const check = U.validateIc(formatted, 'adult');
          if (check.valid && !formState.employee.gender) formState.employee.gender = check.genderGuess;
          rerender();
        }
      });
    }

    const spToggle = document.getElementById('pf-toggle-spouse');
    if (spToggle) {
      spToggle.addEventListener('click', function () {
        formState.hasSpouse = !formState.hasSpouse;
        rerender();
      });
    }

    const spName = document.getElementById('pf-sp-name');
    if (spName) spName.addEventListener('input', function () { formState.spouse.full_name = this.value; });

    const spIc = document.getElementById('pf-sp-ic');
    if (spIc) {
      spIc.addEventListener('input', function () {
        const formatted = U.formatIcInput(this.value);
        this.value = formatted;
        formState.spouse.identification_number = formatted;
        if (U.normalizeIc(formatted).length === 12) {
          const check = U.validateIc(formatted, 'adult');
          if (check.valid && !formState.spouse.gender) formState.spouse.gender = check.genderGuess;
          rerender();
        }
      });
    }

    const chToggle = document.getElementById('pf-toggle-children');
    if (chToggle) {
      chToggle.addEventListener('click', function () {
        formState.hasChildren = !formState.hasChildren;
        if (formState.hasChildren && !formState.children.length) {
          formState.children = [{ full_name: '', identification_number: '', gender: '' }];
        }
        rerender();
      });
    }

    document.querySelectorAll('[data-pf-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-pf-set');
        const val = btn.getAttribute('data-val');
        if (target === 'emp.gender') formState.employee.gender = val;
        if (target === 'emp.relationship') {
          formState.employee.relationship = val;
          if (!formState.spouse.relationship) {
            formState.spouse.relationship = val === 'Suami' ? 'Isteri' : 'Suami';
          }
        }
        if (target === 'sp.gender') formState.spouse.gender = val;
        if (target === 'sp.relationship') formState.spouse.relationship = val;
        rerender();
      });
    });

    document.querySelectorAll('[data-pf-child-name]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        formState.children[Number(inp.getAttribute('data-pf-child-name'))].full_name = this.value;
      });
    });

    document.querySelectorAll('[data-pf-child-ic]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        const idx = Number(inp.getAttribute('data-pf-child-ic'));
        const formatted = U.formatIcInput(this.value);
        this.value = formatted;
        formState.children[idx].identification_number = formatted;
        if (U.normalizeIc(formatted).length === 12) {
          const check = U.validateIc(formatted, 'child');
          if (check.valid && !formState.children[idx].gender) formState.children[idx].gender = check.genderGuess;
          rerender();
        }
      });
    });

    document.querySelectorAll('[data-pf-child-gender]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-pf-child-gender'));
        formState.children[idx].gender = btn.getAttribute('data-val');
        rerender();
      });
    });

    document.querySelectorAll('[data-pf-del-child]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-pf-del-child'));
        formState.children.splice(idx, 1);
        rerender();
      });
    });

    const addChildBtn = document.getElementById('pf-add-child');
    if (addChildBtn) {
      addChildBtn.addEventListener('click', function () {
        if (formState.children.length < 3) {
          formState.children.push({ full_name: '', identification_number: '', gender: '' });
          rerender();
        }
      });
    }

    const consentEl = document.getElementById('pf-consent');
    if (consentEl) {
      consentEl.addEventListener('change', function () {
        formState.consentAccepted = this.checked;
      });
    }

    const form = document.getElementById('public-qr-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        openPublicReviewModal(rerender);
      });
    }
  }

  function validatePublicFormClient() {
    if (!formState.employee.full_name.trim()) return 'Sila masukkan nama penuh pekerja.';
    const empCheck = U.validateIc(formState.employee.identification_number, 'adult');
    if (!empCheck.valid) return 'Pekerja: ' + empCheck.message;
    if (!formState.employee.gender) return 'Sila pilih jantina pekerja.';
    if (!formState.employee.relationship) return 'Sila pilih hubungan pekerja (Suami/Isteri).';

    if (formState.hasSpouse) {
      if (!formState.spouse.full_name.trim()) return 'Sila masukkan nama penuh pasangan.';
      const spCheck = U.validateIc(formState.spouse.identification_number, 'adult');
      if (!spCheck.valid) return 'Pasangan: ' + spCheck.message;
      if (spCheck.digits === empCheck.digits) return 'No Kad Pengenalan pasangan tidak boleh sama dengan pekerja.';
      if (!formState.spouse.gender) return 'Sila pilih jantina pasangan.';
      if (!formState.spouse.relationship) return 'Sila pilih hubungan pasangan.';
    }

    if (formState.hasChildren) {
      const seen = {};
      seen[empCheck.digits] = true;
      for (let i = 0; i < formState.children.length; i++) {
        const ch = formState.children[i];
        if (!ch.full_name.trim()) return 'Sila masukkan nama penuh Anak ' + (i + 1) + '.';
        const chCheck = U.validateIc(ch.identification_number, 'child');
        if (!chCheck.valid) return 'Anak ' + (i + 1) + ': ' + chCheck.message;
        if (seen[chCheck.digits]) return 'No Kad Pengenalan / MyKid Anak ' + (i + 1) + ' bertindih.';
        seen[chCheck.digits] = true;
        if (!ch.gender) return 'Sila pilih jantina Anak ' + (i + 1) + '.';
      }
    }

    if (!formState.consentAccepted) return 'Sila tanda kotak perakuan dan persetujuan PDPA.';
    return null;
  }

  function openPublicReviewModal(rerender) {
    const err = validatePublicFormClient();
    if (err) {
      KifaalahApp.toast(err, 'error');
      return;
    }

    const empIc = U.validateIc(formState.employee.identification_number, 'adult');
    const spIc = formState.hasSpouse ? U.validateIc(formState.spouse.identification_number, 'adult') : null;

    KifaalahApp.openModal('Semak Maklumat Sebelum Hantar', `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div style="background:var(--bg-subtle);border-radius:10px;padding:12px;">
          <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600;margin-bottom:4px;">PEKERJA</div>
          <div style="font-weight:700;">${U.escapeHtml(formState.employee.full_name)}</div>
          <div style="font-size:13px;color:var(--text-secondary);">No KP: ${empIc.formattedIc} • Lahir: ${empIc.dobDisplay} • ${formState.employee.gender} (${formState.employee.relationship})</div>
        </div>

        ${formState.hasSpouse ? `
          <div style="background:var(--bg-subtle);border-radius:10px;padding:12px;">
            <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600;margin-bottom:4px;">PASANGAN</div>
            <div style="font-weight:700;">${U.escapeHtml(formState.spouse.full_name)}</div>
            <div style="font-size:13px;color:var(--text-secondary);">No KP: ${spIc.formattedIc} • Lahir: ${spIc.dobDisplay} • ${formState.spouse.gender} (${formState.spouse.relationship})</div>
          </div>
        ` : ''}

        ${formState.hasChildren ? `
          <div style="background:var(--bg-subtle);border-radius:10px;padding:12px;">
            <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600;margin-bottom:6px;">ANAK (${formState.children.length})</div>
            ${formState.children.map(function (c, i) {
              const ci = U.validateIc(c.identification_number, 'child');
              return `<div style="font-size:13px;margin-bottom:4px;"><strong>${i + 1}. ${U.escapeHtml(c.full_name)}</strong> — ${ci.formattedIc} (${c.gender}, Anak)</div>`;
            }).join('')}
          </div>
        ` : ''}

        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:8px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Ubah Semula</button>
          <button type="button" class="btn btn-primary" id="pf-confirm-submit">Sahkan &amp; Hantar</button>
        </div>
      </div>
    `);

    document.getElementById('pf-confirm-submit').addEventListener('click', async function () {
      this.disabled = true;
      this.textContent = 'Menghantar...';
      try {
        const res = await KifaalahAPI.call('public.submit', {
          qrToken: formState.qrToken,
          employee: formState.employee,
          hasSpouse: formState.hasSpouse,
          spouse: formState.hasSpouse ? formState.spouse : null,
          hasChildren: formState.hasChildren,
          children: formState.hasChildren ? formState.children : [],
          consentAccepted: formState.consentAccepted
        });
        if (!res.success) {
          KifaalahApp.toast(res.message || 'Penyerahan gagal.', 'error');
          this.disabled = false;
          this.textContent = 'Sahkan & Hantar';
          return;
        }
        KifaalahApp.closeModal();
        formState.submittedReceipt = res.data;
        rerender();
      } catch (e) {
        KifaalahApp.toast(e.message, 'error');
        this.disabled = false;
        this.textContent = 'Sahkan & Hantar';
      }
    });
  }

  async function loadPublicForm(token, rerender) {
    formState.qrToken = token;
    formState.loading = true;
    formState.submittedReceipt = null;
    rerender();
    try {
      const res = await KifaalahAPI.call('public.formConfig', { qrToken: token });
      formState.config = res.success ? res.data : null;
    } catch (e) {
      formState.config = { qrStatus: 'INVALID', message: e.message };
    } finally {
      formState.loading = false;
      rerender();
    }
  }

  global.KifaalahAuthViews = {
    renderLoginView: renderLoginView,
    openEmergencyModal: openEmergencyModal,
    renderPublicFormView: renderPublicFormView,
    bindPublicFormEvents: bindPublicFormEvents,
    loadPublicForm: loadPublicForm
  };
})(window);

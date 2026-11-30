/**
 * views-crm.js — Modul Notifikasi WA (Fonnte) + Email + Blast Ber-Batch + CRM Kontak
 * Mengikuti panduan: gas-notifikasi-wa-crm
 */
(function (global) {
  const U = global.KifaalahUtils;

  const crmState = {
    tab: 'contacts', // 'contacts' | 'blast' | 'matrix' | 'queue'
    data: null,
    loading: false
  };

  function renderCrmView() {
    if (!crmState.data && crmState.loading) {
      return `
        <section class="page-header"><div><h1 class="page-h1">Notifikasi WhatsApp, E-mel &amp; CRM Kontak</h1></div></section>
        <div class="card"><div class="skeleton" style="height:180px;"></div></div>
      `;
    }

    const d = crmState.data || { contacts: [], queue: [], blasts: [], events: {}, matriks: {}, waAktif: false, emailAktif: true, hasFonnteToken: false };

    return `
      <section class="page-header">
        <div>
          <span class="badge badge-info" style="margin-bottom:6px;">MODUL KOMUNIKASI &amp; CRM</span>
          <h1 class="page-h1">Notifikasi WA (Fonnte), E-mel &amp; CRM Kontak</h1>
          <p class="page-sub">Antrean tidak menyekat UI (non-blocking), penyegerakan kontak berbilang sumber, dan penghormatan Opt-Out.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahCrmViews.syncContacts()">
            <span class="ms-icon" style="font-size:18px;">sync</span> Segerak Kontak (Users &amp; Org)
          </button>
          <button type="button" class="btn btn-primary" onclick="KifaalahCrmViews.openContactModal(null)">
            <span class="ms-icon" style="font-size:18px;">person_add</span> Tambah Kontak
          </button>
        </div>
      </section>

      <div class="tabs-bar">
        <button type="button" class="tab-btn ${crmState.tab === 'contacts' ? 'active' : ''}" onclick="KifaalahCrmViews.setTab('contacts')">Direktori CRM (${(d.contacts || []).length})</button>
        <button type="button" class="tab-btn ${crmState.tab === 'blast' ? 'active' : ''}" onclick="KifaalahCrmViews.setTab('blast')">Blast WA Ber-Batch</button>
        <button type="button" class="tab-btn ${crmState.tab === 'matrix' ? 'active' : ''}" onclick="KifaalahCrmViews.setTab('matrix')">Matriks &amp; Saklar Notifikasi</button>
        <button type="button" class="tab-btn ${crmState.tab === 'queue' ? 'active' : ''}" onclick="KifaalahCrmViews.setTab('queue')">Antrean Penghantaran (${(d.queue || []).length})</button>
      </div>

      ${crmState.tab === 'contacts' ? renderContactsTab(d) : ''}
      ${crmState.tab === 'blast' ? renderBlastTab(d) : ''}
      ${crmState.tab === 'matrix' ? renderMatrixTab(d) : ''}
      ${crmState.tab === 'queue' ? renderQueueTab(d) : ''}
    `;
  }

  function renderContactsTab(d) {
    const contacts = d.contacts || [];
    return `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Senarai Kontak CRM Terpadu</h2>
          <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahCrmViews.validateWa()">
            <span class="ms-icon" style="font-size:16px;">verified</span> Semak Status WA (Fonnte /validate)
          </button>
        </div>
        ${contacts.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>No. WhatsApp</th>
                  <th>E-mel</th>
                  <th>Segmen &amp; Tag</th>
                  <th>Status WA</th>
                  <th>Opt-Out</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                ${contacts.map(function (c) {
                  return `
                    <tr>
                      <td><strong>${U.escapeHtml(c.Nama)}</strong></td>
                      <td><code>${U.escapeHtml(c.NoWA || '-')}</code></td>
                      <td>${U.escapeHtml(c.Email || '-')}</td>
                      <td>
                        <span class="badge badge-neutral">${U.escapeHtml(c.Segmen)}</span>
                        ${c.Tag ? `<span class="badge badge-info">${U.escapeHtml(c.Tag)}</span>` : ''}
                      </td>
                      <td><span class="badge ${c.StatusWA === 'Terdaftar' ? 'badge-success' : (c.StatusWA === 'Tidak Terdaftar' ? 'badge-danger' : 'badge-neutral')}">${U.escapeHtml(c.StatusWA || 'Belum Disemak')}</span></td>
                      <td><span class="badge ${c.OptOut === 'YA' ? 'badge-danger' : 'badge-success'}">${c.OptOut === 'YA' ? 'Opt-Out' : 'Aktif'}</span></td>
                      <td>
                        <div style="display:flex;gap:6px;">
                          <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahCrmViews.openContactModal('${U.escapeHtml(c.KontakID)}')">Sunting</button>
                          <button type="button" class="btn btn-ghost btn-sm" onclick="KifaalahCrmViews.openInteractionModal('${U.escapeHtml(c.KontakID)}', '${U.escapeHtml(c.Nama)}')">+ Nota</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state">Belum ada kontak CRM. Klik "Segerak Kontak" untuk mengimport dari Users &amp; Organisasi.</div>`}
      </section>
    `;
  }

  function renderBlastTab(d) {
    const segments = Array.from(new Set((d.contacts || []).map(function (c) { return c.Segmen; }).filter(Boolean)));
    return `
      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Bina Siaran WhatsApp Ber-Batch</h2>
            <span class="badge ${d.hasFonnteToken ? 'badge-success' : 'badge-warning'}">${d.hasFonnteToken ? 'Token Fonnte Sedia' : 'Token Fonnte Tiada'}</span>
          </div>
          <form id="blast-wa-form" style="display:flex;flex-direction:column;gap:12px;">
            <div class="field"><label>Tajuk Kempen Blast</label><input id="bl-title" class="input" type="text" placeholder="Contoh: Peringatan Penutupan Borang Q2" required /></div>
            <div class="grid-3">
              <div class="field">
                <label>Sasaran Segmen</label>
                <select id="bl-seg" class="select">
                  <option value="ALL">Semua Kontak Aktif</option>
                  ${segments.map(function (s) { return `<option value="${U.escapeHtml(s)}">${U.escapeHtml(s)}</option>`; }).join('')}
                </select>
              </div>
              <div class="field">
                <label>Saiz Batch</label>
                <select id="bl-batch" class="select"><option value="10">10 / batch</option><option value="20" selected>20 / batch</option><option value="50">50 / batch</option></select>
              </div>
              <div class="field">
                <label>Jeda (Saat)</label>
                <input id="bl-delay" class="input" type="number" min="3" max="15" value="5" />
              </div>
            </div>
            <div class="field">
              <label>Mesej Siaran <span class="hint">(Pemboleh ubah: <code>{nama}</code>, <code>{institusi}</code>)</span></label>
              <textarea id="bl-msg" class="textarea" placeholder="Assalamu'alaikum {nama}, sila semak status borang pekerja organisasi anda di portal {institusi}." required></textarea>
            </div>
            <button type="submit" class="btn btn-primary" ${!d.hasFonnteToken ? 'disabled' : ''}>Masukkan ke Antrean Blast</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">Sejarah Blast WA</h2></div>
          <div class="timeline-list">
            ${(d.blasts || []).map(function (b) {
              return `
                <div class="timeline-item">
                  <div>
                    <div style="font-weight:600;">${U.escapeHtml(b.Judul)}</div>
                    <div style="font-size:12px;color:var(--text-secondary);">Sasaran: ${U.escapeHtml(b.Sasaran)} • ${U.escapeHtml(b.Total)} penerima • Batch ${U.escapeHtml(b.UkuranBatch)}</div>
                  </div>
                  <span class="badge badge-info">${U.escapeHtml(b.Status)}</span>
                </div>
              `;
            }).join('') || `<div class="empty-state">Belum ada sejarah blast WA.</div>`}
          </div>
        </div>
      </section>
    `;
  }

  function renderMatrixTab(d) {
    const events = d.events || {};
    const matriks = d.matriks || {};
    return `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Saklar Global &amp; Matriks Kejadian Notifikasi</h2>
          <button type="button" class="btn btn-primary btn-sm" onclick="KifaalahCrmViews.saveNotifSettings()">Simpan Konfigurasi</button>
        </div>
        <div style="display:flex;gap:20px;flex-wrap:wrap;margin-bottom:16px;padding:12px;border-radius:10px;background:var(--bg-subtle);">
          <label style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer;">
            <input id="nf-wa-global" type="checkbox" ${d.waAktif ? 'checked' : ''} style="accent-color:var(--primary);" /> Aktifkan Saluran WhatsApp (Fonnte)
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer;">
            <input id="nf-em-global" type="checkbox" ${d.emailAktif ? 'checked' : ''} style="accent-color:var(--primary);" /> Aktifkan Saluran E-mel (MailApp)
          </label>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Kejadian Sistem</th><th>WhatsApp</th><th>E-mel</th></tr></thead>
            <tbody>
              ${Object.keys(events).map(function (k) {
                const m = matriks[k] || {};
                return `
                  <tr>
                    <td><strong>${U.escapeHtml(events[k].label)}</strong><div style="font-size:11.5px;color:var(--text-secondary);"><code>${U.escapeHtml(k)}</code></div></td>
                    <td><input type="checkbox" data-nf-wa="${U.escapeHtml(k)}" ${m.wa ? 'checked' : ''} style="accent-color:var(--primary);" /></td>
                    <td><input type="checkbox" data-nf-em="${U.escapeHtml(k)}" ${m.email ? 'checked' : ''} style="accent-color:var(--primary);" /></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderQueueTab(d) {
    const q = d.queue || [];
    return `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Pemantau Antrean Notifikasi (AntrianNotif)</h2>
          <button type="button" class="btn btn-primary btn-sm" onclick="KifaalahCrmViews.drainNow()">
            <span class="ms-icon" style="font-size:16px;">send</span> Proses Antrean Sekarang
          </button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Kanal</th><th>Penerima</th><th>Kejadian</th><th>Status</th><th>Respon</th><th>Masa</th></tr></thead>
            <tbody>
              ${q.slice(0, 40).map(function (item) {
                const cls = item.Status === 'Terkirim' ? 'badge-success' : (item.Status === 'Antri' ? 'badge-warning' : 'badge-danger');
                return `
                  <tr>
                    <td><span class="badge badge-info">${U.escapeHtml(item.Kanal)}</span></td>
                    <td><strong>${U.escapeHtml(item.NamaPenerima || '-')}</strong><div style="font-size:11.5px;color:var(--text-secondary);">${U.escapeHtml(item.Tujuan)}</div></td>
                    <td><code>${U.escapeHtml(item.Event)}</code></td>
                    <td><span class="badge ${cls}">${U.escapeHtml(item.Status)}</span></td>
                    <td style="font-size:12px;max-width:200px;overflow:hidden;text-overflow:ellipsis;">${U.escapeHtml(item.Respon || '-')}</td>
                    <td style="font-size:12px;">${U.formatDateTimeMYT(item.DikirimPada || item.DibuatPada)}</td>
                  </tr>
                `;
              }).join('') || `<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);">Antrean kosong.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function bindCrmEvents() {
    const bf = document.getElementById('blast-wa-form');
    if (bf) {
      bf.onsubmit = async function (e) {
        e.preventDefault();
        const res = await KifaalahAPI.call('crm.blast', {
          judul: document.getElementById('bl-title').value.trim(),
          sasaran: document.getElementById('bl-seg').value,
          batchSize: document.getElementById('bl-batch').value,
          jedaDetik: document.getElementById('bl-delay').value,
          pesan: document.getElementById('bl-msg').value.trim()
        });
        if (res.success) {
          KifaalahApp.toast(res.message, 'success');
          loadCrmData(true);
        } else KifaalahApp.toast(res.message, 'error');
      };
    }
  }

  async function loadCrmData(force) {
    if (crmState.loading && !force) return;
    crmState.loading = true;
    try {
      const res = await KifaalahAPI.call('crm.list', {});
      if (res.success) crmState.data = res.data;
    } finally {
      crmState.loading = false;
      if (KifaalahApp.getCurrentRoute() === 'crm') KifaalahApp.renderCurrentView();
    }
  }

  function openContactModal(id) {
    const c = id && crmState.data ? (crmState.data.contacts || []).find(function (x) { return x.KontakID === id; }) : null;
    KifaalahApp.openModal(c ? 'Sunting Kontak CRM' : 'Tambah Kontak CRM', `
      <form id="crm-contact-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field"><label>Nama</label><input id="cc-nama" class="input" type="text" value="${U.escapeHtml(c ? c.Nama : '')}" required /></div>
        <div class="grid-2">
          <div class="field"><label>No WhatsApp</label><input id="cc-wa" class="input" type="text" placeholder="0123456789" value="${U.escapeHtml(c ? c.NoWA : '')}" /></div>
          <div class="field"><label>E-mel</label><input id="cc-em" class="input" type="email" value="${U.escapeHtml(c ? c.Email : '')}" /></div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Segmen</label><input id="cc-seg" class="input" type="text" value="${U.escapeHtml(c ? c.Segmen : 'Umum')}" /></div>
          <div class="field"><label>Tag</label><input id="cc-tag" class="input" type="text" placeholder="VIP, PBT, Selangor" value="${U.escapeHtml(c ? c.Tag : '')}" /></div>
        </div>
        <div class="field">
          <label>Status Opt-Out Siaran</label>
          <select id="cc-opt" class="select">
            <option value="TIDAK" ${(!c || c.OptOut !== 'YA') ? 'selected' : ''}>TIDAK (Terima Siaran)</option>
            <option value="YA" ${(c && c.OptOut === 'YA') ? 'selected' : ''}>YA (Jangan Hantar Blast)</option>
          </select>
        </div>
        <div class="field"><label>Catatan</label><textarea id="cc-note" class="textarea">${U.escapeHtml(c ? c.Catatan : '')}</textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan Kontak</button>
        </div>
      </form>
    `);
    document.getElementById('crm-contact-form').onsubmit = async function (e) {
      e.preventDefault();
      const res = await KifaalahAPI.call('crm.saveContact', {
        KontakID: c ? c.KontakID : '',
        Nama: document.getElementById('cc-nama').value.trim(),
        NoWA: document.getElementById('cc-wa').value.trim(),
        Email: document.getElementById('cc-em').value.trim(),
        Segmen: document.getElementById('cc-seg').value.trim(),
        Tag: document.getElementById('cc-tag').value.trim(),
        OptOut: document.getElementById('cc-opt').value,
        Catatan: document.getElementById('cc-note').value.trim()
      });
      if (res.success) { KifaalahApp.closeModal(); KifaalahApp.toast(res.message, 'success'); loadCrmData(true); }
      else KifaalahApp.toast(res.message, 'error');
    };
  }

  function openInteractionModal(id, nama) {
    KifaalahApp.openModal('Rekod Interaksi — ' + nama, `
      <form id="crm-int-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>Kanal</label>
          <select id="ci-kan" class="select"><option value="WhatsApp">WhatsApp</option><option value="Telefon">Telefon</option><option value="E-mel">E-mel</option><option value="Nota">Nota Dalaman</option></select>
        </div>
        <div class="field"><label>Ringkasan Interaksi</label><textarea id="ci-ring" class="textarea" required></textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan Nota</button>
        </div>
      </form>
    `);
    document.getElementById('crm-int-form').onsubmit = async function (e) {
      e.preventDefault();
      const res = await KifaalahAPI.call('crm.addInteraction', {
        KontakID: id,
        Kanal: document.getElementById('ci-kan').value,
        Ringkasan: document.getElementById('ci-ring').value.trim()
      });
      if (res.success) { KifaalahApp.closeModal(); KifaalahApp.toast(res.message, 'success'); loadCrmData(true); }
      else KifaalahApp.toast(res.message, 'error');
    };
  }

  global.KifaalahCrmViews = {
    renderCrmView: renderCrmView,
    bindCrmEvents: bindCrmEvents,
    loadCrmData: loadCrmData,
    setTab: function (t) { crmState.tab = t; KifaalahApp.renderCurrentView(); },
    syncContacts: async function () {
      const res = await KifaalahAPI.call('crm.sync', {});
      if (res.success) { KifaalahApp.toast(res.message, 'success'); loadCrmData(true); }
      else KifaalahApp.toast(res.message, 'error');
    },
    validateWa: async function () {
      KifaalahApp.toast('Menyemak nombor WhatsApp melalui Fonnte...', 'info');
      const res = await KifaalahAPI.call('crm.validateWa', {});
      if (res.success) { KifaalahApp.toast(res.message, 'success'); loadCrmData(true); }
      else KifaalahApp.toast(res.message, 'error');
    },
    saveNotifSettings: async function () {
      const matriks = {};
      document.querySelectorAll('[data-nf-wa]').forEach(function (el) {
        const k = el.getAttribute('data-nf-wa');
        const emEl = document.querySelector('[data-nf-em="' + k + '"]');
        matriks[k] = { wa: el.checked, email: emEl ? emEl.checked : false };
      });
      const res = await KifaalahAPI.call('branding.save', {
        NOTIF_WA_AKTIF: document.getElementById('nf-wa-global').checked ? 'true' : 'false',
        NOTIF_EMAIL_AKTIF: document.getElementById('nf-em-global').checked ? 'true' : 'false',
        NOTIF_MATRIKS: JSON.stringify(matriks)
      });
      if (res.success) { KifaalahApp.toast('Konfigurasi notifikasi disimpan.', 'success'); loadCrmData(true); }
      else KifaalahApp.toast(res.message, 'error');
    },
    drainNow: async function () {
      const res = await KifaalahAPI.call('notif.drain', {});
      if (res.success) { KifaalahApp.toast('Antrean diproses (' + (res.data.sent || 0) + ' dihantar).', 'success'); loadCrmData(true); }
      else KifaalahApp.toast(res.message, 'error');
    },
    openContactModal: openContactModal,
    openInteractionModal: openInteractionModal
  };
})(window);

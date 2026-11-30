/**
 * views-admin.js — Skrin 4 (Rekod Pekerja + Drawer), Skrin 5 (Organisasi & Akses PIC),
 * Skrin 6 (Kod QR & Tempoh Penyerahan), Skrin 7 (Penjenamaan, Rahsia, Migrasi DB & Audit Log)
 */
(function (global) {
  const U = global.KifaalahUtils;

  const filterState = {
    search: '',
    orgId: 'ALL',
    onlyDuplicates: false,
    includeArchived: false,
    page: 1,
    pageSize: 12,
    orgTypeFilter: 'ALL',
    logSearch: ''
  };

  // ============================================
  // SKRIN 4: REKOD PEKERJA & KELUARGA + DRAWER
  // ============================================
  function getFilteredRecords(boot) {
    const q = filterState.search.toLowerCase().trim();
    return (boot.records || []).filter(function (r) {
      if (!filterState.includeArchived && r.status === 'Archived') return false;
      if (filterState.onlyDuplicates && !r.duplicate_flag) return false;
      if (filterState.orgId !== 'ALL' && r.organization_id !== filterState.orgId) return false;
      if (q) {
        const hay = (r.full_name + ' ' + r.identification_number + ' ' + r.ref_no + ' ' + r.organization_name).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderRecordsView(boot) {
    const orgs = boot.organizations || [];
    const filtered = getFilteredRecords(boot);
    const totalPages = Math.max(1, Math.ceil(filtered.length / filterState.pageSize));
    if (filterState.page > totalPages) filterState.page = totalPages;
    const start = (filterState.page - 1) * filterState.pageSize;
    const pageRows = filtered.slice(start, start + filterState.pageSize);

    return `
      <section class="page-header">
        <div>
          <span class="badge badge-success" style="margin-bottom:6px;">DIREKTORI REKOD</span>
          <h1 class="page-h1">Rekod Pekerja &amp; Keluarga</h1>
          <p class="page-sub">Memaparkan ${filtered.length} rekod pekerja (klik baris untuk butiran pasangan &amp; anak).</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahExport.exportRecords(KifaalahAdminViews.getFiltered(), 'CSV', '${U.escapeHtml(filterState.orgId)}')">
            <span class="ms-icon" style="font-size:18px;">csv</span> Eksport CSV
          </button>
          <button type="button" class="btn btn-primary" onclick="KifaalahExport.exportRecords(KifaalahAdminViews.getFiltered(), 'XLSX', '${U.escapeHtml(filterState.orgId)}')">
            <span class="ms-icon" style="font-size:18px;">download</span> Eksport Excel (.xlsx)
          </button>
        </div>
      </section>

      <section class="card" style="padding:16px;">
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <div style="flex:1;min-width:220px;">
            <input id="rec-search-input" class="input" type="text" placeholder="Cari nama pekerja, No KP, atau No Rujukan..." value="${U.escapeHtml(filterState.search)}" />
          </div>
          ${orgs.length > 1 ? `
            <select id="rec-org-filter" class="select" style="width:auto;min-width:200px;">
              <option value="ALL">Semua Organisasi</option>
              ${orgs.map(function (o) {
                return `<option value="${U.escapeHtml(o.id)}" ${filterState.orgId === o.id ? 'selected' : ''}>${U.escapeHtml(o.name)}</option>`;
              }).join('')}
            </select>
          ` : ''}
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;">
            <input id="rec-dup-filter" type="checkbox" ${filterState.onlyDuplicates ? 'checked' : ''} style="accent-color:var(--primary);" /> Duplikasi Sahaja
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;">
            <input id="rec-arch-filter" type="checkbox" ${filterState.includeArchived ? 'checked' : ''} style="accent-color:var(--primary);" /> Papar Arkib
          </label>
          ${(filterState.search || filterState.orgId !== 'ALL' || filterState.onlyDuplicates) ? `
            <button type="button" class="btn btn-ghost btn-sm" onclick="KifaalahAdminViews.resetRecordFilters()">Set Semula</button>
          ` : ''}
        </div>
      </section>

      <section class="card" style="padding:0;overflow:hidden;">
        ${KifaalahDashboardViews.renderSubmissionTableHtml(pageRows)}
        ${filtered.length > filterState.pageSize ? `
          <div style="padding:14px 18px;display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--border);">
            <span style="font-size:12.5px;color:var(--text-secondary);">Halaman ${filterState.page} daripada ${totalPages}</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" ${filterState.page <= 1 ? 'disabled' : ''} onclick="KifaalahAdminViews.setPage(${filterState.page - 1})">Sebelum</button>
              <button type="button" class="btn btn-secondary btn-sm" ${filterState.page >= totalPages ? 'disabled' : ''} onclick="KifaalahAdminViews.setPage(${filterState.page + 1})">Seterusnya</button>
            </div>
          </div>
        ` : ''}
      </section>
    `;
  }

  function bindRecordsEvents() {
    const s = document.getElementById('rec-search-input');
    if (s) s.addEventListener('input', function () {
      filterState.search = this.value;
      filterState.page = 1;
      KifaalahApp.renderCurrentView(true);
    });
    const o = document.getElementById('rec-org-filter');
    if (o) o.addEventListener('change', function () {
      filterState.orgId = this.value;
      filterState.page = 1;
      KifaalahApp.renderCurrentView();
    });
    const d = document.getElementById('rec-dup-filter');
    if (d) d.addEventListener('change', function () {
      filterState.onlyDuplicates = this.checked;
      filterState.page = 1;
      KifaalahApp.renderCurrentView();
    });
    const a = document.getElementById('rec-arch-filter');
    if (a) a.addEventListener('change', function () {
      filterState.includeArchived = this.checked;
      filterState.page = 1;
      KifaalahApp.renderCurrentView();
    });
  }

  function openRecordDrawer(empId) {
    const boot = KifaalahApp.getBoot();
    const rec = (boot.records || []).find(function (r) { return r.id === empId; });
    if (!rec) return;

    let revealIc = false;
    function renderDrawerInner() {
      return `
        <div class="drawer-backdrop" id="rec-drawer-bg">
          <div class="drawer-panel">
            <div style="padding:18px 20px;border-bottom:1px solid var(--border);display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
              <div>
                <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;">
                  <span class="badge badge-info">${U.escapeHtml(rec.organization_name)}</span>
                  <span class="badge badge-neutral">${U.escapeHtml(rec.ref_no)}</span>
                </div>
                <h2 style="margin:0;font-size:18px;font-weight:700;">${U.escapeHtml(rec.full_name)}</h2>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Dihantar ${U.formatDateTimeMYT(rec.submitted_at)}</div>
              </div>
              <button type="button" class="icon-btn" id="drawer-close-btn"><span class="ms-icon">close</span></button>
            </div>

            <div class="drawer-body">
              <div class="card" style="background:var(--bg-subtle);padding:14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:13.5px;">Butiran Pekerja</strong>
                  <span class="badge badge-success">${U.escapeHtml(rec.relationship)}</span>
                </div>
                <div class="grid-2" style="gap:10px;font-size:13px;">
                  <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Nama Penuh</span><strong>${U.escapeHtml(rec.full_name)}</strong></div>
                  <div>
                    <span style="color:var(--text-secondary);display:block;font-size:11.5px;">No Kad Pengenalan</span>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <strong>${U.escapeHtml(revealIc ? rec.identification_number : rec.masked_ic)}</strong>
                      <button type="button" id="toggle-reveal-ic" class="btn btn-ghost btn-sm" style="height:24px;padding:0 6px;">
                        <span class="ms-icon" style="font-size:16px;">${revealIc ? 'visibility_off' : 'visibility'}</span>
                      </button>
                    </div>
                  </div>
                  <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Tarikh Lahir</span><strong>${U.formatIsoDisplay(rec.date_of_birth)}</strong></div>
                  <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Jantina</span><strong>${U.escapeHtml(rec.gender)}</strong></div>
                </div>
              </div>

              <div class="card" style="background:var(--bg-subtle);padding:14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong style="font-size:13.5px;">Butiran Pasangan</strong>
                  ${rec.spouse ? `<span class="badge badge-info">${U.escapeHtml(rec.spouse.relationship)}</span>` : `<span class="badge badge-neutral">Tidak Disertakan</span>`}
                </div>
                ${rec.spouse ? `
                  <div class="grid-2" style="gap:10px;font-size:13px;">
                    <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Nama</span><strong>${U.escapeHtml(rec.spouse.full_name)}</strong></div>
                    <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">No KP</span><strong>${U.escapeHtml(revealIc ? rec.spouse.identification_number : rec.spouse.masked_ic)}</strong></div>
                    <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Tarikh Lahir</span><strong>${U.formatIsoDisplay(rec.spouse.date_of_birth)}</strong></div>
                    <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Jantina</span><strong>${U.escapeHtml(rec.spouse.gender)}</strong></div>
                  </div>
                ` : `<div style="font-size:12.5px;color:var(--text-secondary);">Pekerja tidak mengaktifkan bahagian pasangan.</div>`}
              </div>

              <div style="font-size:11.5px;font-weight:700;color:var(--text-secondary);letter-spacing:0.05em;">TANGGUNGAN ANAK (${(rec.children || []).length})</div>
              ${(rec.children || []).length ? rec.children.map(function (c, i) {
                return `
                  <div class="card" style="background:var(--bg-subtle);padding:14px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                      <strong style="font-size:13.5px;">Anak ${c.child_sequence || (i + 1)}</strong>
                      <span class="badge badge-neutral">Anak</span>
                    </div>
                    <div class="grid-2" style="gap:10px;font-size:13px;">
                      <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Nama</span><strong>${U.escapeHtml(c.full_name)}</strong></div>
                      <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">No KP / MyKid</span><strong>${U.escapeHtml(revealIc ? c.identification_number : c.masked_ic)}</strong></div>
                      <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Tarikh Lahir</span><strong>${U.formatIsoDisplay(c.date_of_birth)}</strong></div>
                      <div><span style="color:var(--text-secondary);display:block;font-size:11.5px;">Jantina</span><strong>${U.escapeHtml(c.gender)}</strong></div>
                    </div>
                  </div>
                `;
              }).join('') : `<div class="card" style="background:var(--bg-subtle);padding:14px;font-size:12.5px;color:var(--text-secondary);">Tiada rekod anak disertakan.</div>`}
            </div>

            <div class="drawer-footer">
              <button type="button" class="btn btn-secondary" id="drawer-edit-btn"><span class="ms-icon" style="font-size:17px;">edit</span> Sunting</button>
              ${rec.status !== 'Archived' ? `<button type="button" class="btn btn-danger" id="drawer-archive-btn"><span class="ms-icon" style="font-size:17px;">archive</span> Arkib Rekod</button>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    const root = document.getElementById('drawer-root');
    function mount() {
      root.innerHTML = renderDrawerInner();
      document.getElementById('drawer-close-btn').onclick = function () { root.innerHTML = ''; };
      document.getElementById('rec-drawer-bg').onclick = function (e) { if (e.target.id === 'rec-drawer-bg') root.innerHTML = ''; };
      document.getElementById('toggle-reveal-ic').onclick = function () { revealIc = !revealIc; mount(); };
      document.getElementById('drawer-edit-btn').onclick = function () {
        root.innerHTML = '';
        openEditRecordModal(rec);
      };
      const archBtn = document.getElementById('drawer-archive-btn');
      if (archBtn) {
        archBtn.onclick = async function () {
          if (!confirm('Arkibkan rekod pekerja ini? Tindakan ini direkodkan dalam Log Audit.')) return;
          archBtn.disabled = true;
          const res = await KifaalahAPI.call('record.update', { id: rec.id, status: 'Archived' });
          if (res.success) {
            KifaalahApp.toast(res.message, 'success');
            root.innerHTML = '';
            KifaalahApp.refreshBoot(true);
          } else {
            KifaalahApp.toast(res.message, 'error');
            archBtn.disabled = false;
          }
        };
      }
    }
    mount();
  }

  function openEditRecordModal(rec) {
    KifaalahApp.openModal('Sunting Rekod Pekerja', `
      <form id="edit-rec-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>Nama Penuh</label>
          <input id="er-name" class="input" type="text" value="${U.escapeHtml(rec.full_name)}" required />
        </div>
        <div class="grid-2">
          <div class="field">
            <label>Jantina</label>
            <select id="er-gender" class="select">
              <option value="Lelaki" ${rec.gender === 'Lelaki' ? 'selected' : ''}>Lelaki</option>
              <option value="Perempuan" ${rec.gender === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
            </select>
          </div>
          <div class="field">
            <label>Hubungan</label>
            <select id="er-rel" class="select">
              <option value="Suami" ${rec.relationship === 'Suami' ? 'selected' : ''}>Suami</option>
              <option value="Isteri" ${rec.relationship === 'Isteri' ? 'selected' : ''}>Isteri</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>Status Semakan</label>
          <select id="er-status" class="select">
            <option value="Verified" ${rec.status === 'Verified' ? 'selected' : ''}>Verified</option>
            <option value="Pending" ${rec.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Duplicate" ${rec.status === 'Duplicate' ? 'selected' : ''}>Duplicate</option>
            <option value="Archived" ${rec.status === 'Archived' ? 'selected' : ''}>Archived</option>
          </select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:6px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary" id="er-save-btn">Simpan Perubahan</button>
        </div>
      </form>
    `);

    document.getElementById('edit-rec-form').onsubmit = async function (e) {
      e.preventDefault();
      const btn = document.getElementById('er-save-btn');
      btn.disabled = true;
      const statusVal = document.getElementById('er-status').value;
      const res = await KifaalahAPI.call('record.update', {
        id: rec.id,
        full_name: document.getElementById('er-name').value.trim(),
        gender: document.getElementById('er-gender').value,
        relationship: document.getElementById('er-rel').value,
        status: statusVal,
        duplicate_flag: statusVal === 'Duplicate'
      });
      if (res.success) {
        KifaalahApp.closeModal();
        KifaalahApp.toast(res.message, 'success');
        KifaalahApp.refreshBoot(true);
      } else {
        KifaalahApp.toast(res.message, 'error');
        btn.disabled = false;
      }
    };
  }

  // ============================================
  // SKRIN 5A: DIREKTORI ORGANISASI
  // ============================================
  function renderOrganizationsView(boot) {
    const orgs = (boot.organizations || []).filter(function (o) {
      return filterState.orgTypeFilter === 'ALL' || o.type === filterState.orgTypeFilter;
    });
    const assigns = boot.picAssignments || [];
    const users = boot.users || [];
    const userMap = {};
    users.forEach(function (u) { userMap[u.id] = u; });

    const countByOrg = {};
    (boot.records || []).forEach(function (r) { countByOrg[r.organization_id] = (countByOrg[r.organization_id] || 0) + 1; });

    return `
      <section class="page-header">
        <div>
          <h1 class="page-h1">Direktori Organisasi (PBT &amp; Syarikat)</h1>
          <p class="page-sub">Urus organisasi berdaftar, logo rasmi, PIC yang ditugaskan, dan sasaran penyerahan.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <div class="tabs-bar">
            <button type="button" class="tab-btn ${filterState.orgTypeFilter === 'ALL' ? 'active' : ''}" onclick="KifaalahAdminViews.setOrgFilter('ALL')">Semua</button>
            <button type="button" class="tab-btn ${filterState.orgTypeFilter === 'PBT' ? 'active' : ''}" onclick="KifaalahAdminViews.setOrgFilter('PBT')">PBT</button>
            <button type="button" class="tab-btn ${filterState.orgTypeFilter === 'Company' ? 'active' : ''}" onclick="KifaalahAdminViews.setOrgFilter('Company')">Syarikat</button>
          </div>
          <button type="button" class="btn btn-primary" onclick="KifaalahAdminViews.openOrgModal(null)">
            <span class="ms-icon" style="font-size:18px;">add</span> Tambah Organisasi
          </button>
        </div>
      </section>

      <section class="card" style="padding:0;overflow:hidden;">
        ${orgs.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Organisasi</th>
                  <th>Kategori</th>
                  <th>PIC Ditugaskan</th>
                  <th>Penyerahan</th>
                  <th>Status</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                ${orgs.map(function (o) {
                  const orgPics = assigns.filter(function (a) { return a.organization_id === o.id; })
                    .map(function (a) { return userMap[a.user_id]; }).filter(Boolean);
                  const cnt = countByOrg[o.id] || 0;
                  return `
                    <tr>
                      <td>
                        <div style="display:flex;align-items:center;gap:10px;">
                          ${o.logo_url ? `<img src="${U.escapeHtml(o.logo_url)}" style="width:36px;height:36px;border-radius:8px;object-fit:contain;border:1px solid var(--border);background:#fff;" />` : `<div class="brand-mark" style="width:36px;height:36px;"><span class="ms-icon">corporate_fare</span></div>`}
                          <div>
                            <div style="font-weight:600;">${U.escapeHtml(o.name)}</div>
                            <div style="font-size:11.5px;color:var(--text-secondary);">${U.escapeHtml(o.id)} ${o.contact_phone ? '• ' + U.escapeHtml(o.contact_phone) : ''}</div>
                          </div>
                        </div>
                      </td>
                      <td><span class="badge ${o.type === 'PBT' ? 'badge-info' : 'badge-neutral'}">${U.escapeHtml(o.type || 'PBT')}</span></td>
                      <td>
                        <div style="display:flex;gap:4px;flex-wrap:wrap;">
                          ${orgPics.length ? orgPics.map(function (u) { return `<span class="badge badge-neutral">${U.escapeHtml(u.name || u.email)}</span>`; }).join('') : `<span style="font-size:12px;color:var(--text-secondary);">Belum ditugaskan</span>`}
                        </div>
                      </td>
                      <td><strong>${cnt}</strong> ${o.expected_count ? '<span style="color:var(--text-secondary);font-size:12px;">/ ' + U.escapeHtml(o.expected_count) + '</span>' : ''}</td>
                      <td><span class="badge ${o.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${U.escapeHtml(o.status)}</span></td>
                      <td>
                        <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahAdminViews.openOrgModal('${U.escapeHtml(o.id)}')">Sunting</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state"><div class="empty-icon"><span class="ms-icon">corporate_fare</span></div><div>Belum ada organisasi. Klik "Tambah Organisasi" untuk bermula.</div></div>`}
      </section>
    `;
  }

  function openOrgModal(orgId) {
    const boot = KifaalahApp.getBoot();
    const org = orgId ? (boot.organizations || []).find(function (o) { return o.id === orgId; }) : null;

    KifaalahApp.openModal(org ? 'Sunting Organisasi' : 'Tambah Organisasi Baharu', `
      <form id="org-modal-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>Nama Organisasi <span style="color:var(--danger)">*</span></label>
          <input id="om-name" class="input" type="text" placeholder="Contoh: Majlis Bandaraya Shah Alam" value="${U.escapeHtml(org ? org.name : '')}" required />
        </div>
        <div class="grid-2">
          <div class="field">
            <label>Kategori</label>
            <select id="om-type" class="select">
              <option value="PBT" ${(!org || org.type === 'PBT') ? 'selected' : ''}>PBT</option>
              <option value="Company" ${(org && org.type === 'Company') ? 'selected' : ''}>Syarikat (Company)</option>
              <option value="Agency" ${(org && org.type === 'Agency') ? 'selected' : ''}>Agensi / Lain-lain</option>
            </select>
          </div>
          <div class="field">
            <label>Status</label>
            <select id="om-status" class="select">
              <option value="Active" ${(!org || org.status === 'Active') ? 'selected' : ''}>Active</option>
              <option value="Inactive" ${(org && org.status === 'Inactive') ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label>Telefon / WhatsApp (Pilihan)</label>
            <input id="om-phone" class="input" type="text" placeholder="0123456789" value="${U.escapeHtml(org ? org.contact_phone : '')}" />
          </div>
          <div class="field">
            <label>E-mel Rasmi (Pilihan)</label>
            <input id="om-email" class="input" type="email" placeholder="hr@organisasi.gov.my" value="${U.escapeHtml(org ? org.contact_email : '')}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label>Alamat (Pilihan)</label>
            <input id="om-address" class="input" type="text" value="${U.escapeHtml(org ? org.address : '')}" />
          </div>
          <div class="field">
            <label>Jangkaan Bil. Pekerja (Pilihan)</label>
            <input id="om-expected" class="input" type="number" min="0" value="${U.escapeHtml(org ? org.expected_count : '')}" />
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:6px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary" id="om-save-btn">Simpan Organisasi</button>
        </div>
      </form>
    `);

    document.getElementById('org-modal-form').onsubmit = async function (e) {
      e.preventDefault();
      const btn = document.getElementById('om-save-btn');
      btn.disabled = true;
      const res = await KifaalahAPI.call('org.save', {
        id: org ? org.id : '',
        name: document.getElementById('om-name').value.trim(),
        type: document.getElementById('om-type').value,
        status: document.getElementById('om-status').value,
        contact_phone: document.getElementById('om-phone').value.trim(),
        contact_email: document.getElementById('om-email').value.trim(),
        address: document.getElementById('om-address').value.trim(),
        expected_count: document.getElementById('om-expected').value.trim(),
        logo_url: org ? org.logo_url : ''
      });
      if (res.success) {
        KifaalahApp.closeModal();
        KifaalahApp.toast(res.message, 'success');
        KifaalahApp.refreshBoot(true);
      } else {
        KifaalahApp.toast(res.message, 'error');
        btn.disabled = false;
      }
    };
  }

  // ============================================
  // SKRIN 5B: AKAUN PIC & PENTADBIR (GOOGLE OAUTH)
  // ============================================
  function renderAccessView(boot) {
    const users = boot.users || [];
    const assigns = boot.picAssignments || [];
    const orgs = boot.organizations || [];
    const orgMap = {};
    orgs.forEach(function (o) { orgMap[o.id] = o.name; });

    return `
      <section class="page-header">
        <div>
          <h1 class="page-h1">Akaun PIC &amp; Akses Pentadbir</h1>
          <p class="page-sub">Hanya e-mel Google yang didaftarkan di sini dan berstatus Aktif dibenarkan log masuk melalui Google OAuth 2.0.</p>
        </div>
        <button type="button" class="btn btn-primary" onclick="KifaalahAdminViews.openUserModal(null)">
          <span class="ms-icon" style="font-size:18px;">person_add</span> Daftarkan Akaun Google
        </button>
      </section>

      <section class="card" style="padding:0;overflow:hidden;">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Pengguna</th>
                <th>E-mel Google Terotorisasi</th>
                <th>Peranan</th>
                <th>Skop Organisasi</th>
                <th>Status</th>
                <th>Log Masuk Terakhir</th>
                <th>Tindakan</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(function (u) {
                const uOrgs = assigns.filter(function (a) { return a.user_id === u.id; })
                  .map(function (a) { return orgMap[a.organization_id] || a.organization_id; });
                return `
                  <tr>
                    <td>
                      <div style="font-weight:600;">${U.escapeHtml(u.name || '-')}</div>
                      ${u.phone ? `<div style="font-size:11.5px;color:var(--text-secondary);">${U.escapeHtml(u.phone)}</div>` : ''}
                    </td>
                    <td><code>${U.escapeHtml(u.email)}</code></td>
                    <td><span class="badge ${u.role === 'Super Admin' ? 'badge-success' : (u.role === 'Admin' ? 'badge-info' : 'badge-neutral')}">${U.escapeHtml(u.role)}</span></td>
                    <td>
                      ${u.role === 'PIC'
                        ? (uOrgs.length ? uOrgs.map(function (n) { return `<span class="badge badge-neutral" style="margin:2px;">${U.escapeHtml(n)}</span>`; }).join('') : '<span style="color:var(--danger);font-size:12px;">Tiada Tugasan</span>')
                        : '<span class="badge badge-info">Akses Global</span>'}
                    </td>
                    <td><span class="badge ${u.status === 'Active' ? 'badge-success' : 'badge-danger'}">${U.escapeHtml(u.status)}</span></td>
                    <td style="font-size:12px;color:var(--text-secondary);">${u.last_login ? U.formatDateTimeMYT(u.last_login) : 'Belum pernah'}</td>
                    <td>
                      <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahAdminViews.openUserModal('${U.escapeHtml(u.id)}')">Urus Skop</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function openUserModal(userId) {
    const boot = KifaalahApp.getBoot();
    const user = userId ? (boot.users || []).find(function (u) { return u.id === userId; }) : null;
    const orgs = boot.organizations || [];
    const currentOrgIds = user ? (boot.picAssignments || []).filter(function (a) { return a.user_id === user.id; }).map(function (a) { return a.organization_id; }) : [];

    KifaalahApp.openModal(user ? 'Kemas Kini Akses Akaun' : 'Daftarkan Akaun Google Baharu', `
      <form id="user-modal-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>E-mel Google <span style="color:var(--danger)">*</span></label>
          <input id="um-email" class="input" type="email" placeholder="nama@organisasi.gov.my" value="${U.escapeHtml(user ? user.email : '')}" required />
        </div>
        <div class="grid-2">
          <div class="field">
            <label>Nama Penuh</label>
            <input id="um-name" class="input" type="text" value="${U.escapeHtml(user ? user.name : '')}" />
          </div>
          <div class="field">
            <label>No. WhatsApp (untuk Notifikasi)</label>
            <input id="um-phone" class="input" type="text" placeholder="0123456789" value="${U.escapeHtml(user ? user.phone : '')}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label>Peranan</label>
            <select id="um-role" class="select">
              <option value="PIC" ${(!user || user.role === 'PIC') ? 'selected' : ''}>PIC Organisasi</option>
              <option value="Admin" ${(user && user.role === 'Admin') ? 'selected' : ''}>Admin Tambahan</option>
              <option value="Super Admin" ${(user && user.role === 'Super Admin') ? 'selected' : ''}>Super Admin</option>
            </select>
          </div>
          <div class="field">
            <label>Status Akses</label>
            <select id="um-status" class="select">
              <option value="Active" ${(!user || user.status === 'Active') ? 'selected' : ''}>Active</option>
              <option value="Revoked" ${(user && user.status !== 'Active') ? 'selected' : ''}>Revoked (Cabut Akses)</option>
            </select>
          </div>
        </div>
        <div id="um-orgs-box" class="field">
          <label>Organisasi Ditugaskan (Untuk Peranan PIC)</label>
          <div style="max-height:150px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:6px;background:var(--bg-subtle);">
            ${orgs.length ? orgs.map(function (o) {
              const chk = currentOrgIds.indexOf(o.id) > -1 ? 'checked' : '';
              return `<label style="display:flex;align-items:center;gap:8px;font-weight:500;cursor:pointer;"><input type="checkbox" name="um-org" value="${U.escapeHtml(o.id)}" ${chk} style="accent-color:var(--primary);" /> ${U.escapeHtml(o.name)}</label>`;
            }).join('') : '<span style="font-size:12px;color:var(--text-secondary);">Tiada organisasi dicipta lagi.</span>'}
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:6px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary" id="um-save-btn">Simpan Akaun</button>
        </div>
      </form>
    `);

    const roleSel = document.getElementById('um-role');
    const orgsBox = document.getElementById('um-orgs-box');
    function syncOrgBoxVis() { orgsBox.style.display = roleSel.value === 'PIC' ? 'flex' : 'none'; }
    roleSel.onchange = syncOrgBoxVis;
    syncOrgBoxVis();

    document.getElementById('user-modal-form').onsubmit = async function (e) {
      e.preventDefault();
      const btn = document.getElementById('um-save-btn');
      btn.disabled = true;
      const orgIds = Array.from(document.querySelectorAll('input[name="um-org"]:checked')).map(function (el) { return el.value; });
      const res = await KifaalahAPI.call('user.save', {
        id: user ? user.id : '',
        email: document.getElementById('um-email').value.trim(),
        name: document.getElementById('um-name').value.trim(),
        phone: document.getElementById('um-phone').value.trim(),
        role: roleSel.value,
        status: document.getElementById('um-status').value,
        organization_ids: orgIds
      });
      if (res.success) {
        KifaalahApp.closeModal();
        KifaalahApp.toast(res.message, 'success');
        KifaalahApp.refreshBoot(true);
      } else {
        KifaalahApp.toast(res.message, 'error');
        btn.disabled = false;
      }
    };
  }

  // ============================================
  // SKRIN 6: KOD QR & PENGURUSAN TEMPOH PENYERAHAN
  // ============================================
  function renderQrPeriodsView(boot) {
    const orgs = boot.organizations || [];
    const qrTokens = boot.qrTokens || [];
    const globalPeriod = boot.period || {};
    const periods = boot.periods || [];
    const isSuper = (boot.user && boot.user.role === 'Super Admin');

    return `
      <section class="page-header">
        <div>
          <h1 class="page-h1">Kod QR &amp; Tempoh Penyerahan</h1>
          <p class="page-sub">Jana pautan QR unik (token buram) dan kawal tetingkap masa penyerahan borang (Asia/Kuala_Lumpur).</p>
        </div>
        <button type="button" class="btn btn-primary" onclick="KifaalahAdminViews.openNewQrModal()">
          <span class="ms-icon" style="font-size:18px;">qr_code_2</span> Jana Kod QR / Kempen
        </button>
      </section>

      ${isSuper ? `
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Kawalan Tempoh Penyerahan Global</h2>
              <div style="font-size:12.5px;color:var(--text-secondary);">Dikuatkuasakan di pelayan mengikut zon masa <strong>Asia/Kuala_Lumpur (MYT)</strong></div>
            </div>
            <span class="badge ${globalPeriod.isOpen ? 'badge-success' : (globalPeriod.status === 'paused' || globalPeriod.status === 'scheduled' ? 'badge-warning' : 'badge-danger')}">
              Status Semasa: ${U.escapeHtml((globalPeriod.status || 'closed').toUpperCase())}
            </span>
          </div>
          <form id="global-period-form" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;align-items:end;">
            <div class="field">
              <label>Tarikh &amp; Masa Mula (MYT)</label>
              <input id="gp-start" class="input" type="datetime-local" value="${U.escapeHtml(globalPeriod.start_at || '')}" />
            </div>
            <div class="field">
              <label>Tarikh &amp; Masa Tamat (MYT)</label>
              <input id="gp-end" class="input" type="datetime-local" value="${U.escapeHtml(globalPeriod.end_at || '')}" />
            </div>
            <div class="field">
              <label>Kawalan Manual</label>
              <select id="gp-status" class="select">
                <option value="open" ${globalPeriod.manual_status === 'open' ? 'selected' : ''}>Buka Mengikut Jadual (Open)</option>
                <option value="paused" ${globalPeriod.manual_status === 'paused' ? 'selected' : ''}>Tangguh Sementara (Paused)</option>
                <option value="closed" ${globalPeriod.manual_status === 'closed' ? 'selected' : ''}>Tutup Secara Manual (Closed)</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="submit" class="btn btn-primary" style="flex:1;">Simpan Tempoh</button>
              <button type="button" class="btn btn-secondary" onclick="KifaalahAdminViews.openPeriodOverrideModal()">+ Override Organisasi</button>
            </div>
          </form>
          ${periods.filter(function (p) { return p.scope === 'organization'; }).length ? `
            <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);">
              <div style="font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:8px;">OVERRIDE KHUSUS ORGANISASI</div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                ${periods.filter(function (p) { return p.scope === 'organization'; }).map(function (p) {
                  const orgName = (orgs.find(function (o) { return o.id === p.organization_id; }) || {}).name || p.organization_id;
                  return `<span class="badge badge-info">${U.escapeHtml(orgName)}: ${U.escapeHtml(p.manual_status)} (${U.escapeHtml((p.start_at || '').replace('T', ' '))} → ${U.escapeHtml((p.end_at || '').replace('T', ' '))})</span>`;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </section>
      ` : ''}

      <section class="grid-3">
        ${qrTokens.map(function (q) {
          const org = orgs.find(function (o) { return o.id === q.organization_id; }) || { name: q.organization_id };
          const url = KifaalahExport.buildPublicQrUrl(q.token);
          const isAct = q.status === 'Active';
          return `
            <div class="card" style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <div style="font-weight:700;font-size:14.5px;">${U.escapeHtml(org.name)}</div>
                  <div style="font-size:12px;color:var(--text-secondary);">${U.escapeHtml(q.campaign_name || 'Kod QR Rasmi')}</div>
                </div>
                <span class="badge ${isAct ? 'badge-success' : 'badge-danger'}">${U.escapeHtml(q.status)}</span>
              </div>

              <div style="display:flex;justify-content:center;padding:12px;background:#fff;border:1px solid var(--border);border-radius:12px;">
                ${KifaalahExport.renderQrSvg(url, 145)}
              </div>

              <div style="display:flex;gap:6px;">
                <input class="input" style="font-size:11.5px;min-height:34px;" type="text" value="${U.escapeHtml(url)}" readonly />
                <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahApp.copyText('${U.escapeHtml(url)}')">Salin</button>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahExport.downloadQrPng('${U.escapeHtml(url)}', '${U.escapeHtml(org.name)}')">Muat Turun PNG</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahExport.printQrPoster('${U.escapeHtml(url)}', '${U.escapeHtml(org.name)}', '${U.escapeHtml(q.campaign_name || '')}')">Cetak PDF</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahAdminViews.toggleQrStatus('${U.escapeHtml(q.id)}', '${U.escapeHtml(q.organization_id)}', '${isAct ? 'Disabled' : 'Active'}')">
                  ${isAct ? 'Nyahaktifkan' : 'Aktifkan'}
                </button>
                <button type="button" class="btn btn-warning-soft btn-sm" onclick="KifaalahAdminViews.regenerateQr('${U.escapeHtml(q.id)}', '${U.escapeHtml(q.organization_id)}')">Jana Semula</button>
              </div>
            </div>
          `;
        }).join('') || `<div class="card empty-state" style="grid-column:1/-1;">Belum ada kod QR dijana.</div>`}
      </section>
    `;
  }

  function bindQrPeriodsEvents() {
    const f = document.getElementById('global-period-form');
    if (f) {
      f.onsubmit = async function (e) {
        e.preventDefault();
        const res = await KifaalahAPI.call('period.save', {
          scope: 'global',
          start_at: document.getElementById('gp-start').value,
          end_at: document.getElementById('gp-end').value,
          manual_status: document.getElementById('gp-status').value
        });
        if (res.success) {
          KifaalahApp.toast(res.message, 'success');
          KifaalahApp.refreshBoot(true);
        } else {
          KifaalahApp.toast(res.message, 'error');
        }
      };
    }
  }

  function openNewQrModal() {
    const orgs = KifaalahApp.getBoot().organizations || [];
    KifaalahApp.openModal('Jana Kod QR / Kempen Baharu', `
      <form id="new-qr-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>Organisasi</label>
          <select id="nq-org" class="select" required>
            ${orgs.map(function (o) { return `<option value="${U.escapeHtml(o.id)}">${U.escapeHtml(o.name)}</option>`; }).join('')}
          </select>
        </div>
        <div class="field">
          <label>Nama Kempen</label>
          <input id="nq-camp" class="input" type="text" value="Kempen Pengumpulan Data 2026" required />
        </div>
        <div class="field">
          <label>Tarikh Luput (Pilihan)</label>
          <input id="nq-exp" class="input" type="date" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary">Jana Kod QR</button>
        </div>
      </form>
    `);
    document.getElementById('new-qr-form').onsubmit = async function (e) {
      e.preventDefault();
      const res = await KifaalahAPI.call('qr.save', {
        organization_id: document.getElementById('nq-org').value,
        campaign_name: document.getElementById('nq-camp').value.trim(),
        expires_at: document.getElementById('nq-exp').value,
        status: 'Active'
      });
      if (res.success) {
        KifaalahApp.closeModal();
        KifaalahApp.toast(res.message, 'success');
        KifaalahApp.refreshBoot(true);
      } else KifaalahApp.toast(res.message, 'error');
    };
  }

  function openPeriodOverrideModal() {
    const orgs = KifaalahApp.getBoot().organizations || [];
    KifaalahApp.openModal('Tetapan Tempoh Khusus Organisasi', `
      <form id="po-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>Organisasi</label>
          <select id="po-org" class="select" required>
            ${orgs.map(function (o) { return `<option value="${U.escapeHtml(o.id)}">${U.escapeHtml(o.name)}</option>`; }).join('')}
          </select>
        </div>
        <div class="field"><label>Mula (MYT)</label><input id="po-start" class="input" type="datetime-local" required /></div>
        <div class="field"><label>Tamat (MYT)</label><input id="po-end" class="input" type="datetime-local" required /></div>
        <div class="field">
          <label>Status</label>
          <select id="po-status" class="select">
            <option value="open">Open</option>
            <option value="paused">Paused</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan Override</button>
        </div>
      </form>
    `);
    document.getElementById('po-form').onsubmit = async function (e) {
      e.preventDefault();
      const res = await KifaalahAPI.call('period.save', {
        scope: 'organization',
        organization_id: document.getElementById('po-org').value,
        start_at: document.getElementById('po-start').value,
        end_at: document.getElementById('po-end').value,
        manual_status: document.getElementById('po-status').value
      });
      if (res.success) {
        KifaalahApp.closeModal();
        KifaalahApp.toast(res.message, 'success');
        KifaalahApp.refreshBoot(true);
      } else KifaalahApp.toast(res.message, 'error');
    };
  }

  async function toggleQrStatus(id, orgId, nextStatus) {
    const res = await KifaalahAPI.call('qr.save', { id: id, organization_id: orgId, status: nextStatus });
    if (res.success) { KifaalahApp.toast(res.message, 'success'); KifaalahApp.refreshBoot(true); }
    else KifaalahApp.toast(res.message, 'error');
  }

  async function regenerateQr(id, orgId) {
    if (!confirm('Menjana semula kod QR akan mematikan pautan QR lama. Teruskan?')) return;
    const res = await KifaalahAPI.call('qr.save', { id: id, organization_id: orgId, mode: 'regenerate' });
    if (res.success) { KifaalahApp.toast(res.message, 'success'); KifaalahApp.refreshBoot(true); }
    else KifaalahApp.toast(res.message, 'error');
  }

  // ============================================
  // SKRIN 7: PENJENAMAAN, TEMA, RAHSIA, MIGRASI & LOG AUDIT
  // ============================================
  function renderBrandingAuditView(boot, secretsStatus) {
    const s = boot.settings || {};
    const orgs = boot.organizations || [];
    const logs = (boot.activityLog || []).filter(function (l) {
      if (!filterState.logSearch) return true;
      const q = filterState.logSearch.toLowerCase();
      return (l.actor_email + ' ' + l.actor_name + ' ' + l.action + ' ' + l.target_id).toLowerCase().indexOf(q) > -1;
    });
    const isSuper = boot.user && boot.user.role === 'Super Admin';
    const primaryHex = s.THEME_PRIMARY || '#10B981';
    const ratio = U.contrastRatio(primaryHex, '#FFFFFF').toFixed(1);

    return `
      <section class="page-header">
        <div>
          <span class="badge badge-success" style="margin-bottom:6px;">STUDIO PENJENAMAAN &amp; AUDIT</span>
          <h1 class="page-h1">Penjenamaan, Tema, Keselamatan &amp; Log Audit</h1>
          <p class="page-sub">Urus logo Kifaalah dan organisasi, palet warna tema, kredensial Script Properties, migrasi data, dan jejak audit.</p>
        </div>
      </section>

      ${isSuper ? `
        <section class="grid-3">
          <!-- Logo Management -->
          <div class="card" style="display:flex;flex-direction:column;gap:14px;">
            <h2 class="card-title">Pengurusan Logo</h2>
            <div style="background:var(--bg-subtle);border-radius:12px;padding:12px;">
              <div style="font-size:12px;font-weight:600;margin-bottom:8px;">Logo Utama Sistem Kifaalah</div>
              <div style="display:flex;align-items:center;gap:12px;">
                ${s.MASTER_LOGO_URL ? `<img src="${U.escapeHtml(s.MASTER_LOGO_URL)}" style="width:48px;height:48px;border-radius:10px;object-fit:contain;background:#fff;border:1px solid var(--border);" />` : `<div class="brand-mark" style="width:48px;height:48px;"><span class="ms-icon">shield_person</span></div>`}
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                    Muat Naik <input id="upload-master-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden />
                  </label>
                  ${s.MASTER_LOGO_URL ? `<button type="button" class="btn btn-danger-soft btn-sm" onclick="KifaalahAdminViews.removeMasterLogo()">Padam</button>` : ''}
                </div>
              </div>
            </div>

            <div style="background:var(--bg-subtle);border-radius:12px;padding:12px;">
              <div style="font-size:12px;font-weight:600;margin-bottom:8px;">Logo Khusus Organisasi</div>
              <select id="logo-org-select" class="select" style="margin-bottom:10px;">
                ${orgs.map(function (o) { return `<option value="${U.escapeHtml(o.id)}">${U.escapeHtml(o.name)}</option>`; }).join('')}
              </select>
              <label class="dropzone" style="display:block;">
                <span class="ms-icon" style="font-size:24px;color:var(--primary);">upload_file</span>
                <div style="font-size:12px;font-weight:600;margin-top:4px;">Pilih Fail Logo Organisasi (PNG/JPG/SVG, Maks 2MB)</div>
                <input id="upload-org-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden />
              </label>
            </div>
          </div>

          <!-- Color Theme & Mode -->
          <div class="card" style="display:flex;flex-direction:column;gap:14px;">
            <h2 class="card-title">Tema Warna &amp; Paparan</h2>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahAdminViews.applyPreset('#10B981','#0EA5E9')"><span class="status-dot" style="background:#10B981;"></span> Mint Lalai</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahAdminViews.applyPreset('#2563EB','#0EA5E9')"><span class="status-dot" style="background:#2563EB;"></span> Royal Navy</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahAdminViews.applyPreset('#059669','#0284C7')"><span class="status-dot" style="background:#059669;"></span> Forest Green</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="KifaalahAdminViews.applyPreset('#0D9488','#38BDF8')"><span class="status-dot" style="background:#0D9488;"></span> Warm Teal</button>
            </div>

            <div class="field">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label>Warna Utama (HEX)</label>
                <span class="badge ${Number(ratio) >= 3 ? 'badge-success' : 'badge-warning'}">Kontras ${ratio}:1</span>
              </div>
              <div style="display:flex;gap:8px;">
                <input id="theme-primary-picker" type="color" value="${U.escapeHtml(primaryHex)}" style="width:46px;height:40px;border:1px solid var(--border);border-radius:8px;padding:2px;cursor:pointer;" />
                <input id="theme-primary-hex" class="input" type="text" value="${U.escapeHtml(primaryHex)}" />
              </div>
            </div>

            <div class="field">
              <label>Mod Paparan Lalai Portal</label>
              <select id="theme-default-mode" class="select">
                <option value="light" ${s.DEFAULT_MODE !== 'dark' ? 'selected' : ''}>Light Mode (Lalai)</option>
                <option value="dark" ${s.DEFAULT_MODE === 'dark' ? 'selected' : ''}>Dark Mode</option>
              </select>
            </div>

            <div class="field">
              <label>Polisi Duplikasi No. Kad Pengenalan</label>
              <select id="theme-dup-policy" class="select">
                <option value="FLAG_ALLOW" ${s.DUPLICATE_POLICY === 'FLAG_ALLOW' ? 'selected' : ''}>Rekod &amp; Tandakan Amaran (Flag for Admin Review)</option>
                <option value="BLOCK" ${s.DUPLICATE_POLICY === 'BLOCK' ? 'selected' : ''}>Sekat Penyerahan Berulang (Block)</option>
              </select>
            </div>

            <div style="display:flex;gap:8px;margin-top:auto;">
              <button type="button" class="btn btn-primary" style="flex:1;" onclick="KifaalahAdminViews.saveThemeSettings()">Simpan Tema</button>
              <button type="button" class="btn btn-secondary" onclick="KifaalahAdminViews.resetThemeSettings()">Reset Lalai</button>
            </div>
          </div>

          <!-- Script Properties Secrets & Database Migration -->
          <div class="card" style="display:flex;flex-direction:column;gap:14px;">
            <h2 class="card-title">Kredensial Keselamatan (Script Properties)</h2>
            <p style="margin:0;font-size:12px;color:var(--text-secondary);">Nilai rahsia disimpan secara eksklusif dalam Script Properties GAS dan tidak pernah dihantar ke pelayar secara mentah.</p>

            <div class="field">
              <label>Google Client ID (OAuth 2.0)</label>
              <input id="sec-google-id" class="input" type="text" placeholder="${secretsStatus && secretsStatus.GOOGLE_CLIENT_ID && secretsStatus.GOOGLE_CLIENT_ID.ada ? 'Tersimpan: ' + secretsStatus.GOOGLE_CLIENT_ID.tersamar : 'Belum ditetapkan (xxxx.apps.googleusercontent.com)'}" />
            </div>
            <div class="field">
              <label>Token API Fonnte (WhatsApp)</label>
              <input id="sec-fonnte" class="input" type="password" placeholder="${secretsStatus && secretsStatus.FONNTE_TOKEN && secretsStatus.FONNTE_TOKEN.ada ? 'Tersimpan: ' + secretsStatus.FONNTE_TOKEN.tersamar : 'Belum ditetapkan'}" />
              <span class="hint">Biarkan kosong untuk kekal. Taip <code>__HAPUS__</code> untuk memadam.</span>
            </div>
            <button type="button" class="btn btn-primary" onclick="KifaalahAdminViews.saveSecrets()">Simpan Rahsia dengan Selamat</button>

            <div style="border-top:1px solid var(--border);padding-top:12px;margin-top:4px;">
              <h3 style="margin:0 0 6px;font-size:14px;font-weight:700;">Migrasi &amp; Delta-Sync Pangkalan Data</h3>
              <div class="field" style="margin-bottom:8px;">
                <input id="mig-source-id" class="input" type="text" placeholder="ID atau URL Google Spreadsheet LAMA" />
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" onclick="KifaalahAdminViews.runMigration(true)">Imbas (Dry-Run)</button>
                <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="KifaalahAdminViews.runMigration(false)">Jalankan Migrasi</button>
              </div>
            </div>
          </div>
        </section>
      ` : ''}

      <!-- Activity Audit Log -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Log Aktiviti &amp; Jejak Audit Sistem</h2>
            <div style="font-size:12px;color:var(--text-secondary);">Segala rahsia dan kata laluan disamarkan secara automatik</div>
          </div>
          <input id="log-search-inp" class="input" style="max-width:280px;" type="text" placeholder="Tapis log mengikut aktor / aksi..." value="${U.escapeHtml(filterState.logSearch)}" />
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Masa (MYT)</th>
                <th>Aktor</th>
                <th>Tindakan</th>
                <th>Sasaran</th>
                <th>Ringkasan Metadata</th>
              </tr>
            </thead>
            <tbody>
              ${logs.slice(0, 40).map(function (l) {
                return `
                  <tr>
                    <td style="font-size:12px;white-space:nowrap;">${U.formatDateTimeMYT(l.created_at)}</td>
                    <td><strong>${U.escapeHtml(l.actor_name || l.actor_email)}</strong></td>
                    <td><span class="badge badge-info">${U.escapeHtml(l.action)}</span></td>
                    <td>${U.escapeHtml(l.target_type)} <code style="font-size:11.5px;">${U.escapeHtml(l.target_id)}</code></td>
                    <td style="font-size:12px;color:var(--text-secondary);max-width:340px;word-break:break-word;">${U.escapeHtml(l.metadata)}</td>
                  </tr>
                `;
              }).join('') || `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);">Tiada rekod audit sepadan.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function bindBrandingEvents() {
    const picker = document.getElementById('theme-primary-picker');
    const hexInp = document.getElementById('theme-primary-hex');
    if (picker && hexInp) {
      picker.oninput = function () {
        hexInp.value = this.value;
        document.documentElement.style.setProperty('--primary', this.value);
      };
      hexInp.oninput = function () {
        if (/^#[0-9A-Fa-f]{6}$/.test(this.value)) {
          picker.value = this.value;
          document.documentElement.style.setProperty('--primary', this.value);
        }
      };
    }

    const masterUp = document.getElementById('upload-master-logo');
    if (masterUp) masterUp.onchange = function () { handleLogoFileUpload(this.files[0], 'master', ''); };

    const orgUp = document.getElementById('upload-org-logo');
    if (orgUp) orgUp.onchange = function () {
      const orgId = document.getElementById('logo-org-select').value;
      handleLogoFileUpload(this.files[0], 'organization', orgId);
    };

    const logInp = document.getElementById('log-search-inp');
    if (logInp) logInp.oninput = function () {
      filterState.logSearch = this.value;
      KifaalahApp.renderCurrentView(true);
    };
  }

  function handleLogoFileUpload(file, targetType, orgId) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      KifaalahApp.toast('Saiz fail melebihi had maksimum 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async function () {
      KifaalahApp.toast('Memuat naik logo ke Google Drive...', 'info');
      const res = await KifaalahAPI.call('branding.uploadLogo', {
        base64: reader.result,
        mimeType: file.type,
        fileName: file.name,
        targetType: targetType,
        organization_id: orgId
      });
      if (res.success) {
        KifaalahApp.toast(res.message, 'success');
        KifaalahApp.refreshBoot(true);
      } else {
        KifaalahApp.toast(res.message, 'error');
      }
    };
    reader.readAsDataURL(file);
  }

  async function removeMasterLogo() {
    const res = await KifaalahAPI.call('branding.save', { MASTER_LOGO_URL: '' });
    if (res.success) { KifaalahApp.toast('Logo utama dipadam.', 'success'); KifaalahApp.refreshBoot(true); }
  }

  function applyPreset(primary, secondary) {
    document.getElementById('theme-primary-picker').value = primary;
    document.getElementById('theme-primary-hex').value = primary;
    document.documentElement.style.setProperty('--primary', primary);
    document.documentElement.style.setProperty('--secondary', secondary);
  }

  async function saveThemeSettings() {
    const res = await KifaalahAPI.call('branding.save', {
      THEME_PRIMARY: document.getElementById('theme-primary-hex').value.trim(),
      DEFAULT_MODE: document.getElementById('theme-default-mode').value,
      DUPLICATE_POLICY: document.getElementById('theme-dup-policy').value
    });
    if (res.success) {
      KifaalahApp.toast(res.message, 'success');
      KifaalahApp.refreshBoot(true);
    } else KifaalahApp.toast(res.message, 'error');
  }

  async function resetThemeSettings() {
    applyPreset('#10B981', '#0EA5E9');
    const res = await KifaalahAPI.call('branding.save', {
      THEME_PRIMARY: '#10B981',
      THEME_SECONDARY: '#0EA5E9',
      DEFAULT_MODE: 'light'
    });
    if (res.success) { KifaalahApp.toast('Tema dipulihkan ke lalai.', 'success'); KifaalahApp.refreshBoot(true); }
  }

  async function saveSecrets() {
    const gId = document.getElementById('sec-google-id').value.trim();
    const fTok = document.getElementById('sec-fonnte').value.trim();
    if (!gId && !fTok) {
      KifaalahApp.toast('Masukkan sekurang-kurangnya satu nilai untuk dikemas kini.', 'warning');
      return;
    }
    const res = await KifaalahAPI.call('secrets.save', {
      GOOGLE_CLIENT_ID: gId,
      FONNTE_TOKEN: fTok
    });
    if (res.success) {
      KifaalahApp.toast('Kredensial keselamatan disimpan dalam Script Properties.', 'success');
      KifaalahApp.loadSecretsStatus();
    } else KifaalahApp.toast(res.message, 'error');
  }

  async function runMigration(dryRun) {
    const src = document.getElementById('mig-source-id').value.trim();
    if (!src) { KifaalahApp.toast('Masukkan ID atau URL Spreadsheet lama.', 'warning'); return; }
    if (!dryRun && !confirm('Jalankan migrasi data sebenar ke database aktif?')) return;
    KifaalahApp.toast(dryRun ? 'Mengimbas spreadsheet sumber...' : 'Menjalankan migrasi...', 'info');
    const res = await KifaalahAPI.call('migrasi.run', { sourceIdOrUrl: src, dryRun: dryRun });
    if (!res.success) { KifaalahApp.toast(res.message, 'error'); return; }
    const reportHtml = (res.data.report || []).map(function (r) {
      return `<tr><td><strong>${U.escapeHtml(r.sheet)}</strong></td><td>+${r.inserted}</td><td>~${r.updated}</td><td>${r.skipped}</td></tr>`;
    }).join('');
    KifaalahApp.openModal(dryRun ? 'Keputusan Imbasan Simulasi (Dry-Run)' : 'Laporan Migrasi Selesai', `
      <p style="margin:0 0 12px;font-size:13px;color:var(--text-secondary);">Sumber: <strong>${U.escapeHtml(res.data.sourceName)}</strong></p>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Sheet</th><th>Tambah</th><th>Kemas Kini</th><th>Langkau</th></tr></thead><tbody>${reportHtml}</tbody></table></div>
      <div style="display:flex;justify-content:flex-end;margin-top:14px;"><button type="button" class="btn btn-primary" onclick="KifaalahApp.closeModal()">Tutup</button></div>
    `);
    if (!dryRun) KifaalahApp.refreshBoot(true);
  }

  global.KifaalahAdminViews = {
    filterState: filterState,
    getFiltered: function () { return getFilteredRecords(KifaalahApp.getBoot()); },
    resetRecordFilters: function () {
      filterState.search = ''; filterState.orgId = 'ALL'; filterState.onlyDuplicates = false; filterState.page = 1;
      KifaalahApp.renderCurrentView();
    },
    setPage: function (p) { filterState.page = p; KifaalahApp.renderCurrentView(); },
    setOrgFilter: function (t) { filterState.orgTypeFilter = t; KifaalahApp.renderCurrentView(); },
    renderRecordsView: renderRecordsView,
    bindRecordsEvents: bindRecordsEvents,
    openRecordDrawer: openRecordDrawer,
    renderOrganizationsView: renderOrganizationsView,
    openOrgModal: openOrgModal,
    renderAccessView: renderAccessView,
    openUserModal: openUserModal,
    renderQrPeriodsView: renderQrPeriodsView,
    bindQrPeriodsEvents: bindQrPeriodsEvents,
    openNewQrModal: openNewQrModal,
    openPeriodOverrideModal: openPeriodOverrideModal,
    toggleQrStatus: toggleQrStatus,
    regenerateQr: regenerateQr,
    renderBrandingAuditView: renderBrandingAuditView,
    bindBrandingEvents: bindBrandingEvents,
    removeMasterLogo: removeMasterLogo,
    applyPreset: applyPreset,
    saveThemeSettings: saveThemeSettings,
    resetThemeSettings: resetThemeSettings,
    saveSecrets: saveSecrets,
    runMigration: runMigration
  };
})(window);

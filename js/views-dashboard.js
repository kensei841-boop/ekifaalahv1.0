/**
 * views-dashboard.js — Skrin 2 (Super Admin Overview Dashboard)
 * & Skrin 3 (Organization PIC Scoped Dashboard)
 * Mengikuti susun atur Team Flow / Stitch 1:1 dengan data sebenar daripada GAS.
 */
(function (global) {
  const U = global.KifaalahUtils;

  function renderSuperAdminDashboard(boot) {
    const kpi = boot.kpi || {};
    const orgs = boot.organizations || [];
    const records = boot.records || [];
    const periods = boot.periods || [];
    const logs = boot.activityLog || [];
    const user = boot.user || {};

    // Kira jumlah penyerahan mengikut organisasi
    const countByOrg = {};
    records.forEach(function (r) {
      countByOrg[r.organization_id] = (countByOrg[r.organization_id] || 0) + 1;
    });

    const orgStats = orgs.map(function (o) {
      const count = countByOrg[o.id] || 0;
      const target = Number(o.expected_count) || Math.max(count, 10);
      const pct = Math.min(100, Math.round((count / target) * 100));
      return { org: o, count: count, pct: pct };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 4);

    // Donut SVG geometry (r=46 -> circumference ~289.03)
    const totalRecs = Math.max(kpi.totalRecords || 0, 1);
    const circ = 289.03;
    const empArc = ((kpi.totalEmployees || 0) / totalRecs) * circ;
    const spArc = ((kpi.totalSpouses || 0) / totalRecs) * circ;
    const chArc = ((kpi.totalChildren || 0) / totalRecs) * circ;

    const mytDate = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur',
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date());

    return `
      <!-- Greeting & Date Bar -->
      <section class="page-header">
        <div>
          <h1 class="page-h1">Selamat Datang, ${U.escapeHtml((user.name || 'Admin').split(' ')[0])}!</h1>
          <p class="page-sub">Ringkasan langsung penyerahan data pekerja dan keluarga merentas semua organisasi.</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <div class="badge badge-neutral" style="height:36px;padding:0 14px;background:var(--bg-surface);">
            <span class="ms-icon" style="font-size:17px;color:var(--primary);">calendar_today</span>
            <span>${mytDate} • MYT</span>
          </div>
          <button type="button" class="btn btn-secondary" onclick="KifaalahApp.refreshBoot(true)">
            <span class="ms-icon" style="font-size:18px;">sync</span> Segar Semula
          </button>
        </div>
      </section>

      <!-- 4 KPI Cards -->
      <section class="grid-4">
        <div class="card hoverable kpi-card">
          <div class="kpi-icon" style="background:var(--secondary-tint);color:var(--secondary-tint-text);">
            <span class="ms-icon">corporate_fare</span>
          </div>
          <div>
            <div class="kpi-label">Jumlah Organisasi</div>
            <div class="kpi-val">${kpi.totalOrganizations || 0}</div>
            <div class="kpi-sub">${kpi.activeOrganizations || 0} Aktif (PBT &amp; Syarikat)</div>
          </div>
        </div>

        <div class="card hoverable kpi-card">
          <div class="kpi-icon" style="background:var(--primary-tint);color:var(--primary-tint-text);">
            <span class="ms-icon">group</span>
          </div>
          <div>
            <div class="kpi-label">Penyerahan Pekerja</div>
            <div class="kpi-val">${kpi.totalEmployees || 0}</div>
            <div class="kpi-sub" style="color:var(--primary-tint-text);font-weight:600;">Rekod disahkan sistem</div>
          </div>
        </div>

        <div class="card hoverable kpi-card">
          <div class="kpi-icon" style="background:var(--tertiary-tint);color:var(--tertiary-tint-text);">
            <span class="ms-icon">diversity_1</span>
          </div>
          <div>
            <div class="kpi-label">Ahli Keluarga</div>
            <div class="kpi-val">${kpi.totalFamilyMembers || 0}</div>
            <div class="kpi-sub">${kpi.totalSpouses || 0} Pasangan • ${kpi.totalChildren || 0} Anak</div>
          </div>
        </div>

        <div class="card hoverable kpi-card">
          <div class="kpi-icon" style="background:var(--danger-tint);color:var(--danger-text);">
            <span class="ms-icon">warning</span>
          </div>
          <div>
            <div class="kpi-label">Amaran Duplikasi</div>
            <div class="kpi-val">${kpi.duplicateFlags || 0}</div>
            <button type="button" class="card-link" style="color:var(--danger);margin-top:4px;" onclick="KifaalahApp.navigate('records', { onlyDuplicates: true })">
              Semak sekarang <span class="ms-icon" style="font-size:15px;">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Middle 3-Column Analytics Row -->
      <section class="grid-3">
        <!-- Card 1: Submissions by Organization -->
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div class="card-header">
            <h2 class="card-title">Penyerahan Mengikut Organisasi</h2>
            <button type="button" class="card-link" onclick="KifaalahApp.navigate('organizations')">
              Lihat Semua <span class="ms-icon" style="font-size:15px;">arrow_forward</span>
            </button>
          </div>
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${orgStats.length ? orgStats.map(function (item, idx) {
              const initials = item.org.name.split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();
              const fillColor = idx % 2 === 0 ? 'var(--primary)' : 'var(--secondary)';
              return `
                <div class="progress-row">
                  <div class="progress-meta">
                    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                      <span style="width:28px;height:28px;border-radius:999px;background:var(--primary-tint);color:var(--primary-tint-text);display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">${U.escapeHtml(initials)}</span>
                      <span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${U.escapeHtml(item.org.name)}</span>
                    </div>
                    <span style="font-weight:600;flex-shrink:0;">${item.count} (${item.pct}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${item.pct}%;background:${fillColor};"></div>
                  </div>
                </div>
              `;
            }).join('') : `<div class="empty-state" style="padding:20px;">Belum ada organisasi didaftarkan.</div>`}
          </div>
        </div>

        <!-- Card 2: Family Composition Donut Chart -->
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div class="card-header">
            <h2 class="card-title">Komposisi Data Keluarga</h2>
            <span class="badge badge-neutral">Live</span>
          </div>
          <div style="display:flex;justify-content:center;margin:6px 0;">
            <div style="position:relative;width:168px;height:168px;display:flex;align-items:center;justify-content:center;">
              <svg viewBox="0 0 120 120" style="width:100%;height:100%;transform:rotate(-90deg);">
                <circle cx="60" cy="60" r="46" fill="none" stroke="var(--bg-subtle)" stroke-width="14"></circle>
                ${kpi.totalRecords > 0 ? `
                  <circle cx="60" cy="60" r="46" fill="none" stroke="var(--primary)" stroke-width="14" stroke-dasharray="${empArc.toFixed(1)} ${circ}" stroke-dashoffset="0" stroke-linecap="round"></circle>
                  <circle cx="60" cy="60" r="46" fill="none" stroke="var(--secondary)" stroke-width="14" stroke-dasharray="${spArc.toFixed(1)} ${circ}" stroke-dashoffset="-${empArc.toFixed(1)}" stroke-linecap="round"></circle>
                  <circle cx="60" cy="60" r="46" fill="none" stroke="var(--tertiary)" stroke-width="14" stroke-dasharray="${chArc.toFixed(1)} ${circ}" stroke-dashoffset="-${(empArc + spArc).toFixed(1)}" stroke-linecap="round"></circle>
                ` : ''}
              </svg>
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
                <span style="font-size:24px;font-weight:700;">${kpi.totalRecords || 0}</span>
                <span style="font-size:11.5px;color:var(--text-secondary);">Jumlah Rekod</span>
              </div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
            <div style="display:flex;justify-content:space-between;font-size:13px;">
              <span style="display:flex;align-items:center;gap:8px;color:var(--text-secondary);"><span class="status-dot" style="background:var(--primary);"></span>Pekerja</span>
              <strong>${kpi.totalEmployees || 0}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;">
              <span style="display:flex;align-items:center;gap:8px;color:var(--text-secondary);"><span class="status-dot" style="background:var(--secondary);"></span>Pasangan</span>
              <strong>${kpi.totalSpouses || 0}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;">
              <span style="display:flex;align-items:center;gap:8px;color:var(--text-secondary);"><span class="status-dot" style="background:var(--tertiary);"></span>Anak (1–3)</span>
              <strong>${kpi.totalChildren || 0}</strong>
            </div>
          </div>
        </div>

        <!-- Card 3: Active Organizations Type Breakdown -->
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div class="card-header">
            <h2 class="card-title">Status Organisasi &amp; QR</h2>
            <button type="button" class="card-link" onclick="KifaalahApp.navigate('qr-periods')">
              Urus QR <span class="ms-icon" style="font-size:15px;">arrow_forward</span>
            </button>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${orgs.slice(0, 4).map(function (o) {
              const cnt = countByOrg[o.id] || 0;
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <span class="ms-icon" style="color:var(--primary);">${o.type === 'PBT' ? 'account_balance' : 'business'}</span>
                    <div style="min-width:0;">
                      <div style="font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${U.escapeHtml(o.name)}</div>
                      <div style="font-size:11.5px;color:var(--text-secondary);">${U.escapeHtml(o.type || 'PBT')} • ${cnt} pekerja</div>
                    </div>
                  </div>
                  <span class="badge ${o.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${U.escapeHtml(o.status)}</span>
                </div>
              `;
            }).join('') || `<div class="empty-state" style="padding:20px;">Tiada organisasi aktif.</div>`}
          </div>
        </div>
      </section>

      <!-- Lower Split Row: Collection Period Schedule + Audit Feed -->
      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Jadual Tempoh Penyerahan</h2>
              <div style="font-size:12px;color:var(--text-secondary);">Zon Masa: Asia/Kuala_Lumpur (MYT)</div>
            </div>
            <button type="button" class="card-link" onclick="KifaalahApp.navigate('qr-periods')">
              Urus <span class="ms-icon" style="font-size:15px;">arrow_forward</span>
            </button>
          </div>
          <div class="timeline-list">
            ${periods.slice(0, 4).map(function (p) {
              const orgName = p.scope === 'global' ? 'Global (Semua Organisasi)' : ((orgs.find(function (o) { return o.id === p.organization_id; }) || {}).name || p.organization_id);
              const badgeCls = p.manual_status === 'open' ? 'badge-success' : (p.manual_status === 'paused' ? 'badge-warning' : 'badge-danger');
              return `
                <div class="timeline-item">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <span class="status-dot ${p.manual_status === 'open' ? 'dot-open' : (p.manual_status === 'paused' ? 'dot-paused' : 'dot-closed')}"></span>
                    <div style="min-width:0;">
                      <div style="font-weight:600;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${U.escapeHtml(orgName)}</div>
                      <div style="font-size:12px;color:var(--text-secondary);">${U.escapeHtml((p.start_at || '-').replace('T', ' '))} → ${U.escapeHtml((p.end_at || '-').replace('T', ' '))}</div>
                    </div>
                  </div>
                  <span class="badge ${badgeCls}">${U.escapeHtml(p.manual_status)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Log Aktiviti &amp; Audit Terkini</h2>
            <button type="button" class="card-link" onclick="KifaalahApp.navigate('branding')">
              Lihat Semua <span class="ms-icon" style="font-size:15px;">arrow_forward</span>
            </button>
          </div>
          <div>
            ${logs.slice(0, 4).map(function (l) {
              return `
                <div class="feed-item">
                  <div style="width:32px;height:32px;border-radius:999px;background:var(--primary-tint);color:var(--primary-tint-text);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    <span class="ms-icon" style="font-size:17px;">history</span>
                  </div>
                  <div style="min-width:0;flex:1;">
                    <div style="font-size:13px;"><strong>${U.escapeHtml(l.actor_name || l.actor_email)}</strong> • <span class="badge badge-info" style="font-size:11px;padding:1px 7px;">${U.escapeHtml(l.action)}</span></div>
                    <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${U.escapeHtml(l.target_type)} (${U.escapeHtml(l.target_id)}) • ${U.formatDateTimeMYT(l.created_at)}</div>
                  </div>
                </div>
              `;
            }).join('') || `<div class="empty-state" style="padding:20px;">Belum ada aktiviti direkodkan.</div>`}
          </div>
        </div>
      </section>

      <!-- Bottom Recent Submissions Table -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Penyerahan Pekerja Terkini</h2>
            <div style="font-size:12.5px;color:var(--text-secondary);">No Kad Pengenalan disamarkan secara lalai demi privasi (Seksyen 10 PRD)</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" onclick="KifaalahExport.exportRecords(KifaalahApp.getBoot().records, 'XLSX', 'ALL')">
              <span class="ms-icon" style="font-size:18px;">download</span> Eksport Excel (.xlsx)
            </button>
            <button type="button" class="btn btn-secondary" onclick="KifaalahApp.navigate('records')">Urus Semua</button>
          </div>
        </div>
        ${renderSubmissionTableHtml(records.slice(0, 6))}
      </section>
    `;
  }

  // ============================================
  // SKRIN 3: ORGANIZATION PIC SCOPED DASHBOARD
  // ============================================
  function renderPicDashboard(boot, selectedOrgId) {
    const orgs = boot.organizations || [];
    if (!orgs.length) {
      return `
        <div class="card empty-state">
          <div class="empty-icon"><span class="ms-icon" style="font-size:28px;">domain_disabled</span></div>
          <h2 class="card-title">Tiada Organisasi Ditugaskan</h2>
          <p class="page-sub">Akaun PIC anda belum dipautkan kepada mana-mana organisasi. Sila hubungi Super Admin Kifaalah.</p>
        </div>
      `;
    }

    const activeOrg = orgs.find(function (o) { return o.id === selectedOrgId; }) || orgs[0];
    const orgRecords = (boot.records || []).filter(function (r) { return r.organization_id === activeOrg.id; });
    const orgQr = (boot.qrTokens || []).find(function (q) { return q.organization_id === activeOrg.id && q.status === 'Active'; })
      || (boot.qrTokens || []).find(function (q) { return q.organization_id === activeOrg.id; });

    const totalSpouses = orgRecords.filter(function (r) { return r.has_spouse; }).length;
    const totalChildren = orgRecords.reduce(function (sum, r) { return sum + (r.children_count || 0); }, 0);
    const qrUrl = orgQr ? KifaalahExport.buildPublicQrUrl(orgQr.token) : '';
    const period = boot.period || {};

    return `
      <!-- Scoped Organization Header Banner -->
      <section class="card" style="background:linear-gradient(120deg, var(--primary-tint) 0%, var(--bg-surface) 75%);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
        <div style="display:flex;align-items:center;gap:14px;min-width:0;">
          ${activeOrg.logo_url ? `<img src="${U.escapeHtml(activeOrg.logo_url)}" alt="${U.escapeHtml(activeOrg.name)}" style="width:52px;height:52px;border-radius:12px;object-fit:contain;background:#fff;border:1px solid var(--border);" />` : `<div class="kpi-icon" style="background:var(--bg-surface);color:var(--primary);border:1px solid var(--border);"><span class="ms-icon">corporate_fare</span></div>`}
          <div style="min-width:0;">
            <span class="badge badge-success" style="margin-bottom:4px;">PAPARAN SKOP PIC • ${U.escapeHtml(activeOrg.id)}</span>
            <h1 class="page-h1" style="font-size:21px;">${U.escapeHtml(activeOrg.name)}</h1>
          </div>
        </div>
        ${orgs.length > 1 ? `
          <select class="select" style="width:auto;min-width:220px;" onchange="KifaalahApp.setPicOrg(this.value)">
            ${orgs.map(function (o) {
              return `<option value="${U.escapeHtml(o.id)}" ${o.id === activeOrg.id ? 'selected' : ''}>${U.escapeHtml(o.name)}</option>`;
            }).join('')}
          </select>
        ` : ''}
      </section>

      <!-- 4 Organization KPI Cards -->
      <section class="grid-4">
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:var(--primary-tint);color:var(--primary-tint-text);"><span class="ms-icon">group</span></div>
          <div>
            <div class="kpi-label">Pekerja Dihantar</div>
            <div class="kpi-val">${orgRecords.length}</div>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:var(--secondary-tint);color:var(--secondary-tint-text);"><span class="ms-icon">favorite</span></div>
          <div>
            <div class="kpi-label">Jumlah Pasangan</div>
            <div class="kpi-val">${totalSpouses}</div>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:var(--tertiary-tint);color:var(--tertiary-tint-text);"><span class="ms-icon">child_care</span></div>
          <div>
            <div class="kpi-label">Jumlah Anak (1–3)</div>
            <div class="kpi-val">${totalChildren}</div>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:var(--success-tint);color:var(--success-text);"><span class="ms-icon">calendar_month</span></div>
          <div>
            <div class="kpi-label">Status Tempoh</div>
            <div style="margin-top:6px;">
              <span class="badge ${period.isOpen ? 'badge-success' : 'badge-danger'}">${U.escapeHtml((period.status || 'closed').toUpperCase())}</span>
            </div>
            <div class="kpi-sub">${U.escapeHtml((period.end_at || '-').replace('T', ' '))} MYT</div>
          </div>
        </div>
      </section>

      <!-- Main Split: Submissions + Organization QR Card -->
      <section class="grid-2-1">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Rekod Penyerahan Organisasi</h2>
              <div style="font-size:12.5px;color:var(--text-secondary);">Hanya data pekerja ${U.escapeHtml(activeOrg.name)} dipaparkan</div>
            </div>
            <button type="button" class="btn btn-primary" onclick="KifaalahExport.exportRecords(KifaalahApp.getBoot().records.filter(r => r.organization_id === '${U.escapeHtml(activeOrg.id)}'), 'XLSX', '${U.escapeHtml(activeOrg.id)}')">
              <span class="ms-icon" style="font-size:18px;">download</span> Eksport XLSX Organisasi
            </button>
          </div>
          ${renderSubmissionTableHtml(orgRecords.slice(0, 8))}
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;">
          <div style="width:100%;display:flex;justify-content:space-between;align-items:center;">
            <h2 class="card-title">Kod QR Organisasi</h2>
            <span class="badge ${orgQr && orgQr.status === 'Active' ? 'badge-success' : 'badge-danger'}">${orgQr ? U.escapeHtml(orgQr.status) : 'Tiada'}</span>
          </div>
          ${orgQr ? `
            <p style="margin:0;font-size:12.5px;color:var(--text-secondary);">Pekerja boleh mengimbas kod QR ini untuk menghantar borang terus di bawah ${U.escapeHtml(activeOrg.name)}.</p>
            <div style="padding:14px;background:#fff;border:1px solid var(--border);border-radius:14px;">
              ${KifaalahExport.renderQrSvg(qrUrl, 175)}
            </div>
            <div style="width:100%;display:flex;gap:6px;">
              <input class="input" style="font-size:12px;" type="text" value="${U.escapeHtml(qrUrl)}" readonly />
              <button type="button" class="btn btn-secondary" onclick="KifaalahApp.copyText('${U.escapeHtml(qrUrl)}')">Salin</button>
            </div>
            <div style="width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-secondary" onclick="KifaalahExport.downloadQrPng('${U.escapeHtml(qrUrl)}', '${U.escapeHtml(activeOrg.name)}')">
                <span class="ms-icon" style="font-size:17px;">image</span> PNG
              </button>
              <button type="button" class="btn btn-secondary" onclick="KifaalahExport.printQrPoster('${U.escapeHtml(qrUrl)}', '${U.escapeHtml(activeOrg.name)}', '${U.escapeHtml(orgQr.campaign_name || '')}')">
                <span class="ms-icon" style="font-size:17px;">picture_as_pdf</span> Cetak PDF
              </button>
            </div>
          ` : `<div class="empty-state">Kod QR belum dijana oleh Super Admin.</div>`}
        </div>
      </section>
    `;
  }

  function renderSubmissionTableHtml(list) {
    if (!list || !list.length) {
      return `
        <div class="empty-state">
          <div class="empty-icon"><span class="ms-icon">inbox</span></div>
          <div style="font-weight:600;color:var(--text-primary);">Belum ada penyerahan direkodkan</div>
          <div style="font-size:12.5px;margin-top:4px;">Penyerahan melalui kod QR organisasi akan muncul di sini secara langsung.</div>
        </div>
      `;
    }

    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Organisasi</th>
              <th>Nama Pekerja</th>
              <th>No KP (Tersamar)</th>
              <th>Hubungan</th>
              <th>Keluarga</th>
              <th>Tarikh Hantar (MYT)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(function (r) {
              const badgeCls = r.duplicate_flag || r.status === 'Duplicate' ? 'badge-warning' : (r.status === 'Archived' ? 'badge-neutral' : 'badge-success');
              return `
                <tr class="clickable" onclick="KifaalahAdminViews.openRecordDrawer('${U.escapeHtml(r.id)}')">
                  <td><strong>${U.escapeHtml(r.organization_name)}</strong></td>
                  <td>
                    <div style="font-weight:600;">${U.escapeHtml(r.full_name)}</div>
                    <div style="font-size:11.5px;color:var(--text-secondary);">${U.escapeHtml(r.ref_no)}</div>
                  </td>
                  <td><code>${U.escapeHtml(r.masked_ic)}</code></td>
                  <td>${U.escapeHtml(r.relationship)} • ${U.escapeHtml(r.gender)}</td>
                  <td>
                    <div style="display:flex;gap:4px;flex-wrap:wrap;">
                      ${r.has_spouse ? `<span class="badge badge-info">Pasangan</span>` : ''}
                      ${r.children_count > 0 ? `<span class="badge badge-neutral">${r.children_count} Anak</span>` : ''}
                      ${!r.has_spouse && r.children_count === 0 ? `<span style="font-size:12px;color:var(--text-secondary);">Tiada</span>` : ''}
                    </div>
                  </td>
                  <td style="font-size:12.5px;color:var(--text-secondary);">${U.formatDateTimeMYT(r.submitted_at)}</td>
                  <td><span class="badge ${badgeCls}">${U.escapeHtml(r.duplicate_flag ? 'Duplicate' : r.status)}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  global.KifaalahDashboardViews = {
    renderSuperAdminDashboard: renderSuperAdminDashboard,
    renderPicDashboard: renderPicDashboard,
    renderSubmissionTableHtml: renderSubmissionTableHtml
  };
})(window);

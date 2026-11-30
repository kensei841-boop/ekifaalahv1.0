/**
 * export.js — Eksport Excel (.xlsx) / CSV mengikut templat rasmi Kifaalah
 * dan penjana QR PNG / Poster PDF Boleh Cetak.
 */
(function (global) {
  function flattenRecordsToTemplateRows(records) {
    const rows = [];
    (records || []).forEach(function (r) {
      rows.push({
        'Nama Syarikat': r.organization_name || '',
        'Nama': r.full_name || '',
        'No Kad Pengenalan': r.identification_number || '',
        'Tarikh Lahir': KifaalahUtils.formatIsoDisplay(r.date_of_birth),
        'Jantina': r.gender || '',
        'Hubungan': r.relationship || '',
        'Kategori': 'Pekerja',
        'No Rujukan': r.ref_no || '',
        'Tarikh Hantar': KifaalahUtils.formatDateTimeMYT(r.submitted_at)
      });
      if (r.spouse) {
        rows.push({
          'Nama Syarikat': r.organization_name || '',
          'Nama': r.spouse.full_name || '',
          'No Kad Pengenalan': r.spouse.identification_number || '',
          'Tarikh Lahir': KifaalahUtils.formatIsoDisplay(r.spouse.date_of_birth),
          'Jantina': r.spouse.gender || '',
          'Hubungan': r.spouse.relationship || '',
          'Kategori': 'Pasangan',
          'No Rujukan': r.ref_no || '',
          'Tarikh Hantar': KifaalahUtils.formatDateTimeMYT(r.submitted_at)
        });
      }
      (r.children || []).forEach(function (ch, idx) {
        rows.push({
          'Nama Syarikat': r.organization_name || '',
          'Nama': ch.full_name || '',
          'No Kad Pengenalan': ch.identification_number || '',
          'Tarikh Lahir': KifaalahUtils.formatIsoDisplay(ch.date_of_birth),
          'Jantina': ch.gender || '',
          'Hubungan': 'Anak',
          'Kategori': 'Anak ' + (ch.child_sequence || (idx + 1)),
          'No Rujukan': r.ref_no || '',
          'Tarikh Hantar': KifaalahUtils.formatDateTimeMYT(r.submitted_at)
        });
      });
    });
    return rows;
  }

  async function exportRecords(records, format, orgIdFilter) {
    if (!records || !records.length) {
      KifaalahApp.toast('Tiada rekod untuk dieksport.', 'warning');
      return;
    }

    const templateRows = flattenRecordsToTemplateRows(records);
    const stamp = new Date().toISOString().slice(0, 10);
    const fileBase = 'E-Kifaalah_Rekod_' + stamp;

    if (format === 'CSV' || typeof XLSX === 'undefined') {
      const headers = ['Nama Syarikat', 'Nama', 'No Kad Pengenalan', 'Tarikh Lahir', 'Jantina', 'Hubungan', 'Kategori', 'No Rujukan', 'Tarikh Hantar'];
      const csvLines = [headers.join(',')];
      templateRows.forEach(function (row) {
        csvLines.push(headers.map(function (h) {
          return '"' + String(row[h] || '').replace(/"/g, '""') + '"';
        }).join(','));
      });
      const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      triggerDownload(URL.createObjectURL(blob), fileBase + '.csv');
    } else {
      // Lembaran 1: Format tepat templat rasmi `contoh template data kakitangan.xlsx`
      const coreRows = templateRows.map(function (r) {
        return {
          'Nama Syarikat': r['Nama Syarikat'],
          'Nama': r['Nama'],
          'No Kad Pengenalan': r['No Kad Pengenalan'],
          'Tarikh Lahir': r['Tarikh Lahir'],
          'Jantina': r['Jantina'],
          'Hubungan': r['Hubungan']
        };
      });
      const wb = XLSX.utils.book_new();
      const wsCore = XLSX.utils.json_to_sheet(coreRows);
      wsCore['!cols'] = [{ wch: 30 }, { wch: 28 }, { wch: 18 }, { wch: 14 }, { wch: 12 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, wsCore, 'Data Kakitangan');

      const wsFull = XLSX.utils.json_to_sheet(templateRows);
      wsFull['!cols'] = [{ wch: 28 }, { wch: 26 }, { wch: 18 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 16 }, { wch: 22 }];
      XLSX.utils.book_append_sheet(wb, wsFull, 'Perincian Lengkap');

      XLSX.writeFile(wb, fileBase + '.xlsx');
    }

    KifaalahApp.toast('Fail ' + format + ' berjaya dijana (' + records.length + ' keluarga).', 'success');
    KifaalahAPI.call('record.logExport', {
      organization_id: orgIdFilter || 'ALL',
      format: format,
      count: records.length
    }).catch(function () {});
  }

  function triggerDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function buildPublicQrUrl(token) {
    const base = window.location.origin + window.location.pathname;
    return base + '?qr=' + encodeURIComponent(token);
  }

  function renderQrSvg(url, sizePx) {
    if (typeof qrcode === 'undefined') {
      return '<div class="empty-state" style="padding:12px">QR Library sedang dimuat...</div>';
    }
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const modules = qr.getModuleCount();
    const cell = Math.floor((sizePx || 180) / modules);
    return qr.createSvgTag(cell, 2);
  }

  function downloadQrPng(url, orgName) {
    if (typeof qrcode === 'undefined') {
      KifaalahApp.toast('Pustaka QR belum sedia.', 'warning');
      return;
    }
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();
    const scale = 12;
    const pad = 48;
    const qrSize = count * scale;
    const canvas = document.createElement('canvas');
    canvas.width = qrSize + pad * 2;
    canvas.height = qrSize + pad * 2 + 84;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#172B4D';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(orgName || 'E-Kifaalah', canvas.width / 2, 42);

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillStyle = '#041B3C';
          ctx.fillRect(pad + c * scale, 64 + r * scale, scale, scale);
        }
      }
    }

    ctx.fillStyle = '#64748B';
    ctx.font = '15px Inter, sans-serif';
    ctx.fillText('Imbas untuk mengisi Borang Data Pekerja & Keluarga', canvas.width / 2, canvas.height - 26);

    triggerDownload(canvas.toDataURL('image/png'), 'QR_' + (orgName || 'Kifaalah').replace(/[^A-Za-z0-9]/g, '_') + '.png');
    KifaalahApp.toast('Imej QR PNG dimuat turun.', 'success');
  }

  function printQrPoster(url, orgName, campaignName) {
    const svg = renderQrSvg(url, 280);
    const w = window.open('', '_blank', 'width=680,height=820');
    if (!w) {
      KifaalahApp.toast('Sila benarkan pop-up pelayar untuk mencetak poster PDF.', 'warning');
      return;
    }
    w.document.write(
      '<!DOCTYPE html><html><head><title>Poster QR - ' + KifaalahUtils.escapeHtml(orgName) + '</title>' +
      '<style>body{font-family:Inter,Arial,sans-serif;text-align:center;padding:48px;color:#172B4D}' +
      '.box{border:2px solid #E2E8F0;border-radius:20px;padding:40px;max-width:480px;margin:0 auto}' +
      '.tag{display:inline-block;background:#ECFDF5;color:#047857;padding:6px 14px;border-radius:99px;font-weight:600;font-size:13px;margin-bottom:16px}' +
      'h1{margin:0 0 8px;font-size:24px}p{color:#64748B;margin:0 0 24px}.qr svg{width:260px;height:260px}' +
      '.url{font-size:11px;color:#64748B;word-break:break-all;margin-top:18px}</style></head><body>' +
      '<div class="box"><div class="tag">E-Kifaalah Portal</div><h1>' + KifaalahUtils.escapeHtml(orgName) + '</h1>' +
      '<p>' + KifaalahUtils.escapeHtml(campaignName || 'Borang Pengumpulan Data Pekerja & Keluarga') + '</p>' +
      '<div class="qr">' + svg + '</div>' +
      '<p style="margin-top:20px;font-weight:600;color:#172B4D">Imbas Kod QR Ini Menggunakan Telefon Anda</p>' +
      '<div class="url">' + KifaalahUtils.escapeHtml(url) + '</div></div>' +
      '<script>window.onload=function(){window.print();}</script></body></html>'
    );
    w.document.close();
  }

  global.KifaalahExport = {
    exportRecords: exportRecords,
    buildPublicQrUrl: buildPublicQrUrl,
    renderQrSvg: renderQrSvg,
    downloadQrPng: downloadQrPng,
    printQrPoster: printQrPoster
  };
})(window);

/**
 * ic-utils.js — Pengesahan No. Kad Pengenalan / MyKid Malaysia, Tarikh Lahir & Umur
 * Serta pengira kontras WCAG AA untuk penyesuaian tema.
 */
(function (global) {
  function normalizeIc(raw) {
    return String(raw || '').replace(/[^0-9]/g, '');
  }

  function formatIcInput(raw) {
    const d = normalizeIc(raw).slice(0, 12);
    if (d.length <= 6) return d;
    if (d.length <= 8) return d.slice(0, 6) + '-' + d.slice(6);
    return d.slice(0, 6) + '-' + d.slice(6, 8) + '-' + d.slice(8);
  }

  function maskIc(raw) {
    const d = normalizeIc(raw);
    if (d.length !== 12) return '••••••••';
    return d.slice(0, 6) + '-**-' + d.slice(8, 12);
  }

  function getMalaysiaTodayParts() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kuala_Lumpur',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date()).split('-').map(Number);
    return { year: parts[0], month: parts[1], day: parts[2] };
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function validateIc(raw, mode) {
    const d = normalizeIc(raw);
    if (!d) return { valid: false, message: 'No Kad Pengenalan wajib diisi.' };
    if (d.length !== 12) return { valid: false, message: 'Mesti mengandungi tepat 12 digit (YYMMDD-PB-####).' };

    const yy = Number(d.slice(0, 2));
    const mm = Number(d.slice(2, 4));
    const dd = Number(d.slice(4, 6));
    if (mm < 1 || mm > 12) return { valid: false, message: 'Bulan lahir tidak sah.' };

    const today = getMalaysiaTodayParts();
    const refUtc = Date.UTC(today.year, today.month - 1, today.day);

    const candidates = [1900 + yy, 2000 + yy].filter(function (yr) {
      if (yr > today.year) return false;
      const maxD = daysInMonth(yr, mm);
      if (dd < 1 || dd > maxD) return false;
      return Date.UTC(yr, mm - 1, dd) <= refUtc;
    });

    if (!candidates.length) {
      return { valid: false, message: 'Tarikh lahir pada No Kad Pengenalan tidak sah.' };
    }

    const evaluated = candidates.map(function (yr) {
      const dobUtc = Date.UTC(yr, mm - 1, dd);
      const diffDays = Math.floor((refUtc - dobUtc) / 86400000);
      let years = today.year - yr;
      if (today.month < mm || (today.month === mm && today.day < dd)) years--;
      return { yr: yr, years: years, days: diffDays };
    });

    let chosen = null;
    if (mode === 'child') {
      const matches = evaluated.filter(function (m) { return m.days >= 30 && m.years <= 23; });
      if (matches.length === 1) chosen = matches[0];
      else {
        const latest = evaluated[evaluated.length - 1];
        if (latest.days < 30) {
          return { valid: false, message: 'Umur anak mestilah sekurang-kurangnya 30 hari pada tarikh penyerahan.' };
        }
        return { valid: false, message: 'Umur anak mestilah antara 30 hari hingga 23 tahun.' };
      }
    } else {
      const matches = evaluated.filter(function (m) { return m.years >= 18 && m.years <= 64; });
      if (matches.length === 1) chosen = matches[0];
      else {
        const best = evaluated.reduce(function (a, b) {
          return Math.abs(a.years - 35) <= Math.abs(b.years - 35) ? a : b;
        });
        return { valid: false, message: 'Umur (' + best.years + ' thn) di luar julat 18 hingga 64 tahun.' };
      }
    }

    const dobIso = chosen.yr + '-' + String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
    const dobDisplay = String(dd).padStart(2, '0') + ' / ' + String(mm).padStart(2, '0') + ' / ' + chosen.yr;
    const genderGuess = Number(d[11]) % 2 === 1 ? 'Lelaki' : 'Perempuan';

    return {
      valid: true,
      digits: d,
      formattedIc: formatIcInput(d),
      dob: dobIso,
      dobDisplay: dobDisplay,
      ageYears: chosen.years,
      ageDays: chosen.days,
      genderGuess: genderGuess
    };
  }

  function formatIsoDisplay(iso) {
    if (!iso) return '-';
    const parts = String(iso).slice(0, 10).split('-');
    if (parts.length !== 3) return iso;
    return parts[2] + ' / ' + parts[1] + ' / ' + parts[0];
  }

  function formatDateTimeMYT(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(d);
  }

  // Semakan nisbah kontras WCAG untuk Branding Studio
  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '');
    if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function luminance(rgb) {
    const a = [rgb.r, rgb.g, rgb.b].map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  }

  function contrastRatio(hex1, hex2) {
    const c1 = hexToRgb(hex1);
    const c2 = hexToRgb(hex2);
    if (!c1 || !c2) return 1;
    const l1 = luminance(c1);
    const l2 = luminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  global.KifaalahUtils = {
    normalizeIc: normalizeIc,
    formatIcInput: formatIcInput,
    maskIc: maskIc,
    validateIc: validateIc,
    formatIsoDisplay: formatIsoDisplay,
    formatDateTimeMYT: formatDateTimeMYT,
    contrastRatio: contrastRatio,
    escapeHtml: escapeHtml
  };
})(window);

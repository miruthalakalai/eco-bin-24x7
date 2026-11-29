/**
 * EcoBin Reusable UI Components, Visual Dustbin Indicator & SVG Charts
 */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var ICONS = {
    overview: '<path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>',
    live: '<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/><circle cx="12" cy="12" r="3.5"/>',
    bins: '<path d="M6 7h12l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7zm3-4h6l1 2H8l1-2zM4 5h16v2H4V5z"/>',
    sensor: '<path d="M12 3a9 9 0 0 1 9 9h-2a7 7 0 0 0-14 0H3a9 9 0 0 1 9-9zm0 4a5 5 0 0 1 5 5h-2a3 3 0 0 0-6 0H7a5 5 0 0 1 5-5zm0 4a1.5 1.5 0 1 1-1.5 1.5A1.5 1.5 0 0 1 12 11zm-1 4h2v6h-2v-6z"/>',
    alerts: '<path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11a6 6 0 0 0-5-5.91V4a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2z"/>',
    collection: '<path d="M3 6h11v9H3V6zm12 3h3l3 3v3h-6V9zM6 17a2 2 0 1 0 2 2 2 2 0 0 0-2-2zm11 0a2 2 0 1 0 2 2 2 0 0 0-2-2z"/>',
    reports: '<path d="M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z"/>',
    users: '<path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>',
    settings: '<path d="M19.14 12.94a7.43 7.43 0 0 0 .05-.94 7.43 7.43 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.28 7.28 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.49-.42h-3.84a.5.5 0 0 0-.49.42l-.36 2.54a7.28 7.28 0 0 0-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.43 7.43 0 0 0-.05.94 7.43 7.43 0 0 0 .05.94L2.83 14.52a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .61.22l2.39-.96c.5.38 1.05.7 1.62.94l.36 2.54a.5.5 0 0 0 .49.42h3.84a.5.5 0 0 0 .49-.42l.36-2.54c.57-.24 1.12-.56 1.62-.94l2.39.96a.5.5 0 0 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1 1 15.5 12 3.5 3.5 0 0 1 12 15.5z"/>',
    logout: '<path d="M16 17v-3H9v-4h7V7l5 5-5 5M14 2a2 2 0 0 1 2 2v2h-2V4H5v16h9v-2h2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9z"/>',
    profile: '<path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5z"/>',
    search: '<path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
    plus: '<path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>',
    edit: '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>',
    trash: '<path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>',
    eye: '<path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 1 1 5-5 5 5 0 0 1-5 5zm0-8a3 3 0 1 0 3 3 3 3 0 0 0-3-3z"/>',
    check: '<path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
    download: '<path d="M5 20h14v-2H5v2zm7-18v11.17l3.59-3.58L17 11l-5 5-5-5 1.41-1.41L12 13.17V2z"/>',
    refresh: '<path d="M17.65 6.35A7.95 7.95 0 0 0 12 4a8 8 0 1 0 7.75 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>',
    mapPin: '<path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z"/>',
    menu: '<path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>',
    wifi: '<path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.24 4.24 0 0 0-6 0zm-4-4l2 2a7.07 7.07 0 0 1 10 0l2-2C15.14 9.14 8.87 9.14 5 13z"/>',
    wifiOff: '<path d="M23 9l-2 2a12.71 12.71 0 0 0-9-3.72c-1.48 0-2.91.26-4.24.73l1.64 1.64C10.22 9.42 11.1 9.28 12 9.28c2.9 0 5.64 1.13 7.69 3.18l-1.76 1.76c-.79-.79-1.73-1.36-2.74-1.69l2.43 2.43L19 13l-2-2zM3.28 4L2 5.27l2.92 2.92A14.44 14.44 0 0 0 1 9l2 2c1.17-1.17 2.52-2.06 3.98-2.66l2.44 2.44C8.1 11.3 6.86 12.1 5.8 13.16l2 2c.93-.93 2.09-1.56 3.35-1.83l2.06 2.06c-.4.11-.79.31-1.11.61L12 19l3-3-.09-.09L19.73 20 21 18.73 3.28 4z"/>',
    shield: '<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>'
  };

  function icon(name, size) {
    var sz = size || 18;
    return '<svg class="icon" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function renderLogo(compact) {
    return (
      '<a href="#/" class="brand-logo">' +
        '<span class="brand-mark">' +
          '<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
            '<rect x="2" y="2" width="28" height="28" rx="9" fill="#16A34A"/>' +
            '<path d="M10 11h12l-1 12a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2l-1-12z" fill="#FFFFFF" fill-opacity="0.95"/>' +
            '<rect x="9" y="8" width="14" height="2.4" rx="1.2" fill="#DCFCE7"/>' +
            '<path d="M13 18c0-2.5 2-4.2 4.5-4.2 0 2.5-1.7 4.2-4.5 4.2z" fill="#16A34A"/>' +
          '</svg>' +
        '</span>' +
        (compact ? '' : '<span class="brand-text">Eco<strong>Bin</strong></span>') +
      '</a>'
    );
  }

  function renderStatusBadge(status) {
    var meta = global.EcoBinSensor.getStatusMeta(status);
    return (
      '<span class="status-badge" style="background:' + meta.bg + ';color:' + meta.textColor + ';border-color:' + meta.border + ';">' +
        '<span class="status-dot" style="background:' + meta.color + ';"></span>' +
        escapeHtml(meta.label) +
      '</span>'
    );
  }

  /**
   * Visual SVG smart dustbin indicator showing dynamic waste level & ultrasonic wave.
   */
  function renderBinVisual(bin, size) {
    var w = size || 78;
    var h = Math.round(w * 1.15);
    var ev = bin.evaluation || global.EcoBinSensor.evaluateSensorReading(bin.emptyHeightCm, bin.distanceCm, bin.isOnline);
    var fillPct = ev.valid ? ev.fillPercentage : 0;
    var color = ev.meta.color;
    var innerHeight = 62;
    var fillH = Math.round((fillPct / 100) * innerHeight);
    var fillY = 28 + (innerHeight - fillH);
    var uid = 'clip_' + escapeHtml(bin.id) + '_' + Math.floor(Math.random() * 10000);

    return (
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 88 102" fill="none" class="bin-visual" aria-label="Bin fill visual">' +
        '<defs>' +
          '<clipPath id="' + uid + '">' +
            '<path d="M20 26 H68 L63 89 C62.7 92 60 94 57 94 H31 C28 94 25.3 92 25 89 L20 26 Z"/>' +
          '</clipPath>' +
        '</defs>' +
        '<!-- Lid -->' +
        '<rect x="14" y="13" width="60" height="9" rx="4.5" fill="#1E293B"/>' +
        '<rect x="33" y="7" width="22" height="6" rx="3" fill="#334155"/>' +
        '<!-- Sensor eyes -->' +
        '<circle cx="38" cy="24" r="2.3" fill="' + (ev.valid ? '#16A34A' : '#94A3B8') + '"/>' +
        '<circle cx="50" cy="24" r="2.3" fill="' + (ev.valid ? '#16A34A' : '#94A3B8') + '"/>' +
        '<!-- Body background -->' +
        '<path d="M20 26 H68 L63 89 C62.7 92 60 94 57 94 H31 C28 94 25.3 92 25 89 L20 26 Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2"/>' +
        (ev.valid
          ? '<g clip-path="url(#' + uid + ')">' +
              '<rect x="16" y="' + fillY + '" width="56" height="' + (fillH + 8) + '" fill="' + color + '" fill-opacity="0.88"/>' +
              '<line x1="18" y1="' + fillY + '" x2="70" y2="' + fillY + '" stroke="' + color + '" stroke-width="2"/>' +
            '</g>' +
            '<path d="M35 31 Q44 35 53 31" stroke="#64748B" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>'
          : '<text x="44" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#64748B">OFF</text>'
        ) +
        '<path d="M20 26 H68 L63 89 C62.7 92 60 94 57 94 H31 C28 94 25.3 92 25 89 L20 26 Z" stroke="#CBD5E1" stroke-width="2" fill="none"/>' +
        '<text x="44" y="83" text-anchor="middle" font-size="12" font-weight="800" fill="' + (ev.valid && fillPct > 28 ? '#FFFFFF' : '#334155') + '">' +
          (ev.valid ? fillPct + '%' : '--') +
        '</text>' +
      '</svg>'
    );
  }

  /**
   * Clean SVG Bar Chart
   */
  function renderBarChart(items, options) {
    var opts = options || {};
    var maxVal = opts.maxVal || Math.max.apply(null, items.map(function (i) { return i.value; }).concat([10]));
    var height = opts.height || 180;
    var width = 460;
    var padLeft = 36;
    var padBottom = 28;
    var padTop = 16;
    var chartH = height - padBottom - padTop;
    var barAreaW = (width - padLeft - 16) / Math.max(items.length, 1);
    var barW = Math.min(36, barAreaW * 0.56);

    var gridLines = '';
    for (var g = 0; g <= 4; g++) {
      var gy = padTop + (chartH / 4) * g;
      var gVal = Math.round(maxVal - (maxVal / 4) * g);
      gridLines += '<line x1="' + padLeft + '" y1="' + gy + '" x2="' + (width - 10) + '" y2="' + gy + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>';
      gridLines += '<text x="' + (padLeft - 6) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10" fill="#64748B">' + gVal + (opts.suffix || '') + '</text>';
    }

    var bars = items.map(function (item, idx) {
      var x = padLeft + idx * barAreaW + (barAreaW - barW) / 2;
      var bh = maxVal > 0 ? Math.max(3, (item.value / maxVal) * chartH) : 0;
      var y = padTop + chartH - bh;
      var color = item.color || '#16A34A';
      return (
        '<g class="chart-bar-group">' +
          '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + bh + '" rx="6" fill="' + color + '"/>' +
          '<text x="' + (x + barW / 2) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">' + item.value + (opts.suffix || '') + '</text>' +
          '<text x="' + (x + barW / 2) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="11" fill="#475569">' + escapeHtml(item.label) + '</text>' +
        '</g>'
      );
    }).join('');

    return (
      '<svg viewBox="0 0 ' + width + ' ' + height + '" class="svg-chart" role="img" aria-label="Bar chart">' +
        gridLines + bars +
      '</svg>'
    );
  }

  /**
   * Clean SVG Line Chart for Ultrasonic Fill-Level History
   */
  function renderLineChart(points, options) {
    var opts = options || {};
    var validPts = (points || []).filter(function (p) { return p.value !== null && p.value !== undefined; });
    if (!validPts.length) {
      return '<div class="empty-chart">No valid ultrasonic readings available to chart.</div>';
    }
    var width = 520;
    var height = opts.height || 200;
    var padL = 38;
    var padR = 18;
    var padT = 18;
    var padB = 28;
    var chartW = width - padL - padR;
    var chartH = height - padT - padB;
    var maxVal = 100;

    var grid = '';
    [0, 25, 50, 75, 100].forEach(function (val) {
      var y = padT + chartH - (val / maxVal) * chartH;
      grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (width - padR) + '" y2="' + y + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#64748B">' + val + '%</text>';
    });

    var coords = validPts.map(function (pt, idx) {
      var x = validPts.length === 1 ? padL + chartW / 2 : padL + (idx / (validPts.length - 1)) * chartW;
      var y = padT + chartH - (Math.max(0, Math.min(100, pt.value)) / maxVal) * chartH;
      return { x: x, y: y, label: pt.label, value: pt.value };
    });

    var polyPoints = coords.map(function (c) { return c.x + ',' + c.y; }).join(' ');
    var areaPoints = coords[0].x + ',' + (padT + chartH) + ' ' + polyPoints + ' ' + coords[coords.length - 1].x + ',' + (padT + chartH);

    var dots = coords.map(function (c) {
      return (
        '<circle cx="' + c.x + '" cy="' + c.y + '" r="4.5" fill="#16A34A" stroke="#FFFFFF" stroke-width="2">' +
          '<title>' + escapeHtml(c.label) + ': ' + c.value + '%</title>' +
        '</circle>' +
        '<text x="' + c.x + '" y="' + (height - 8) + '" text-anchor="middle" font-size="10" fill="#475569">' + escapeHtml(c.label) + '</text>'
      );
    }).join('');

    return (
      '<svg viewBox="0 0 ' + width + ' ' + height + '" class="svg-chart" role="img" aria-label="Sensor fill history chart">' +
        '<defs>' +
          '<linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#16A34A" stop-opacity="0.25"/>' +
            '<stop offset="100%" stop-color="#16A34A" stop-opacity="0.02"/>' +
          '</linearGradient>' +
        '</defs>' +
        grid +
        '<polygon points="' + areaPoints + '" fill="url(#lineAreaGrad)"/>' +
        '<polyline points="' + polyPoints + '" fill="none" stroke="#16A34A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        dots +
      '</svg>'
    );
  }

  /**
   * Interactive SVG Campus / City Zone Map showing dustbin pins
   */
  function renderLocationMap(bins) {
    var pins = bins.map(function (bin) {
      var x = Math.max(8, Math.min(92, Number(bin.mapX) || 50));
      var y = Math.max(12, Math.min(88, Number(bin.mapY) || 50));
      var color = bin.meta.color;
      var urgent = bin.status === 'Full' || bin.status === 'Overflow';
      return (
        '<button type="button" class="map-pin ' + (urgent ? 'is-urgent' : '') + '" ' +
          'style="left:' + x + '%;top:' + y + '%;--pin-color:' + color + ';" ' +
          'data-action="inspect-bin" data-bin-id="' + escapeHtml(bin.id) + '" ' +
          'title="' + escapeHtml(bin.id + ' - ' + bin.location + ' (' + (bin.fillPct !== null ? bin.fillPct + '%' : bin.status) + ')') + '">' +
          '<span class="map-pin-dot"></span>' +
          '<span class="map-pin-label">' + escapeHtml(bin.id) + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="zone-map">' +
        '<svg class="zone-map-grid" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">' +
          '<rect width="400" height="220" fill="#F8FAFC"/>' +
          '<path d="M0 70 H400 M0 150 H400 M120 0 V220 M270 0 V220" stroke="#E2E8F0" stroke-width="6"/>' +
          '<path d="M0 70 H400 M0 150 H400 M120 0 V220 M270 0 V220" stroke="#FFFFFF" stroke-width="2"/>' +
          '<rect x="18" y="14" width="88" height="44" rx="8" fill="#DCFCE7" fill-opacity="0.55"/>' +
          '<rect x="285" y="18" width="96" height="42" rx="8" fill="#DCFCE7" fill-opacity="0.55"/>' +
          '<rect x="140" y="84" width="112" height="52" rx="8" fill="#E2E8F0" fill-opacity="0.45"/>' +
          '<text x="26" y="34" font-size="9" font-weight="700" fill="#166534">ZONE A • CORE</text>' +
          '<text x="293" y="37" font-size="9" font-weight="700" fill="#166534">ZONE B • PARK</text>' +
          '<text x="293" y="182" font-size="9" font-weight="700" fill="#475569">ZONE C • MARKET</text>' +
        '</svg>' +
        pins +
      '</div>'
    );
  }

  function showToast(message, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'success');
    toast.innerHTML = '<span>' + escapeHtml(message) + '</span>';
    root.appendChild(toast);
    setTimeout(function () {
      toast.classList.add('is-leaving');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 250);
    }, 3200);
  }

  function openModal(title, bodyHtml, footerHtml) {
    var modal = document.getElementById('modal-root');
    if (!modal) return;
    modal.innerHTML =
      '<div class="modal-backdrop" data-modal-close="true">' +
        '<div class="modal-card" role="dialog" aria-modal="true" aria-label="' + escapeHtml(title) + '">' +
          '<div class="modal-header">' +
            '<h3>' + escapeHtml(title) + '</h3>' +
            '<button type="button" class="icon-btn" data-modal-close="true" aria-label="Close">&times;</button>' +
          '</div>' +
          '<div class="modal-body">' + bodyHtml + '</div>' +
          (footerHtml ? '<div class="modal-footer">' + footerHtml + '</div>' : '') +
        '</div>' +
      '</div>';
    modal.classList.add('is-open');
  }

  function closeModal() {
    var modal = document.getElementById('modal-root');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.innerHTML = '';
  }

  global.EcoBinUI = {
    escapeHtml: escapeHtml,
    icon: icon,
    renderLogo: renderLogo,
    renderStatusBadge: renderStatusBadge,
    renderBinVisual: renderBinVisual,
    renderBarChart: renderBarChart,
    renderLineChart: renderLineChart,
    renderLocationMap: renderLocationMap,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal
  };
})(window);

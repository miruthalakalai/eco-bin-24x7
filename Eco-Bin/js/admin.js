/**
 * EcoBin Admin Dashboard Views
 */
(function (global) {
  'use strict';

  var viewState = {
    liveSearch: '',
    liveFilter: 'All',
    globalSearch: '',
    selectedSensorBinId: 'EB001',
    alertFilter: 'all',
    reportRange: '7d',
    testHeightCm: 40,
    testDistanceCm: 8,
    testOnline: true
  };

  function getViewState() {
    return viewState;
  }

  function renderAdminShell(section, user) {
    var UI = global.EcoBinUI;
    var unread = global.EcoBinData.getUnreadAlertCount();

    var navItems = [
      { id: 'overview', label: 'Overview', icon: 'overview' },
      { id: 'live', label: 'Live Monitoring', icon: 'live' },
      { id: 'dustbins', label: 'All Dustbins', icon: 'bins' },
      { id: 'sensor', label: 'Sensor Data', icon: 'sensor' },
      { id: 'alerts', label: 'Alerts', icon: 'alerts', badge: unread },
      { id: 'collections', label: 'Collection Management', icon: 'collection' },
      { id: 'reports', label: 'Reports', icon: 'reports' },
      { id: 'users', label: 'Users', icon: 'users' },
      { id: 'settings', label: 'Settings', icon: 'settings' }
    ];

    var sidebarLinks = navItems.map(function (item) {
      var active = section === item.id ? 'is-active' : '';
      return (
        '<a href="#/admin/' + item.id + '" class="sidebar-link ' + active + '">' +
          UI.icon(item.icon, 18) +
          '<span>' + UI.escapeHtml(item.label) + '</span>' +
          (item.badge ? '<span class="nav-badge">' + item.badge + '</span>' : '') +
        '</a>'
      );
    }).join('');

    var bodyHtml = '';
    switch (section) {
      case 'live': bodyHtml = renderLiveMonitoring(); break;
      case 'dustbins': bodyHtml = renderAllDustbins(); break;
      case 'sensor': bodyHtml = renderSensorData(); break;
      case 'alerts': bodyHtml = renderAlerts(); break;
      case 'collections': bodyHtml = renderCollectionManagement(); break;
      case 'reports': bodyHtml = renderReports(); break;
      case 'users': bodyHtml = renderUsers(); break;
      case 'settings': bodyHtml = renderSettings(); break;
      case 'profile': bodyHtml = renderAdminProfile(user); break;
      default: bodyHtml = renderOverview(); break;
    }

    return (
      '<div class="dashboard-layout">' +
        '<aside class="sidebar" id="app-sidebar">' +
          '<div class="sidebar-header">' +
            UI.renderLogo(false) +
            '<span class="role-chip">ADMIN</span>' +
          '</div>' +
          '<nav class="sidebar-nav">' +
            sidebarLinks +
          '</nav>' +
          '<div class="sidebar-footer">' +
            '<button type="button" class="sidebar-link is-danger" data-action="logout">' +
              UI.icon('logout', 18) +
              '<span>Logout</span>' +
            '</button>' +
          '</div>' +
        '</aside>' +
        '<div class="sidebar-overlay" data-action="toggle-sidebar"></div>' +

        '<div class="dashboard-main">' +
          '<header class="topbar">' +
            '<div class="topbar-left">' +
              '<button type="button" class="icon-btn mobile-only" data-action="toggle-sidebar" aria-label="Menu">' + UI.icon('menu', 20) + '</button>' +
              '<div>' +
                '<div class="welcome-line">' +
                  'Welcome back, <strong>' + UI.escapeHtml(user.name) + '</strong>' +
                  '<span class="demo-tag" title="Sample sensor readings in demo mode">DEMO DATA</span>' +
                '</div>' +
                '<div class="clock-line" id="live-clock">' + formatClockNow() + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="topbar-right">' +
              '<div class="topbar-search">' +
                UI.icon('search', 16) +
                '<input type="search" id="admin-global-search" placeholder="Search bin ID or location..." value="' + UI.escapeHtml(viewState.globalSearch) + '"/>' +
              '</div>' +
              '<a href="#/admin/alerts" class="icon-btn notif-btn" title="Notifications">' +
                UI.icon('alerts', 20) +
                (unread > 0 ? '<span class="notif-count">' + unread + '</span>' : '') +
              '</a>' +
              '<a href="#/admin/profile" class="profile-chip" title="Admin Profile">' +
                '<span class="avatar">' + UI.escapeHtml(user.name.charAt(0).toUpperCase()) + '</span>' +
                '<span class="profile-meta"><strong>' + UI.escapeHtml(user.name.split(' ')[0]) + '</strong><small>Admin</small></span>' +
              '</a>' +
            '</div>' +
          '</header>' +

          '<main class="dashboard-content">' +
            bodyHtml +
          '</main>' +
        '</div>' +
      '</div>'
    );
  }

  function formatClockNow() {
    return new Date().toLocaleString([], {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  function renderOverview() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var bins = Data.getEvaluatedBins();
    var state = Data.getState();

    if (viewState.globalSearch.trim()) {
      var q = viewState.globalSearch.trim().toLowerCase();
      bins = bins.filter(function (b) {
        return b.id.toLowerCase().indexOf(q) !== -1 || b.location.toLowerCase().indexOf(q) !== -1;
      });
    }

    var allBins = Data.getEvaluatedBins();
    var totalBins = allBins.length;
    var normalBins = allBins.filter(function (b) { return b.status === 'Normal'; }).length;
    var nearlyFullBins = allBins.filter(function (b) { return b.status === 'Nearly Full'; }).length;
    var fullBins = allBins.filter(function (b) { return b.status === 'Full' || b.status === 'Overflow'; }).length;

    var tasks = state.tasks;
    var completedTasks = tasks.filter(function (t) { return t.status === 'Completed'; }).length;
    var activeTasks = tasks.filter(function (t) { return t.status !== 'Completed'; }).length;
    var collectionPct = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

    var statusChartItems = [
      { label: 'Normal', value: normalBins, color: '#16A34A' },
      { label: 'Nearly Full', value: nearlyFullBins, color: '#EAB308' },
      { label: 'Full', value: allBins.filter(function (b) { return b.status === 'Full'; }).length, color: '#F97316' },
      { label: 'Overflow', value: allBins.filter(function (b) { return b.status === 'Overflow'; }).length, color: '#DC2626' },
      { label: 'Offline', value: allBins.filter(function (b) { return !b.evaluation.valid; }).length, color: '#64748B' }
    ];

    var recentReadings = bins.slice(0, 5).map(function (b) {
      return (
        '<tr>' +
          '<td><strong>' + UI.escapeHtml(b.id) + '</strong></td>' +
          '<td>' + UI.escapeHtml(b.location) + '</td>' +
          '<td>' + (b.evaluation.valid ? b.evaluation.distanceCm + ' cm' : '—') + '</td>' +
          '<td><strong>' + (b.fillPct !== null ? b.fillPct + '%' : '—') + '</strong></td>' +
          '<td>' + UI.renderStatusBadge(b.status) + '</td>' +
          '<td class="muted">' + Data.formatRelativeTime(b.lastUpdated) + '</td>' +
        '</tr>'
      );
    }).join('');

    var recentAlerts = state.alerts.slice(0, 4).map(function (a) {
      return (
        '<div class="alert-mini ' + (a.read ? 'is-read' : '') + '">' +
          '<div>' +
            '<div class="alert-mini-title"><strong>' + UI.escapeHtml(a.binId) + '</strong> • ' + UI.escapeHtml(a.type) + '</div>' +
            '<div class="muted">' + UI.escapeHtml(a.location) + ' • ' + (a.fillPct !== null ? a.fillPct + '% fill' : 'Offline') + '</div>' +
          '</div>' +
          (!a.read
            ? '<button type="button" class="btn btn-sm btn-ghost" data-action="mark-alert-read" data-alert-id="' + UI.escapeHtml(a.id) + '">Read</button>'
            : '<span class="muted small">Read</span>') +
        '</div>'
      );
    }).join('');

    return (
      '<section class="page-head">' +
        '<div>' +
          '<h1>Dashboard Overview</h1>' +
          '<p class="muted">Real-time ultrasonic fill summary across monitored waste bins.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-outline" data-action="simulate-reading">' + UI.icon('refresh', 16) + ' Simulate Sensor Reading</button>' +
          '<a href="#/admin/live" class="btn btn-primary">' + UI.icon('live', 16) + ' Open Live Monitoring</a>' +
        '</div>' +
      '</section>' +

      '<section class="stats-grid">' +
        '<div class="stat-card">' +
          '<span class="stat-label">Total Dustbins</span>' +
          '<strong class="stat-value">' + totalBins + '</strong>' +
          '<span class="stat-sub">Across 3 city zones</span>' +
        '</div>' +
        '<div class="stat-card stat-green">' +
          '<span class="stat-label">Normal Bins</span>' +
          '<strong class="stat-value">' + normalBins + '</strong>' +
          '<span class="stat-sub">0–49% capacity</span>' +
        '</div>' +
        '<div class="stat-card stat-yellow">' +
          '<span class="stat-label">Nearly Full Bins</span>' +
          '<strong class="stat-value">' + nearlyFullBins + '</strong>' +
          '<span class="stat-sub">50–79% capacity</span>' +
        '</div>' +
        '<div class="stat-card stat-orange">' +
          '<span class="stat-label">Full Bins</span>' +
          '<strong class="stat-value">' + fullBins + '</strong>' +
          '<span class="stat-sub">80–100% immediate pickup</span>' +
        '</div>' +
      '</section>' +

      '<section class="overview-grid">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<h3>Waste Fill-Level Distribution</h3>' +
            '<span class="demo-tag">DEMO</span>' +
          '</div>' +
          UI.renderBarChart(statusChartItems, { maxVal: Math.max(totalBins, 4), height: 185 }) +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<h3>Overall Collection Status</h3>' +
            '<a href="#/admin/collections" class="link-btn">Manage &rarr;</a>' +
          '</div>' +
          '<div class="collection-summary">' +
            '<div class="collection-progress-row">' +
              '<span>Task Completion Rate</span>' +
              '<strong>' + collectionPct + '%</strong>' +
            '</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + collectionPct + '%;"></div></div>' +
            '<div class="collection-mini-stats">' +
              '<div><strong>' + activeTasks + '</strong><span>Active / Pending</span></div>' +
              '<div><strong>' + completedTasks + '</strong><span>Completed Today</span></div>' +
              '<div><strong>' + state.users.filter(function (u) { return u.role === 'staff'; }).length + '</strong><span>Collection Staff</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="divider"></div>' +
          '<div class="card-header"><h4>Recent Alerts</h4><a href="#/admin/alerts" class="link-btn">View All</a></div>' +
          '<div class="alert-mini-list">' + (recentAlerts || '<p class="muted">No active alerts.</p>') + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="overview-grid">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<h3>Recent Sensor Readings</h3>' +
            '<a href="#/admin/sensor" class="link-btn">Sensor Data &rarr;</a>' +
          '</div>' +
          '<div class="table-wrap">' +
            '<table class="data-table">' +
              '<thead><tr><th>Bin ID</th><th>Location</th><th>Distance</th><th>Fill %</th><th>Status</th><th>Updated</th></tr></thead>' +
              '<tbody>' + recentReadings + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<h3>Dustbin Location Map</h3>' +
            '<span class="muted small">Click any bin marker</span>' +
          '</div>' +
          UI.renderLocationMap(allBins) +
        '</div>' +
      '</section>'
    );
  }

  function renderLiveMonitoring() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var bins = Data.getEvaluatedBins();
    var search = (viewState.liveSearch || viewState.globalSearch || '').trim().toLowerCase();
    var filter = viewState.liveFilter;

    var filtered = bins.filter(function (b) {
      var matchesSearch = !search ||
        b.id.toLowerCase().indexOf(search) !== -1 ||
        b.location.toLowerCase().indexOf(search) !== -1 ||
        b.zone.toLowerCase().indexOf(search) !== -1;

      var matchesFilter = true;
      if (filter === 'Normal') matchesFilter = b.status === 'Normal';
      else if (filter === 'Nearly Full') matchesFilter = b.status === 'Nearly Full';
      else if (filter === 'Full') matchesFilter = b.status === 'Full' || b.status === 'Overflow';
      else if (filter === 'Offline') matchesFilter = !b.evaluation.valid;

      return matchesSearch && matchesFilter;
    });

    var filterButtons = ['All', 'Normal', 'Nearly Full', 'Full', 'Offline'].map(function (f) {
      return '<button type="button" class="filter-pill ' + (filter === f ? 'is-active' : '') + '" data-action="set-live-filter" data-filter="' + f + '">' + f + '</button>';
    }).join('');

    var cards = filtered.map(function (b) {
      return (
        '<article class="bin-card" style="--accent:' + b.meta.color + ';">' +
          '<div class="bin-card-top">' +
            '<div>' +
              '<span class="bin-id">Dustbin ' + UI.escapeHtml(b.id) + '</span>' +
              '<h3 class="bin-location">' + UI.escapeHtml(b.location) + '</h3>' +
              '<span class="bin-zone">' + UI.escapeHtml(b.zone) + '</span>' +
            '</div>' +
            UI.renderStatusBadge(b.status) +
          '</div>' +

          '<div class="bin-card-middle">' +
            UI.renderBinVisual(b, 84) +
            '<div class="bin-telemetry">' +
              '<div class="telemetry-item">' +
                '<span>Distance</span>' +
                '<strong>' + (b.evaluation.valid ? b.evaluation.distanceCm + ' cm' : 'No Signal') + '</strong>' +
              '</div>' +
              '<div class="telemetry-item">' +
                '<span>Fill Level</span>' +
                '<strong class="fill-big" style="color:' + b.meta.color + ';">' + (b.fillPct !== null ? b.fillPct + '%' : '--') + '</strong>' +
              '</div>' +
              '<div class="telemetry-item">' +
                '<span>Bin Height</span>' +
                '<strong>' + b.emptyHeightCm + ' cm</strong>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="bin-progress-bar">' +
            '<div class="bin-progress-fill" style="width:' + (b.fillPct || 0) + '%;background:' + b.meta.color + ';"></div>' +
          '</div>' +

          '<div class="bin-card-foot">' +
            '<span class="muted small">Updated ' + Data.formatRelativeTime(b.lastUpdated) + '</span>' +
            '<div class="bin-card-actions">' +
              '<button type="button" class="btn btn-sm btn-ghost" data-action="inspect-bin" data-bin-id="' + UI.escapeHtml(b.id) + '">Details</button>' +
              '<button type="button" class="btn btn-sm btn-outline" data-action="quick-assign" data-bin-id="' + UI.escapeHtml(b.id) + '">Assign</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    return (
      '<section class="page-head">' +
        '<div>' +
          '<h1>Live Monitoring <span class="demo-tag">DEMO STREAM</span></h1>' +
          '<p class="muted">Ultrasonic HC-SR04 fill indicators: 0–49% Normal, 50–79% Nearly Full, 80–99% Full, 100% Overflow.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-outline" data-action="simulate-reading">' + UI.icon('refresh', 16) + ' Simulate Sensor Update</button>' +
          '<button type="button" class="btn btn-primary" data-action="open-add-bin">' + UI.icon('plus', 16) + ' Add Dustbin</button>' +
        '</div>' +
      '</section>' +

      '<section class="toolbar card">' +
        '<div class="search-box">' +
          UI.icon('search', 16) +
          '<input type="search" id="live-search-input" placeholder="Search by Bin ID (e.g. EB001) or location..." value="' + UI.escapeHtml(viewState.liveSearch) + '"/>' +
        '</div>' +
        '<div class="filter-pills">' + filterButtons + '</div>' +
      '</section>' +

      '<section class="bins-grid">' +
        (cards || '<div class="card empty-state">No dustbins match your current search or filter.</div>') +
      '</section>'
    );
  }

  function renderAllDustbins() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var bins = Data.getEvaluatedBins();
    var q = (viewState.globalSearch || '').trim().toLowerCase();
    if (q) {
      bins = bins.filter(function (b) {
        return b.id.toLowerCase().indexOf(q) !== -1 || b.location.toLowerCase().indexOf(q) !== -1;
      });
    }

    var rows = bins.map(function (b) {
      return (
        '<tr>' +
          '<td><strong>' + UI.escapeHtml(b.id) + '</strong></td>' +
          '<td><div>' + UI.escapeHtml(b.location) + '</div><div class="muted small">' + UI.escapeHtml(b.zone) + '</div></td>' +
          '<td>' + (b.evaluation.valid ? b.evaluation.distanceCm + ' cm' : '<span class="muted">No response</span>') + '</td>' +
          '<td><strong>' + (b.fillPct !== null ? b.fillPct + '%' : '—') + '</strong></td>' +
          '<td>' + UI.renderStatusBadge(b.status) + '</td>' +
          '<td class="muted">' + Data.formatDateTime(b.lastUpdated) + '</td>' +
          '<td>' +
            '<div class="table-actions">' +
              '<button type="button" class="btn btn-sm btn-ghost" data-action="inspect-bin" data-bin-id="' + UI.escapeHtml(b.id) + '" title="View Details">' + UI.icon('eye', 15) + ' View</button>' +
              '<button type="button" class="btn btn-sm btn-ghost" data-action="open-edit-bin" data-bin-id="' + UI.escapeHtml(b.id) + '" title="Edit">' + UI.icon('edit', 15) + '</button>' +
              '<button type="button" class="btn btn-sm btn-ghost danger-text" data-action="delete-bin" data-bin-id="' + UI.escapeHtml(b.id) + '" title="Delete">' + UI.icon('trash', 15) + '</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<section class="page-head">' +
        '<div>' +
          '<h1>All Dustbins</h1>' +
          '<p class="muted">Manage dustbin inventory, empty heights, locations, and sensor status.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-primary" data-action="open-add-bin">' + UI.icon('plus', 16) + ' Add Dustbin</button>' +
        '</div>' +
      '</section>' +

      '<section class="card">' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead>' +
              '<tr><th>Bin ID</th><th>Location</th><th>Sensor Distance</th><th>Fill Percentage</th><th>Status</th><th>Last Updated</th><th>View Details</th></tr>' +
            '</thead>' +
            '<tbody>' + (rows || '<tr><td colspan="7" class="empty-cell">No dustbins found.</td></tr>') + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>'
    );
  }

  function renderSensorData() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var Sensor = global.EcoBinSensor;
    var bins = Data.getEvaluatedBins();
    var selected = bins.find(function (b) { return b.id === viewState.selectedSensorBinId; }) || bins[0];

    var options = bins.map(function (b) {
      return '<option value="' + UI.escapeHtml(b.id) + '" ' + (selected && b.id === selected.id ? 'selected' : '') + '>' + UI.escapeHtml(b.id + ' — ' + b.location) + '</option>';
    }).join('');

    var testEval = Sensor.evaluateSensorReading(viewState.testHeightCm, viewState.testOnline ? viewState.testDistanceCm : null, viewState.testOnline);

    if (!selected) {
      return '<div class="card">No dustbins available. Add a dustbin first.</div>';
    }

    var historyPoints = (selected.history || []).map(function (h) {
      return { label: h.time, value: h.fillPct };
    });

    var historyRows = (selected.history || []).slice().reverse().map(function (h) {
      var st = h.fillPct === null ? 'Sensor Offline' : Sensor.getStatusFromPercentage(h.fillPct);
      return (
        '<tr>' +
          '<td>' + UI.escapeHtml(h.time) + '</td>' +
          '<td>' + (h.distanceCm !== null ? h.distanceCm + ' cm' : '—') + '</td>' +
          '<td>' + (h.fillPct !== null ? h.fillPct + '%' : '—') + '</td>' +
          '<td>' + UI.renderStatusBadge(st) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<section class="page-head">' +
        '<div>' +
          '<h1>Ultrasonic Sensor Data <span class="demo-tag">DEMO</span></h1>' +
          '<p class="muted">Inspect HC-SR04 readings, formula outputs, and reading history.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<select id="sensor-bin-select" class="select-control">' + options + '</select>' +
        '</div>' +
      '</section>' +

      '<section class="stats-grid">' +
        '<div class="stat-card">' +
          '<span class="stat-label">Measured Distance</span>' +
          '<strong class="stat-value">' + (selected.evaluation.valid ? selected.evaluation.distanceCm + ' cm' : 'Offline') + '</strong>' +
          '<span class="stat-sub">Empty Height: ' + selected.emptyHeightCm + ' cm</span>' +
        '</div>' +
        '<div class="stat-card">' +
          '<span class="stat-label">Calculated Fill %</span>' +
          '<strong class="stat-value" style="color:' + selected.meta.color + ';">' + (selected.fillPct !== null ? selected.fillPct + '%' : 'N/A') + '</strong>' +
          '<span class="stat-sub">Clamped 0% – 100%</span>' +
        '</div>' +
        '<div class="stat-card">' +
          '<span class="stat-label">Current Status</span>' +
          '<div class="stat-badge-wrap">' + UI.renderStatusBadge(selected.status) + '</div>' +
          '<span class="stat-sub">' + UI.escapeHtml(selected.location) + '</span>' +
        '</div>' +
        '<div class="stat-card">' +
          '<span class="stat-label">Last Sensor Update</span>' +
          '<strong class="stat-value-sm">' + Data.formatDateTime(selected.lastUpdated) + '</strong>' +
          '<span class="stat-sub">' + Data.formatRelativeTime(selected.lastUpdated) + '</span>' +
        '</div>' +
      '</section>' +

      '<section class="overview-grid">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<h3>Fill-Level Changes Over Time (' + UI.escapeHtml(selected.id) + ')</h3>' +
            '<span class="demo-tag">DEMO</span>' +
          '</div>' +
          UI.renderLineChart(historyPoints, { height: 215 }) +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<h3>Ultrasonic Formula Simulator</h3>' +
            '<span class="muted small">((H − D) / H) × 100</span>' +
          '</div>' +
          '<div class="form-stack">' +
            '<div class="field-row">' +
              '<div class="field">' +
                '<label for="sim-height">Empty Bin Height (cm)</label>' +
                '<input id="sim-height" type="number" min="10" max="300" value="' + viewState.testHeightCm + '"/>' +
              '</div>' +
              '<div class="field">' +
                '<label for="sim-distance">Measured Distance (cm)</label>' +
                '<input id="sim-distance" type="number" min="-5" max="450" value="' + viewState.testDistanceCm + '"/>' +
              '</div>' +
            '</div>' +
            '<div class="sim-result">' +
              '<div>' +
                '<div class="muted small">Calculated Output</div>' +
                '<div class="sim-output">' +
                  '<strong>' + (testEval.valid ? testEval.fillPercentage + '%' : testEval.status) + '</strong>' +
                  UI.renderStatusBadge(testEval.status) +
                '</div>' +
              '</div>' +
              '<div class="sim-btn-group">' +
                '<button type="button" class="btn btn-sm btn-outline" data-action="apply-sim-to-bin" data-bin-id="' + UI.escapeHtml(selected.id) + '">Apply to ' + UI.escapeHtml(selected.id) + '</button>' +
                '<button type="button" class="btn btn-sm btn-ghost" data-action="toggle-sim-offline">' + (viewState.testOnline ? 'Test Offline' : 'Set Online') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card">' +
        '<div class="card-header"><h3>Reading History (' + UI.escapeHtml(selected.id) + ')</h3></div>' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Time</th><th>Distance</th><th>Fill Percentage</th><th>Status</th></tr></thead>' +
            '<tbody>' + historyRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>'
    );
  }

  function renderAlerts() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var alerts = Data.getState().alerts;
    var unread = Data.getUnreadAlertCount();

    var filtered = alerts.filter(function (a) {
      if (viewState.alertFilter === 'unread') return !a.read;
      return true;
    });

    var rows = filtered.map(function (a) {
      var badgeCls = a.type.indexOf('Overflow') !== -1 ? 'overflow' :
        a.type.indexOf('Full Dustbin') !== -1 ? 'full' :
        a.type.indexOf('Nearly Full') !== -1 ? 'nearly' : 'offline';

      return (
        '<div class="alert-row ' + (a.read ? 'is-read' : 'is-unread') + '">' +
          '<div class="alert-row-main">' +
            '<span class="alert-type-pill type-' + badgeCls + '">' + UI.escapeHtml(a.type) + '</span>' +
            '<div class="alert-row-title">' +
              '<strong>Dustbin ' + UI.escapeHtml(a.binId) + '</strong> — ' + UI.escapeHtml(a.location) +
            '</div>' +
            '<div class="muted small">' +
              Data.formatDateTime(a.timestamp) + ' • Fill Level: <strong>' + (a.fillPct !== null ? a.fillPct + '%' : 'Sensor Offline') + '</strong>' +
            '</div>' +
          '</div>' +
          '<div class="alert-row-actions">' +
            '<button type="button" class="btn btn-sm btn-outline" data-action="quick-assign" data-bin-id="' + UI.escapeHtml(a.binId) + '">Assign Staff</button>' +
            (!a.read
              ? '<button type="button" class="btn btn-sm btn-primary" data-action="mark-alert-read" data-alert-id="' + UI.escapeHtml(a.id) + '">' + UI.icon('check', 14) + ' Mark Read</button>'
              : '<span class="muted small">Read</span>') +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="page-head">' +
        '<div>' +
          '<h1>Alerts &amp; Notifications</h1>' +
          '<p class="muted">' + unread + ' unread automatic alerts from ultrasonic fill thresholds.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-outline" data-action="set-alert-filter" data-filter="' + (viewState.alertFilter === 'unread' ? 'all' : 'unread') + '">' +
            (viewState.alertFilter === 'unread' ? 'Show All Alerts' : 'Unread Only (' + unread + ')') +
          '</button>' +
          '<button type="button" class="btn btn-primary" data-action="mark-all-alerts-read">' + UI.icon('check', 16) + ' Mark All as Read</button>' +
        '</div>' +
      '</section>' +

      '<section class="alerts-list">' +
        (rows || '<div class="card empty-state">All caught up! No alerts in this view.</div>') +
      '</section>'
    );
  }

  function renderCollectionManagement() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var state = Data.getState();
    var staffList = state.users.filter(function (u) { return u.role === 'staff' && u.active !== false; });
    var bins = Data.getEvaluatedBins();

    var rows = state.tasks.map(function (t) {
      var staffOptions = '<option value="">Unassigned</option>' + staffList.map(function (s) {
        return '<option value="' + UI.escapeHtml(s.id) + '" ' + (t.assignedStaffId === s.id ? 'selected' : '') + '>' + UI.escapeHtml(s.name) + '</option>';
      }).join('');

      var statusOptions = ['Pending', 'Assigned', 'Collecting', 'Completed'].map(function (st) {
        return '<option value="' + st + '" ' + (t.status === st ? 'selected' : '') + '>' + st + '</option>';
      }).join('');

      return (
        '<tr>' +
          '<td><strong>' + UI.escapeHtml(t.binId) + '</strong></td>' +
          '<td>' + UI.escapeHtml(t.location) + '</td>' +
          '<td><strong>' + t.fillPct + '%</strong></td>' +
          '<td>' +
            '<select class="select-sm" data-action="task-assign-staff" data-task-bin="' + UI.escapeHtml(t.binId) + '">' +
              staffOptions +
            '</select>' +
          '</td>' +
          '<td>' +
            '<select class="select-sm" data-action="task-change-status" data-task-id="' + UI.escapeHtml(t.id) + '">' +
              statusOptions +
            '</select>' +
          '</td>' +
          '<td class="muted small">' + Data.formatDateTime(t.createdAt) + '</td>' +
        '</tr>'
      );
    }).join('');

    var binOptions = bins.map(function (b) {
      return '<option value="' + UI.escapeHtml(b.id) + '">' + UI.escapeHtml(b.id + ' — ' + b.location + ' (' + (b.fillPct !== null ? b.fillPct + '%' : 'Offline') + ')') + '</option>';
    }).join('');

    var quickStaffOpts = staffList.map(function (s) {
      return '<option value="' + UI.escapeHtml(s.id) + '">' + UI.escapeHtml(s.name + ' (' + s.zone + ')') + '</option>';
    }).join('');

    return (
      '<section class="page-head">' +
        '<div>' +
          '<h1>Collection Management</h1>' +
          '<p class="muted">Assign high-fill dustbins to collection staff and track pickup progress.</p>' +
        '</div>' +
      '</section>' +

      '<section class="card assign-bar">' +
        '<h3>Assign Collection Task</h3>' +
        '<form id="assign-task-form" class="assign-form-row">' +
          '<select name="binId" class="select-control">' + binOptions + '</select>' +
          '<select name="staffId" class="select-control">' + quickStaffOpts + '</select>' +
          '<button type="submit" class="btn btn-primary">Assign Task</button>' +
        '</form>' +
      '</section>' +

      '<section class="card">' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead>' +
              '<tr><th>Dustbin ID</th><th>Location</th><th>Fill Level</th><th>Assigned Staff</th><th>Collection Status</th><th>Created</th></tr>' +
            '</thead>' +
            '<tbody>' + (rows || '<tr><td colspan="6" class="empty-cell">No collection tasks created.</td></tr>') + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>'
    );
  }

  function renderReports() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var bins = Data.getEvaluatedBins();
    var state = Data.getState();

    var validBins = bins.filter(function (b) { return b.evaluation.valid; });
    var avgFill = validBins.length
      ? Math.round(validBins.reduce(function (sum, b) { return sum + b.fillPct; }, 0) / validBins.length)
      : 0;
    var fullBins = bins.filter(function (b) { return b.status === 'Full' || b.status === 'Overflow'; }).length;
    var dailyCount = state.tasks.filter(function (t) { return t.status === 'Completed'; }).length;
    var factor = viewState.reportRange === 'today' ? 0.25 : viewState.reportRange === '30d' ? 4 : 1;
    var weeklyData = state.weeklyActivity.map(function (d) {
      return { label: d.day, value: Math.max(1, Math.round(d.collections * factor)), color: '#16A34A' };
    });
    var weeklyTotal = weeklyData.reduce(function (s, d) { return s + d.value; }, 0);

    var binFillBars = bins.map(function (b) {
      return { label: b.id, value: b.fillPct || 0, color: b.meta.color };
    });

    return (
      '<section class="page-head">' +
        '<div>' +
          '<h1>Reports &amp; Analytics <span class="demo-tag">DEMO</span></h1>' +
          '<p class="muted">Collection efficiency and dustbin fill analytics.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<select id="report-range-select" class="select-control">' +
            '<option value="today" ' + (viewState.reportRange === 'today' ? 'selected' : '') + '>Today</option>' +
            '<option value="7d" ' + (viewState.reportRange === '7d' ? 'selected' : '') + '>Last 7 Days</option>' +
            '<option value="30d" ' + (viewState.reportRange === '30d' ? 'selected' : '') + '>Last 30 Days</option>' +
          '</select>' +
          '<button type="button" class="btn btn-primary" data-action="export-csv">' + UI.icon('download', 16) + ' Export CSV</button>' +
        '</div>' +
      '</section>' +

      '<section class="stats-grid stats-grid-5">' +
        '<div class="stat-card"><span class="stat-label">Total Waste Bins</span><strong class="stat-value">' + bins.length + '</strong></div>' +
        '<div class="stat-card"><span class="stat-label">Average Fill %</span><strong class="stat-value">' + avgFill + '%</strong></div>' +
        '<div class="stat-card stat-orange"><span class="stat-label">Full Bins</span><strong class="stat-value">' + fullBins + '</strong></div>' +
        '<div class="stat-card stat-green"><span class="stat-label">Daily Collections</span><strong class="stat-value">' + dailyCount + '</strong></div>' +
        '<div class="stat-card"><span class="stat-label">Period Collections</span><strong class="stat-value">' + weeklyTotal + '</strong></div>' +
      '</section>' +

      '<section class="overview-grid">' +
        '<div class="card">' +
          '<div class="card-header"><h3>Weekly Collection Activity</h3><span class="demo-tag">DEMO</span></div>' +
          UI.renderBarChart(weeklyData, { height: 200 }) +
        '</div>' +
        '<div class="card">' +
          '<div class="card-header"><h3>Current Fill Level by Dustbin (%)</h3></div>' +
          UI.renderBarChart(binFillBars, { maxVal: 100, suffix: '%', height: 200 }) +
        '</div>' +
      '</section>'
    );
  }

  function renderUsers() {
    var UI = global.EcoBinUI;
    var state = global.EcoBinData.getState();

    var rows = state.users.map(function (u) {
      var doneCount = state.tasks.filter(function (t) { return t.assignedStaffId === u.id && t.status === 'Completed'; }).length;
      return (
        '<tr>' +
          '<td><strong>' + UI.escapeHtml(u.name) + '</strong><div class="muted small">' + UI.escapeHtml(u.email) + '</div></td>' +
          '<td><span class="role-badge role-' + u.role + '">' + (u.role === 'admin' ? 'Admin' : 'Collection Staff') + '</span></td>' +
          '<td>' + UI.escapeHtml(u.zone) + '</td>' +
          '<td>' + (u.role === 'staff' ? doneCount + ' completed' : 'Full access') + '</td>' +
          '<td><span class="status-badge" style="background:' + (u.active !== false ? '#DCFCE7' : '#F1F5F9') + ';color:' + (u.active !== false ? '#166534' : '#475569') + ';">' + (u.active !== false ? 'Active' : 'Disabled') + '</span></td>' +
          '<td>' +
            (u.id !== 'USR-ADMIN-1'
              ? '<button type="button" class="btn btn-sm btn-outline" data-action="toggle-user-active" data-user-id="' + UI.escapeHtml(u.id) + '">' + (u.active !== false ? 'Disable' : 'Enable') + '</button>'
              : '<span class="muted small">Primary</span>') +
          '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<section class="page-head">' +
        '<div><h1>Users &amp; Collection Staff</h1><p class="muted">Manage administrator and waste collection staff accounts.</p></div>' +
        '<button type="button" class="btn btn-primary" data-action="open-add-user">' + UI.icon('plus', 16) + ' Add Staff Member</button>' +
      '</section>' +
      '<section class="card">' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>Member</th><th>Role</th><th>Assigned Zone</th><th>Activity</th><th>Status</th><th>Action</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>'
    );
  }

  function renderSettings() {
    var UI = global.EcoBinUI;
    var settings = global.EcoBinData.getState().settings;
    var fb = global.EcoBinFirebase.config;

    return (
      '<section class="page-head">' +
        '<div><h1>System Settings &amp; Hardware Readiness</h1><p class="muted">Configure demo simulation, bin defaults, and Firebase hardware integration.</p></div>' +
      '</section>' +

      '<section class="overview-grid">' +
        '<div class="card">' +
          '<h3>Demo &amp; Sensor Thresholds</h3>' +
          '<form id="settings-form" class="form-stack">' +
            '<div class="field">' +
              '<label for="set-height">Default Empty Bin Height (cm)</label>' +
              '<input id="set-height" name="defaultBinHeightCm" type="number" min="15" max="200" value="' + settings.defaultBinHeightCm + '"/>' +
            '</div>' +
            '<div class="field checkbox-field">' +
              '<label><input type="checkbox" name="autoSimulate" ' + (settings.autoSimulate ? 'checked' : '') + '/> Enable automatic demo sensor updates</label>' +
            '</div>' +
            '<div class="threshold-list">' +
              '<div><span class="dot green"></span> 0–49%: Normal</div>' +
              '<div><span class="dot yellow"></span> 50–79%: Nearly Full</div>' +
              '<div><span class="dot orange"></span> 80–99%: Full</div>' +
              '<div><span class="dot red"></span> 100%: Overflow</div>' +
            '</div>' +
            '<div class="page-actions">' +
              '<button type="submit" class="btn btn-primary">Save Settings</button>' +
              '<button type="button" class="btn btn-outline danger-text" data-action="reset-demo-data">Reset Demo Data</button>' +
            '</div>' +
          '</form>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><h3>Hardware &amp; Firebase Integration</h3><span class="demo-tag">NOT CONNECTED</span></div>' +
          '<p class="muted">EcoBin currently runs in <strong>Demo Mode</strong> with local sample readings. No live hardware is claimed as connected.</p>' +
          '<ul class="hw-list">' +
            '<li><strong>Controller:</strong> ' + UI.escapeHtml(fb.HARDWARE_PLATFORM) + '</li>' +
            '<li><strong>Firebase Mode:</strong> ' + (fb.DEMO_MODE ? 'DEMO_MODE (js/firebase-config.js)' : 'Live Firebase') + '</li>' +
            '<li><strong>Sensor Module:</strong> Isolated in <code>js/sensor.js</code></li>' +
            '<li><strong>ESP32 Sketch:</strong> Included at <code>hardware/esp32_ecobin_hcsr04.ino</code></li>' +
          '</ul>' +
        '</div>' +
      '</section>'
    );
  }

  function renderAdminProfile(user) {
    var UI = global.EcoBinUI;
    return (
      '<section class="page-head"><div><h1>Admin Profile</h1><p class="muted">Update your EcoBin administrator details.</p></div></section>' +
      '<section class="card narrow-card">' +
        '<form id="profile-form" class="form-stack">' +
          '<div class="field"><label>Name</label><input name="name" type="text" required value="' + UI.escapeHtml(user.name) + '"/></div>' +
          '<div class="field"><label>Email</label><input type="email" disabled value="' + UI.escapeHtml(user.email) + '"/></div>' +
          '<div class="field"><label>Phone</label><input name="phone" type="text" value="' + UI.escapeHtml(user.phone || '') + '"/></div>' +
          '<div class="field"><label>Zone</label><input name="zone" type="text" value="' + UI.escapeHtml(user.zone || '') + '"/></div>' +
          '<button type="submit" class="btn btn-primary">Save Profile</button>' +
        '</form>' +
      '</section>'
    );
  }

  function openAddOrEditBinModal(binId) {
    var UI = global.EcoBinUI;
    var bin = binId ? global.EcoBinData.getBinById(binId) : null;
    var defaults = global.EcoBinData.getState().settings;

    UI.openModal(
      bin ? 'Edit Dustbin ' + bin.id : 'Add New Dustbin',
      '<form id="bin-modal-form" class="form-stack">' +
        '<input type="hidden" name="mode" value="' + (bin ? 'edit' : 'add') + '"/>' +
        '<input type="hidden" name="originalId" value="' + (bin ? UI.escapeHtml(bin.id) : '') + '"/>' +
        '<div class="field-row">' +
          '<div class="field"><label>Bin ID</label><input name="id" required ' + (bin ? 'readonly' : '') + ' placeholder="e.g. EB009" value="' + (bin ? UI.escapeHtml(bin.id) : '') + '"/></div>' +
          '<div class="field"><label>Zone</label><select name="zone">' +
            ['Zone A - Campus Core', 'Zone B - Hostel & Park', 'Zone C - Market & Gate'].map(function (z) {
              return '<option ' + (bin && bin.zone === z ? 'selected' : '') + '>' + z + '</option>';
            }).join('') +
          '</select></div>' +
        '</div>' +
        '<div class="field"><label>Location</label><input name="location" required placeholder="e.g. Engineering Block C" value="' + (bin ? UI.escapeHtml(bin.location) : '') + '"/></div>' +
        '<div class="field-row">' +
          '<div class="field"><label>Empty Bin Height (cm)</label><input name="emptyHeightCm" type="number" min="10" max="250" required value="' + (bin ? bin.emptyHeightCm : defaults.defaultBinHeightCm) + '"/></div>' +
          '<div class="field"><label>Sensor Distance (cm)</label><input name="distanceCm" type="number" min="0" max="300" value="' + (bin && bin.distanceCm !== null ? bin.distanceCm : 24) + '"/></div>' +
        '</div>' +
        '<div class="field checkbox-field"><label><input type="checkbox" name="isOnline" ' + (!bin || bin.isOnline ? 'checked' : '') + '/> Ultrasonic Sensor Online</label></div>' +
        '<button type="submit" class="btn btn-primary btn-block">' + (bin ? 'Save Changes' : 'Create Dustbin') + '</button>' +
      '</form>'
    );
  }

  function openBinDetailsModal(binId) {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var bin = Data.getBinById(binId);
    if (!bin) return;

    UI.openModal(
      'Dustbin ' + bin.id + ' — Sensor Details',
      '<div class="bin-detail-modal">' +
        '<div class="bin-detail-top">' +
          UI.renderBinVisual(bin, 94) +
          '<div class="bin-detail-info">' +
            '<h4>' + UI.escapeHtml(bin.location) + '</h4>' +
            '<p class="muted">' + UI.escapeHtml(bin.zone) + '</p>' +
            UI.renderStatusBadge(bin.status) +
            '<div class="detail-kv">' +
              '<div><span>Empty Height:</span> <strong>' + bin.emptyHeightCm + ' cm</strong></div>' +
              '<div><span>Measured Distance:</span> <strong>' + (bin.evaluation.valid ? bin.evaluation.distanceCm + ' cm' : 'No response') + '</strong></div>' +
              '<div><span>Calculated Fill:</span> <strong>' + (bin.fillPct !== null ? bin.fillPct + '%' : bin.status) + '</strong></div>' +
              '<div><span>Last Updated:</span> <strong>' + Data.formatDateTime(bin.lastUpdated) + '</strong></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="formula-mini">' +
          '<code>Fill % = ((' + bin.emptyHeightCm + ' − ' + (bin.evaluation.valid ? bin.evaluation.distanceCm : '?') + ') / ' + bin.emptyHeightCm + ') × 100 = ' + (bin.fillPct !== null ? bin.fillPct + '%' : bin.status) + '</code>' +
        '</div>' +
      '</div>',
      '<button type="button" class="btn btn-outline" data-action="open-edit-bin" data-bin-id="' + UI.escapeHtml(bin.id) + '">Edit Dustbin</button>' +
      '<button type="button" class="btn btn-primary" data-modal-close="true">Close</button>'
    );
  }

  function openAddUserModal() {
    var UI = global.EcoBinUI;
    UI.openModal(
      'Add Collection Staff',
      '<form id="add-user-form" class="form-stack">' +
        '<div class="field"><label>Full Name</label><input name="name" required placeholder="e.g. Vikram Rao"/></div>' +
        '<div class="field"><label>Email</label><input name="email" type="email" required placeholder="vikram@ecobin.io"/></div>' +
        '<div class="field"><label>Phone</label><input name="phone" placeholder="+91 98765 02099"/></div>' +
        '<div class="field"><label>Assigned Zone</label><select name="zone"><option>Zone A - Campus Core</option><option>Zone B - Hostel &amp; Park</option><option>Zone C - Market &amp; Gate</option></select></div>' +
        '<div class="field"><label>Temporary Password</label><input name="password" type="password" value="staff123" required/></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Create Staff Account</button>' +
      '</form>'
    );
  }

  function exportReportsCsv() {
    var Data = global.EcoBinData;
    var bins = Data.getEvaluatedBins();
    var lines = ['Bin ID,Location,Zone,Empty Height (cm),Measured Distance (cm),Fill Percentage (%),Status,Last Updated'];
    bins.forEach(function (b) {
      lines.push([
        b.id,
        '"' + b.location.replace(/"/g, '""') + '"',
        '"' + b.zone.replace(/"/g, '""') + '"',
        b.emptyHeightCm,
        b.evaluation.valid ? b.evaluation.distanceCm : 'OFFLINE',
        b.fillPct !== null ? b.fillPct : 'N/A',
        b.status,
        b.lastUpdated
      ].join(','));
    });

    var blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'ecobin-report-demo.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    global.EcoBinUI.showToast('Demo CSV report downloaded.');
  }

  global.EcoBinAdmin = {
    getViewState: getViewState,
    renderAdminShell: renderAdminShell,
    formatClockNow: formatClockNow,
    openAddOrEditBinModal: openAddOrEditBinModal,
    openBinDetailsModal: openBinDetailsModal,
    openAddUserModal: openAddUserModal,
    exportReportsCsv: exportReportsCsv
  };
})(window);

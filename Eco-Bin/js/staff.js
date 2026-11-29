/**
 * EcoBin Collection Staff Dashboard Views
 */
(function (global) {
  'use strict';

  function renderStaffShell(section, user) {
    var UI = global.EcoBinUI;
    var unread = global.EcoBinData.getUnreadAlertCount();

    var navItems = [
      { id: 'overview', label: 'Overview', icon: 'overview' },
      { id: 'assigned', label: 'Assigned Bins', icon: 'bins' },
      { id: 'tasks', label: 'Collection Tasks', icon: 'collection' },
      { id: 'completed', label: 'Completed Tasks', icon: 'check' },
      { id: 'notifications', label: 'Notifications', icon: 'alerts', badge: unread },
      { id: 'profile', label: 'Profile', icon: 'profile' }
    ];

    var sidebarLinks = navItems.map(function (item) {
      var active = section === item.id ? 'is-active' : '';
      return (
        '<a href="#/staff/' + item.id + '" class="sidebar-link ' + active + '">' +
          UI.icon(item.icon, 18) +
          '<span>' + UI.escapeHtml(item.label) + '</span>' +
          (item.badge ? '<span class="nav-badge">' + item.badge + '</span>' : '') +
        '</a>'
      );
    }).join('');

    var bodyHtml = '';
    switch (section) {
      case 'assigned': bodyHtml = renderAssignedBins(user); break;
      case 'tasks': bodyHtml = renderCollectionTasks(user); break;
      case 'completed': bodyHtml = renderCompletedTasks(user); break;
      case 'notifications': bodyHtml = renderStaffNotifications(); break;
      case 'profile': bodyHtml = renderStaffProfile(user); break;
      default: bodyHtml = renderStaffOverview(user); break;
    }

    return (
      '<div class="dashboard-layout">' +
        '<aside class="sidebar" id="app-sidebar">' +
          '<div class="sidebar-header">' +
            UI.renderLogo(false) +
            '<span class="role-chip role-staff">STAFF</span>' +
          '</div>' +
          '<nav class="sidebar-nav">' + sidebarLinks + '</nav>' +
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
                  'Welcome, <strong>' + UI.escapeHtml(user.name) + '</strong>' +
                  '<span class="demo-tag">DEMO MODE</span>' +
                '</div>' +
                '<div class="clock-line" id="live-clock">' + global.EcoBinAdmin.formatClockNow() + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="topbar-right">' +
              '<a href="#/staff/notifications" class="icon-btn notif-btn" title="Notifications">' +
                UI.icon('alerts', 20) +
                (unread > 0 ? '<span class="notif-count">' + unread + '</span>' : '') +
              '</a>' +
              '<a href="#/staff/profile" class="profile-chip">' +
                '<span class="avatar">' + UI.escapeHtml(user.name.charAt(0).toUpperCase()) + '</span>' +
                '<span class="profile-meta"><strong>' + UI.escapeHtml(user.name.split(' ')[0]) + '</strong><small>Staff</small></span>' +
              '</a>' +
            '</div>' +
          '</header>' +

          '<main class="dashboard-content">' + bodyHtml + '</main>' +
        '</div>' +
      '</div>'
    );
  }

  function getStaffTasks(user) {
    var tasks = global.EcoBinData.getState().tasks;
    return tasks.filter(function (t) {
      return t.assignedStaffId === user.id || (!t.assignedStaffId && t.status === 'Pending');
    });
  }

  function renderTaskCard(t) {
    var UI = global.EcoBinUI;
    var bin = global.EcoBinData.getBinById(t.binId);
    var fill = bin && bin.fillPct !== null ? bin.fillPct : t.fillPct;
    var priCls = (t.priority || 'Normal').toLowerCase();
    var stage = t.staffStage || (t.status === 'Collecting' ? 'Started' : t.status);

    return (
      '<article class="task-card">' +
        '<div class="task-card-head">' +
          '<div>' +
            '<span class="bin-id">Dustbin ' + UI.escapeHtml(t.binId) + '</span>' +
            '<h3>' + UI.escapeHtml(t.location) + '</h3>' +
          '</div>' +
          '<span class="priority-pill pri-' + priCls + '">' + UI.escapeHtml(t.priority) + ' Priority</span>' +
        '</div>' +

        '<div class="task-metrics">' +
          '<div><span class="muted small">Fill Level</span><strong>' + fill + '%</strong></div>' +
          '<div><span class="muted small">Collection Status</span><strong>' + UI.escapeHtml(t.status) + ' (' + UI.escapeHtml(stage) + ')</strong></div>' +
        '</div>' +

        '<div class="bin-progress-bar">' +
          '<div class="bin-progress-fill" style="width:' + fill + '%;background:' + (fill >= 80 ? '#F97316' : fill >= 50 ? '#EAB308' : '#16A34A') + ';"></div>' +
        '</div>' +

        (t.status !== 'Completed'
          ? '<div class="task-actions">' +
              '<button type="button" class="btn btn-sm ' + (stage === 'Started' ? 'btn-primary' : 'btn-outline') + '" data-action="staff-update-task" data-task-id="' + UI.escapeHtml(t.id) + '" data-stage="Started">Started</button>' +
              '<button type="button" class="btn btn-sm ' + (stage === 'Collected' ? 'btn-primary' : 'btn-outline') + '" data-action="staff-update-task" data-task-id="' + UI.escapeHtml(t.id) + '" data-stage="Collected">Collected</button>' +
              '<button type="button" class="btn btn-sm btn-primary" data-action="staff-update-task" data-task-id="' + UI.escapeHtml(t.id) + '" data-stage="Completed">Completed</button>' +
            '</div>'
          : '<div class="muted small">Completed on ' + global.EcoBinData.formatDateTime(t.completedAt) + '</div>') +
      '</article>'
    );
  }

  function renderStaffOverview(user) {
    var UI = global.EcoBinUI;
    var tasks = getStaffTasks(user);
    var pending = tasks.filter(function (t) { return t.status !== 'Completed'; });
    var completed = tasks.filter(function (t) { return t.status === 'Completed'; });
    var bins = global.EcoBinData.getEvaluatedBins();
    var highPriority = bins.filter(function (b) { return b.status === 'Full' || b.status === 'Overflow'; });

    return (
      '<section class="page-head">' +
        '<div><h1>Staff Dashboard Overview</h1><p class="muted">Zone: ' + UI.escapeHtml(user.zone) + '</p></div>' +
        '<a href="#/staff/tasks" class="btn btn-primary">' + UI.icon('collection', 16) + ' View Collection Tasks</a>' +
      '</section>' +

      '<section class="stats-grid">' +
        '<div class="stat-card"><span class="stat-label">Assigned Tasks</span><strong class="stat-value">' + tasks.length + '</strong><span class="stat-sub">Total in queue</span></div>' +
        '<div class="stat-card stat-yellow"><span class="stat-label">Pending Collections</span><strong class="stat-value">' + pending.length + '</strong><span class="stat-sub">Awaiting completion</span></div>' +
        '<div class="stat-card stat-green"><span class="stat-label">Completed Collections</span><strong class="stat-value">' + completed.length + '</strong><span class="stat-sub">Emptied &amp; verified</span></div>' +
        '<div class="stat-card stat-orange"><span class="stat-label">High-Priority Dustbins</span><strong class="stat-value">' + highPriority.length + '</strong><span class="stat-sub">80%+ fill level</span></div>' +
      '</section>' +

      '<section class="page-subhead"><h3>Active Collection Tasks</h3></section>' +
      '<section class="tasks-grid">' +
        (pending.length ? pending.map(renderTaskCard).join('') : '<div class="card empty-state">All assigned collections are completed!</div>') +
      '</section>'
    );
  }

  function renderAssignedBins(user) {
    var UI = global.EcoBinUI;
    var tasks = getStaffTasks(user);
    var assignedIds = {};
    tasks.forEach(function (t) { assignedIds[t.binId] = true; });
    var bins = global.EcoBinData.getEvaluatedBins().filter(function (b) {
      return assignedIds[b.id] || b.zone === user.zone;
    });

    var cards = bins.map(function (b) {
      return (
        '<article class="bin-card">' +
          '<div class="bin-card-top">' +
            '<div><span class="bin-id">Dustbin ' + UI.escapeHtml(b.id) + '</span><h3 class="bin-location">' + UI.escapeHtml(b.location) + '</h3></div>' +
            UI.renderStatusBadge(b.status) +
          '</div>' +
          '<div class="bin-card-middle">' +
            UI.renderBinVisual(b, 76) +
            '<div class="bin-telemetry">' +
              '<div class="telemetry-item"><span>Distance</span><strong>' + (b.evaluation.valid ? b.evaluation.distanceCm + ' cm' : 'Offline') + '</strong></div>' +
              '<div class="telemetry-item"><span>Fill Level</span><strong>' + (b.fillPct !== null ? b.fillPct + '%' : '--') + '</strong></div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    return (
      '<section class="page-head"><div><h1>Assigned Bins</h1><p class="muted">Dustbins in your route or assigned tasks.</p></div></section>' +
      '<section class="bins-grid">' + (cards || '<div class="card empty-state">No bins currently assigned.</div>') + '</section>'
    );
  }

  function renderCollectionTasks(user) {
    var pending = getStaffTasks(user).filter(function (t) { return t.status !== 'Completed'; });
    return (
      '<section class="page-head"><div><h1>Collection Tasks</h1><p class="muted">Update collection progress: Started &rarr; Collected &rarr; Completed.</p></div></section>' +
      '<section class="tasks-grid">' +
        (pending.length ? pending.map(renderTaskCard).join('') : '<div class="card empty-state">No pending collection tasks right now.</div>') +
      '</section>'
    );
  }

  function renderCompletedTasks(user) {
    var completed = getStaffTasks(user).filter(function (t) { return t.status === 'Completed'; });
    return (
      '<section class="page-head"><div><h1>Completed Tasks</h1><p class="muted">History of collected and emptied dustbins.</p></div></section>' +
      '<section class="tasks-grid">' +
        (completed.length ? completed.map(renderTaskCard).join('') : '<div class="card empty-state">No completed tasks yet.</div>') +
      '</section>'
    );
  }

  function renderStaffNotifications() {
    var UI = global.EcoBinUI;
    var Data = global.EcoBinData;
    var alerts = Data.getState().alerts;

    var rows = alerts.map(function (a) {
      return (
        '<div class="alert-row ' + (a.read ? 'is-read' : 'is-unread') + '">' +
          '<div class="alert-row-main">' +
            '<span class="alert-type-pill">' + UI.escapeHtml(a.type) + '</span>' +
            '<div class="alert-row-title"><strong>Dustbin ' + UI.escapeHtml(a.binId) + '</strong> — ' + UI.escapeHtml(a.location) + '</div>' +
            '<div class="muted small">' + Data.formatDateTime(a.timestamp) + ' • Fill: ' + (a.fillPct !== null ? a.fillPct + '%' : 'Offline') + '</div>' +
          '</div>' +
          (!a.read
            ? '<button type="button" class="btn btn-sm btn-primary" data-action="mark-alert-read" data-alert-id="' + UI.escapeHtml(a.id) + '">Mark Read</button>'
            : '<span class="muted small">Read</span>') +
        '</div>'
      );
    }).join('');

    return (
      '<section class="page-head">' +
        '<div><h1>Notifications</h1><p class="muted">Live fill alerts for collection teams.</p></div>' +
        '<button type="button" class="btn btn-primary" data-action="mark-all-alerts-read">Mark All Read</button>' +
      '</section>' +
      '<section class="alerts-list">' + (rows || '<div class="card empty-state">No notifications.</div>') + '</section>'
    );
  }

  function renderStaffProfile(user) {
    var UI = global.EcoBinUI;
    return (
      '<section class="page-head"><div><h1>Staff Profile</h1><p class="muted">Your collection profile and assigned zone.</p></div></section>' +
      '<section class="card narrow-card">' +
        '<form id="profile-form" class="form-stack">' +
          '<div class="field"><label>Full Name</label><input name="name" type="text" required value="' + UI.escapeHtml(user.name) + '"/></div>' +
          '<div class="field"><label>Email</label><input type="email" disabled value="' + UI.escapeHtml(user.email) + '"/></div>' +
          '<div class="field"><label>Phone</label><input name="phone" type="text" value="' + UI.escapeHtml(user.phone || '') + '"/></div>' +
          '<div class="field"><label>Assigned Zone</label><input name="zone" type="text" value="' + UI.escapeHtml(user.zone || '') + '"/></div>' +
          '<button type="submit" class="btn btn-primary">Save Profile</button>' +
        '</form>' +
      '</section>'
    );
  }

  global.EcoBinStaff = {
    renderStaffShell: renderStaffShell
  };
})(window);

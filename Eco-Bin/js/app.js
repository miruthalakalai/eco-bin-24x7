/**
 * EcoBin Application Bootstrap, Router & Event Controller
 */
(function (global) {
  'use strict';

  var simTimer = null;
  var clockTimer = null;

  function getRoute() {
    var hash = (window.location.hash || '#/').replace(/^#/, '');
    if (!hash.startsWith('/')) hash = '/' + hash;
    var parts = hash.split('/').filter(Boolean);
    return parts;
  }

  function navigate(path) {
    window.location.hash = '#' + path;
  }

  function renderApp() {
    var root = document.getElementById('app');
    if (!root) return;

    var parts = getRoute();
    var user = global.EcoBinAuth.getSession();
    var top = parts[0] || '';
    var sub = parts[1] || 'overview';

    // Protected route enforcement
    if (top === 'admin') {
      if (!user) {
        navigate('/login');
        return;
      }
      if (user.role !== 'admin') {
        global.EcoBinUI.showToast('Access restricted to Admin accounts.', 'error');
        navigate('/staff/overview');
        return;
      }
      root.innerHTML = global.EcoBinAdmin.renderAdminShell(sub, user);
      bindDynamicInputs();
      return;
    }

    if (top === 'staff') {
      if (!user) {
        navigate('/login');
        return;
      }
      if (user.role !== 'staff') {
        global.EcoBinUI.showToast('Redirected to Admin Dashboard.', 'error');
        navigate('/admin/overview');
        return;
      }
      root.innerHTML = global.EcoBinStaff.renderStaffShell(sub, user);
      bindDynamicInputs();
      return;
    }

    if (top === 'login' || top === 'register') {
      if (user) {
        navigate(user.role === 'admin' ? '/admin/overview' : '/staff/overview');
        return;
      }
      root.innerHTML = global.EcoBinLanding.renderAuthPage(top);
      return;
    }

    // Default: Landing Page
    root.innerHTML = global.EcoBinLanding.renderLandingPage();
  }

  function bindDynamicInputs() {
    var liveSearch = document.getElementById('live-search-input');
    if (liveSearch) {
      liveSearch.addEventListener('input', function (e) {
        global.EcoBinAdmin.getViewState().liveSearch = e.target.value;
        renderApp();
        var el = document.getElementById('live-search-input');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }

    var globalSearch = document.getElementById('admin-global-search');
    if (globalSearch) {
      globalSearch.addEventListener('input', function (e) {
        global.EcoBinAdmin.getViewState().globalSearch = e.target.value;
        renderApp();
        var el = document.getElementById('admin-global-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }

    var sensorSelect = document.getElementById('sensor-bin-select');
    if (sensorSelect) {
      sensorSelect.addEventListener('change', function (e) {
        global.EcoBinAdmin.getViewState().selectedSensorBinId = e.target.value;
        renderApp();
      });
    }

    var simHeight = document.getElementById('sim-height');
    var simDist = document.getElementById('sim-distance');
    if (simHeight) {
      simHeight.addEventListener('input', function (e) {
        global.EcoBinAdmin.getViewState().testHeightCm = Number(e.target.value);
        renderApp();
        var el = document.getElementById('sim-height');
        if (el) el.focus();
      });
    }
    if (simDist) {
      simDist.addEventListener('input', function (e) {
        global.EcoBinAdmin.getViewState().testDistanceCm = Number(e.target.value);
        global.EcoBinAdmin.getViewState().testOnline = true;
        renderApp();
        var el = document.getElementById('sim-distance');
        if (el) el.focus();
      });
    }

    var reportRange = document.getElementById('report-range-select');
    if (reportRange) {
      reportRange.addEventListener('change', function (e) {
        global.EcoBinAdmin.getViewState().reportRange = e.target.value;
        renderApp();
      });
    }
  }

  function setupGlobalEvents() {
    document.addEventListener('click', function (e) {
      var closeTarget = e.target.closest('[data-modal-close="true"]');
      if (closeTarget && (e.target === closeTarget || closeTarget.tagName === 'BUTTON')) {
        global.EcoBinUI.closeModal();
        return;
      }

      var navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        window.location.hash = navTarget.getAttribute('data-nav');
        return;
      }

      var actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      var action = actionEl.getAttribute('data-action');

      switch (action) {
        case 'set-login-role': {
          global.EcoBinLandingState.loginRole = actionEl.getAttribute('data-role');
          renderApp();
          break;
        }
        case 'demo-login': {
          var role = actionEl.getAttribute('data-role');
          var user = global.EcoBinAuth.loginDemo(role);
          global.EcoBinUI.showToast('Signed in as ' + user.name + ' (Demo)');
          navigate(user.role === 'admin' ? '/admin/overview' : '/staff/overview');
          break;
        }
        case 'forgot-password': {
          global.EcoBinLanding.openForgotPasswordModal();
          break;
        }
        case 'logout': {
          global.EcoBinAuth.logout();
          global.EcoBinUI.showToast('Logged out successfully.');
          navigate('/login');
          break;
        }
        case 'toggle-sidebar': {
          var sidebar = document.getElementById('app-sidebar');
          if (sidebar) sidebar.classList.toggle('is-open');
          break;
        }
        case 'set-live-filter': {
          global.EcoBinAdmin.getViewState().liveFilter = actionEl.getAttribute('data-filter');
          renderApp();
          break;
        }
        case 'simulate-reading': {
          var updatedId = global.EcoBinData.simulateSensorTick();
          global.EcoBinUI.showToast(updatedId ? 'New demo ultrasonic reading received for ' + updatedId : 'No online sensors.');
          renderApp();
          break;
        }
        case 'open-add-bin': {
          global.EcoBinAdmin.openAddOrEditBinModal(null);
          break;
        }
        case 'open-edit-bin': {
          global.EcoBinUI.closeModal();
          global.EcoBinAdmin.openAddOrEditBinModal(actionEl.getAttribute('data-bin-id'));
          break;
        }
        case 'inspect-bin': {
          global.EcoBinAdmin.openBinDetailsModal(actionEl.getAttribute('data-bin-id'));
          break;
        }
        case 'delete-bin': {
          var delId = actionEl.getAttribute('data-bin-id');
          if (confirm('Delete dustbin ' + delId + ' from monitoring?')) {
            global.EcoBinData.deleteBin(delId);
            global.EcoBinUI.showToast('Dustbin ' + delId + ' removed.');
            renderApp();
          }
          break;
        }
        case 'quick-assign': {
          var qBinId = actionEl.getAttribute('data-bin-id');
          var staffList = global.EcoBinData.getState().users.filter(function (u) { return u.role === 'staff' && u.active !== false; });
          if (staffList.length) {
            global.EcoBinData.assignTask(qBinId, staffList[0].id);
            global.EcoBinUI.showToast('Collection task for ' + qBinId + ' assigned to ' + staffList[0].name);
            renderApp();
          }
          break;
        }
        case 'apply-sim-to-bin': {
          var targetBinId = actionEl.getAttribute('data-bin-id');
          var vs = global.EcoBinAdmin.getViewState();
          global.EcoBinData.updateBin(targetBinId, {
            emptyHeightCm: vs.testHeightCm,
            distanceCm: vs.testOnline ? vs.testDistanceCm : null,
            isOnline: vs.testOnline
          });
          global.EcoBinUI.showToast('Updated ' + targetBinId + ' with simulated sensor values.');
          renderApp();
          break;
        }
        case 'toggle-sim-offline': {
          var vs2 = global.EcoBinAdmin.getViewState();
          vs2.testOnline = !vs2.testOnline;
          renderApp();
          break;
        }
        case 'mark-alert-read': {
          global.EcoBinData.markAlertRead(actionEl.getAttribute('data-alert-id'));
          renderApp();
          break;
        }
        case 'mark-all-alerts-read': {
          global.EcoBinData.markAllAlertsRead();
          global.EcoBinUI.showToast('All alerts marked as read.');
          renderApp();
          break;
        }
        case 'set-alert-filter': {
          global.EcoBinAdmin.getViewState().alertFilter = actionEl.getAttribute('data-filter');
          renderApp();
          break;
        }
        case 'export-csv': {
          global.EcoBinAdmin.exportReportsCsv();
          break;
        }
        case 'open-add-user': {
          global.EcoBinAdmin.openAddUserModal();
          break;
        }
        case 'toggle-user-active': {
          var uid = actionEl.getAttribute('data-user-id');
          var u = global.EcoBinData.getState().users.find(function (x) { return x.id === uid; });
          if (u) {
            global.EcoBinData.updateUser(uid, { active: u.active === false });
            global.EcoBinUI.showToast(u.name + ' status updated.');
            renderApp();
          }
          break;
        }
        case 'reset-demo-data': {
          if (confirm('Reset all EcoBin dustbins, alerts, and tasks back to initial demo data?')) {
            global.EcoBinData.resetDemoData();
            global.EcoBinUI.showToast('Demo data restored.');
            renderApp();
          }
          break;
        }
        case 'staff-update-task': {
          var taskId = actionEl.getAttribute('data-task-id');
          var stage = actionEl.getAttribute('data-stage');
          var nextStatus = stage === 'Completed' ? 'Completed' : 'Collecting';
          global.EcoBinData.updateTaskStatus(taskId, nextStatus, stage);
          global.EcoBinUI.showToast('Task marked as ' + stage + '.');
          renderApp();
          break;
        }
      }
    });

    document.addEventListener('change', function (e) {
      var target = e.target;
      var action = target.getAttribute('data-action');
      if (!action) return;

      if (action === 'task-assign-staff') {
        var binId = target.getAttribute('data-task-bin');
        global.EcoBinData.assignTask(binId, target.value || null);
        global.EcoBinUI.showToast('Updated staff assignment for ' + binId);
        renderApp();
      } else if (action === 'task-change-status') {
        var tid = target.getAttribute('data-task-id');
        global.EcoBinData.updateTaskStatus(tid, target.value, target.value === 'Collecting' ? 'Started' : target.value);
        global.EcoBinUI.showToast('Collection status updated to ' + target.value);
        renderApp();
      }
    });

    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form || !form.id) return;
      e.preventDefault();
      var fd = new FormData(form);

      if (form.id === 'login-form') {
        try {
          var user = global.EcoBinAuth.login(fd.get('email'), fd.get('password'), fd.get('role'));
          global.EcoBinUI.showToast('Welcome back, ' + user.name + '!');
          navigate(user.role === 'admin' ? '/admin/overview' : '/staff/overview');
        } catch (err) {
          var errEl = document.getElementById('auth-error');
          if (errEl) { errEl.textContent = err.message; errEl.hidden = false; }
        }
      } else if (form.id === 'register-form') {
        try {
          var newUser = global.EcoBinAuth.register({
            name: fd.get('name'),
            email: fd.get('email'),
            password: fd.get('password'),
            role: fd.get('role'),
            zone: fd.get('zone')
          });
          global.EcoBinUI.showToast('Account created for ' + newUser.name + '!');
          navigate(newUser.role === 'admin' ? '/admin/overview' : '/staff/overview');
        } catch (err2) {
          var errEl2 = document.getElementById('auth-error');
          if (errEl2) { errEl2.textContent = err2.message; errEl2.hidden = false; }
        }
      } else if (form.id === 'forgot-form') {
        var fb = document.getElementById('forgot-feedback');
        try {
          var res = global.EcoBinAuth.requestPasswordReset(fd.get('email'));
          if (fb) fb.innerHTML = '<div class="form-success">' + global.EcoBinUI.escapeHtml(res.message) + '</div>';
        } catch (err3) {
          if (fb) fb.innerHTML = '<div class="form-error">' + global.EcoBinUI.escapeHtml(err3.message) + '</div>';
        }
      } else if (form.id === 'bin-modal-form') {
        try {
          var mode = fd.get('mode');
          var isOnline = form.querySelector('[name="isOnline"]').checked;
          if (mode === 'edit') {
            global.EcoBinData.updateBin(fd.get('originalId'), {
              location: fd.get('location'),
              zone: fd.get('zone'),
              emptyHeightCm: Number(fd.get('emptyHeightCm')),
              distanceCm: isOnline ? Number(fd.get('distanceCm')) : null,
              isOnline: isOnline
            });
            global.EcoBinUI.showToast('Dustbin ' + fd.get('originalId') + ' updated.');
          } else {
            global.EcoBinData.addBin({
              id: fd.get('id'),
              location: fd.get('location'),
              zone: fd.get('zone'),
              emptyHeightCm: Number(fd.get('emptyHeightCm')),
              distanceCm: isOnline ? Number(fd.get('distanceCm')) : null,
              isOnline: isOnline
            });
            global.EcoBinUI.showToast('Dustbin ' + fd.get('id').toUpperCase() + ' added.');
          }
          global.EcoBinUI.closeModal();
          renderApp();
        } catch (err4) {
          global.EcoBinUI.showToast(err4.message, 'error');
        }
      } else if (form.id === 'assign-task-form') {
        global.EcoBinData.assignTask(fd.get('binId'), fd.get('staffId'));
        global.EcoBinUI.showToast('Collection task assigned for ' + fd.get('binId'));
        renderApp();
      } else if (form.id === 'add-user-form') {
        try {
          var added = global.EcoBinData.addUser({
            name: fd.get('name'),
            email: fd.get('email'),
            phone: fd.get('phone'),
            zone: fd.get('zone'),
            password: fd.get('password'),
            role: 'staff'
          });
          global.EcoBinUI.closeModal();
          global.EcoBinUI.showToast('Staff account added: ' + added.name);
          renderApp();
        } catch (err5) {
          global.EcoBinUI.showToast(err5.message, 'error');
        }
      } else if (form.id === 'settings-form') {
        global.EcoBinData.updateSettings({
          defaultBinHeightCm: Number(fd.get('defaultBinHeightCm')) || 40,
          autoSimulate: form.querySelector('[name="autoSimulate"]').checked
        });
        restartDemoStream();
        global.EcoBinUI.showToast('Settings saved.');
      } else if (form.id === 'profile-form') {
        var sessionUser = global.EcoBinAuth.getSession();
        if (sessionUser) {
          global.EcoBinData.updateUser(sessionUser.id, {
            name: fd.get('name'),
            phone: fd.get('phone'),
            zone: fd.get('zone')
          });
          global.EcoBinUI.showToast('Profile updated.');
          renderApp();
        }
      }
    });
  }

  function restartDemoStream() {
    if (simTimer) clearInterval(simTimer);
    var settings = global.EcoBinData.getState().settings;
    if (settings.autoSimulate) {
      simTimer = setInterval(function () {
        // Only auto-refresh on dashboard views while no modal or input focus interrupts typing
        var modalOpen = document.querySelector('#modal-root.is-open');
        var activeTag = document.activeElement && document.activeElement.tagName;
        var hash = window.location.hash || '';
        if (!modalOpen && activeTag !== 'INPUT' && activeTag !== 'SELECT' && (hash.indexOf('#/admin') === 0 || hash.indexOf('#/staff') === 0)) {
          global.EcoBinData.simulateSensorTick();
          renderApp();
        }
      }, (settings.simIntervalSec || 8) * 1000);
    }
  }

  function startClock() {
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(function () {
      var el = document.getElementById('live-clock');
      if (el) el.textContent = global.EcoBinAdmin.formatClockNow();
    }, 1000);
  }

  window.addEventListener('hashchange', renderApp);
  window.addEventListener('DOMContentLoaded', function () {
    setupGlobalEvents();
    renderApp();
    startClock();
    restartDemoStream();
    global.EcoBinFirebase.subscribeToHardwareStream(function () {
      renderApp();
    });
  });
})(window);

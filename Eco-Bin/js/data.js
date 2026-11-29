/**
 * EcoBin Persistent Demo Data Store (localStorage)
 * -------------------------------------------------
 * Stores dustbins, ultrasonic reading history, auto-generated alerts,
 * collection tasks, users, and demo settings.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'ecobin_state_v1';

  function nowIso(offsetMinutes) {
    var d = new Date(Date.now() - (offsetMinutes || 0) * 60000);
    return d.toISOString();
  }

  function createInitialState() {
    var initialUsers = [
      {
        id: 'USR-ADMIN-1',
        name: 'Aarav Mehta',
        email: 'admin@ecobin.io',
        password: 'admin123',
        role: 'admin',
        zone: 'All Zones',
        phone: '+91 98765 01001',
        active: true
      },
      {
        id: 'USR-STAFF-1',
        name: 'Riya Sharma',
        email: 'staff@ecobin.io',
        password: 'staff123',
        role: 'staff',
        zone: 'Zone A - Campus Core',
        phone: '+91 98765 02001',
        active: true
      },
      {
        id: 'USR-STAFF-2',
        name: 'Karthik Nair',
        email: 'karthik@ecobin.io',
        password: 'staff123',
        role: 'staff',
        zone: 'Zone B - Hostel & Park',
        phone: '+91 98765 02002',
        active: true
      },
      {
        id: 'USR-STAFF-3',
        name: 'Priya Verma',
        email: 'priya@ecobin.io',
        password: 'staff123',
        role: 'staff',
        zone: 'Zone C - Market & Gate',
        phone: '+91 98765 02003',
        active: true
      }
    ];

    var initialBins = [
      {
        id: 'EB001',
        location: 'Main Block',
        zone: 'Zone A - Campus Core',
        emptyHeightCm: 53,
        distanceCm: 8,
        isOnline: true,
        mapX: 24,
        mapY: 32,
        lastUpdated: nowIso(1),
        history: [
          { time: '09:00', distanceCm: 36, fillPct: 32 },
          { time: '11:00', distanceCm: 28, fillPct: 47 },
          { time: '13:00', distanceCm: 19, fillPct: 64 },
          { time: '15:00', distanceCm: 12, fillPct: 77 },
          { time: '17:00', distanceCm: 9, fillPct: 83 },
          { time: '18:30', distanceCm: 8, fillPct: 85 }
        ]
      },
      {
        id: 'EB002',
        location: 'Central Library',
        zone: 'Zone A - Campus Core',
        emptyHeightCm: 40,
        distanceCm: 26,
        isOnline: true,
        mapX: 48,
        mapY: 26,
        lastUpdated: nowIso(2),
        history: [
          { time: '09:00', distanceCm: 34, fillPct: 15 },
          { time: '11:00', distanceCm: 32, fillPct: 20 },
          { time: '13:00', distanceCm: 30, fillPct: 25 },
          { time: '15:00', distanceCm: 28, fillPct: 30 },
          { time: '17:00', distanceCm: 27, fillPct: 33 },
          { time: '18:30', distanceCm: 26, fillPct: 35 }
        ]
      },
      {
        id: 'EB003',
        location: 'Food Court Plaza',
        zone: 'Zone A - Campus Core',
        emptyHeightCm: 50,
        distanceCm: 0,
        isOnline: true,
        mapX: 62,
        mapY: 44,
        lastUpdated: nowIso(0),
        history: [
          { time: '09:00', distanceCm: 32, fillPct: 36 },
          { time: '11:00', distanceCm: 20, fillPct: 60 },
          { time: '13:00', distanceCm: 10, fillPct: 80 },
          { time: '15:00', distanceCm: 4, fillPct: 92 },
          { time: '17:00', distanceCm: 1, fillPct: 98 },
          { time: '18:30', distanceCm: 0, fillPct: 100 }
        ]
      },
      {
        id: 'EB004',
        location: 'North Hostel Gate',
        zone: 'Zone B - Hostel & Park',
        emptyHeightCm: 40,
        distanceCm: 14,
        isOnline: true,
        mapX: 34,
        mapY: 66,
        lastUpdated: nowIso(3),
        history: [
          { time: '09:00', distanceCm: 30, fillPct: 25 },
          { time: '11:00', distanceCm: 25, fillPct: 38 },
          { time: '13:00', distanceCm: 21, fillPct: 48 },
          { time: '15:00', distanceCm: 18, fillPct: 55 },
          { time: '17:00', distanceCm: 16, fillPct: 60 },
          { time: '18:30', distanceCm: 14, fillPct: 65 }
        ]
      },
      {
        id: 'EB005',
        location: 'Green Park East',
        zone: 'Zone B - Hostel & Park',
        emptyHeightCm: 45,
        distanceCm: 36,
        isOnline: true,
        mapX: 78,
        mapY: 28,
        lastUpdated: nowIso(4),
        history: [
          { time: '09:00', distanceCm: 42, fillPct: 7 },
          { time: '11:00', distanceCm: 40, fillPct: 11 },
          { time: '13:00', distanceCm: 39, fillPct: 13 },
          { time: '15:00', distanceCm: 38, fillPct: 16 },
          { time: '17:00', distanceCm: 37, fillPct: 18 },
          { time: '18:30', distanceCm: 36, fillPct: 20 }
        ]
      },
      {
        id: 'EB006',
        location: 'City Market Entrance',
        zone: 'Zone C - Market & Gate',
        emptyHeightCm: 40,
        distanceCm: 5,
        isOnline: true,
        mapX: 82,
        mapY: 70,
        lastUpdated: nowIso(1),
        history: [
          { time: '09:00', distanceCm: 28, fillPct: 30 },
          { time: '11:00', distanceCm: 20, fillPct: 50 },
          { time: '13:00', distanceCm: 13, fillPct: 68 },
          { time: '15:00', distanceCm: 8, fillPct: 80 },
          { time: '17:00', distanceCm: 6, fillPct: 85 },
          { time: '18:30', distanceCm: 5, fillPct: 88 }
        ]
      },
      {
        id: 'EB007',
        location: 'Bus Terminal Bay 2',
        zone: 'Zone C - Market & Gate',
        emptyHeightCm: 50,
        distanceCm: 16,
        isOnline: true,
        mapX: 52,
        mapY: 80,
        lastUpdated: nowIso(5),
        history: [
          { time: '09:00', distanceCm: 40, fillPct: 20 },
          { time: '11:00', distanceCm: 34, fillPct: 32 },
          { time: '13:00', distanceCm: 27, fillPct: 46 },
          { time: '15:00', distanceCm: 22, fillPct: 56 },
          { time: '17:00', distanceCm: 18, fillPct: 64 },
          { time: '18:30', distanceCm: 16, fillPct: 68 }
        ]
      },
      {
        id: 'EB008',
        location: 'Innovation Lab Annex',
        zone: 'Zone A - Campus Core',
        emptyHeightCm: 40,
        distanceCm: null,
        isOnline: false,
        mapX: 16,
        mapY: 54,
        lastUpdated: nowIso(42),
        history: [
          { time: '09:00', distanceCm: 30, fillPct: 25 },
          { time: '11:00', distanceCm: 28, fillPct: 30 },
          { time: '13:00', distanceCm: 26, fillPct: 35 },
          { time: '15:00', distanceCm: 26, fillPct: 35 },
          { time: '17:00', distanceCm: null, fillPct: null }
        ]
      }
    ];

    var initialTasks = [
      {
        id: 'TSK-101',
        binId: 'EB003',
        location: 'Food Court Plaza',
        fillPct: 100,
        priority: 'Urgent',
        assignedStaffId: 'USR-STAFF-1',
        status: 'Collecting',
        staffStage: 'Started',
        createdAt: nowIso(18),
        completedAt: null
      },
      {
        id: 'TSK-102',
        binId: 'EB001',
        location: 'Main Block',
        fillPct: 85,
        priority: 'High',
        assignedStaffId: 'USR-STAFF-1',
        status: 'Assigned',
        staffStage: 'Pending',
        createdAt: nowIso(12),
        completedAt: null
      },
      {
        id: 'TSK-103',
        binId: 'EB006',
        location: 'City Market Entrance',
        fillPct: 88,
        priority: 'High',
        assignedStaffId: 'USR-STAFF-3',
        status: 'Pending',
        staffStage: 'Pending',
        createdAt: nowIso(9),
        completedAt: null
      },
      {
        id: 'TSK-104',
        binId: 'EB004',
        location: 'North Hostel Gate',
        fillPct: 65,
        priority: 'Medium',
        assignedStaffId: 'USR-STAFF-2',
        status: 'Assigned',
        staffStage: 'Pending',
        createdAt: nowIso(25),
        completedAt: null
      },
      {
        id: 'TSK-105',
        binId: 'EB002',
        location: 'Central Library',
        fillPct: 35,
        priority: 'Normal',
        assignedStaffId: 'USR-STAFF-1',
        status: 'Completed',
        staffStage: 'Completed',
        createdAt: nowIso(240),
        completedAt: nowIso(110)
      },
      {
        id: 'TSK-106',
        binId: 'EB005',
        location: 'Green Park East',
        fillPct: 20,
        priority: 'Normal',
        assignedStaffId: 'USR-STAFF-2',
        status: 'Completed',
        staffStage: 'Completed',
        createdAt: nowIso(300),
        completedAt: nowIso(180)
      }
    ];

    var initialWeeklyActivity = [
      { day: 'Mon', collections: 11 },
      { day: 'Tue', collections: 14 },
      { day: 'Wed', collections: 9 },
      { day: 'Thu', collections: 16 },
      { day: 'Fri', collections: 18 },
      { day: 'Sat', collections: 13 },
      { day: 'Sun', collections: 8 }
    ];

    var state = {
      users: initialUsers,
      bins: initialBins,
      tasks: initialTasks,
      alerts: [],
      weeklyActivity: initialWeeklyActivity,
      settings: {
        defaultBinHeightCm: 40,
        autoSimulate: true,
        simIntervalSec: 8,
        alertNearlyFullAt: 50,
        alertFullAt: 80
      }
    };

    state.alerts = generateAlertsFromBins(state.bins, []);
    return state;
  }

  function alertTypeForEval(evaluation) {
    if (!evaluation.valid) return 'Sensor Offline Alert';
    if (evaluation.status === 'Overflow') return 'Overflow Alert';
    if (evaluation.status === 'Full') return 'Full Dustbin Alert';
    if (evaluation.status === 'Nearly Full') return 'Nearly Full Alert';
    return null;
  }

  /**
   * Synchronizes alert list with current bin states without duplicating identical active alerts.
   */
  function generateAlertsFromBins(bins, existingAlerts) {
    var alerts = Array.isArray(existingAlerts) ? existingAlerts.slice() : [];
    var existingKeyMap = {};
    alerts.forEach(function (a) {
      existingKeyMap[a.binId + '::' + a.type] = a;
    });

    bins.forEach(function (bin) {
      var ev = global.EcoBinSensor.evaluateSensorReading(bin.emptyHeightCm, bin.distanceCm, bin.isOnline);
      var type = alertTypeForEval(ev);
      if (!type) return;

      var key = bin.id + '::' + type;
      if (existingKeyMap[key]) {
        existingKeyMap[key].fillPct = ev.fillPercentage;
        existingKeyMap[key].location = bin.location;
        existingKeyMap[key].timestamp = bin.lastUpdated;
      } else {
        alerts.unshift({
          id: 'ALT-' + bin.id + '-' + Date.now() + '-' + Math.floor(Math.random() * 100),
          binId: bin.id,
          location: bin.location,
          type: type,
          fillPct: ev.fillPercentage,
          timestamp: bin.lastUpdated,
          read: false
        });
      }
    });

    return alerts.slice(0, 40);
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.bins) || !Array.isArray(parsed.users)) {
        var reset = createInitialState();
        saveState(reset);
        return reset;
      }
      return parsed;
    } catch (e) {
      var fallback = createInitialState();
      return fallback;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist EcoBin state to localStorage.', e);
    }
  }

  var state = loadState();

  function getState() {
    return state;
  }

  function resetDemoData() {
    state = createInitialState();
    saveState(state);
    return state;
  }

  function getEvaluatedBins() {
    return state.bins.map(function (bin) {
      var evaluation = global.EcoBinSensor.evaluateSensorReading(
        bin.emptyHeightCm,
        bin.distanceCm,
        bin.isOnline
      );
      return Object.assign({}, bin, {
        evaluation: evaluation,
        fillPct: evaluation.fillPercentage,
        status: evaluation.status,
        meta: evaluation.meta
      });
    });
  }

  function getBinById(binId) {
    var list = getEvaluatedBins();
    return list.find(function (b) { return b.id === binId; }) || null;
  }

  function addBin(binInput) {
    var id = (binInput.id || '').trim().toUpperCase();
    if (!id) throw new Error('Bin ID is required.');
    if (state.bins.some(function (b) { return b.id === id; })) {
      throw new Error('Bin ID ' + id + ' already exists.');
    }

    var emptyHeight = Number(binInput.emptyHeightCm) || state.settings.defaultBinHeightCm;
    var isOnline = binInput.isOnline !== false;
    var dist = isOnline ? Number(binInput.distanceCm) : null;
    var ev = global.EcoBinSensor.evaluateSensorReading(emptyHeight, dist, isOnline);
    var timeLabel = formatClockShort(new Date());

    var newBin = {
      id: id,
      location: (binInput.location || 'New Location').trim(),
      zone: (binInput.zone || 'Zone A - Campus Core').trim(),
      emptyHeightCm: emptyHeight,
      distanceCm: isOnline ? dist : null,
      isOnline: isOnline,
      mapX: Number(binInput.mapX) || Math.floor(15 + Math.random() * 70),
      mapY: Number(binInput.mapY) || Math.floor(20 + Math.random() * 65),
      lastUpdated: nowIso(0),
      history: [{ time: timeLabel, distanceCm: isOnline ? dist : null, fillPct: ev.fillPercentage }]
    };

    state.bins.push(newBin);
    state.alerts = generateAlertsFromBins(state.bins, state.alerts);
    saveState(state);
    return newBin;
  }

  function updateBin(binId, updates) {
    var idx = state.bins.findIndex(function (b) { return b.id === binId; });
    if (idx === -1) throw new Error('Dustbin not found.');
    var bin = state.bins[idx];

    if (updates.location !== undefined) bin.location = updates.location.trim();
    if (updates.zone !== undefined) bin.zone = updates.zone.trim();
    if (updates.emptyHeightCm !== undefined) bin.emptyHeightCm = Number(updates.emptyHeightCm);
    if (updates.isOnline !== undefined) bin.isOnline = Boolean(updates.isOnline);
    if (updates.distanceCm !== undefined) {
      bin.distanceCm = updates.distanceCm === null || updates.distanceCm === '' ? null : Number(updates.distanceCm);
    }
    if (updates.mapX !== undefined) bin.mapX = Number(updates.mapX);
    if (updates.mapY !== undefined) bin.mapY = Number(updates.mapY);

    bin.lastUpdated = nowIso(0);
    var ev = global.EcoBinSensor.evaluateSensorReading(bin.emptyHeightCm, bin.distanceCm, bin.isOnline);
    bin.history = (bin.history || []).concat([{
      time: formatClockShort(new Date()),
      distanceCm: bin.distanceCm,
      fillPct: ev.fillPercentage
    }]).slice(-12);

    // Sync any open collection task fill percentage & location
    state.tasks.forEach(function (t) {
      if (t.binId === bin.id && t.status !== 'Completed') {
        t.location = bin.location;
        if (ev.valid) {
          t.fillPct = ev.fillPercentage;
          t.priority = ev.fillPercentage >= 95 ? 'Urgent' : ev.fillPercentage >= 80 ? 'High' : ev.fillPercentage >= 50 ? 'Medium' : 'Normal';
        }
      }
    });

    state.alerts = generateAlertsFromBins(state.bins, state.alerts);
    saveState(state);
    return bin;
  }

  function deleteBin(binId) {
    state.bins = state.bins.filter(function (b) { return b.id !== binId; });
    state.tasks = state.tasks.filter(function (t) { return t.binId !== binId; });
    state.alerts = state.alerts.filter(function (a) { return a.binId !== binId; });
    saveState(state);
  }

  function simulateSensorTick() {
    if (!state.bins.length) return null;
    // Pick a random online bin (or occasionally update 1-2 bins)
    var onlineBins = state.bins.filter(function (b) { return b.isOnline; });
    if (!onlineBins.length) return null;

    var target = onlineBins[Math.floor(Math.random() * onlineBins.length)];
    var currentDist = Number(target.distanceCm);
    if (!Number.isFinite(currentDist)) currentDist = Math.round(target.emptyHeightCm * 0.5);

    // Slight realistic waste accumulation (-1 to -3 cm distance reduction) or small jitter
    var delta = Math.random() < 0.78 ? -Math.ceil(Math.random() * 2) : 1;
    var nextDist = Math.max(0, Math.min(target.emptyHeightCm, currentDist + delta));
    updateBin(target.id, { distanceCm: nextDist, isOnline: true });
    return target.id;
  }

  function markAlertRead(alertId) {
    var alert = state.alerts.find(function (a) { return a.id === alertId; });
    if (alert) {
      alert.read = true;
      saveState(state);
    }
  }

  function markAllAlertsRead() {
    state.alerts.forEach(function (a) { a.read = true; });
    saveState(state);
  }

  function getUnreadAlertCount() {
    return state.alerts.filter(function (a) { return !a.read; }).length;
  }

  function assignTask(binId, staffId) {
    var bin = getBinById(binId);
    if (!bin) throw new Error('Dustbin not found.');

    var existing = state.tasks.find(function (t) {
      return t.binId === binId && t.status !== 'Completed';
    });

    var fill = bin.fillPct !== null ? bin.fillPct : 50;
    var priority = fill >= 95 ? 'Urgent' : fill >= 80 ? 'High' : fill >= 50 ? 'Medium' : 'Normal';

    if (existing) {
      existing.assignedStaffId = staffId || null;
      existing.status = staffId ? (existing.status === 'Pending' ? 'Assigned' : existing.status) : 'Pending';
      existing.fillPct = fill;
      existing.priority = priority;
    } else {
      state.tasks.unshift({
        id: 'TSK-' + Math.floor(200 + Math.random() * 799),
        binId: bin.id,
        location: bin.location,
        fillPct: fill,
        priority: priority,
        assignedStaffId: staffId || null,
        status: staffId ? 'Assigned' : 'Pending',
        staffStage: 'Pending',
        createdAt: nowIso(0),
        completedAt: null
      });
    }
    saveState(state);
  }

  function updateTaskStatus(taskId, newStatus, staffStage) {
    var task = state.tasks.find(function (t) { return t.id === taskId; });
    if (!task) return;

    task.status = newStatus;
    if (staffStage) task.staffStage = staffStage;

    if (newStatus === 'Completed') {
      task.completedAt = nowIso(0);
      task.staffStage = 'Completed';
      // Increment today's collection count in weekly chart (Sun = last item)
      var lastDay = state.weeklyActivity[state.weeklyActivity.length - 1];
      if (lastDay) lastDay.collections += 1;

      // Emptying the bin in demo mode resets its distance close to empty height
      var bin = state.bins.find(function (b) { return b.id === task.binId; });
      if (bin && bin.isOnline) {
        updateBin(bin.id, { distanceCm: Math.max(1, bin.emptyHeightCm - 2) });
      }
    }
    saveState(state);
  }

  function addUser(userInput) {
    var email = (userInput.email || '').trim().toLowerCase();
    if (!email) throw new Error('Email is required.');
    if (state.users.some(function (u) { return u.email.toLowerCase() === email; })) {
      throw new Error('An account with this email already exists.');
    }
    var user = {
      id: 'USR-' + (userInput.role === 'admin' ? 'ADMIN' : 'STAFF') + '-' + Date.now().toString().slice(-4),
      name: (userInput.name || 'New Member').trim(),
      email: email,
      password: userInput.password || 'ecobin123',
      role: userInput.role === 'admin' ? 'admin' : 'staff',
      zone: (userInput.zone || 'Zone A - Campus Core').trim(),
      phone: (userInput.phone || '+91 98765 00000').trim(),
      active: true
    };
    state.users.push(user);
    saveState(state);
    return user;
  }

  function updateUser(userId, updates) {
    var user = state.users.find(function (u) { return u.id === userId; });
    if (!user) return null;
    if (updates.name !== undefined) user.name = updates.name.trim();
    if (updates.zone !== undefined) user.zone = updates.zone.trim();
    if (updates.phone !== undefined) user.phone = updates.phone.trim();
    if (updates.active !== undefined) user.active = Boolean(updates.active);
    saveState(state);
    return user;
  }

  function updateSettings(newSettings) {
    Object.assign(state.settings, newSettings);
    saveState(state);
  }

  function formatClockShort(date) {
    var h = String(date.getHours()).padStart(2, '0');
    var m = String(date.getMinutes()).padStart(2, '0');
    return h + ':' + m;
  }

  function formatRelativeTime(iso) {
    if (!iso) return 'Unknown';
    var diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 10) return 'Just now';
    if (diffSec < 60) return diffSec + 's ago';
    var diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + 'm ago';
    var diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + 'h ago';
    return new Date(iso).toLocaleDateString();
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  global.EcoBinData = {
    getState: getState,
    saveState: function () { saveState(state); },
    resetDemoData: resetDemoData,
    getEvaluatedBins: getEvaluatedBins,
    getBinById: getBinById,
    addBin: addBin,
    updateBin: updateBin,
    deleteBin: deleteBin,
    simulateSensorTick: simulateSensorTick,
    markAlertRead: markAlertRead,
    markAllAlertsRead: markAllAlertsRead,
    getUnreadAlertCount: getUnreadAlertCount,
    assignTask: assignTask,
    updateTaskStatus: updateTaskStatus,
    addUser: addUser,
    updateUser: updateUser,
    updateSettings: updateSettings,
    formatRelativeTime: formatRelativeTime,
    formatDateTime: formatDateTime
  };
})(window);

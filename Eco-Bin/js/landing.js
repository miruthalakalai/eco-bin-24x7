/**
 * EcoBin Landing Page & Authentication Views (Admin / Staff Login, Register, Forgot Password)
 */
(function (global) {
  'use strict';

  function renderLandingPage() {
    var UI = global.EcoBinUI;
    var bins = global.EcoBinData.getEvaluatedBins();
    var fullCount = bins.filter(function (b) { return b.status === 'Full' || b.status === 'Overflow'; }).length;
    var onlineCount = bins.filter(function (b) { return b.evaluation.valid; }).length;

    return (
      '<div class="landing-shell">' +
        '<header class="landing-nav container">' +
          UI.renderLogo(false) +
          '<nav class="landing-nav-links">' +
            '<a href="#features">Features</a>' +
            '<a href="#how-it-works">Sensor Logic</a>' +
            '<a href="#/login" class="btn btn-ghost">Sign In</a>' +
            '<a href="#/register" class="btn btn-primary">Get Started</a>' +
          '</nav>' +
        '</header>' +

        '<main>' +
          '<section class="hero container">' +
            '<div class="hero-copy">' +
              '<span class="demo-pill">' +
                '<span class="pulse-dot"></span>' +
                'IoT Ultrasonic Monitoring • Demo Ready' +
              '</span>' +
              '<h1>Smarter Waste Management Starts Here</h1>' +
              '<p class="hero-subtitle">Monitor. Manage. Keep Your City Clean.</p>' +
              '<div class="hero-actions">' +
                '<a href="#/register" class="btn btn-primary btn-lg">Get Started</a>' +
                '<a href="#/login" class="btn btn-outline btn-lg">View Dashboard</a>' +
              '</div>' +
              '<div class="hero-metrics">' +
                '<div class="hero-metric"><strong>' + bins.length + '</strong><span>Monitored Bins</span></div>' +
                '<div class="hero-metric"><strong>' + onlineCount + '</strong><span>Active Sensors</span></div>' +
                '<div class="hero-metric"><strong>' + fullCount + '</strong><span>Needs Collection</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="hero-visual">' +
              '<div class="hero-image-card">' +
                '<img src="assets/smart-dustbin.svg" alt="EcoBin Smart Dustbin with HC-SR04 Ultrasonic Sensor" class="hero-bin-img"/>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section id="features" class="features-section container">' +
            '<div class="features-grid">' +
              '<article class="feature-card">' +
                '<div class="feature-icon">' + UI.icon('live', 22) + '</div>' +
                '<h3>Live Bin Monitoring</h3>' +
                '<p>Track real-time ultrasonic distance and fill percentage for every dustbin.</p>' +
              '</article>' +
              '<article class="feature-card">' +
                '<div class="feature-icon">' + UI.icon('sensor', 22) + '</div>' +
                '<h3>Smart Fill-Level Detection</h3>' +
                '<p>Automatic percentage calculation using empty bin height and sensor distance.</p>' +
              '</article>' +
              '<article class="feature-card">' +
                '<div class="feature-icon">' + UI.icon('alerts', 22) + '</div>' +
                '<h3>Full Bin Alerts</h3>' +
                '<p>Instant color-coded warnings when bins hit Nearly Full, Full, or Overflow.</p>' +
              '</article>' +
              '<article class="feature-card">' +
                '<div class="feature-icon">' + UI.icon('collection', 22) + '</div>' +
                '<h3>Efficient Waste Collection</h3>' +
                '<p>Assign collection tasks to field staff and monitor completion status.</p>' +
              '</article>' +
            '</div>' +
          '</section>' +

          '<section id="how-it-works" class="formula-banner container">' +
            '<div class="formula-card">' +
              '<div>' +
                '<span class="eyebrow">HC-SR04 Ultrasonic Formula</span>' +
                '<h2>From Sensor Distance to Actionable Fill %</h2>' +
                '<p class="muted">Prepared for Arduino Uno / ESP32 + Firebase Realtime Database.</p>' +
              '</div>' +
              '<div class="formula-box">' +
                '<code>Fill % = ((Empty Bin Height − Measured Distance) / Empty Bin Height) × 100</code>' +
                '<div class="formula-example">Example: ((40 cm − 8 cm) / 40 cm) × 100 = <strong>80% (Full)</strong></div>' +
              '</div>' +
            '</div>' +
          '</section>' +
        '</main>' +

        '<footer class="landing-footer container">' +
          '<span>EcoBin – Smart Waste Management System • Less Waste. Smarter Monitoring. Cleaner Environment.</span>' +
          '<span>Demo Mode Active</span>' +
        '</footer>' +
      '</div>'
    );
  }

  function renderAuthPage(mode) {
    var UI = global.EcoBinUI;
    var activeMode = mode === 'register' ? 'register' : 'login';
    var state = global.EcoBinLandingState || { loginRole: 'admin', regRole: 'staff' };
    global.EcoBinLandingState = state;

    return (
      '<div class="auth-shell">' +
        '<div class="auth-topbar container">' +
          UI.renderLogo(false) +
          '<a href="#/" class="btn btn-ghost">Back to Home</a>' +
        '</div>' +

        '<div class="auth-container">' +
          '<div class="auth-card">' +
            '<div class="auth-tabs">' +
              '<button type="button" class="auth-tab ' + (activeMode === 'login' ? 'is-active' : '') + '" data-nav="#/login">Sign In</button>' +
              '<button type="button" class="auth-tab ' + (activeMode === 'register' ? 'is-active' : '') + '" data-nav="#/register">Create Account</button>' +
            '</div>' +

            (activeMode === 'login' ? renderLoginBody(state.loginRole) : renderRegisterBody(state.regRole)) +

            '<div class="auth-firebase-note">' +
              UI.icon('shield', 15) +
              '<span>Demo Authentication • Prepared for Firebase Authentication</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderLoginBody(role) {
    var isAdmin = role !== 'staff';
    return (
      '<div class="auth-body">' +
        '<div class="role-switcher" role="tablist">' +
          '<button type="button" class="role-pill ' + (isAdmin ? 'is-active' : '') + '" data-action="set-login-role" data-role="admin">Admin Login</button>' +
          '<button type="button" class="role-pill ' + (!isAdmin ? 'is-active' : '') + '" data-action="set-login-role" data-role="staff">Collection Staff Login</button>' +
        '</div>' +

        '<form id="login-form" class="form-stack">' +
          '<input type="hidden" name="role" value="' + (isAdmin ? 'admin' : 'staff') + '"/>' +
          '<div class="field">' +
            '<label for="login-email">Email</label>' +
            '<input id="login-email" name="email" type="email" required placeholder="' + (isAdmin ? 'admin@ecobin.io' : 'staff@ecobin.io') + '" value="' + (isAdmin ? 'admin@ecobin.io' : 'staff@ecobin.io') + '"/>' +
          '</div>' +
          '<div class="field">' +
            '<label for="login-password">Password</label>' +
            '<input id="login-password" name="password" type="password" required placeholder="Enter password" value="' + (isAdmin ? 'admin123' : 'staff123') + '"/>' +
          '</div>' +
          '<div class="auth-row-between">' +
            '<span class="demo-hint">Demo: <code>' + (isAdmin ? 'admin@ecobin.io / admin123' : 'staff@ecobin.io / staff123') + '</code></span>' +
            '<button type="button" class="link-btn" data-action="forgot-password">Forgot Password?</button>' +
          '</div>' +
          '<div id="auth-error" class="form-error" hidden></div>' +
          '<button type="submit" class="btn btn-primary btn-block">' + (isAdmin ? 'Login as Admin' : 'Login as Collection Staff') + '</button>' +
        '</form>' +

        '<div class="quick-demo-divider"><span>or quick demo access</span></div>' +
        '<div class="quick-demo-grid">' +
          '<button type="button" class="btn btn-outline" data-action="demo-login" data-role="admin">Demo Admin Dashboard</button>' +
          '<button type="button" class="btn btn-outline" data-action="demo-login" data-role="staff">Demo Staff Dashboard</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderRegisterBody(regRole) {
    return (
      '<div class="auth-body">' +
        '<form id="register-form" class="form-stack">' +
          '<div class="field">' +
            '<label for="reg-name">Full Name</label>' +
            '<input id="reg-name" name="name" type="text" required placeholder="e.g., Arjun Patel"/>' +
          '</div>' +
          '<div class="field">' +
            '<label for="reg-email">Email Address</label>' +
            '<input id="reg-email" name="email" type="email" required placeholder="name@ecobin.io"/>' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="field">' +
              '<label for="reg-role">Account Role</label>' +
              '<select id="reg-role" name="role">' +
                '<option value="staff" ' + (regRole === 'staff' ? 'selected' : '') + '>Collection Staff</option>' +
                '<option value="admin" ' + (regRole === 'admin' ? 'selected' : '') + '>Admin</option>' +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<label for="reg-zone">Assigned Zone</label>' +
              '<select id="reg-zone" name="zone">' +
                '<option>Zone A - Campus Core</option>' +
                '<option>Zone B - Hostel &amp; Park</option>' +
                '<option>Zone C - Market &amp; Gate</option>' +
                '<option>All Zones</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="reg-password">Password</label>' +
            '<input id="reg-password" name="password" type="password" minlength="6" required placeholder="Minimum 6 characters"/>' +
          '</div>' +
          '<div id="auth-error" class="form-error" hidden></div>' +
          '<button type="submit" class="btn btn-primary btn-block">Create EcoBin Account</button>' +
        '</form>' +
      '</div>'
    );
  }

  function openForgotPasswordModal() {
    var UI = global.EcoBinUI;
    UI.openModal(
      'Reset Password (Demo)',
      '<form id="forgot-form" class="form-stack">' +
        '<p class="muted">Enter your registered email address to simulate a password reset link.</p>' +
        '<div class="field">' +
          '<label for="forgot-email">Registered Email</label>' +
          '<input id="forgot-email" name="email" type="email" required placeholder="admin@ecobin.io"/>' +
        '</div>' +
        '<div id="forgot-feedback"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Send Reset Link</button>' +
      '</form>'
    );
  }

  global.EcoBinLanding = {
    renderLandingPage: renderLandingPage,
    renderAuthPage: renderAuthPage,
    openForgotPasswordModal: openForgotPasswordModal
  };
})(window);

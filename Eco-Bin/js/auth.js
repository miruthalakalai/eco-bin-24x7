/**
 * EcoBin Demo Authentication & Role-Based Guard
 * ---------------------------------------------
 * Supports Admin & Collection Staff login, registration, forgot password,
 * profile editing, and protected dashboard routes.
 * Prepared for Firebase Authentication replacement.
 */
(function (global) {
  'use strict';

  var SESSION_KEY = 'ecobin_session_v1';

  function getSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.userId) return null;
      var user = global.EcoBinData.getState().users.find(function (u) {
        return u.id === parsed.userId && u.active !== false;
      });
      return user || null;
    } catch (e) {
      return null;
    }
  }

  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      userId: user.id,
      role: user.role,
      loggedInAt: new Date().toISOString()
    }));
  }

  function login(email, password, expectedRole) {
    var cleanEmail = (email || '').trim().toLowerCase();
    var users = global.EcoBinData.getState().users;
    var user = users.find(function (u) {
      return u.email.toLowerCase() === cleanEmail && u.password === password;
    });

    if (!user) {
      throw new Error('Invalid email or password.');
    }
    if (user.active === false) {
      throw new Error('This account has been deactivated by an administrator.');
    }
    if (expectedRole && user.role !== expectedRole) {
      throw new Error('Please sign in using the ' + (user.role === 'admin' ? 'Admin' : 'Collection Staff') + ' login tab.');
    }

    setSession(user);
    return user;
  }

  function loginDemo(role) {
    var users = global.EcoBinData.getState().users;
    var user = users.find(function (u) { return u.role === role && u.active !== false; });
    if (!user) throw new Error('Demo account unavailable.');
    setSession(user);
    return user;
  }

  function register(details) {
    var user = global.EcoBinData.addUser(details);
    setSession(user);
    return user;
  }

  function requestPasswordReset(email) {
    var cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail) throw new Error('Please enter your registered email address.');
    var user = global.EcoBinData.getState().users.find(function (u) {
      return u.email.toLowerCase() === cleanEmail;
    });
    if (!user) {
      throw new Error('No EcoBin account found for ' + cleanEmail + '.');
    }
    return {
      email: user.email,
      message: 'Demo password reset link sent to ' + user.email + '. (Firebase Auth sendPasswordResetEmail ready)'
    };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  global.EcoBinAuth = {
    getSession: getSession,
    login: login,
    loginDemo: loginDemo,
    register: register,
    requestPasswordReset: requestPasswordReset,
    logout: logout
  };
})(window);

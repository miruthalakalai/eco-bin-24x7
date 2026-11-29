/**
 * EcoBin Firebase & Hardware Integration Adapter
 * ----------------------------------------------
 * Currently operates in DEMO MODE using local sample data.
 * To connect live Arduino Uno / ESP32 + HC-SR04 hardware via Firebase:
 * 1. Create a Firebase project at https://console.firebase.google.com/
 * 2. Enable Email/Password Auth + Realtime Database (or Firestore).
 * 3. Replace the placeholder firebaseConfig values below and set DEMO_MODE = false.
 * 4. Include Firebase SDK scripts in index.html before this file.
 */
(function (global) {
  'use strict';

  var config = {
    DEMO_MODE: true,
    HARDWARE_CONNECTED: false,
    HARDWARE_PLATFORM: 'Arduino Uno / ESP32 + HC-SR04 Ultrasonic Sensor',
    firebaseConfig: {
      apiKey: 'YOUR_FIREBASE_API_KEY',
      authDomain: 'your-ecobin-project.firebaseapp.com',
      databaseURL: 'https://your-ecobin-project-default-rtdb.firebaseio.com',
      projectId: 'your-ecobin-project',
      storageBucket: 'your-ecobin-project.appspot.com',
      messagingSenderId: '000000000000',
      appId: '1:000000000000:web:ecobindemo'
    }
  };

  /**
   * Placeholder adapter for subscribing to live Firebase sensor nodes:
   * Expected RTDB path: /dustbins/{binId}/distanceCm
   */
  function subscribeToHardwareStream(onReadingCallback) {
    if (config.DEMO_MODE || typeof global.firebase === 'undefined') {
      return {
        mode: 'DEMO',
        unsubscribe: function () {}
      };
    }

    try {
      if (!global.firebase.apps.length) {
        global.firebase.initializeApp(config.firebaseConfig);
      }
      var dbRef = global.firebase.database().ref('dustbins');
      var listener = dbRef.on('value', function (snapshot) {
        var data = snapshot.val();
        if (data && typeof onReadingCallback === 'function') {
          onReadingCallback(data);
        }
      });
      return {
        mode: 'FIREBASE',
        unsubscribe: function () {
          dbRef.off('value', listener);
        }
      };
    } catch (err) {
      console.warn('Firebase connection not initialized; falling back to DEMO mode.', err);
      return {
        mode: 'DEMO',
        unsubscribe: function () {}
      };
    }
  }

  global.EcoBinFirebase = {
    config: config,
    subscribeToHardwareStream: subscribeToHardwareStream
  };
})(window);

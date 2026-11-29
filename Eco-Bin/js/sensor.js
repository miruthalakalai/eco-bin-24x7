/**
 * EcoBin Ultrasonic Sensor Calculation & Adapter Module
 * -----------------------------------------------------
 * Kept strictly separate from UI code so real HC-SR04 + Arduino/ESP32
 * readings from Firebase Realtime Database / Firestore can replace demo data.
 */
(function (global) {
  'use strict';

  var STATUS_META = {
    'Normal': {
      key: 'normal',
      label: 'Normal',
      color: '#16A34A',
      bg: '#DCFCE7',
      border: '#86EFAC',
      textColor: '#166534'
    },
    'Nearly Full': {
      key: 'nearly-full',
      label: 'Nearly Full',
      color: '#EAB308',
      bg: '#FEF9C3',
      border: '#FDE047',
      textColor: '#854D0E'
    },
    'Full': {
      key: 'full',
      label: 'Full',
      color: '#F97316',
      bg: '#FFEDD5',
      border: '#FDBA74',
      textColor: '#9A3412'
    },
    'Overflow': {
      key: 'overflow',
      label: 'Overflow',
      color: '#DC2626',
      bg: '#FEE2E2',
      border: '#FCA5A5',
      textColor: '#991B1B'
    },
    'Sensor Offline': {
      key: 'offline',
      label: 'Sensor Offline',
      color: '#64748B',
      bg: '#F1F5F9',
      border: '#CBD5E1',
      textColor: '#334155'
    },
    'Sensor Error': {
      key: 'error',
      label: 'Sensor Error',
      color: '#64748B',
      bg: '#F1F5F9',
      border: '#CBD5E1',
      textColor: '#475569'
    }
  };

  /**
   * Determines bin status from fill percentage or sensor health.
   * Ranges:
   *   0 - 49%   => Normal (Green)
   *   50 - 79%  => Nearly Full (Yellow)
   *   80 - 99%  => Full (Orange)
   *   100%      => Overflow (Red)
   */
  function getStatusFromPercentage(fillPercentage) {
    if (fillPercentage === null || fillPercentage === undefined || Number.isNaN(fillPercentage)) {
      return 'Sensor Offline';
    }
    if (fillPercentage >= 100) return 'Overflow';
    if (fillPercentage >= 80) return 'Full';
    if (fillPercentage >= 50) return 'Nearly Full';
    return 'Normal';
  }

  /**
   * Calculates waste fill percentage from ultrasonic distance.
   * Formula:
   *   Fill Percentage = ((Empty Bin Height - Measured Distance) / Empty Bin Height) * 100
   * Clamped between 0% and 100%.
   * Returns Sensor Offline / Sensor Error when readings are missing or invalid.
   */
  function evaluateSensorReading(emptyBinHeightCm, measuredDistanceCm, isOnline) {
    if (isOnline === false || measuredDistanceCm === null || measuredDistanceCm === undefined || measuredDistanceCm === '') {
      return {
        valid: false,
        fillPercentage: null,
        distanceCm: null,
        status: 'Sensor Offline',
        meta: STATUS_META['Sensor Offline'],
        reason: 'No response from ultrasonic sensor'
      };
    }

    var height = Number(emptyBinHeightCm);
    var distance = Number(measuredDistanceCm);

    // HC-SR04 valid range is typically 2cm to 400cm; negative or NaN values are invalid sensor errors
    if (
      !Number.isFinite(height) ||
      height <= 0 ||
      !Number.isFinite(distance) ||
      distance < 0 ||
      distance > 400
    ) {
      return {
        valid: false,
        fillPercentage: null,
        distanceCm: Number.isFinite(distance) ? distance : null,
        status: 'Sensor Error',
        meta: STATUS_META['Sensor Error'],
        reason: 'Invalid ultrasonic sensor reading'
      };
    }

    var rawPct = ((height - distance) / height) * 100;
    var clampedPct = Math.round(Math.max(0, Math.min(100, rawPct)));
    var status = getStatusFromPercentage(clampedPct);

    return {
      valid: true,
      fillPercentage: clampedPct,
      distanceCm: Math.round(distance * 10) / 10,
      status: status,
      meta: STATUS_META[status],
      reason: null
    };
  }

  /**
   * Computes percentage only (helper for direct formula display).
   */
  function calculateFillPercentage(emptyBinHeightCm, measuredDistanceCm) {
    var result = evaluateSensorReading(emptyBinHeightCm, measuredDistanceCm, true);
    return result.valid ? result.fillPercentage : null;
  }

  function getStatusMeta(status) {
    return STATUS_META[status] || STATUS_META['Sensor Offline'];
  }

  global.EcoBinSensor = {
    STATUS_META: STATUS_META,
    evaluateSensorReading: evaluateSensorReading,
    calculateFillPercentage: calculateFillPercentage,
    getStatusFromPercentage: getStatusFromPercentage,
    getStatusMeta: getStatusMeta
  };
})(window);

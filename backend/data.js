// Global data structures for anomaly detection
let logs = [];
let alerts = [];
let aiAnalysis = { anomalyLevel: 'Normal', confidenceScores: { normal: 0.8, suspicious: 0.15, critical: 0.05 } };
let settings = { aiEnabled: true };

module.exports = { logs, alerts, aiAnalysis, settings };

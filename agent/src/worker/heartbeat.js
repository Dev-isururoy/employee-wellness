// E:\Projects\employee-wellness\agent\src\worker\heartbeat.js
const axios = require('axios');
const os = require('os');

function gatherStats() {
  return {
    os: os.platform(),
    uptimeMins: Math.round(os.uptime() / 60),
    activeTodayMinutes: Math.min(Math.round(os.uptime() / 60), 24 * 60)
  };
}

module.exports.start = function({ deviceId, intervalMinutes }) {
  const serverUrl = 'http://127.0.0.1:4000'; // use IPv4 to avoid ::1

  async function sendHeartbeat() {
    const stats = gatherStats();
    try {
      await axios.post(`${serverUrl}/api/heartbeat`, {
        device_id: deviceId,
        stats
      }, { timeout: 10000 });
      console.log(`[${new Date().toISOString()}] Heartbeat sent successfully.`);
    } catch (e) {
      console.error(`[${new Date().toISOString()}] Heartbeat failed:`, e.message);
    }
  }

  sendHeartbeat(); // send immediately
  setInterval(sendHeartbeat, intervalMinutes * 60 * 1000); // repeat
};

const WebSocket = require('ws');

const PORT = 3001;
const wss = new WebSocket.Server({ port: PORT });

// 模拟 5000 个设备点位
const devices = Array.from({ length: 5000 }, (_, i) => ({
  id: i,
  lat: 20 + Math.random() * 30,
  lng: 100 + Math.random() * 40,
  status: Math.random() > 0.1 ? 'online' : 'offline',
  value: Math.floor(Math.random() * 100),
}));

console.log(`WebSocket server running on ws://localhost:${PORT}`);
console.log(`Simulating ${devices.length} devices`);

wss.on('connection', (ws, req) => {
  console.log(`Client connected from ${req.socket.remoteAddress}`);

  // 先发送全量数据
  ws.send(JSON.stringify({
    type: 'init',
    data: devices,
    timestamp: Date.now(),
  }));

  // 每 100ms 推送一批增量数据（带缓冲）
  const interval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) {
      clearInterval(interval);
      return;
    }

    // 随机选 50-100 个设备更新
    const updateCount = 50 + Math.floor(Math.random() * 50);
    const updates = [];
    for (let i = 0; i < updateCount; i++) {
      const idx = Math.floor(Math.random() * devices.length);
      const d = devices[idx];
      d.status = Math.random() > 0.3 ? 'online' : 'offline';
      d.value = Math.floor(Math.random() * 100);
      d.lat += (Math.random() - 0.5) * 0.02;
      d.lng += (Math.random() - 0.5) * 0.02;
      updates.push({
        id: d.id,
        status: d.status,
        value: d.value,
        lat: d.lat,
        lng: d.lng,
      });
    }

    ws.send(JSON.stringify({
      type: 'batch',
      data: updates,
      timestamp: Date.now(),
    }));
  }, 100);

  ws.on('close', () => {
    console.log('Client disconnected');
    clearInterval(interval);
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err.message);
    clearInterval(interval);
  });
});

<template>
  <div class="stats">
    <div class="stat-card">
      <div class="stat-value">{{ devices.length }}</div>
      <div class="stat-label">总设备</div>
    </div>
    <div class="stat-card online">
      <div class="stat-value">{{ onlineCount() }}</div>
      <div class="stat-label">在线</div>
    </div>
    <div class="stat-card offline">
      <div class="stat-value">{{ offlineCount() }}</div>
      <div class="stat-label">离线</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">{{ fps }}</div>
      <div class="stat-label">FPS</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">{{ messageCount }}</div>
      <div class="stat-label">消息数</div>
    </div>
    <div class="stat-card" :class="connected ? 'online' : 'offline'">
      <div class="stat-value">{{ connected ? '已连接' : '断开' }}</div>
      <div class="stat-label">WebSocket</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Device } from '../types';

defineProps<{
  devices: Device[];
  connected: boolean;
  fps: number;
  messageCount: number;
  onlineCount: () => number;
  offlineCount: () => number;
}>();
</script>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 16px;
}

.stat-card {
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  border: 1px solid rgba(255,255,255,0.08);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #8899aa;
}

.online { border-color: rgba(0, 255, 136, 0.3); }
.online .stat-value { color: #00ff88; }

.offline { border-color: rgba(255, 68, 68, 0.3); }
.offline .stat-value { color: #ff4444; }
</style>

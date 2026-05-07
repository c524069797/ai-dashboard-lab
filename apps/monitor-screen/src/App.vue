<template>
  <div class="screen">
    <header class="header">
      <h2>实时监控大屏</h2>
      <div class="badges">
        <span :class="['badge', connected ? 'green' : 'red']">
          {{ connected ? 'WebSocket 已连接' : 'WebSocket 断开' }}
        </span>
        <span class="badge">缓冲队列: 100ms</span>
        <button
          class="mode-toggle"
          @click="mode = mode === '2d' ? '3d' : '2d'"
        >
          切换到 {{ mode === '2d' ? '3D 地球' : '2D 平面' }}
        </button>
      </div>
    </header>

    <div class="grid">
      <div class="panel left">
        <div class="panel-title">
          {{ mode === '2d' ? '设备分布图 (Canvas 2D)' : '设备分布图 (Three.js 3D)' }}
        </div>
        <DeviceMap v-if="mode === '2d'" :devices="devices" />
        <DeviceGlobe v-else :devices="devices" />
      </div>
      <div class="panel right">
        <div class="panel-title">实时统计</div>
        <StatsPanel
          :devices="devices"
          :connected="connected"
          :fps="fps"
          :message-count="messageCount"
          :online-count="onlineCount"
          :offline-count="offlineCount"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useWebSocket } from './composables/useWebSocket';
import DeviceMap from './components/DeviceMap.vue';
import DeviceGlobe from './components/DeviceGlobe.vue';
import StatsPanel from './components/StatsPanel.vue';

const { devices, connected, fps, messageCount, onlineCount, offlineCount } =
  useWebSocket('ws://localhost:3001');

const mode = ref<'2d' | '3d'>('3d');
</script>

<style scoped>
.screen {
  width: 100vw;
  height: 100vh;
  background: #060d14;
  color: #ccddee;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  border-bottom: 1px solid rgba(0, 188, 212, 0.15);
  background: linear-gradient(90deg, rgba(0,188,212,0.05), transparent);
  flex-shrink: 0;
}

.header h2 {
  margin: 0;
  font-size: 18px;
  color: #00bcd4;
  letter-spacing: 2px;
}

.badges {
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 4px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
}

.badge.green {
  border-color: rgba(0, 255, 136, 0.3);
  color: #00ff88;
}

.badge.red {
  border-color: rgba(255, 68, 68, 0.3);
  color: #ff4444;
}

.mode-toggle {
  font-size: 11px;
  padding: 4px 12px;
  border-radius: 4px;
  background: rgba(0, 188, 212, 0.15);
  border: 1px solid rgba(0, 188, 212, 0.3);
  color: #00bcd4;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-toggle:hover {
  background: rgba(0, 188, 212, 0.25);
}

.grid {
  flex: 1;
  display: grid;
  grid-template-columns: 3fr 1fr;
  gap: 1px;
  background: rgba(0, 188, 212, 0.08);
  overflow: hidden;
}

.panel {
  background: #0a1929;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-title {
  padding: 10px 16px;
  font-size: 13px;
  color: #8899aa;
  border-bottom: 1px solid rgba(0, 188, 212, 0.08);
  flex-shrink: 0;
}

.panel > :deep(*) {
  flex: 1;
  overflow: hidden;
}
</style>

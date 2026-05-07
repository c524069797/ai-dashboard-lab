import { ref, onMounted, onUnmounted, type Ref } from 'vue';
import type { Device, WSMessage } from '../types';

export function useWebSocket(url: string) {
  const devices: Ref<Device[]> = ref([]);
  const connected = ref(false);
  const fps = ref(0);
  const messageCount = ref(0);

  let ws: WebSocket;
  let buffer: Device[] = [];
  let flushTimer: ReturnType<typeof setInterval>;
  let frameCount = 0;
  let lastTime = performance.now();

  const flush = () => {
    if (!buffer.length) return;

    // 批量更新：用 Map 去重，保留最新数据
    const updateMap = new Map<number, Device>();
    devices.value.forEach(d => updateMap.set(d.id, d));
    buffer.forEach(d => updateMap.set(d.id, d));
    devices.value = Array.from(updateMap.values());

    messageCount.value += buffer.length;
    buffer = [];

    // FPS 统计
    frameCount++;
    const now = performance.now();
    if (now - lastTime > 1000) {
      fps.value = frameCount;
      frameCount = 0;
      lastTime = now;
    }
  };

  onMounted(() => {
    ws = new WebSocket(url);

    ws.onopen = () => {
      connected.value = true;
      console.log('[WS] connected');
    };

    ws.onmessage = (e) => {
      try {
        const msg: WSMessage = JSON.parse(e.data);
        if (msg.type === 'init') {
          devices.value = msg.data;
        } else if (msg.type === 'batch') {
          buffer.push(...msg.data);
        }
      } catch (err) {
        console.error('[WS] parse error', err);
      }
    };

    ws.onclose = () => {
      connected.value = false;
      console.log('[WS] closed');
    };

    ws.onerror = (err) => {
      console.error('[WS] error', err);
    };

    // 100ms 缓冲刷新
    flushTimer = setInterval(flush, 100);
  });

  onUnmounted(() => {
    clearInterval(flushTimer);
    ws?.close();
  });

  const onlineCount = () => devices.value.filter(d => d.status === 'online').length;
  const offlineCount = () => devices.value.filter(d => d.status === 'offline').length;

  return { devices, connected, fps, messageCount, onlineCount, offlineCount };
}

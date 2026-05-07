<template>
  <div class="map-wrap">
    <canvas
      ref="canvasRef"
      :width="width"
      :height="height"
      class="map-canvas"
      @mousemove="onMouseMove"
    />
    <div class="map-info">
      <span>渲染: {{ devices.length }} 点</span>
      <span>鼠标: {{ hoverInfo }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import type { Device } from '../types';

const props = defineProps<{ devices: Device[] }>();

const canvasRef = ref<HTMLCanvasElement>();
const width = 1200;
const height = 700;
const hoverInfo = ref('');

let ctx: CanvasRenderingContext2D;
let animId = 0;

// 地理坐标转屏幕坐标
function geoToScreen(lat: number, lng: number) {
  const x = ((lng - 100) / 40) * width;
  const y = (1 - (lat - 20) / 30) * height;
  return { x, y };
}

function draw() {
  if (!ctx) return;

  // 深色背景
  ctx.fillStyle = '#0a1929';
  ctx.fillRect(0, 0, width, height);

  // 绘制网格线
  ctx.strokeStyle = 'rgba(0, 188, 212, 0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    const x = (i / 10) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let i = 0; i <= 10; i++) {
    const y = (i / 10) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 批量绘制所有点（1 次 beginPath + 1 次 fill）
  const onlinePoints: { x: number; y: number; val: number }[] = [];
  const offlinePoints: { x: number; y: number }[] = [];

  props.devices.forEach(d => {
    const { x, y } = geoToScreen(d.lat, d.lng);
    if (d.status === 'online') {
      onlinePoints.push({ x, y, val: d.value });
    } else {
      offlinePoints.push({ x, y });
    }
  });

  // 离线点 - 红色小点
  if (offlinePoints.length) {
    ctx.beginPath();
    offlinePoints.forEach(p => {
      ctx.moveTo(p.x + 2, p.y);
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    });
    ctx.fillStyle = 'rgba(255, 68, 68, 0.6)';
    ctx.fill();
  }

  // 在线点 - 青色渐变大小
  if (onlinePoints.length) {
    ctx.beginPath();
    onlinePoints.forEach(p => {
      const r = 2 + (p.val / 100) * 4; // 根据 value 决定大小
      ctx.moveTo(p.x + r, p.y);
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    });
    ctx.fillStyle = 'rgba(0, 188, 212, 0.55)';
    ctx.fill();
  }

  animId = requestAnimationFrame(draw);
}

function onMouseMove(e: MouseEvent) {
  const canvas = canvasRef.value;
  if (!canvas || !props.devices.length) return;

  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (width / rect.width);
  const my = (e.clientY - rect.top) * (height / rect.height);

  // 找最近点
  let nearest: Device | null = null;
  let minDist = Infinity;

  props.devices.forEach(d => {
    const { x, y } = geoToScreen(d.lat, d.lng);
    const dist = Math.hypot(x - mx, y - my);
    if (dist < minDist && dist < 15) {
      minDist = dist;
      nearest = d;
    }
  });

  if (nearest) {
    hoverInfo.value = `ID:${nearest.id} ${nearest.status} val:${nearest.value.toFixed(0)}`;
  } else {
    hoverInfo.value = '';
  }
}

onMounted(() => {
  ctx = canvasRef.value!.getContext('2d')!;
  draw();
});

watch(() => props.devices, () => {
  // 数据变化时自动在下一帧绘制
}, { deep: true });
</script>

<style scoped>
.map-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  background: #0a1929;
}

.map-canvas {
  width: 100%;
  height: 100%;
  display: block;
  cursor: crosshair;
}

.map-info {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #556677;
  pointer-events: none;
}
</style>

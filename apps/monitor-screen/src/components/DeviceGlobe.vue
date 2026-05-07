<template>
  <div class="globe-wrap">
    <div ref="containerRef" class="globe-container" />
    <div class="globe-info">
      <span>Three.js InstancedMesh: {{ devices.length }} 点</span>
      <span>Draw Calls: 1</span>
      <span>鼠标: 左键旋转 / 滚轮缩放</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Device } from '../types';

const props = defineProps<{ devices: Device[] }>();

const containerRef = ref<HTMLDivElement>();

// Three.js 核心对象
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let instancedMesh: THREE.InstancedMesh;
let earthMesh: THREE.Mesh;
let animId = 0;

// 地球半径
const EARTH_RADIUS = 100;
// 点位高度偏移（让点在地球表面之上）
const POINT_HEIGHT = 2;

// 颜色
const COLOR_ONLINE = new THREE.Color('#00ff88');
const COLOR_OFFLINE = new THREE.Color('#ff4444');
const COLOR_HOVER = new THREE.Color('#ffcc00');

// 临时变量（避免每帧创建新对象）
const dummy = new THREE.Object3D();
const _color = new THREE.Color();

function initThree() {
  const container = containerRef.value!;
  const w = container.clientWidth;
  const h = container.clientHeight;

  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#060d14');

  // Camera
  camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 2000);
  camera.position.set(0, 0, 350);

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Controls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.5;

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(100, 100, 50);
  scene.add(dirLight);

  // 地球本体
  const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 64, 64);
  const earthMat = new THREE.MeshStandardMaterial({
    color: 0x1a3a5c,
    roughness: 0.7,
    metalness: 0.1,
    emissive: 0x0a1a2e,
    emissiveIntensity: 0.3,
  });
  earthMesh = new THREE.Mesh(earthGeo, earthMat);
  scene.add(earthMesh);

  // 地球网格线（装饰）
  const wireGeo = new THREE.WireframeGeometry(earthGeo);
  const wireMat = new THREE.LineBasicMaterial({
    color: 0x00bcd4,
    transparent: true,
    opacity: 0.08,
  });
  const wireframe = new THREE.LineSegments(wireGeo, wireMat);
  earthMesh.add(wireframe);

  // 大气层光晕
  const atmosGeo = new THREE.SphereGeometry(EARTH_RADIUS + 5, 64, 64);
  const atmosMat = new THREE.MeshBasicMaterial({
    color: 0x00bcd4,
    transparent: true,
    opacity: 0.05,
    side: THREE.BackSide,
  });
  const atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
  scene.add(atmosphere);
}

function createInstancedMesh(devices: Device[]) {
  if (!scene) return;

  // 移除旧的
  if (instancedMesh) {
    scene.remove(instancedMesh);
    instancedMesh.dispose();
  }

  const count = devices.length;
  // 小立方体作为点位（比球体性能更好，顶点数少）
  const geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff });

  instancedMesh = new THREE.InstancedMesh(geometry, material, count);

  devices.forEach((d, i) => {
    // 经纬度转球面坐标
    const pos = latLngToVector3(d.lat, d.lng, EARTH_RADIUS + POINT_HEIGHT);
    dummy.position.copy(pos);

    // 让立方体朝向球心外方向（法线方向）
    dummy.lookAt(0, 0, 0);
    dummy.rotateX(Math.PI); // 翻转一下让正面朝外

    // 根据 value 动态缩放
    const scale = 0.8 + (d.value / 100) * 1.5;
    dummy.scale.set(scale, scale, scale);

    dummy.updateMatrix();
    instancedMesh.setMatrixAt(i, dummy.matrix);

    // 初始颜色
    const c = d.status === 'online' ? COLOR_ONLINE : COLOR_OFFLINE;
    instancedMesh.setColorAt(i, c);
  });

  instancedMesh.instanceMatrix.needsUpdate = true;
  if (instancedMesh.instanceColor) {
    instancedMesh.instanceColor.needsUpdate = true;
  }

  scene.add(instancedMesh);
}

function updateColors(devices: Device[]) {
  if (!instancedMesh) return;

  devices.forEach((d, i) => {
    const c = d.status === 'online' ? COLOR_ONLINE : COLOR_OFFLINE;
    instancedMesh.setColorAt(i, c);
  });

  if (instancedMesh.instanceColor) {
    instancedMesh.instanceColor.needsUpdate = true;
  }
}

// 经纬度转 3D 球面坐标
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;

  const x = radius * Math.cos(latRad) * Math.cos(lngRad);
  const y = radius * Math.sin(latRad);
  const z = radius * Math.cos(latRad) * Math.sin(lngRad);

  return new THREE.Vector3(x, y, z);
}

function animate() {
  animId = requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

function onResize() {
  if (!containerRef.value || !camera || !renderer) return;
  const w = containerRef.value.clientWidth;
  const h = containerRef.value.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

onMounted(() => {
  initThree();

  if (props.devices.length) {
    createInstancedMesh(props.devices);
  }

  animate();
  window.addEventListener('resize', onResize);
});

onUnmounted(() => {
  cancelAnimationFrame(animId);
  window.removeEventListener('resize', onResize);
  controls?.dispose();
  renderer?.dispose();
  scene?.clear();
});

// 设备数据变化时更新颜色
watch(
  () => props.devices.map(d => d.status + d.value),
  () => {
    if (!instancedMesh && props.devices.length) {
      createInstancedMesh(props.devices);
    } else if (instancedMesh) {
      updateColors(props.devices);
    }
  },
  { flush: 'post' }
);
</script>

<style scoped>
.globe-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  background: #060d14;
}

.globe-container {
  width: 100%;
  height: 100%;
}

.globe-container :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
}

.globe-info {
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

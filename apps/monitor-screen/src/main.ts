import { createApp } from 'vue';
import App from './App.vue';

let app: ReturnType<typeof createApp>;

export async function bootstrap() {
  console.log('[monitor-screen] bootstrapped');
}

export async function mount(props: any) {
  console.log('[monitor-screen] mount', props);
  const container = props?.container || document.getElementById('app');
  app = createApp(App);
  app.mount(container);
}

export async function unmount() {
  console.log('[monitor-screen] unmount');
  app?.unmount();
}

// 独立运行时
if (!(window as any).__POWERED_BY_QIANKUN__) {
  app = createApp(App);
  app.mount('#app');
}

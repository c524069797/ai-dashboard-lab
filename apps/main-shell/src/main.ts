import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import WujieVue from 'wujie-vue3';

const { setupApp } = WujieVue;

const routes = [
  { path: '/', component: () => import('./views/Home.vue') },
  { path: '/monitor', component: () => import('./views/Home.vue') },
  { path: '/chat', component: () => import('./views/Home.vue') },
  { path: '/config', component: () => import('./views/Home.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

const app = createApp(App);
app.use(router);
app.use(WujieVue);
app.mount('#app');

// 注册微前端子应用（wujie）
setupApp({
  name: 'monitor-screen',
  url: '//localhost:8081',
  exec: true,
});

setupApp({
  name: 'chat-agent',
  url: '//localhost:8082',
  exec: true,
});

setupApp({
  name: 'config-builder',
  url: '//localhost:8083',
  exec: true,
});

<template>
  <div class="shell">
    <nav class="nav">
      <div class="logo">AI Dashboard Lab</div>
      <div class="links">
        <router-link to="/monitor" :class="{ active: $route.path === '/monitor' }">
          监控大屏
        </router-link>
        <router-link to="/chat" :class="{ active: $route.path === '/chat' }">
          AI 对话
        </router-link>
        <router-link to="/config" :class="{ active: $route.path === '/config' }">
          配置器
        </router-link>
      </div>
    </nav>

    <main class="main">
      <!-- 默认首页 -->
      <div v-if="$route.path === '/'" class="home">
        <h1>AI Dashboard Lab</h1>
        <p>综合技术验证项目：微前端 + 大屏可视化 + AI 流式对话 + 低代码配置器</p>
        <div class="cards">
          <div class="card" @click="$router.push('/monitor')">
            <h3>监控大屏</h3>
            <p>WebSocket 实时数据 + Canvas 批量渲染 + 拖拽布局</p>
          </div>
          <div class="card" @click="$router.push('/chat')">
            <h3>AI 对话</h3>
            <p>SSE 流式输出 + 打字机效果 + Markdown 渲染</p>
          </div>
          <div class="card" @click="$router.push('/config')">
            <h3>低代码配置器</h3>
            <p>JSON Schema 驱动 + 实时预览 + 组件拖拽</p>
          </div>
        </div>
      </div>

      <!-- 微应用挂载点（wujie） -->
      <WujieVue
        v-show="$route.path === '/monitor'"
        name="monitor-screen"
        class="micro-container"
      />
      <WujieVue
        v-show="$route.path === '/chat'"
        name="chat-agent"
        class="micro-container"
      />
      <WujieVue
        v-show="$route.path === '/config'"
        name="config-builder"
        class="micro-container"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
const route = useRoute();
</script>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f7fa;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
  background: #1a1a2e;
  color: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.logo {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
}

.links {
  display: flex;
  gap: 8px;
}

.links a {
  color: #a0a0b0;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.2s;
  font-size: 14px;
}

.links a:hover,
.links a.active {
  color: white;
  background: rgba(255,255,255,0.1);
}

.main {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.micro-container {
  width: 100%;
  height: 100%;
}

.home {
  padding: 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.home h1 {
  font-size: 32px;
  margin-bottom: 8px;
  color: #1a1a2e;
}

.home > p {
  color: #666;
  margin-bottom: 40px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 28px;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  transition: all 0.3s;
  border: 1px solid #eee;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
}

.card h3 {
  font-size: 18px;
  margin-bottom: 8px;
  color: #1a1a2e;
}

.card p {
  font-size: 13px;
  color: #888;
  line-height: 1.6;
}
</style>

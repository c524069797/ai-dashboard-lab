# AI Dashboard Lab

> 综合技术验证项目：微前端 + 大屏可视化 + AI 流式对话 + 低代码配置器

---

## 项目架构

```
ai-dashboard-lab/
├── apps/
│   ├── main-shell/          # 微前端主应用 (Vue3 + wujie)   port 8080
│   ├── monitor-screen/      # 监控大屏子应用 (Vue3 + Canvas)  port 8081
│   ├── chat-agent/          # AI 对话子应用 (React + SSE)     port 8082
│   └── config-builder/      # 低代码配置器 (React)             port 8083
├── server/
│   ├── websocket-server.js  # WebSocket 实时数据服务           port 3001
│   ├── sse-server.js        # SSE mock 接口（备用）            port 3002
│   └── llm-proxy.js         # LLM 代理（支持真实 API）         port 3002
└── packages/
    └── shared-ui/           # 共享类型和常量
```

---

## 快速启动

### 1. 安装依赖

```bash
cd /Users/chenzilong/Documents/ai-dashboard-lab

# 安装根依赖和 workspace 依赖
pnpm install
```

### 2. 启动所有服务

```bash
# 方式 1: 分别启动（推荐开发时）

# 终端 1: 启动 WebSocket 服务器
node server/websocket-server.js

# 终端 2: 启动 LLM 代理（支持真实 API / mock 回退）
node server/llm-proxy.js
# 或带真实 API Key：
# OPENROUTER_API_KEY=sk-or-v1-xxx node server/llm-proxy.js

# 终端 3: 启动主应用
pnpm --filter @ai-dashboard/main-shell dev

# 终端 4: 启动大屏子应用
pnpm --filter @ai-dashboard/monitor-screen dev

# 终端 5: 启动对话子应用
pnpm --filter @ai-dashboard/chat-agent dev

# 终端 6: 启动配置器子应用
pnpm --filter @ai-dashboard/config-builder dev
```

或者使用 `concurrently`（如果安装了）：

```bash
# 先安装 concurrently
npm install -g concurrently

# 然后一键启动
concurrently \
  "node server/websocket-server.js" \
  "node server/sse-server.js" \
  "pnpm --filter @ai-dashboard/main-shell dev" \
  "pnpm --filter @ai-dashboard/monitor-screen dev" \
  "pnpm --filter @ai-dashboard/chat-agent dev" \
  "pnpm --filter @ai-dashboard/config-builder dev"
```

### 3. 访问

| 地址 | 说明 |
|------|------|
| http://localhost:8080 | **主应用入口**（推荐从这里进入） |
| http://localhost:8080/monitor | 监控大屏 |
| http://localhost:8080/chat | AI 对话 |
| http://localhost:8080/config | 低代码配置器 |
| http://localhost:8081 | 大屏子应用（独立运行） |
| http://localhost:8082 | 对话子应用（独立运行） |
| http://localhost:8083 | 配置器子应用（独立运行） |

---

## 各子应用功能

### 1. 监控大屏 (monitor-screen)

- **WebSocket 实时数据**：5000 个模拟设备点位，100ms 批量推送
- **缓冲队列**：前端 100ms 缓冲刷新，减少重渲染次数
- **Canvas 批量渲染**：1 次 beginPath + 1 次 fill 绘制所有点
- **FPS 统计**：实时显示渲染帧率
- **设备统计**：在线/离线/总数实时计算
- **鼠标悬停**：显示最近设备信息

**面试话术**：
> "监控大屏用 WebSocket + 100ms 缓冲队列处理 5000 点实时更新。Canvas 批量绘制把渲染优化到 60fps。数据更新用 Map 去重，保证状态一致性。"

### 2. AI 对话 (chat-agent)

- **SSE 流式输出**：逐字显示 AI 回复，打字机效果
- **AbortController 打断**：点击停止按钮立即中断生成
- **Markdown 渲染**：AI 回复支持 Markdown 格式
- **消息状态管理**：streaming / complete / error 三态
- **自动滚动**：新消息自动滚到底部

**面试话术**：
> "AI 对话用 SSE 实现流式输出，ReadableStream 逐块解析。AbortController 支持中途打断。ReactMarkdown 实时渲染，消息状态分 streaming/complete/error 三态管理。"

### 3. 低代码配置器 (config-builder)

- **JSON Schema 编辑器**：左侧编辑 JSON，右侧实时预览
- **渲染引擎**：递归解析 Schema，按 type 渲染对应组件
- **组件类型**：支持 div、h2、p、button、input 等
- **错误提示**：JSON 格式错误时实时显示
- **默认模板**：提供可运行的默认 Schema

**面试话术**：
> "低代码配置器的核心是 JSON Schema 驱动渲染。左侧编辑器修改 Schema，右侧渲染引擎递归解析并输出真实 UI。支持组件类型扩展，新增类型只需在渲染引擎加分支。"

### 4. 微前端主应用 (main-shell)

- **wujie 微前端**：iframe 隔离 + WebComponent 封装，Vite 友好
- **子应用注册**：`setupApp` 注册 3 个子应用，`<WujieVue>` 组件挂载
- **路由管理**：Vue Router 控制微应用切换
- **全局导航**：顶部导航栏统一子应用入口
- **样式隔离**：iframe 天然 CSS 隔离，无需额外配置

**面试话术**：
> "主应用用 wujie（无界）管理 3 个子应用。wujie 的核心是 iframe 隔离 + WebComponent 封装，既能实现 JS/CSS 完全隔离，又保留了 iframe 内原生运行环境，对 Vite dev 模式支持很好。子应用无需改造生命周期，独立运行和微前端嵌入两种模式自动兼容。"

---

## 技术栈

| 技术 | 用途 |
|------|------|
| Vue 3 + Vite | 主应用 + 大屏子应用 |
| React 18 + Vite | 对话子应用 + 配置器 |
| wujie | 微前端框架（iframe 隔离，Vite 友好） |
| Canvas 2D | 大屏散点图渲染 |
| SSE (EventSource) | AI 流式对话 |
| WebSocket | 实时数据推送 |
| pnpm workspace | monorepo 管理 |

---

## 面试时的完整话术

> "我搭建了一个综合技术验证项目 `ai-dashboard-lab`，把微前端、大屏可视化、AI 流式对话、低代码配置器整合在一起：
>
> 1. **微前端**：主应用用 wujie 管理 3 个子应用（Vue3 大屏 + React 对话 + React 配置器），iframe 隔离 + WebComponent 封装，独立开发和部署
> 2. **大屏**：WebSocket + 100ms 缓冲队列 + Canvas 批量渲染，支持 5000 点实时更新，帧率稳定 60fps
> 3. **AI 对话**：SSE 流式输出 + AbortController 打断 + Markdown 实时渲染
> 4. **低代码**：JSON Schema 驱动渲染引擎，左侧编辑右侧预览，实时验证
>
> 这个项目帮助我把纸面知识变成了可运行的代码，也验证了各技术方案的集成成本。"

---

## V1.1：Three.js 3D 地球（已完成）

监控大屏新增 **3D 地球可视化**，用 Three.js InstancedMesh 在球面上渲染 5000 个设备点位。

### 特性

- **InstancedMesh**：1 次 Draw Call 渲染 5000 个点，GPU 并行处理
- **经纬度投影**：地理坐标通过球面公式转成 3D (x,y,z)
- **实时更新**：只更新 `instanceColor`，不重建 Mesh
- **交互**：鼠标旋转/缩放地球，自动旋转
- **视觉效果**：地球网格线、大气层光晕、点位动态大小

### 2D / 3D 切换

大屏右上角有"切换到 3D 地球 / 2D 平面"按钮，可随时切换。

### 面试话术

> "V1.1 把 2D 散点图升级为 3D 地球。核心是用 Three.js InstancedMesh——1 个 Geometry + 1 个 Material + 5000 个变换矩阵，Draw Call 从 5000 降到 1。
>
> 坐标转换：经纬度通过 `x = R·cos(lat)·cos(lng)` 等公式转成球面坐标。实时更新时只调用 `setColorAt` 修改颜色数组，不重建整个 Mesh。"

---

## V1.2：真实 LLM API（已完成）

AI 对话从 mock 数据升级为 **真实 LLM 调用**，支持多轮对话和模型切换。

### 特性

- **后端代理**：前端 → 本地代理 → OpenRouter/硅基流动，隐藏 API Key
- **多轮对话**：前端维护 messages 数组，每次传历史上下文
- **模型切换**：支持 DeepSeek / GPT-4o Mini / Claude / Gemini
- **角色切换**：监控助手 / 技术专家 / 面试官 / 通用对话
- **智能回退**：无 API Key 时自动用 mock 数据

### 配置真实 API

```bash
# 1. 注册 OpenRouter（免费额度 $5-10）
# https://openrouter.ai/

# 2. 创建 .env 文件
cat > .env << 'EOF'
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
LLM_MODEL=deepseek/deepseek-chat
EOF

# 3. 启动 LLM 代理（带环境变量）
node server/llm-proxy.js
```

### 面试话术

> "V1.2 把 mock SSE 换成了真实 LLM。技术方案：
>
> 1. **后端代理**：前端不直接调 LLM，而是通过本地代理。好处是隐藏 API Key、统一错误处理
> 2. **多轮对话**：前端维护 messages 数组，每次把历史上下文传给模型
> 3. **流式转发**：后端调用 LLM 的 stream 接口，收到 chunk 立即通过 SSE 推给前端
> 4. **模型切换**：支持 OpenRouter 多模型，通过参数动态切换"

---

## 后续升级路线

| 阶段 | 内容 | 预计时间 |
|------|------|---------|
| **V1.1** | 大屏加 Three.js InstancedMesh 真 3D | +4h |
| **V1.2** | AI 对话接入真实 LLM API | +2h |
| **V1.3** | 低代码加组件拖拽（HTML5 Drag API） | +4h |
| **V1.4** | 微前端加样式隔离（CSS Modules） | +2h |
| **V1.5** | 部署到 Vercel / 个人服务器 | +2h |

---

## 注意事项

1. **Node.js 版本**：建议 18+
2. **pnpm 版本**：建议 9+
3. **CORS**：所有 Vite dev server 已开启 cors
4. **端口冲突**：确保 8080-8083 和 3001-3002 未被占用

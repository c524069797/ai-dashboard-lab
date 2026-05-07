/**
 * LLM Proxy Server
 *
 * 智能代理：
 * - 如果有 OPENROUTER_API_KEY，调用真实 OpenRouter API
 * - 如果没有，回退到 mock 数据
 *
 * 环境变量：
 *   OPENROUTER_API_KEY=sk-or-v1-xxx   (可选)
 *   LLM_MODEL=deepseek/deepseek-chat   (可选，默认)
 *
 * 启动：
 *   OPENROUTER_API_KEY=xxx node server/llm-proxy.js
 *   或
 *   node server/llm-proxy.js   (无 key 时用 mock)
 */

const http = require('http');
const url = require('url');

const PORT = 3002;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const LLM_MODEL = process.env.LLM_MODEL || 'deepseek/deepseek-chat';
const USE_REAL_API = !!OPENROUTER_API_KEY;

const RESPONSE_POOL = [
  ['你好', '！', '我', '是', 'AI', '监控', '助手', '。\n\n', '当前', '系统', '运行', '正常', '。'],
  ['当前', '共', '监控', '5000', '个', '节点', '，', '在线', '率', '约', '90%', '。\n\n', '无', '异常', '告警', '。'],
  ['收到', '。', '我', '正在', '分析', '系统', '日志', '...\n\n', '最近', '1', '小时', '内', 'CPU', '使用率', '平均', '35%', '，', '内存', '使用率', '平均', '60%', '。'],
  ['好的', '，', '已', '为', '你', '生成', '监控', '报表', '。\n\n', '关键', '指标', '：\n', '- 节点', '在线', '：', '4500/5000\n', '- 平均', '延迟', '：', '12ms\n', '- 错误', '率', '：', '0.02%'],
];

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (parsed.pathname !== '/api/chat/stream') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }

  // 读取请求 body
  let body = '';
  req.on('data', chunk => body += chunk);
  await new Promise(resolve => req.on('end', resolve));

  let requestData;
  try {
    requestData = JSON.parse(body);
  } catch {
    requestData = {};
  }

  const messages = requestData.messages || [{ role: 'user', content: '你好' }];
  const model = requestData.model || LLM_MODEL;

  // SSE 响应头
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  if (USE_REAL_API) {
    await streamFromOpenRouter(res, messages, model);
  } else {
    await streamMock(res);
  }
});

// 调用真实 OpenRouter API
async function streamFromOpenRouter(res, messages, model) {
  console.log('[LLM] Calling OpenRouter API, model:', model);

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:8080',
        'X-Title': 'AI Dashboard Lab',
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('[LLM] OpenRouter error:', response.status, err);
      res.write(`data: ${JSON.stringify({ error: `API error: ${response.status}`, done: true })}\n\n`);
      res.end();
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;

        const dataStr = trimmed.slice(5).trim();
        if (dataStr === '[DONE]') {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          continue;
        }

        try {
          const data = JSON.parse(dataStr);
          const content = data.choices?.[0]?.delta?.content;
          if (content) {
            res.write(`data: ${JSON.stringify({ token: content, done: false })}\n\n`);
          }
        } catch (e) {
          // 忽略解析失败的 chunk
        }
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error('[LLM] Fetch error:', err.message);
    res.write(`data: ${JSON.stringify({ error: err.message, done: true })}\n\n`);
    res.end();
  }
}

// Mock 数据（无 API Key 时使用）
async function streamMock(res) {
  const poolIdx = Math.floor(Math.random() * RESPONSE_POOL.length);
  const tokens = RESPONSE_POOL[poolIdx];
  let i = 0;

  const interval = setInterval(() => {
    if (i >= tokens.length) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      clearInterval(interval);
      res.end();
      return;
    }

    res.write(`data: ${JSON.stringify({ token: tokens[i], done: false })}\n\n`);
    i++;
  }, 120);

  req.on('close', () => {
    clearInterval(interval);
    res.end();
  });
}

server.listen(PORT, () => {
  console.log(`LLM Proxy running on http://localhost:${PORT}`);
  console.log(`Endpoint: http://localhost:${PORT}/api/chat/stream`);
  console.log(USE_REAL_API
    ? `Mode: REAL API (model: ${LLM_MODEL})`
    : 'Mode: MOCK (set OPENROUTER_API_KEY for real API)'
  );
});

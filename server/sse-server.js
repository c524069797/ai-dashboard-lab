const http = require('http');
const url = require('url');

const PORT = 3002;

const RESPONSE_POOL = [
  ['你好', '！', '我', '是', 'AI', '监控', '助手', '。\n\n'],
  ['当前', '系统', '运行', '正常', '，', '共', '监控', '5000', '个', '节点', '。\n\n'],
  ['其中', '在线', '节点', '约', '4500', '个', '，', '离线', '约', '500', '个', '。\n\n'],
  ['最近', '1', '小时', '内', '无', '异常', '告警', '。'],
];

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (parsed.pathname !== '/api/chat/stream') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  // 模拟 LLM 流式输出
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
});

server.listen(PORT, () => {
  console.log(`SSE server running on http://localhost:${PORT}`);
  console.log(`Stream endpoint: http://localhost:${PORT}/api/chat/stream`);
});

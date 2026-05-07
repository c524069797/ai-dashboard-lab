import { useState, useRef, useEffect } from 'react';
import { useChatStream } from './hooks/useChatStream';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';

const SYSTEM_PROMPTS = [
  {
    label: '监控助手',
    value: '你是 AI 监控助手，专门回答系统监控、设备状态、性能指标相关问题。回答要简洁专业。',
  },
  {
    label: '技术专家',
    value: '你是资深前端架构师，擅长 React、Vue、TypeScript、性能优化。回答要有技术深度，可以给出代码示例。',
  },
  {
    label: '面试官',
    value: '你是一位技术面试官，正在面试一位前端工程师。你会问一些技术问题，并根据回答给出评价和建议。',
  },
  {
    label: '通用对话',
    value: '你是一个 helpful 的 AI 助手，可以回答各种问题。',
  },
];

const MODELS = [
  { label: 'DeepSeek V3', value: 'deepseek/deepseek-chat' },
  { label: 'GPT-4o Mini', value: 'openai/gpt-4o-mini' },
  { label: 'Claude 3.5 Haiku', value: 'anthropic/claude-3-5-haiku' },
  { label: 'Gemini 2.0 Flash', value: 'google/gemini-2.0-flash-001' },
];

export default function App() {
  const { messages, isStreaming, sendMessage, stopGeneration, clearMessages } = useChatStream();
  const [input, setInput] = useState('');
  const [systemPrompt, setSystemPrompt] = useState(SYSTEM_PROMPTS[0].value);
  const [model, setModel] = useState(MODELS[0].value);
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input, { systemPrompt, model });
    setInput('');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: '#fff',
      }}
    >
      <header
        style={{
          padding: '12px 24px',
          borderBottom: '1px solid #e8e8e8',
          background: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: '#1a1a2e' }}>
            AI 监控助手
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: '#888' }}>
            SSE 流式输出 | 多轮对话 | 支持 Markdown
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => setShowSettings(!showSettings)}
            style={{
              padding: '6px 12px',
              fontSize: 12,
              borderRadius: 6,
              border: '1px solid #d9d9d9',
              background: 'white',
              cursor: 'pointer',
            }}
          >
            {showSettings ? '隐藏设置' : '对话设置'}
          </button>
          {messages.length > 0 && (
            <button
              onClick={clearMessages}
              style={{
                padding: '6px 12px',
                fontSize: 12,
                borderRadius: 6,
                border: '1px solid #ff4d4f',
                background: 'white',
                color: '#ff4d4f',
                cursor: 'pointer',
              }}
            >
              清空对话
            </button>
          )}
        </div>
      </header>

      {showSettings && (
        <div
          style={{
            padding: '12px 24px',
            background: '#f5f7fa',
            borderBottom: '1px solid #e8e8e8',
            display: 'flex',
            gap: 16,
          }}
        >
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>
              系统提示词
            </label>
            <select
              value={systemPrompt}
              onChange={e => setSystemPrompt(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: 13,
                borderRadius: 6,
                border: '1px solid #d9d9d9',
              }}
            >
              {SYSTEM_PROMPTS.map(p => (
                <option key={p.label} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>
              模型
            </label>
            <select
              value={model}
              onChange={e => setModel(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: 13,
                borderRadius: 6,
                border: '1px solid #d9d9d9',
              }}
            >
              {MODELS.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '20px 24px',
        }}
      >
        {messages.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              color: '#999',
              marginTop: 80,
            }}
          >
            <p style={{ fontSize: 24, marginBottom: 8 }}>👋</p>
            <p style={{ fontSize: 16, marginBottom: 4 }}>你好！我是 AI 监控助手</p>
            <p style={{ fontSize: 13 }}>可以问我关于系统状态的问题</p>
            <p style={{ fontSize: 12, color: '#bbb', marginTop: 16 }}>
              提示：点击右上角"对话设置"可以切换角色和模型
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <ChatMessage
            key={i}
            message={msg}
            isLast={i === messages.length - 1}
          />
        ))}

        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '0 24px 16px' }}>
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={handleSend}
          onStop={stopGeneration}
          isStreaming={isStreaming}
        />
      </div>
    </div>
  );
}

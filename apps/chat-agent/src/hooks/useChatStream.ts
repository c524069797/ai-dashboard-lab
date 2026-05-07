import { useState, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  status: 'streaming' | 'complete' | 'error';
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export function useChatStream() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(async (
    userInput: string,
    options?: {
      systemPrompt?: string;
      model?: string;
    }
  ) => {
    if (!userInput.trim() || isStreaming) return;

    const systemPrompt = options?.systemPrompt || '你是 AI 监控助手，专门回答系统监控相关问题。';
    const model = options?.model || 'deepseek/deepseek-chat';

    const userMsg: Message = { role: 'user', content: userInput, status: 'complete' };
    setMessages(prev => [...prev, userMsg]);

    const aiMsg: Message = { role: 'assistant', content: '', status: 'streaming' };
    setMessages(prev => [...prev, aiMsg]);
    setIsStreaming(true);

    // 构建 messages 数组（包含历史上下文）
    const history: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
    ];

    // 把历史消息加入（最多保留最近 10 轮）
    const recentMessages = messages.slice(-20);
    recentMessages.forEach(m => {
      history.push({ role: m.role, content: m.content });
    });

    history.push({ role: 'user', content: userInput });

    abortRef.current = new AbortController();

    try {
      const response = await fetch('http://localhost:3002/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, model }),
        signal: abortRef.current.signal,
      });

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;

          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.done) {
              setMessages(prev =>
                prev.map((m, i) =>
                  i === prev.length - 1 && m.role === 'assistant'
                    ? { ...m, status: 'complete' as const }
                    : m
                )
              );
            } else if (parsed.error) {
              setMessages(prev =>
                prev.map((m, i) =>
                  i === prev.length - 1 && m.role === 'assistant'
                    ? { ...m, status: 'error' as const, content: `错误: ${parsed.error}` }
                    : m
                )
              );
            } else if (parsed.token !== undefined) {
              fullContent += parsed.token;
              setMessages(prev =>
                prev.map((m, i) =>
                  i === prev.length - 1 && m.role === 'assistant'
                    ? { ...m, content: fullContent }
                    : m
                )
              );
            }
          } catch (e) {
            console.error('Parse SSE chunk failed:', e);
          }
        }
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setMessages(prev =>
          prev.map((m, i) =>
            i === prev.length - 1 && m.role === 'assistant'
              ? { ...m, status: 'complete' as const, content: m.content + '\n\n*[已停止]*' }
              : m
          )
        );
      } else {
        setMessages(prev =>
          prev.map((m, i) =>
            i === prev.length - 1 && m.role === 'assistant'
              ? { ...m, status: 'error' as const, content: `请求失败: ${(error as Error).message}` }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
    }
  }, [isStreaming, messages]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isStreaming, sendMessage, stopGeneration, clearMessages };
}

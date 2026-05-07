import React from 'react';
import type { Message } from '../hooks/useChatStream';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: Message;
  isLast: boolean;
}

export default function ChatMessage({ message, isLast }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 16,
      }}
    >
      <div
        style={{
          maxWidth: '80%',
          padding: '12px 16px',
          borderRadius: 16,
          background: isUser ? '#1890ff' : '#f0f2f5',
          color: isUser ? 'white' : '#333',
          fontSize: 14,
          lineHeight: 1.6,
          wordBreak: 'break-word',
        }}
      >
        {isUser ? (
          message.content
        ) : (
          <>
            <ReactMarkdown>{message.content}</ReactMarkdown>
            {message.status === 'streaming' && isLast && (
              <span style={{ opacity: 0.5 }}>▊</span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

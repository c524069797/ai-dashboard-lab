import React from 'react';

interface ChatInputProps {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
}

export default function ChatInput({ value, onChange, onSend, onStop, isStreaming }: ChatInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: 8,
        padding: '12px 0',
        borderTop: '1px solid #e8e8e8',
      }}
    >
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="输入消息，按 Enter 发送..."
        disabled={isStreaming}
        style={{
          flex: 1,
          padding: '10px 14px',
          borderRadius: 8,
          border: '1px solid #d9d9d9',
          fontSize: 14,
          outline: 'none',
        }}
      />
      {isStreaming ? (
        <button
          onClick={onStop}
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            border: 'none',
            background: '#ff4d4f',
            color: 'white',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          停止
        </button>
      ) : (
        <button
          onClick={onSend}
          disabled={!value.trim()}
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            border: 'none',
            background: '#1890ff',
            color: 'white',
            cursor: value.trim() ? 'pointer' : 'not-allowed',
            fontSize: 14,
            opacity: value.trim() ? 1 : 0.5,
          }}
        >
          发送
        </button>
      )}
    </div>
  );
}

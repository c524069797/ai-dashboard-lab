import React from 'react';

interface SchemaEditorProps {
  value: string;
  onChange: (v: string) => void;
  onApply: () => void;
  error?: string;
}

export default function SchemaEditor({ value, onChange, onApply, error }: SchemaEditorProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 16 }}>Schema 编辑器</h3>
        <button
          onClick={onApply}
          style={{
            padding: '6px 16px',
            background: '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 13,
          }}
        >
          应用
        </button>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        style={{
          flex: 1,
          width: '100%',
          fontFamily: 'Monaco, "Courier New", monospace',
          fontSize: 13,
          lineHeight: 1.5,
          padding: 12,
          borderRadius: 8,
          border: `1px solid ${error ? '#ff4d4f' : '#d9d9d9'}`,
          resize: 'none',
          outline: 'none',
        }}
      />

      {error && (
        <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 8 }}>
          {error}
        </div>
      )}

      <div style={{ marginTop: 12, fontSize: 12, color: '#888' }}>
        <p style={{ margin: '0 0 4px' }}>支持的组件类型:</p>
        <code>div, h2, h3, p, span, button, input</code>
      </div>
    </div>
  );
}

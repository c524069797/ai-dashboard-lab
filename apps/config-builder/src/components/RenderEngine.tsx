import React from 'react';
import type { SchemaNode } from '../types/schema';

interface RenderEngineProps {
  schema: SchemaNode;
}

export default function RenderEngine({ schema }: RenderEngineProps) {
  const { type, props, children } = schema;

  if (type === 'div') {
    return (
      <div style={props.style}>
        {children?.map((child) => (
          <RenderEngine key={child.id} schema={child} />
        ))}
      </div>
    );
  }

  if (type === 'h2' || type === 'h3') {
    const Tag = type;
    return <Tag style={props.style}>{props.content}</Tag>;
  }

  if (type === 'p' || type === 'span') {
    const Tag = type;
    return <Tag style={props.style}>{props.content}</Tag>;
  }

  if (type === 'button') {
    return (
      <button
        style={props.style}
        onClick={() => alert(`点击了: ${props.text}`)}
      >
        {props.text}
      </button>
    );
  }

  if (type === 'input') {
    return (
      <input
        type="text"
        placeholder={props.placeholder}
        style={{
          padding: '8px 12px',
          border: '1px solid #d9d9d9',
          borderRadius: '6px',
          ...props.style,
        }}
      />
    );
  }

  // 未知类型 fallback
  return (
    <div style={{ padding: 8, border: '1px dashed #ccc', color: '#999' }}>
      未知组件: {type}
    </div>
  );
}

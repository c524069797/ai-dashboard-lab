import { useState } from 'react';
import SchemaEditor from './components/SchemaEditor';
import RenderEngine from './components/RenderEngine';
import { DEFAULT_SCHEMA, type SchemaNode } from './types/schema';

export default function App() {
  const [json, setJson] = useState(JSON.stringify(DEFAULT_SCHEMA, null, 2));
  const [schema, setSchema] = useState<SchemaNode>(DEFAULT_SCHEMA);
  const [error, setError] = useState('');

  const handleApply = () => {
    try {
      const parsed = JSON.parse(json);
      setSchema(parsed);
      setError('');
    } catch (e) {
      setError(`JSON 格式错误: ${(e as Error).message}`);
    }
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
          padding: '16px 24px',
          borderBottom: '1px solid #e8e8e8',
          background: '#fafafa',
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18, color: '#1a1a2e' }}>
          低代码配置器
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#888' }}>
          JSON Schema → 实时渲染引擎
        </p>
      </header>

      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 1,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: 20,
            borderRight: '1px solid #e8e8e8',
            overflow: 'auto',
          }}
        >
          <SchemaEditor
            value={json}
            onChange={setJson}
            onApply={handleApply}
            error={error}
          />
        </div>

        <div
          style={{
            padding: 20,
            overflow: 'auto',
            background: '#fafafa',
          }}
        >
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>预览</h3>
          <div
            style={{
              background: 'white',
              borderRadius: 8,
              padding: 16,
              border: '1px solid #e8e8e8',
              minHeight: 200,
            }}
          >
            <RenderEngine schema={schema} />
          </div>
        </div>
      </div>
    </div>
  );
}

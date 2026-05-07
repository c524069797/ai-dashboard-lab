export interface SchemaNode {
  id: string;
  type: string;
  props: Record<string, any>;
  children?: SchemaNode[];
}

export const DEFAULT_SCHEMA: SchemaNode = {
  id: 'root',
  type: 'div',
  props: {
    style: {
      padding: '20px',
      background: '#f5f7fa',
      borderRadius: '8px',
      minHeight: '200px',
    },
  },
  children: [
    {
      id: 'title',
      type: 'h2',
      props: {
        content: '监控面板标题',
        style: { color: '#1a1a2e', marginBottom: '12px' },
      },
    },
    {
      id: 'desc',
      type: 'p',
      props: {
        content: '这是一个通过 JSON Schema 渲染的界面。',
        style: { color: '#666', fontSize: '14px' },
      },
    },
    {
      id: 'btn-group',
      type: 'div',
      props: { style: { display: 'flex', gap: '8px', marginTop: '16px' } },
      children: [
        {
          id: 'btn-refresh',
          type: 'button',
          props: {
            text: '刷新数据',
            style: {
              padding: '8px 16px',
              background: '#1890ff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            },
          },
        },
        {
          id: 'btn-export',
          type: 'button',
          props: {
            text: '导出报表',
            style: {
              padding: '8px 16px',
              background: 'white',
              color: '#333',
              border: '1px solid #d9d9d9',
              borderRadius: '6px',
              cursor: 'pointer',
            },
          },
        },
      ],
    },
  ],
};

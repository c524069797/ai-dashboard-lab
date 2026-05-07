import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

let root: ReactDOM.Root;

export async function bootstrap() {
  console.log('[chat-agent] bootstrapped');
}

export async function mount(props: any) {
  console.log('[chat-agent] mount', props);
  const container = props?.container || document.getElementById('app');
  root = ReactDOM.createRoot(container);
  root.render(<App />);
}

export async function unmount() {
  console.log('[chat-agent] unmount');
  root?.unmount();
}

// 独立运行时
if (!(window as any).__POWERED_BY_QIANKUN__) {
  root = ReactDOM.createRoot(document.getElementById('app')!);
  root.render(<App />);
}

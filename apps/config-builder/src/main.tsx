import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

let root: ReactDOM.Root;

export async function bootstrap() {
  console.log('[config-builder] bootstrapped');
}

export async function mount(props: any) {
  console.log('[config-builder] mount', props);
  const container = props?.container || document.getElementById('app');
  root = ReactDOM.createRoot(container);
  root.render(<App />);
}

export async function unmount() {
  console.log('[config-builder] unmount');
  root?.unmount();
}

if (!(window as any).__POWERED_BY_QIANKUN__) {
  root = ReactDOM.createRoot(document.getElementById('app')!);
  root.render(<App />);
}

// 共享 UI 类型和工具

export interface AppProps {
  brand: string;
  container?: HTMLElement;
}

export const MICRO_APP_NAMES = [
  'monitor-screen',
  'chat-agent',
  'config-builder',
] as const;

export type MicroAppName = (typeof MICRO_APP_NAMES)[number];

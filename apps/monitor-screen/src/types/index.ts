export interface Device {
  id: number;
  lat: number;
  lng: number;
  status: 'online' | 'offline';
  value: number;
}

export interface WSMessage {
  type: 'init' | 'batch';
  data: Device[];
  timestamp: number;
}

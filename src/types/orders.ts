export type OrderStatus = 'queued' | 'processing' | 'completed';
export type VideoStatus = 'queued' | 'processing' | 'done';

export interface ActivityLog {
  id: string;
  message: string;
  timestamp: number;
}

export interface OrderVideo {
  id: string;
  label: string;
  status: VideoStatus;
  startedAt?: number;
  finishedAt?: number;
}

export interface Order {
  id: string;
  name: string;
  theme: string;
  brief: string;
  quantity: number;
  createdAt: number;
  status: OrderStatus;
  videos: OrderVideo[];
  logs: ActivityLog[];
  completedAt?: number;
}

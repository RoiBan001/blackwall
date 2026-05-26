import { ThreatType, ThreatSeverity } from './enums';

export interface ThreatEventDto {
  id: string;
  type: ThreatType;
  severity: ThreatSeverity;
  sourceIp: string;
  targetEndpoint: string;
  payload?: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface LogEventDto {
  id: string;
  service: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  timestamp: Date;
  meta?: Record<string, unknown>;
}

export interface MetricDto {
  name: string;
  value: number;
  tags?: Record<string, string>;
  timestamp: Date;
}

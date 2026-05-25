export const EVENTS = {
  THREAT_DETECTED:  'threat.detected',
  ALERT_CREATED:    'alert.created',
  LOG_CREATED:      'log.created',
  LOG_BATCH:        'log.batch',
  METRIC_UPDATE:    'metric.update',
  USER_LOGGED_IN:   'user.logged_in',
  USER_LOGGED_OUT:  'user.logged_out',
} as const;

export type EventKey = keyof typeof EVENTS;

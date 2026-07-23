export const ANALYTICS = {
  TTL_SECONDS: 60,
  MAX_PAGE_SIZE: 100,
  EVENT_TYPES: ['PAGE_VIEW', 'API_CALL', 'DRAGON_CREATED', 'DRAGON_MATED', 'EGG_HATCHED'] as const,
} as const;

export type AnalyticsEventType = (typeof ANALYTICS.EVENT_TYPES)[number];

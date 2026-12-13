export const config = {
  baseUrl: __ENV.BASE_URL || 'http://localhost:3000',
  adminEmail: __ENV.ADMIN_EMAIL || 'admin@ecommerce.local',
  adminPassword: __ENV.ADMIN_PASSWORD || '123456',
  closedMaxVus: Number(__ENV.CLOSED_MAX_VUS || 15),
  openTargetRate: Number(__ENV.OPEN_TARGET_RATE || 8),
  thinkTimeMin: Number(__ENV.THINK_TIME_MIN || 0.5),
  thinkTimeMax: Number(__ENV.THINK_TIME_MAX || 1.5),
};
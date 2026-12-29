import { church } from './church';

/**
 * The church's weekly gatherings, for the home page. Special events come from
 * Google Drive instead (SpecialEvents.jsx).
 */
export const weeklyEvents = [
  ...church.services.map((service) => ({ ...service, day: 'Sunday' })),
  ...church.midweek,
];

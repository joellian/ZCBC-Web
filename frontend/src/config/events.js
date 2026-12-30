import { church } from './church';

/**
 * The weekday gatherings on the home page. Sunday isn't here on purpose: its times
 * are in the header and New Here, and the home page doesn't repeat itself. Special
 * events come from Google Drive (SpecialEvents.jsx).
 */
export const weekdayEvents = church.midweek;

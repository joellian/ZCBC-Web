/**
 * contact controller
 */

import { factories } from '@strapi/strapi';

/** Longest text accepted per field. The form in ContactUs.jsx uses the same limits. */
const LIMITS = { name: 100, email: 254, phone: 40, subject: 150, message: 5000 };
const REQUIRED = ['name', 'email', 'message'];
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

/** At most this many messages per visitor (IP address) in each window. */
const MAX_PER_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

function isOverLimit(ip: string) {
  const since = Date.now() - WINDOW_MS;
  for (const [key, times] of recent) {
    if (times[times.length - 1] < since) recent.delete(key);
  }
  const times = (recent.get(ip) ?? []).filter((time) => time >= since);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, Date.now()]);
  return false;
}

export default factories.createCoreController('api::contact.contact', ({ strapi }) => ({
  /** Saves a visitor's message and emails it. Succeeds only if the email was accepted. */
  async submit(ctx) {
    const input = ctx.request.body?.data ?? {};

    // `website` is hidden from people, so only bots fill it in.
    if (input.website) return ctx.badRequest('Your message could not be sent.');

    const fields = {} as Record<keyof typeof LIMITS, string>;
    for (const [name, max] of Object.entries(LIMITS)) {
      const value = typeof input[name] === 'string' ? input[name].trim() : '';
      if (!value && REQUIRED.includes(name)) return ctx.badRequest(`Please enter your ${name}.`);
      if (value.length > max) {
        return ctx.badRequest(`Your ${name} is too long (${max} characters at most).`);
      }
      fields[name] = value;
    }
    if (!EMAIL.test(fields.email)) return ctx.badRequest('Please enter a valid email address.');

    if (isOverLimit(ctx.request.ip)) {
      return ctx.tooManyRequests(
        "You've sent several messages already. Please wait a few minutes and try again."
      );
    }

    try {
      await strapi.service('api::contact.contact').deliver(fields);
    } catch (error) {
      strapi.log.error(`Contact form: ${error.message}`);
      ctx.status = 502;
      ctx.body = {
        data: null,
        error: { status: 502, name: 'BadGateway', message: 'Your message could not be sent.' },
      };
      return;
    }
    ctx.body = { data: { delivered: true } };
  },
}));

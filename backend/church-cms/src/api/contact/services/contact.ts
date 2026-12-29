/**
 * contact service
 */

import { factories } from '@strapi/strapi';

type Message = { name: string; email: string; phone: string; subject: string; message: string };

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

export default factories.createCoreService('api::contact.contact', ({ strapi }) => ({
  /**
   * Save first, then email, so nothing is lost if the email fails. Entries whose
   * `emailed` is false in the admin never reached the inbox.
   */
  async deliver(fields: Message) {
    const entry = await strapi.documents('api::contact.contact').create({
      data: { ...fields, emailed: false },
    });

    // Without this check Strapi would fall back to its default mailer, which
    // can't reliably reach Gmail.
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      throw new Error('saved, but not emailed: SMTP_USER and SMTP_PASS are not set');
    }

    const { name, email, phone, subject, message } = fields;
    try {
      await strapi
        .plugin('email')
        .service('email')
        .send({
          to: process.env.CONTACT_EMAIL_TO || process.env.SMTP_USER,
          // Hitting Reply answers the visitor, not the church's own address.
          replyTo: email,
          subject: `Website message from ${oneLine(name)}${subject ? `: ${oneLine(subject)}` : ''}`,
          text: [
            `Name: ${oneLine(name)}`,
            `Email: ${email}`,
            `Phone: ${oneLine(phone) || '(not given)'}`,
            `Subject: ${oneLine(subject) || '(not given)'}`,
            '',
            message,
            '',
            '--',
            'Sent from the contact form on the church website. Reply to this email to answer.',
          ].join('\n'),
        });
    } catch (error) {
      throw new Error(`saved, but not emailed: ${error.message}`);
    }

    // The email is already out, so a problem here must not tell the visitor it failed.
    try {
      await strapi.documents('api::contact.contact').update({
        documentId: entry.documentId,
        data: { emailed: true },
      });
    } catch (error) {
      strapi.log.warn(`Contact form: emailed, but could not be marked so: ${error.message}`);
    }
  },
}));

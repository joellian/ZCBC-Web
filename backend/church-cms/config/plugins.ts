export default ({ env }) => ({
  // Outgoing email, used by the contact form. Left out until SMTP_PASS is set,
  // so Strapi still starts without it. Needs @strapi/provider-email-nodemailer.
  ...(env('SMTP_PASS') && {
    email: {
      config: {
        provider: 'nodemailer',
        providerOptions: {
          host: env('SMTP_HOST', 'smtp.gmail.com'),
          port: env.int('SMTP_PORT', 465),
          secure: env.int('SMTP_PORT', 465) === 465,
          auth: {
            user: env('SMTP_USER'),
            // Google shows app passwords in groups of four; the spaces aren't part of it.
            pass: env('SMTP_PASS').replace(/\s/g, ''),
          },
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 15_000,
        },
        settings: {
          defaultFrom: `ZCBC Website <${env('SMTP_USER')}>`,
          defaultReplyTo: env('SMTP_USER'),
        },
      },
    },
  }),
});

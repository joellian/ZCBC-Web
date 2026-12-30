export default ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
  // Set IS_PROXIED=true on a host such as Render, where visitors reach Strapi
  // through the host's proxy. Without it the live admin login fails (its secure
  // cookie needs to know the visitor is on https), and every visitor shares one
  // address, so they hit the contact form limit together. Leave it off locally.
  proxy: { koa: env.bool('IS_PROXIED', false) },
});

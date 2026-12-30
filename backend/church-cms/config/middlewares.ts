export default ({ env }) => [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  {
    name: 'strapi::cors',
    config: {
      // Only the church's own website may call this from a browser. FRONTEND_URL
      // can hold several addresses, separated by commas. Any address is allowed
      // when it is not set, for local development.
      origin: env.array('FRONTEND_URL', ['*']).map((url) => url.replace(/\/+$/, '')),
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'global::album-cache',
  'strapi::public',
];

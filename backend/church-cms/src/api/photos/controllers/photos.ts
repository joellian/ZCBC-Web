import type { Core } from '@strapi/strapi';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  albums(ctx) {
    ctx.body = strapi.service('api::photos.photos').getContent();
  },
});

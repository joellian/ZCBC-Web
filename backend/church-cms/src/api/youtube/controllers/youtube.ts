import type { Core } from '@strapi/strapi';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async videos(ctx) {
    try {
      ctx.body = await strapi.service('api::youtube.youtube').getVideos();
    } catch (error) {
      strapi.log.error(`YouTube videos: ${error.message}`);
      ctx.status = 502;
      ctx.body = {
        data: null,
        error: { status: 502, name: 'BadGateway', message: 'Could not load videos from YouTube.' },
      };
    }
  },
});

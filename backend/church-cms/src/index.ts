import type { Core } from '@strapi/strapi';

/** How often photos and special events are matched to Google Drive. */
const PHOTO_SYNC_MS = 5 * 60 * 1000;
let photoSync: NodeJS.Timeout | undefined;

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const photos = strapi.service('api::photos.photos');
    if (!photos.isConfigured()) return;
    // Not awaited: the first copy of a big folder shouldn't hold up startup.
    photos.sync();
    photoSync = setInterval(() => photos.sync(), PHOTO_SYNC_MS);
    photoSync.unref();
  },

  destroy() {
    clearInterval(photoSync);
  },
};

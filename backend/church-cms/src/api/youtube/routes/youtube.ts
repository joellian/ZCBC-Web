/**
 * Public, read-only list of the church's YouTube uploads for the Sermons page.
 * Not a content type, so there is nothing to grant in Users & Permissions:
 * `auth: false` makes it public.
 */
export default {
  routes: [
    {
      method: 'GET',
      path: '/youtube/videos',
      handler: 'youtube.videos',
      config: { auth: false },
    },
  ],
};

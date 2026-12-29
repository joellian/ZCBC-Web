/**
 * Public, read-only photo albums and special events for the website. Not a content type, so
 * there is nothing to grant in Users & Permissions: `auth: false` makes it
 * public.
 */
export default {
  routes: [
    {
      method: 'GET',
      path: '/photos/albums',
      handler: 'photos.albums',
      config: { auth: false },
    },
  ],
};

/**
 * Lets browsers and Cloudflare keep the photo album copies for a day, so Strapi
 * doesn't send the same photos again on every visit.
 *
 * A changed photo gets a new file name, so it still shows right away. A photo
 * deleted from Drive leaves the pages within minutes, but its direct link can
 * keep working for up to a day.
 */
export default () => async (ctx, next) => {
  await next();
  if (ctx.path.startsWith('/uploads/albums/') && [200, 206, 304].includes(ctx.status)) {
    ctx.set('Cache-Control', 'public, max-age=86400');
  }
};

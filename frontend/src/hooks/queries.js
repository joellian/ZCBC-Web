import { useQuery } from '@tanstack/react-query';
import { aboutUsApi, leadersApi, photosApi, sermonsApi, youtubeApi } from '../api';

/**
 * Query keys live in one place so mutations can invalidate precisely.
 * Keys are hierarchical: invalidating ['sermons'] refetches every sermon
 * query, while ['sermons', 'detail', id] targets a single entry.
 */
export const queryKeys = {
  sermons: {
    all: ['sermons'],
    list: () => ['sermons', 'list'],
    detail: (documentId) => ['sermons', 'detail', documentId],
  },
  leaders: {
    all: ['leaders'],
    list: () => ['leaders', 'list'],
    detail: (documentId) => ['leaders', 'detail', documentId],
  },
  aboutUs: ['about-us'],
  youtubeVideos: ['youtube', 'videos'],
  photoAlbums: ['photos', 'albums'],
};

/** Sermon entries in Strapi, for the admin only; the public site uses useVideos(). Sorting happens in Strapi, not the browser. */
export function useSermons() {
  return useQuery({
    queryKey: queryKeys.sermons.list(),
    queryFn: () =>
      sermonsApi.list({
        populate: '*',
        sort: 'date:desc',
        // Strapi returns 25 unless asked; 100 is the most it allows per request.
        'pagination[pageSize]': 100,
      }),
    select: (result) => result.items,
  });
}

export function useSermon(documentId) {
  return useQuery({
    queryKey: queryKeys.sermons.detail(documentId),
    queryFn: () => sermonsApi.get(documentId, { populate: '*' }),
    enabled: Boolean(documentId),
  });
}

/** Leaders ordered by their `order` field, falling back to name. */
export function useLeaders({ enabled = true } = {}) {
  return useQuery({
    enabled,
    queryKey: queryKeys.leaders.list(),
    queryFn: () => leadersApi.list({ populate: '*', sort: ['order:asc', 'name:asc'] }),
    select: (result) => result.items,
  });
}

export function useLeader(documentId) {
  return useQuery({
    queryKey: queryKeys.leaders.detail(documentId),
    queryFn: () => leadersApi.get(documentId, { populate: '*' }),
    enabled: Boolean(documentId),
  });
}

export function useAboutUs() {
  return useQuery({
    queryKey: queryKeys.aboutUs,
    queryFn: () => aboutUsApi.get({ populate: '*' }),
  });
}

/** The church's Google Drive folder: photo albums and special events together. */
const photosQuery = {
  queryKey: queryKeys.photoAlbums,
  queryFn: photosApi.albums,
  // Strapi checks Google Drive every 5 minutes.
  staleTime: 5 * 60 * 1000,
};

/** [{ name, photos: [{ id, url, thumb, width, height }] }], newest photo first. */
export function usePhotoAlbums() {
  return useQuery({ ...photosQuery, select: (result) => result.albums });
}

/** [{ id, title, date: 'YYYY-MM-DD' | null, description, photos }] */
export function useSpecialEvents() {
  return useQuery({ ...photosQuery, select: (result) => result.events });
}

/**
 * People in the Drive's "Leadership" folder, shaped like Strapi's leaders:
 * [{ documentId, name, title, department, bio, photo: { url } | null }]
 */
export function useDriveLeaders() {
  return useQuery({
    ...photosQuery,
    select: (result) =>
      (result.leaders ?? []).map((leader) => ({ ...leader, documentId: leader.id })),
  });
}

/** A page's header photo { url, width, height }, or null when Drive has none. */
export function usePageHeader(page) {
  return useQuery({
    ...photosQuery,
    select: (result) => result.headers?.[page] ?? null,
  });
}

/** The church's YouTube sermons and worship videos, newest first. */
const videosQuery = {
  queryKey: queryKeys.youtubeVideos,
  queryFn: youtubeApi.videos,
  // Strapi caches for 15 minutes, so there is no point refetching sooner.
  staleTime: 15 * 60 * 1000,
};

/** Every video: [{ id, type: 'sermon' | 'worship', title, description, publishedAt, thumbnail }] */
export function useVideos() {
  return useQuery({ ...videosQuery, select: (result) => result.videos });
}

/** The newest video of each kind, for the home page. Either can be missing. */
export function useLatestVideos() {
  return useQuery({
    ...videosQuery,
    select: ({ videos }) =>
      ['sermon', 'worship']
        .map((type) => videos.find((video) => video.type === type))
        .filter(Boolean),
  });
}

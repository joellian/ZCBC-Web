/**
 * Reads the church's two public YouTube playlists for the Sermons & Worship
 * page. Whoever uploads a video picks its playlist on YouTube, and it shows up
 * here. Videos in neither playlist never reach the site.
 *
 * Needs YOUTUBE_API_KEY and the playlist settings below (see .env.example).
 *
 * Each playlist is cached in memory for CACHE_TTL_MS so page views don't hit
 * YouTube. If a refresh fails, that playlist's last good list keeps being
 * served and YouTube is left alone for RETRY_MS.
 */

type VideoType = 'sermon' | 'worship';

type Video = {
  id: string;
  type: VideoType;
  title: string;
  description: string;
  publishedAt: string;
  thumbnail: string;
};

const PLAYLISTS: { type: VideoType; envName: string }[] = [
  { type: 'sermon', envName: 'YOUTUBE_SERMONS_PLAYLIST' },
  { type: 'worship', envName: 'YOUTUBE_WORSHIP_PLAYLIST' },
];

const CACHE_TTL_MS = 15 * 60 * 1000;
const RETRY_MS = 60 * 1000;
/** 50 videos a page, 1 quota unit each. 10 pages is 500 videos per playlist. */
const MAX_PAGES = 10;

type CacheEntry = { videos: Video[] | null; refreshAt: number };
const cache = new Map<VideoType, CacheEntry>();
/** Requests in progress, so simultaneous page views share one refresh. */
const pending = new Map<VideoType, Promise<Video[] | null>>();

/** Accepts a playlist link or a bare playlist id. */
export function playlistId(value: string | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  const id = text.match(/[?&]list=([\w-]+)/)?.[1] ?? text;
  return /^[\w-]+$/.test(id) ? id : null;
}

async function fetchPlaylist(type: VideoType, id: string, apiKey: string): Promise<Video[]> {
  const videos = new Map<string, Video>();
  let pageToken = '';

  // A playlist can be in any order, so read all of it before sorting.
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    url.search = new URLSearchParams({
      part: 'snippet,contentDetails,status',
      playlistId: id,
      maxResults: '50',
      key: apiKey,
      ...(pageToken && { pageToken }),
    }).toString();

    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
    const json = (await res.json()) as { items?: any[]; nextPageToken?: string };

    for (const item of json.items ?? []) {
      const publishedAt = item.contentDetails?.videoPublishedAt;
      // Private and deleted videos stay listed in a playlist; leave them out.
      if (item.status?.privacyStatus !== 'public' || !publishedAt) continue;
      const videoId = item.contentDetails.videoId as string;
      videos.set(videoId, {
        id: videoId,
        type,
        title: item.snippet.title,
        description: item.snippet.description ?? '',
        publishedAt,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      });
    }

    pageToken = json.nextPageToken ?? '';
    if (!pageToken) break;
  }

  return [...videos.values()];
}

export default ({ strapi }) => {
  const refresh = async (type: VideoType, id: string, apiKey: string) => {
    try {
      const videos = await fetchPlaylist(type, id, apiKey);
      cache.set(type, { videos, refreshAt: Date.now() + CACHE_TTL_MS });
      return videos;
    } catch (error) {
      strapi.log.error(`YouTube ${type} playlist: ${error.message}`);
      const lastGood = cache.get(type)?.videos ?? null;
      cache.set(type, { videos: lastGood, refreshAt: Date.now() + RETRY_MS });
      return lastGood;
    }
  };

  /** The playlist's videos, or null when they have never loaded. */
  const getPlaylist = (type: VideoType, id: string, apiKey: string) => {
    const cached = cache.get(type);
    if (cached && Date.now() < cached.refreshAt) return Promise.resolve(cached.videos);

    if (!pending.has(type)) {
      pending.set(
        type,
        refresh(type, id, apiKey).finally(() => pending.delete(type))
      );
    }
    return pending.get(type);
  };

  return {
    /** Both playlists together, newest first. Throws when neither can be read. */
    async getVideos(): Promise<{ videos: Video[] }> {
      const apiKey = process.env.YOUTUBE_API_KEY?.trim();
      if (!apiKey) throw new Error('YOUTUBE_API_KEY is not set');

      const configured = PLAYLISTS.map(({ type, envName }) => ({
        type,
        id: playlistId(process.env[envName]),
      })).filter((playlist) => playlist.id);
      if (!configured.length) {
        throw new Error(`Set ${PLAYLISTS.map((p) => p.envName).join(' and ')}`);
      }

      const lists = await Promise.all(
        configured.map(({ type, id }) => getPlaylist(type, id, apiKey))
      );
      const loaded = lists.filter((list) => list !== null);
      if (!loaded.length) throw new Error('no playlist could be read');

      // In both playlists? Keep the first, which is the sermon.
      const byId = new Map<string, Video>();
      for (const video of loaded.flat()) {
        if (!byId.has(video.id)) byId.set(video.id, video);
      }
      return {
        videos: [...byId.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
      };
    },
  };
};

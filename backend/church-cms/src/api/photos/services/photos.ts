/**
 * Photos for the Ministries page and special events for the Events page, copied from the church's shared
 * Google Drive folder.
 *
 * Each folder directly inside GOOGLE_DRIVE_PHOTOS_FOLDER is one album, named
 * after the folder. The Ministries page shows the album that has a ministry's
 * name ("Men"); albums that match no ministry aren't shown anywhere. The one named "Events" is different: each folder inside it is
 * an event. The event folder's name is the title, with an optional date in front
 * ("2026-12-24 Christmas Eve Service"), and a Google Doc or .txt file inside it is
 * the description.
 *
 * The one named "Leadership" fills the Leadership section of About Us. It has a
 * folder per department ("Deacons", "Women"), with one photo per person named
 * "Name - Title.jpg"; see `parseLeaderName`. A Google Doc or .txt file with the
 * person's name is their short bio.
 *
 * Any folder with "header" in its name holds page header photos and is never an
 * album or event; see `headerFor`.
 *
 * EVERY photo or description put in these folders goes on the public website without
 * review (decided by Joel, 2026-12-28), so who can edit the Drive folder is who
 * can publish. Deleting a photo from Drive takes it off the site.
 *
 * `sync()` runs every few minutes from src/index.ts. It saves two web-sized
 * copies of each photo in public/uploads/albums, without the original's hidden
 * data (such as the GPS location phones add). Visitors only ever see the
 * copies, so the Drive folder stays restricted. Drive holds the originals, so
 * the copies can be deleted at any time and the next sync makes them again.
 *
 * Needs the GOOGLE_* settings in .env.example.
 */
import { createHash, createSign } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

type Photo = { id: string; url: string; thumb: string; width: number; height: number };
type Album = { name: string; photos: Photo[] };
type ChurchEvent = {
  id: string;
  title: string;
  /** YYYY-MM-DD, or null when the folder's name has no date. */
  date: string | null;
  description: string;
  photos: Photo[];
};
type Leader = {
  id: string;
  name: string;
  title: string;
  /** The department folder's name. */
  department: string;
  bio: string;
  /** Null when the photo couldn't be read; the site shows an initial instead. */
  photo: Photo | null;
};
type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string;
  modifiedTime: string;
  md5Checksum?: string;
  size?: string;
  thumbnailLink?: string;
};

const DRIVE = 'https://www.googleapis.com/drive/v3/files';
const FOLDER = 'application/vnd.google-apps.folder';
const GOOGLE_DOC = 'application/vnd.google-apps.document';
const EVENTS_FOLDER = 'events';
const LEADERS_FOLDERS = ['leadership', 'leaders'];
/** Folders inside a department's folder are included, this many levels down. */
const MAX_DEPTH = 3;
const MAX_PHOTOS_PER_ALBUM = 200;
const MAX_BYTES = 50 * 1024 * 1024;
const AT_ONCE = 3;
const LARGE = 1600;
/** Page headers span the whole screen, so they need more detail. */
const HEADER = 2400;
const THUMB = 600;
const MAX_DESCRIPTION = 5000;

let albums: Album[] = [];
let events: ChurchEvent[] = [];
let headers: { events?: Photo } = {};
let leaders: Leader[] = [];
/** Descriptions already read, by document and the time it was last edited. */
let descriptions = new Map<string, string>();
let running: Promise<void> | null = null;
let token: { value: string; expiresAt: number } | null = null;

/** Accepts a Drive folder link or a bare folder id. */
export function folderId(value: string | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  const id = text.match(/\/folders\/([\w-]+)/)?.[1] ?? text;
  return /^[\w-]+$/.test(id) ? id : null;
}

/** Splits "2026-12-24 Christmas Eve" or "12/24/2026 Christmas Eve" into its parts. */
export function parseEventName(name: string): { title: string; date: string | null } {
  const text = name.trim();
  const match =
    text.match(/^(?<y>\d{4})[-/.](?<m>\d{1,2})[-/.](?<d>\d{1,2})(?!\d)[\s\-–—_:]*(?<title>.*)$/) ??
    text.match(/^(?<m>\d{1,2})[-/.](?<d>\d{1,2})[-/.](?<y>\d{4})(?!\d)[\s\-–—_:]*(?<title>.*)$/);
  if (!match?.groups.title) return { title: text, date: null };
  const { y, m, d, title } = match.groups;
  const date = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  // Not a real day, such as 2026-02-31? Then treat it as part of the title.
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return { title: text, date: null };
  }
  return { title, date };
}

/**
 * Splits "Name - Title.jpg" into its parts. A number in front ("2. Name - Title")
 * only sets the order. Null without a title, so a photo still called
 * "IMG_1234.jpg" is never published as a person.
 */
export function parseLeaderName(file: string): { name: string; title: string } | null {
  const match = file
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/^\s*\d+[\s.)\-–—]+/, '')
    .match(/^(?<name>.+?)(?:\s+[-–—]\s*|\s*[-–—]\s+|\s*,\s*)(?<title>.+)$/);
  if (!match?.groups) return null;
  return { name: match.groups.name.trim(), title: match.groups.title.trim() };
}

/** The service account's key: a JSON file locally, or its text on a host. */
async function readKey(): Promise<{ client_email: string; private_key: string }> {
  const file = process.env.GOOGLE_SERVICE_ACCOUNT_FILE?.trim();
  const text =
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim() || (file && (await readFile(file, 'utf8')));
  if (!text) throw new Error('set GOOGLE_SERVICE_ACCOUNT_FILE or GOOGLE_SERVICE_ACCOUNT_JSON');
  let key;
  try {
    key = JSON.parse(text);
  } catch {
    // The parser's own message can quote the text, so don't pass it on.
    throw new Error('the Google service account key is not valid JSON');
  }
  if (!key.client_email || !key.private_key) {
    throw new Error('that JSON is not a service account key');
  }
  return key;
}

async function accessToken(): Promise<string> {
  if (token && Date.now() < token.expiresAt) return token.value;

  const key = await readKey();
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/drive.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Google sign-in answered ${res.status}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: json.access_token, expiresAt: Date.now() + (json.expires_in - 120) * 1000 };
  return token.value;
}

async function get(url: string | URL, timeout = 60_000): Promise<Response> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${await accessToken()}` },
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) {
    if (res.status === 401) token = null;
    throw new Error(`Google Drive answered ${res.status}`);
  }
  return res;
}

/** Everything directly inside a folder. */
async function list(parent: string): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let pageToken = '';
  do {
    const url = new URL(DRIVE);
    url.search = new URLSearchParams({
      q: `'${parent}' in parents and trashed = false and (mimeType = '${FOLDER}' or mimeType = '${GOOGLE_DOC}' or mimeType = 'text/plain' or mimeType contains 'image/')`,
      fields:
        'nextPageToken, files(id, name, mimeType, createdTime, modifiedTime, md5Checksum, size, thumbnailLink)',
      pageSize: '1000',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
      ...(pageToken && { pageToken }),
    }).toString();
    const json = (await (await get(url)).json()) as {
      files?: DriveFile[];
      nextPageToken?: string;
    };
    files.push(...(json.files ?? []));
    pageToken = json.nextPageToken ?? '';
  } while (pageToken);
  return files;
}

/** A folder's photos, newest upload first, each picture once. */
async function listPhotos(folder: string): Promise<DriveFile[]> {
  const found = new Map<string, DriveFile>();
  let level = [folder];
  for (let depth = 0; depth < MAX_DEPTH && level.length; depth += 1) {
    const next: string[] = [];
    for (const id of level) {
      for (const file of await list(id)) {
        if (file.mimeType === FOLDER) next.push(file.id);
        else if (file.mimeType.startsWith('image/'))
          found.set(file.md5Checksum ?? file.id, file);
      }
    }
    level = next;
  }
  return [...found.values()].sort((a, b) => b.createdTime.localeCompare(a.createdTime));
}

const isHeader = (file: DriveFile) => /header/i.test(file.name);

/**
 * The newest header photo for a page, wherever the team put it:
 *   1. a header folder inside the page's own folder ("Events/Header")
 *   2. a header folder named for the page ("Events Header")
 *   3. in "Page Headers", a folder or a photo named for the page
 *   4. otherwise, any photo loose in "Page Headers"
 */
async function headerFor(
  page: string,
  folders: DriveFile[],
  insidePage: DriveFile[]
): Promise<DriveFile | undefined> {
  const isFolder = (file: DriveFile) => file.mimeType === FOLDER;
  const isImage = (file: DriveFile) => file.mimeType.startsWith('image/');
  const forPage = (file: DriveFile) => file.name.toLowerCase().includes(page.replace(/s$/, ''));
  const headerFolders = folders.filter(isHeader);

  for (const folder of [
    ...insidePage.filter((file) => isFolder(file) && isHeader(file)),
    ...headerFolders.filter(forPage),
  ]) {
    const [photo] = await listPhotos(folder.id);
    if (photo) return photo;
  }

  const inside: DriveFile[] = [];
  for (const folder of headerFolders) inside.push(...(await list(folder.id)));
  for (const folder of inside.filter((file) => isFolder(file) && forPage(file))) {
    const [photo] = await listPhotos(folder.id);
    if (photo) return photo;
  }
  const loose = inside
    .filter(isImage)
    .sort((a, b) => b.createdTime.localeCompare(a.createdTime));
  return loose.find(forPage) ?? loose[0];
}

/** The text of an event folder's Google Doc or .txt file, if it has one. */
async function readDescription(files: DriveFile[], seen: Map<string, string>): Promise<string> {
  const file = files
    .filter(({ mimeType }) => mimeType === GOOGLE_DOC || mimeType === 'text/plain')
    .sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime))[0];
  if (!file) return '';
  const key = `${file.id}:${file.modifiedTime}`;
  let text = descriptions.get(key);
  if (text === undefined) {
    const res = await get(
      file.mimeType === GOOGLE_DOC
        ? `${DRIVE}/${file.id}/export?mimeType=text/plain`
        : `${DRIVE}/${file.id}?alt=media&supportsAllDrives=true`
    );
    text = (await res.text())
      .replace(/^\uFEFF/, '')
      .replace(/\r\n?/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
      .slice(0, MAX_DESCRIPTION);
  }
  seen.set(key, text);
  return text;
}

/** The photo's bytes, or Google's own JPEG version when sharp can't read it. */
async function open(file: DriveFile): Promise<Buffer> {
  if (Number(file.size ?? 0) <= MAX_BYTES) {
    const res = await get(`${DRIVE}/${file.id}?alt=media&supportsAllDrives=true`, 120_000);
    const bytes = Buffer.from(await res.arrayBuffer());
    try {
      // Decode it now: an iPhone HEIC opens fine but fails at this step.
      await sharp(bytes).resize(16).toBuffer();
      return bytes;
    } catch {
      // Fall through to Google's version.
    }
  }
  if (!file.thumbnailLink) throw new Error('not a photo the website can read');
  const link = new URL(file.thumbnailLink.replace(/=s\d+[^/]*$/, `=s${HEADER}`));
  // The request carries our sign-in, so only ever send it to Google.
  if (link.protocol !== 'https:' || !/\.(googleusercontent|google)\.com$/.test(link.hostname)) {
    throw new Error('unexpected preview address');
  }
  return Buffer.from(await (await get(link)).arrayBuffer());
}

/** Shrinks and turns the photo upright. sharp drops the hidden data by default. */
async function save(bytes: Buffer, size: number, target: string) {
  const temporary = `${target}.part`;
  await sharp(bytes)
    .rotate()
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(temporary);
  await rename(temporary, target);
}

export default ({ strapi }) => {
  const directory = path.join(strapi.dirs.static.public, 'uploads', 'albums');

  /** Makes the two copies unless they exist. A changed photo gets a new name. */
  const copy = async (file: DriveFile, size = LARGE): Promise<Photo> => {
    const id = createHash('sha256')
      .update(
        `${file.id}:${file.md5Checksum ?? file.createdTime}${size === LARGE ? '' : `:${size}`}`
      )
      .digest('hex')
      .slice(0, 24);
    const large = path.join(directory, `${id}.webp`);
    const thumb = path.join(directory, `${id}-thumb.webp`);
    if (!existsSync(large) || !existsSync(thumb)) {
      const bytes = await open(file);
      await save(bytes, size, large);
      await save(bytes, THUMB, thumb);
    }
    const { width, height } = await sharp(large).metadata();
    return {
      id,
      url: `/uploads/albums/${id}.webp`,
      thumb: `/uploads/albums/${id}-thumb.webp`,
      width,
      height,
    };
  };

  const copyAll = async (files: DriveFile[]): Promise<Photo[]> => {
    const photos: (Photo | null)[] = files.map(() => null);
    let next = 0;
    const worker = async () => {
      while (next < files.length) {
        const index = next;
        next += 1;
        try {
          photos[index] = await copy(files[index]);
        } catch (error) {
          // One bad file shouldn't hold back the rest. The next sync retries it.
          strapi.log.warn(`Photo albums: skipped "${files[index].name}": ${error.message}`);
        }
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
    return photos.filter((photo) => photo !== null);
  };

  const run = async (root: string) => {
    await mkdir(directory, { recursive: true });

    const newest = (name: string, files: DriveFile[]) => {
      if (files.length > MAX_PHOTOS_PER_ALBUM) {
        strapi.log.warn(
          `Photo albums: "${name}" has ${files.length} photos; showing the newest ${MAX_PHOTOS_PER_ALBUM}`
        );
      }
      return files.slice(0, MAX_PHOTOS_PER_ALBUM);
    };

    // Read all of Drive before changing anything, so an outage changes nothing.
    const isFolder = (file: DriveFile) => file.mimeType === FOLDER;
    const key = (file: DriveFile) => file.name.trim().toLowerCase();
    const folders = (await list(root)).filter(isFolder);

    const foundAlbums: { name: string; files: DriveFile[] }[] = [];
    for (const folder of folders
      .filter(
        (file) =>
          key(file) !== EVENTS_FOLDER && !LEADERS_FOLDERS.includes(key(file)) && !isHeader(file)
      )
      .sort((a, b) => a.name.localeCompare(b.name))) {
      const name = folder.name.trim();
      foundAlbums.push({ name, files: newest(name, await listPhotos(folder.id)) });
    }

    const foundEvents: (Omit<ChurchEvent, 'photos'> & { files: DriveFile[] })[] = [];
    const seen = new Map<string, string>();
    const insideEvents: DriveFile[] = [];
    for (const parent of folders.filter((file) => key(file) === EVENTS_FOLDER)) {
      insideEvents.push(...(await list(parent.id)));
    }
    for (const folder of insideEvents.filter((file) => isFolder(file) && !isHeader(file))) {
      foundEvents.push({
        id: createHash('sha256').update(folder.id).digest('hex').slice(0, 16),
        ...parseEventName(folder.name),
        description: await readDescription(await list(folder.id), seen),
        files: newest(folder.name, await listPhotos(folder.id)),
      });
    }

    const foundLeaders: (Omit<Leader, 'photo'> & { file: DriveFile })[] = [];
    for (const parent of folders.filter((file) => LEADERS_FOLDERS.includes(key(file)))) {
      for (const department of (await list(parent.id)).filter(isFolder)) {
        const files = await list(department.id);
        for (const file of files
          .filter(({ mimeType }) => mimeType.startsWith('image/'))
          .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))) {
          const person = parseLeaderName(file.name);
          if (!person) {
            strapi.log.warn(
              `Leaders: skipped "${file.name}" in "${department.name}"; name it like "Name - Title.jpg"`
            );
            continue;
          }
          const bios = files.filter((other) => {
            const text = other.name.replace(/\.txt$/i, '').trim();
            return (parseLeaderName(text)?.name ?? text).toLowerCase() === person.name.toLowerCase();
          });
          foundLeaders.push({
            id: createHash('sha256').update(file.id).digest('hex').slice(0, 16),
            ...person,
            department: department.name.trim(),
            bio: await readDescription(bios, seen),
            file,
          });
        }
      }
    }
    descriptions = seen;
    const eventsHeader = await headerFor('events', folders, insideEvents);

    const newAlbums: Album[] = [];
    for (const { name, files } of foundAlbums) {
      const photos = await copyAll(files);
      if (photos.length) newAlbums.push({ name, photos });
    }
    const newEvents: ChurchEvent[] = [];
    for (const { files, ...event } of foundEvents) {
      const photos = await copyAll(files);
      // A new, still empty folder isn't an event yet.
      if (photos.length || event.description) newEvents.push({ ...event, photos });
    }
    const newHeaders: typeof headers = {};
    if (eventsHeader) {
      try {
        newHeaders.events = await copy(eventsHeader, HEADER);
      } catch (error) {
        strapi.log.warn(`Photo albums: skipped header "${eventsHeader.name}": ${error.message}`);
      }
    }
    const newLeaders: Leader[] = [];
    for (const { file, ...leader } of foundLeaders) {
      const [photo = null] = await copyAll([file]);
      newLeaders.push({ ...leader, photo });
    }
    albums = newAlbums;
    events = newEvents;
    headers = newHeaders;
    leaders = newLeaders;

    // Delete copies of anything no longer in Drive, so old links stop working.
    const keep = new Set(
      [
        ...albums,
        ...events,
        { photos: Object.values(headers) },
        { photos: leaders.flatMap(({ photo }) => photo ?? []) },
      ].flatMap(({ photos }) =>
        photos.flatMap(({ id }) => [`${id}.webp`, `${id}-thumb.webp`]))
    );
    for (const name of await readdir(directory)) {
      if (!keep.has(name)) await rm(path.join(directory, name), { force: true });
    }
  };

  return {
    /** Everything as of the last sync; empty until the first one finishes. */
    getContent: () => ({ albums, events, headers, leaders }),

    isConfigured: (): boolean => Boolean(process.env.GOOGLE_DRIVE_PHOTOS_FOLDER?.trim()),

    /** Brings the copies in line with Drive. Never throws; one run at a time. */
    sync(): Promise<void> {
      running ??= (async () => {
        try {
          const root = folderId(process.env.GOOGLE_DRIVE_PHOTOS_FOLDER);
          if (!root) throw new Error('GOOGLE_DRIVE_PHOTOS_FOLDER is not a folder link or id');
          await run(root);
        } catch (error) {
          strapi.log.error(`Photo albums: ${error.message}`);
        } finally {
          running = null;
        }
      })();
      return running;
    },
  };
};

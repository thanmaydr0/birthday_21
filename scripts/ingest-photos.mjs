import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import exifr from 'exifr';
import heicConvert from 'heic-convert';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

const SOURCE_PHOTOS_DIR = process.env.POTATO_PHOTOS_DIR || 'C:/potato/photos';
const SOURCE_MUSIC_DIR = process.env.POTATO_MUSIC_DIR || 'C:/potato/music';
const SOURCE_AUDIO_DIR = process.env.POTATO_AUDIO_DIR || 'C:/potato/audio';
const SOURCE_VIDEOS_DIR = process.env.POTATO_VIDEOS_DIR || 'C:/potato/videos';

const PUBLIC_PHOTOS_DIR = path.join(PROJECT_ROOT, 'public', 'photos');
const PUBLIC_AUDIO_DIR = path.join(PROJECT_ROOT, 'public', 'audio');
const PUBLIC_VIDEOS_DIR = path.join(PROJECT_ROOT, 'public', 'videos');

const GENERATED_PHOTOS_TS = path.join(PROJECT_ROOT, 'src', 'content', 'photos.generated.ts');
const GENERATED_MEDIA_TS = path.join(PROJECT_ROOT, 'src', 'content', 'media.generated.ts');
const CACHE_PATH = path.join(PROJECT_ROOT, 'scripts', '.photos-cache.json');
const TODO_PATH = path.join(PROJECT_ROOT, 'TODO_FOR_USER.md');

const SUPPORTED_IMAGE_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.heic',
  '.heif',
]);
const HEIC_EXTS = new Set(['.heic', '.heif']);
const SUPPORTED_AUDIO_EXTS = new Set(['.mp3', '.m4a', '.ogg']);
const SUPPORTED_VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v']);

const TARGET_WIDTHS = [480, 960, 1600];
const MIN_SHORT_SIDE = 500;
const CACHE_VERSION = 1;

const SCREENSHOT_NAME_RE =
  /(screenshot|screen_shot|screen-shot|screenrec|img_e|meme|whatsapp|snapchat|received|sticker|wallpaper)/i;

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function walkFiles(dir) {
  if (!(await exists(dir))) return [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function sanitizeId(filePath, hashHex) {
  const stem = path
    .basename(filePath, path.extname(filePath))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `${stem || 'photo'}-${hashHex.slice(0, 6)}`;
}

function toHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Computes dominant color + 4-color palette via deterministic k-means on a 24x24 sample.
 */
async function extractPalette(rotatedSharp) {
  const { data } = await rotatedSharp
    .clone()
    .resize(24, 24, { fit: 'cover' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = [];
  for (let i = 0; i < data.length; i += 3) {
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }

  // Deterministic initial centroids spread across pixel array
  const k = 4;
  let centroids = [0, 0.33, 0.66, 0.95].map((ratio) => {
    const idx = Math.min(pixels.length - 1, Math.floor(pixels.length * ratio));
    return [...pixels[idx]];
  });

  let counts = [0, 0, 0, 0];
  for (let iter = 0; iter < 6; iter++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0]);
    counts = [0, 0, 0, 0];

    for (const [r, g, b] of pixels) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const [cr, cg, cb] = centroids[c];
        const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = c;
        }
      }
      sums[bestIdx][0] += r;
      sums[bestIdx][1] += g;
      sums[bestIdx][2] += b;
      counts[bestIdx] += 1;
    }

    centroids = centroids.map((prev, c) =>
      counts[c] > 0
        ? [sums[c][0] / counts[c], sums[c][1] / counts[c], sums[c][2] / counts[c]]
        : prev,
    );
  }

  const ranked = centroids
    .map((rgb, i) => ({ hex: toHex(rgb[0], rgb[1], rgb[2]), count: counts[i] }))
    .sort((a, b) => b.count - a.count);

  const unique = [];
  for (const item of ranked) {
    if (!unique.includes(item.hex)) unique.push(item.hex);
  }
  while (unique.length < 4) {
    unique.push(unique[unique.length - 1] ?? '#1B1030');
  }

  return {
    dominantColor: unique[0],
    palette: unique.slice(0, 4),
  };
}

/**
 * Computes a 64-bit difference hash (dHash) as a 16-character hex string.
 */
async function computeDHash(rotatedSharp) {
  const { data } = await rotatedSharp
    .clone()
    .grayscale()
    .resize(9, 8, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let bits = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const left = data[y * 9 + x];
      const right = data[y * 9 + x + 1];
      bits += left > right ? '1' : '0';
    }
  }

  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    hex += Number.parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

/**
 * Computes tiny WebP LQIP base64 data URI.
 */
async function computeLqip(rotatedSharp) {
  const buf = await rotatedSharp
    .clone()
    .resize(20, 20, { fit: 'inside' })
    .webp({ quality: 45 })
    .toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

function parseDateFromFilename(fileName) {
  const match = fileName.match(/(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])/);
  if (!match) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

async function extractDateTaken(rawBuffer, filePath) {
  try {
    const exif = await exifr.parse(rawBuffer, {
      pick: ['DateTimeOriginal', 'CreateDate', 'ModifyDate'],
    });
    const rawDate = exif?.DateTimeOriginal ?? exif?.CreateDate ?? exif?.ModifyDate;
    if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
      return rawDate.toISOString();
    }
  } catch {
    // Ignore malformed EXIF
  }
  const fromName = parseDateFromFilename(path.basename(filePath));
  if (fromName) return fromName;
  const stat = await fs.stat(filePath);
  return stat.mtime.toISOString().slice(0, 10);
}

async function decodeToSharpInput(rawBuffer, ext) {
  if (HEIC_EXTS.has(ext)) {
    const converted = await heicConvert({
      buffer: rawBuffer,
      format: 'PNG',
    });
    return Buffer.from(converted);
  }
  return rawBuffer;
}

async function generateFallbackPlaceholders() {
  const gradients = [
    { id: 'placeholder-starlight-1', colors: ['#0A0614', '#2A1B5C', '#F2C879'] },
    { id: 'placeholder-starlight-2', colors: ['#1B1030', '#3A184A', '#E8A0A8'] },
    { id: 'placeholder-starlight-3', colors: ['#060A18', '#1B2A5C', '#B9A6FF'] },
    { id: 'placeholder-starlight-4', colors: ['#120822', '#2E1642', '#FF5FA2'] },
  ];

  const generated = [];
  for (const item of gradients) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${item.colors[0]}"/>
          <stop offset="55%" stop-color="${item.colors[1]}"/>
          <stop offset="100%" stop-color="${item.colors[2]}"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="1500" fill="url(#g)"/>
    </svg>`;

    const baseSharp = sharp(Buffer.from(svg));
    const variants = [];
    for (const width of TARGET_WIDTHS) {
      if (width > 1200) continue;
      const outName = `${item.id}-${width}.webp`;
      const outPath = path.join(PUBLIC_PHOTOS_DIR, outName);
      const info = await baseSharp
        .clone()
        .resize(width, null, { withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(outPath);
      variants.push({
        width: info.width,
        height: info.height,
        src: `./photos/${outName}`,
      });
    }

    const lqip = await computeLqip(baseSharp);
    const dHash = await computeDHash(baseSharp);
    generated.push({
      id: item.id,
      sourceName: `${item.id}.svg`,
      width: 1200,
      height: 1500,
      aspectRatio: 0.8,
      dominantColor: item.colors[1],
      palette: item.colors.concat('#F6E3C5').slice(0, 4),
      lqip,
      dateTaken: '2026-12-07',
      dHash,
      variants,
    });
  }
  return generated;
}

async function appendMissingPhotosWarning() {
  if (!(await exists(TODO_PATH))) return;
  const current = await fs.readFile(TODO_PATH, 'utf8');
  if (current.includes('Missing Source Photos')) return;
  const note = `\n5. **Missing Source Photos (\`${SOURCE_PHOTOS_DIR}\`)**: No usable photos were found during \`npm run photos\`. Place your photos in \`${SOURCE_PHOTOS_DIR}\` and re-run \`npm run photos\` before production deployment.\n`;
  await fs.writeFile(TODO_PATH, current + note, 'utf8');
}

function hasFfmpeg() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function ingestOptionalMedia() {
  const audioTracks = [];
  const videoItems = [];

  await fs.mkdir(PUBLIC_AUDIO_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_VIDEOS_DIR, { recursive: true });

  const audioSources = [...(await walkFiles(SOURCE_MUSIC_DIR)), ...(await walkFiles(SOURCE_AUDIO_DIR))];
  for (const filePath of audioSources) {
    const ext = path.extname(filePath).toLowerCase();
    if (!SUPPORTED_AUDIO_EXTS.has(ext)) continue;
    const buf = await fs.readFile(filePath);
    const id = sanitizeId(filePath, sha256(buf));
    const outName = `${id}${ext}`;
    await fs.writeFile(path.join(PUBLIC_AUDIO_DIR, outName), buf);
    audioTracks.push({
      id,
      title: path.basename(filePath, ext),
      src: `./audio/${outName}`,
      format: ext.slice(1),
    });
  }

  const videoSources = await walkFiles(SOURCE_VIDEOS_DIR);
  const ffmpegAvailable = videoSources.length > 0 && hasFfmpeg();
  for (const filePath of videoSources) {
    const ext = path.extname(filePath).toLowerCase();
    if (!SUPPORTED_VIDEO_EXTS.has(ext)) continue;
    const buf = await fs.readFile(filePath);
    const id = sanitizeId(filePath, sha256(buf));

    if (ffmpegAvailable) {
      const outName = `${id}.mp4`;
      const outPath = path.join(PUBLIC_VIDEOS_DIR, outName);
      if (!(await exists(outPath))) {
        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-i',
            filePath,
            '-c:v',
            'libx264',
            '-crf',
            '26',
            '-preset',
            'medium',
            '-movflags',
            '+faststart',
            '-c:a',
            'aac',
            '-b:a',
            '128k',
            '-map_metadata',
            '-1',
            outPath,
          ],
          { stdio: 'ignore' },
        );
      }
      videoItems.push({
        id,
        title: path.basename(filePath, ext),
        src: `./videos/${outName}`,
        mimeType: 'video/mp4',
      });
    } else {
      const outName = `${id}${ext}`;
      await fs.writeFile(path.join(PUBLIC_VIDEOS_DIR, outName), buf);
      videoItems.push({
        id,
        title: path.basename(filePath, ext),
        src: `./videos/${outName}`,
        mimeType: ext === '.webm' ? 'video/webm' : 'video/mp4',
      });
    }
  }

  return { audioTracks, videoItems };
}

async function loadCache() {
  if (!(await exists(CACHE_PATH))) {
    return { version: CACHE_VERSION, entries: {} };
  }
  try {
    const parsed = JSON.parse(await fs.readFile(CACHE_PATH, 'utf8'));
    if (parsed?.version === CACHE_VERSION && typeof parsed.entries === 'object') {
      return parsed;
    }
  } catch {
    // Rebuild cache cleanly
  }
  return { version: CACHE_VERSION, entries: {} };
}

async function main() {
  const startMs = Date.now();
  await fs.mkdir(PUBLIC_PHOTOS_DIR, { recursive: true });

  const cache = await loadCache();
  const nextEntries = {};
  const generatedPhotos = [];
  const skippedPhotos = [];
  const activeOutputFiles = new Set();

  const allFiles = await walkFiles(SOURCE_PHOTOS_DIR);
  const imageFiles = allFiles.filter((filePath) =>
    SUPPORTED_IMAGE_EXTS.has(path.extname(filePath).toLowerCase()),
  );

  if (imageFiles.length === 0) {
    console.warn(
      `\n[photos] WARNING: No source photos found in "${SOURCE_PHOTOS_DIR}". Generating dev-only gradient placeholders.\n`,
    );
    const placeholders = await generateFallbackPlaceholders();
    generatedPhotos.push(...placeholders);
    for (const p of placeholders) {
      for (const v of p.variants) activeOutputFiles.add(path.basename(v.src));
    }
    await appendMissingPhotosWarning();
  } else {
    let cacheHits = 0;
    let processedCount = 0;

    for (const filePath of imageFiles) {
      const fileName = path.basename(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const rawBuffer = await fs.readFile(filePath);
      const contentHash = sha256(rawBuffer);

      const cached = cache.entries[contentHash];
      if (cached) {
        if (cached.status === 'skipped') {
          skippedPhotos.push(cached.skipped);
          nextEntries[contentHash] = cached;
          cacheHits++;
          continue;
        }
        const allExist = await Promise.all(
          cached.photo.variants.map((v) =>
            exists(path.join(PUBLIC_PHOTOS_DIR, path.basename(v.src))),
          ),
        );
        if (allExist.every(Boolean)) {
          generatedPhotos.push(cached.photo);
          for (const v of cached.photo.variants) {
            activeOutputFiles.add(path.basename(v.src));
          }
          nextEntries[contentHash] = cached;
          cacheHits++;
          continue;
        }
      }

      if (SCREENSHOT_NAME_RE.test(fileName)) {
        const skipped = { fileName, reason: 'Filename matches screenshot/chat/meme pattern' };
        skippedPhotos.push(skipped);
        nextEntries[contentHash] = { status: 'skipped', skipped };
        continue;
      }

      let sharpInput;
      try {
        sharpInput = await decodeToSharpInput(rawBuffer, ext);
      } catch (err) {
        const skipped = {
          fileName,
          reason: `Decode failure (${err instanceof Error ? err.message : 'unknown'})`,
        };
        skippedPhotos.push(skipped);
        nextEntries[contentHash] = { status: 'skipped', skipped };
        continue;
      }

      // Rotate according to EXIF orientation, convert to sRGB, and strip all EXIF/GPS metadata
      const rotated = sharp(sharpInput, { failOn: 'none' }).rotate().toColorspace('srgb');
      const { data: normalizedBuf, info: meta } = await rotated
        .clone()
        .png()
        .toBuffer({ resolveWithObject: true });

      const width = meta.width;
      const height = meta.height;
      const shortSide = Math.min(width, height);
      const longSide = Math.max(width, height);

      if (shortSide < MIN_SHORT_SIDE) {
        const skipped = {
          fileName,
          reason: `Short side ${shortSide}px is below ${MIN_SHORT_SIDE}px minimum`,
        };
        skippedPhotos.push(skipped);
        nextEntries[contentHash] = { status: 'skipped', skipped };
        continue;
      }

      if (longSide / shortSide > 2.4) {
        const skipped = {
          fileName,
          reason: `Extreme aspect ratio (${width}x${height}), likely screenshot/panorama`,
        };
        skippedPhotos.push(skipped);
        nextEntries[contentHash] = { status: 'skipped', skipped };
        continue;
      }

      const id = sanitizeId(filePath, contentHash);
      const cleanSharp = sharp(normalizedBuf);
      const widthsToBuild = TARGET_WIDTHS.filter((w) => w <= width);
      if (widthsToBuild.length === 0) widthsToBuild.push(width);

      const variants = [];
      for (const targetWidth of widthsToBuild) {
        const outName = `${id}-${targetWidth}.webp`;
        const outPath = path.join(PUBLIC_PHOTOS_DIR, outName);
        const info = await cleanSharp
          .clone()
          .resize(targetWidth, null, { withoutEnlargement: true })
          .webp({ quality: 82, effort: 4 })
          .toFile(outPath);
        activeOutputFiles.add(outName);
        variants.push({
          width: info.width,
          height: info.height,
          src: `./photos/${outName}`,
        });
      }

      const [{ dominantColor, palette }, lqip, dHash, dateTaken] = await Promise.all([
        extractPalette(cleanSharp),
        computeLqip(cleanSharp),
        computeDHash(cleanSharp),
        extractDateTaken(rawBuffer, filePath),
      ]);

      const photoEntry = {
        id,
        sourceName: fileName,
        width,
        height,
        aspectRatio: Number((width / height).toFixed(4)),
        dominantColor,
        palette,
        lqip,
        dateTaken,
        dHash,
        variants,
      };

      generatedPhotos.push(photoEntry);
      nextEntries[contentHash] = { status: 'kept', photo: photoEntry };
      processedCount++;
    }

    console.log(
      `[photos] Scanned ${imageFiles.length} files (${processedCount} processed, ${cacheHits} cached, ${skippedPhotos.length} skipped).`,
    );
  }

  // Prune stale WebP files in public/photos/
  const existingPublicPhotos = await fs.readdir(PUBLIC_PHOTOS_DIR);
  for (const existingName of existingPublicPhotos) {
    if (!activeOutputFiles.has(existingName)) {
      await fs.unlink(path.join(PUBLIC_PHOTOS_DIR, existingName));
    }
  }

  await fs.writeFile(CACHE_PATH, JSON.stringify({ version: CACHE_VERSION, entries: nextEntries }, null, 2));

  const photosTs = `// AUTO-GENERATED by scripts/ingest-photos.mjs. Do not edit manually.

export interface GeneratedPhotoVariant {
  width: number;
  height: number;
  src: string;
}

export interface GeneratedPhoto {
  id: string;
  sourceName: string;
  width: number;
  height: number;
  aspectRatio: number;
  dominantColor: string;
  palette: readonly [string, string, string, string];
  lqip: string;
  dateTaken: string;
  dHash: string;
  variants: readonly GeneratedPhotoVariant[];
}

export interface SkippedPhoto {
  fileName: string;
  reason: string;
}

export const GENERATED_PHOTOS: readonly GeneratedPhoto[] = ${JSON.stringify(generatedPhotos, null, 2)};

export const SKIPPED_PHOTOS: readonly SkippedPhoto[] = ${JSON.stringify(skippedPhotos, null, 2)};
`;
  await fs.writeFile(GENERATED_PHOTOS_TS, photosTs, 'utf8');

  const { audioTracks, videoItems } = await ingestOptionalMedia();
  const mediaTs = `// AUTO-GENERATED by scripts/ingest-photos.mjs. Do not edit manually.

export interface GeneratedAudioTrack {
  id: string;
  title: string;
  src: string;
  format: string;
}

export interface GeneratedVideoItem {
  id: string;
  title: string;
  src: string;
  mimeType: string;
}

export const GENERATED_AUDIO: readonly GeneratedAudioTrack[] = ${JSON.stringify(audioTracks, null, 2)};

export const GENERATED_VIDEOS: readonly GeneratedVideoItem[] = ${JSON.stringify(videoItems, null, 2)};
`;
  await fs.writeFile(GENERATED_MEDIA_TS, mediaTs, 'utf8');

  console.log(
    `[photos] Done in ${((Date.now() - startMs) / 1000).toFixed(2)}s -> ${generatedPhotos.length} photos, ${audioTracks.length} audio tracks, ${videoItems.length} videos.`,
  );
}

main().catch((error) => {
  console.error('[photos] Ingest failed:', error);
  process.exitCode = 1;
});

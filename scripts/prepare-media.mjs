#!/usr/bin/env node
/**
 * Reproducible media pipeline for the portfolio.
 *
 * Reads original materials in place (never modifies or moves them) and writes
 * optimized derivatives to public/media/. Intermediate renders (PDF pages,
 * extracted frames, composed covers) go to .media-cache/, which is ignored.
 *
 * Usage:
 *   node scripts/prepare-media.mjs            # everything
 *   node scripts/prepare-media.mjs video      # video derivatives only (with the Nickleby tile and Merchandising page cuts)
 *   node scripts/prepare-media.mjs posters    # WebP copies of the JPEG-only video posters
 *   node scripts/prepare-media.mjs images     # frames, PDF excerpts, images, covers
 *   node scripts/prepare-media.mjs stage      # background set video + posters, film stills
 *   node scripts/prepare-media.mjs creative   # Art drawings (all 23), film stills
 *   node scripts/prepare-media.mjs covers     # 3:4 cover compositions (carousel, Work shelf, next project)
 *   node scripts/prepare-media.mjs covers cover-cafepress-uk   # one cover only
 *   node scripts/prepare-media.mjs social     # link-preview image only
 *   node scripts/prepare-media.mjs traction   # Jumpstart pitch traction excerpt only
 *   node scripts/prepare-media.mjs phones     # carousel phone PNGs (normalized), CafePress monitor, art video
 *   node scripts/prepare-media.mjs crops [page]  # focused evidence crops from scripts/crops/<page>.json
 *   node scripts/prepare-media.mjs tiles      # carousel tile artwork (final tiles/, 3:4 focal-point crops)
 *   node scripts/prepare-media.mjs objects    # carousel PNG objects (final png tiles/, trimmed, alpha kept)
 *   node scripts/prepare-media.mjs pdr        # PDR Control: walkthrough encodes, tile, posters, shelf object, stills
 *   node scripts/prepare-media.mjs ixl        # IXL Design Challenge: walkthrough encodes, tile, posters, shelf object
 *   node scripts/prepare-media.mjs pdr-stills # PDR Control: the case page's gallery stills only
 *
 * Removed on 2026-09-29 with the files they made (git history keeps both): the `previews` task (edited 1.5× previews
 * of the two product recordings), the `room` task (the brief v15 homepage room), the Spreadsheet Agent recording and
 * the 1600 Merchandising Dashboard encode, and the stills, crops and posters of the entries in
 * archive/media-registry-unplaced.ts.
 *
 * Requires: ffmpeg/ffprobe, poppler (pdftoppm, pdfimages), sharp, and
 * Playwright's Chromium (for the typographic cover and social image).
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync, copyFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OLD_ART = '/Users/harliekatz/Desktop/old portfolio copy/public/art'
const CACHE = join(ROOT, '.media-cache')
const OUT = join(ROOT, 'public', 'media')
const IMG = join(OUT, 'img')
const VID = join(OUT, 'video')

const src = (p) => join(ROOT, p)
const ensure = (d) => mkdirSync(d, { recursive: true })
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })
const report = []

/* ------------------------------------------------------------------ */
/* Video                                                                */
/* ------------------------------------------------------------------ */

const VIDEOS = [
  // Screen recording: 60fps timebase → 30fps, no audio stream, no cropping.
  // `trim` ends the recording before the macOS capture toolbar appears
  // (first visible at 56.45s). Only the 960 encode is used (the homepage's
  // Merchandising Dashboard tile, src/content/field.ts); the 1600 encode and
  // the Spreadsheet Agent recording were removed on 2026-09-29.
  { id: 'merch-console', src: 'PlanetArt/Merchandising Dashboard/Dashboard Video.mov', trim: 56.3, variants: [
    { suffix: '960', scale: '960:-2', crf: 24, fps: 30 },
  ], audio: false },
  // Aristocracy: 4000×3000 master (544MB). Preserve 4:3.
  { id: 'aristocracy', src: 'Shift Content/Aristocracy.mp4', variants: [
    { suffix: '1440', scale: '1440:1080', crf: 23, maxrate: '3000k' },
    { suffix: '960', scale: '960:720', crf: 24, maxrate: '1600k' },
  ], audio: true },
  { id: 'heck', src: 'Shift Content/Heck Video.mp4', variants: [
    { suffix: '1080', scale: '1920:1080', crf: 23, maxrate: '2600k' },
    { suffix: '720', scale: '1280:720', crf: 24, maxrate: '1500k' },
  ], audio: true },
]

function encodeVideo(v) {
  for (const variant of v.variants) {
    const out = join(VID, `${v.id}-${variant.suffix}.mp4`)
    if (existsSync(out) && !process.env.FORCE) { report.push(`skip ${out}`); continue }
    const vf = [`scale=${variant.scale}:flags=lanczos`]
    if (variant.fps) vf.push(`fps=${variant.fps}`)
    const args = ['-y', '-v', 'error', '-i', src(v.src), ...(v.trim ? ['-t', String(v.trim)] : []),
      '-map', '0:v:0', ...(v.audio ? ['-map', '0:a:0?'] : []),
      '-vf', vf.join(','),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', String(variant.crf),
      '-profile:v', 'high', '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
      ...(variant.maxrate ? ['-maxrate', variant.maxrate, '-bufsize', `${parseInt(variant.maxrate) * 2}k`] : []),
      ...(v.audio ? ['-c:a', 'aac', '-b:a', '128k', '-ac', '2'] : ['-an']),
      '-movflags', '+faststart', out]
    console.log(`encoding ${out}`)
    run('ffmpeg', args)
    report.push(`${out} ${(statSync(out).size / 1e6).toFixed(1)}MB`)
  }
}

function copyNickleby() {
  // Source is already H.264 Main/yuv420p, ~0.45 Mbps, moov-first. Re-encoding
  // would only lose quality, so remux losslessly with fast-start.
  const out = join(VID, 'nickleby-640.mp4')
  run('ffmpeg', ['-y', '-v', 'error', '-i', src('Shift Content/Nickleby Capital Video 1.mp4'),
    '-c', 'copy', '-movflags', '+faststart', out])
  report.push(`${out} ${(statSync(out).size / 1e6).toFixed(1)}MB (lossless remux)`)
}

/** Frames and length of a video's first stream, decoded (not from the header). */
function countFrames(file) {
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0',
    '-show_entries', 'stream=nb_read_frames:format=duration', '-of', 'json', file]).toString())
  return { frames: Number(probe.streams[0].nb_read_frames), duration: Number(probe.format.duration) }
}

/**
 * The Creative Production homepage tile (src/content/field.ts): the start of the Nickleby film, not the whole 1:40,
 * so the tile's first seconds no longer fetch footage a visitor rarely sees (Harlie's approval, 2026-09-29). Video only
 * (the muted tile never plays sound) and a stream copy of nickleby-640.mp4: the same frames, not re-encoded. It ends
 * at a scene cut: the last frame is the cricket shot's (35.6s; its subtitle sentence has finished), and the next frame,
 * the question card "What has changed in your business since Nickleby invested?", begins the next part. So the loop
 * back to the film's first frame is a cut between shots, not a jump in the middle of one (35.6s rather than the cut at
 * 34.47s, which falls mid-sentence). 1069 frames, 35.63s.
 *
 * `-t` counts decode timestamps in a stream copy, and the film has B-frames: 35.55 keeps every packet decoded before
 * the 35.7s frame, which is exactly frames 0 to 35.6s; 35.63 would add two frames of the next shot. The frame count is
 * checked, and the frames were checked against the film's first 1069 (framemd5, identical).
 */
function nicklebyTileCut() {
  const out = join(VID, 'nickleby-tile-cut-640.mp4')
  run('ffmpeg', ['-y', '-v', 'error', '-i', join(VID, 'nickleby-640.mp4'), '-map', '0:v:0', '-an', '-t', '35.55',
    '-c', 'copy', '-movflags', '+faststart', out])
  const { frames, duration } = countFrames(out)
  if (frames !== 1069) throw new Error(`${out}: ${frames} frames, expected 1069 (the scene cut at 35.63s)`)
  report.push(`${out} ${(statSync(out).size / 1e6).toFixed(2)}MB, ${frames} frames, ${duration.toFixed(2)}s (stream copy)`)
}

/**
 * The Merchandising Dashboard page's recording (src/pages/work/MerchandisingPlatform.tsx): the page only ever shows 0
 * to 21.6s of merch-console-scrub-1280.mp4 (its segments end at 21.5s, held; the reduced-motion stills end at 21.6s),
 * so it loads the first 26s alone, and Play dashboard demo opens the whole file (the stage's dialogSrc; 2026-09-29).
 * A stream copy, the same frames at the same times: the recording has a keyframe every 0.5s and no B-frames, so it
 * ends cleanly at 26s (624 frames at 24fps). 26s rather than 22s: about 4.5s of margin keeps the file's end (whose
 * `ended` replays the segment instead of holding it) out of reach of a late hold. merch-console-scrub-1280.mp4 itself
 * is not made by this script.
 */
function merchPageCut() {
  const out = join(VID, 'merch-console-scrub-page-1280.mp4')
  run('ffmpeg', ['-y', '-v', 'error', '-i', join(VID, 'merch-console-scrub-1280.mp4'), '-t', '26', '-c', 'copy',
    '-movflags', '+faststart', out])
  const { frames, duration } = countFrames(out)
  if (frames !== 624) throw new Error(`${out}: ${frames} frames, expected 624 (26s at 24fps)`)
  report.push(`${out} ${(statSync(out).size / 1e6).toFixed(2)}MB, ${frames} frames, ${duration.toFixed(2)}s (stream copy)`)
}

/* ------------------------------------------------------------------ */
/* Frames and PDF excerpts (into cache)                                 */
/* ------------------------------------------------------------------ */

const FRAMES = [
  // [cache name, source, seconds]
  ['merch-catalog', 'PlanetArt/Merchandising Dashboard/Dashboard Video.mov', 8.5],
  ['merch-overview', 'PlanetArt/Merchandising Dashboard/Dashboard Video.mov', 0.3],
  ['merch-vendors', 'PlanetArt/Merchandising Dashboard/Dashboard Video.mov', 28.7],
  ['merch-drawer', 'PlanetArt/Merchandising Dashboard/Dashboard Video.mov', 53.9],
  ['sheet-returned', 'Spreadsheet Agent/Spreadsheet Video.mov', 25.3],
  ['sheet-start', 'Spreadsheet Agent/Spreadsheet Video.mov', 1.5],
  ['sheet-plan', 'Spreadsheet Agent/Spreadsheet Video.mov', 20.5],
  // Sources of the Spreadsheet Agent case crops (scripts/crops/spreadsheet-agent.json).
  ['sheet-request-typed', 'Spreadsheet Agent/Spreadsheet Video.mov', 17.7],
  ['sheet-plan-review', 'Spreadsheet Agent/Spreadsheet Video.mov', 21.7],
  ['sheet-list-new', 'Spreadsheet Agent/Spreadsheet Video.mov', 34.0],
  ['merch-replenish', 'PlanetArt/Merchandising Dashboard/Dashboard Video.mov', 12.0],
  ['merch-promotions', 'PlanetArt/Merchandising Dashboard/Dashboard Video.mov', 36.5],
  ['aristocracy-poster', 'Shift Content/Aristocracy.mp4', 30.5],
  ['nickleby-poster', 'Shift Content/Nickleby Capital Video 1.mp4', 12.0],
  ['heck-poster', 'Shift Content/Heck Video.mp4', 30.0],
]

function extractFrames() {
  const dir = join(CACHE, 'frames')
  ensure(dir)
  for (const [name, file, t] of FRAMES) {
    const out = join(dir, `${name}.png`)
    run('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', src(file), '-frames:v', '1', out])
  }
}

function extractPdf() {
  const dir = join(CACHE, 'pdf')
  ensure(dir)
  const deck = src('PlanetArt/planetart presentation.pdf')
  // Slides 4 (competitors) and 5 (curated UK assortment) at 200dpi → 2000×1125.
  run('pdftoppm', ['-r', '200', '-f', '4', '-l', '5', '-png', deck, join(dir, 'slide')])
  // PDF pages 11 and 12 embed the original concept images at native resolution
  // (808×514 dashboard on page 11, 620×414 concept map on page 12).
  run('pdfimages', ['-f', '11', '-l', '12', '-png', deck, join(dir, 'embedded')])
}

/* ------------------------------------------------------------------ */
/* Image variants                                                       */
/* ------------------------------------------------------------------ */

/**
 * Writes `${id}-${w}.{avif,webp,jpg|png}` for each width not exceeding the
 * source width. `fallback` is 'jpg' for photos and screenshots, 'png' for
 * images that need transparency. `avif: false` leaves out the AVIF files
 * (video posters: a poster attribute takes one URL, WebP or JPEG).
 */
async function variants(id, input, widths, { fallback = 'jpg', quality = 'photo', avif = true } = {}) {
  const base = sharp(input, { failOn: 'none' }).rotate()
  const meta = await base.metadata()
  const srcW = meta.autoOrient?.width ?? meta.width
  const srcH = meta.autoOrient?.height ?? meta.height
  const used = [...new Set(widths.map((w) => Math.min(w, srcW)))]
  const q = quality === 'ui'
    ? { avif: { quality: 72, chromaSubsampling: '4:4:4' }, webp: { quality: 90, smartSubsample: true }, jpg: { quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true } }
    : { avif: { quality: 58 }, webp: { quality: 80 }, jpg: { quality: 82, mozjpeg: true } }
  for (const w of used) {
    const resized = () => sharp(input, { failOn: 'none' }).rotate().resize({ width: w, withoutEnlargement: true })
    if (avif) await resized().avif(q.avif).toFile(join(IMG, `${id}-${w}.avif`))
    await resized().webp(q.webp).toFile(join(IMG, `${id}-${w}.webp`))
    if (fallback === 'png') await resized().png({ compressionLevel: 9, palette: false }).toFile(join(IMG, `${id}-${w}.png`))
    else await resized().flatten({ background: '#11131b' }).jpeg(q.jpg).toFile(join(IMG, `${id}-${w}.jpg`))
  }
  report.push(`${id}: ${srcW}×${srcH} → ${used.join(', ')}`)
  return { width: srcW, height: srcH, widths: used }
}


/**
 * The supplied phone screenshots sit on an opaque white or pale-green matte.
 * Remove only the matte: flood-fill light pixels reachable from the image
 * border (the black phone bezel stops the fill), then soften the 1px edge.
 * Screen content inside the bezel is never touched.
 */
async function removeMatte(input, out) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const lum = (i) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
  const removed = new Uint8Array(w * h)
  const stack = []
  const seed = (x, y) => { const k = y * w + x; if (!removed[k] && lum(k * 4) > 120) { removed[k] = 1; stack.push(k) } }
  for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1) }
  for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y) }
  while (stack.length) {
    const k = stack.pop(); const x = k % w; const y = (k - x) / w
    if (x > 0) seed(x - 1, y); if (x < w - 1) seed(x + 1, y)
    if (y > 0) seed(x, y - 1); if (y < h - 1) seed(x, y + 1)
  }
  // Keep only the largest remaining component (the phone); drop stray specks
  // of the matte that the border fill could not reach (e.g. a dark corner).
  const label = new Int32Array(w * h).fill(-1)
  const sizes = []
  for (let start = 0; start < w * h; start++) {
    if (removed[start] || label[start] !== -1) continue
    const id = sizes.length
    let size = 0
    const q = [start]
    label[start] = id
    while (q.length) {
      const k = q.pop(); size++
      const x = k % w; const y = (k - x) / w
      const nb = [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, y > 0 ? k - w : -1, y < h - 1 ? k + w : -1]
      for (const n of nb) if (n >= 0 && !removed[n] && label[n] === -1) { label[n] = id; q.push(n) }
    }
    sizes.push(size)
  }
  const keep = sizes.indexOf(Math.max(...sizes))
  for (let k = 0; k < w * h; k++) if (!removed[k] && label[k] !== keep) removed[k] = 1
  for (let k = 0; k < w * h; k++) {
    const i = k * 4
    if (removed[k]) { data[i + 3] = 0; continue }
    const x = k % w; const y = (k - x) / w
    const edge = (x > 0 && removed[k - 1]) || (x < w - 1 && removed[k + 1]) || (y > 0 && removed[k - w]) || (y < h - 1 && removed[k + w])
    if (edge) { data[i + 3] = Math.round(255 * (1 - lum(i) / 255)); data[i] = data[i + 1] = data[i + 2] = 0 }
  }
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toFile(out)
  return out
}

async function cropTo(input, out, { left, top, width, height }) {
  await sharp(input).extract({ left, top, width, height }).png().toFile(out)
  return out
}

/* ------------------------------------------------------------------ */
/* Typographic compositions (Playwright)                                 */
/* ------------------------------------------------------------------ */

async function renderHtml(html, out, width, height) {
  const { chromium } = await import('@playwright/test')
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: out, type: 'png' })
  await browser.close()
  return out
}

// Compositions are rendered from about:blank, which cannot load file:// URLs,
// so fonts and images are inlined as data URIs.
const dataUrl = (p, type) => `data:${type};base64,${readFileSync(p).toString('base64')}`
const fontUrl = dataUrl(join(ROOT, 'public/fonts/InterVariable.woff2'), 'font/woff2')
const fileUrl = (p) => dataUrl(p, 'image/png')
const baseCss = `
@font-face { font-family: Inter; src: url('${fontUrl}') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 100%; height: 100%; }
body { background: #11131b; color: #f4f5fa; font-family: Inter, sans-serif; -webkit-font-smoothing: antialiased; overflow: hidden; }
`

function socialHtml() {
  return `<!doctype html><html><head><style>${baseCss}
body { background:
  radial-gradient(60% 80% at 78% 60%, rgba(82,103,255,.28) 0%, rgba(120,96,232,.12) 40%, rgba(9,10,15,0) 75%), #090a0f;
  padding: 88px 96px; display: flex; flex-direction: column; justify-content: flex-end; }
h1 { font-size: 104px; font-weight: 560; letter-spacing: -0.045em; line-height: 1; }
.kicker { margin-top: 28px; font-size: 24px; font-weight: 500; color: #b0b4c3; letter-spacing: 0.08em; text-transform: uppercase; }
p { margin-top: 18px; max-width: 900px; font-size: 38px; line-height: 1.25; color: #d9dbe4; letter-spacing: -0.015em; }
</style></head><body><h1>Harlie Katz</h1><div class="kicker">Portfolio</div><p>AI Product Development, Strategy, &amp;&nbsp;Prototyping</p></body></html>`
}

/**
 * The link-preview card: the homepage's own opening text (no other positioning line). Its line is the homepage's
 * subtitle, "AI Product Development, Strategy, & Prototyping" (2026-10-18; before that "AI Product Development & Creative
 * Strategy", 2026-10-12, "AI Product Strategy, Deployment & Implementation", and before 2026-09-28 "Selected work in applied AI, product development, and creative production.").
 */
async function social() {
  await renderHtml(socialHtml(), join(CACHE, 'social-preview.png'), 1200, 630)
  await sharp(join(CACHE, 'social-preview.png')).jpeg({ quality: 86, mozjpeg: true }).toFile(join(ROOT, 'public', 'social-preview.jpg'))
}

/**
 * Jumpstart Results evidence: an excerpt of the program pitch's Traction &
 * Validation slide (PDF page 10 at 200dpi, 4000×2250), limited to the title
 * and the line "150 sign-ups in 24 hours". Left out: the second bullet
 * ("Encouraging customer interviews", not verified), the Instagram profile
 * with other people's handles, and the reels with people's faces.
 */
async function jumpstartTraction() {
  const dir = join(CACHE, 'pdf')
  ensure(dir)
  run('pdftoppm', ['-r', '200', '-f', '10', '-l', '10', '-png', src('JumpStart Finance/jumpstart presentation.pdf.pdf'), join(dir, 'jumpstart')])
  const page = readdirSync(dir).find((n) => /^jumpstart-0*10\.png$/.test(n))
  const out = join(dir, 'jumpstart-traction.png')
  await sharp(join(dir, page)).extract({ left: 0, top: 1560, width: 2040, height: 492 }).toFile(out)
  return variants('jumpstart-traction', out, [600, 1000, 2040], { quality: 'ui' })
}

/* ------------------------------------------------------------------ */
/* Images task                                                          */
/* ------------------------------------------------------------------ */

async function images() {
  ensure(IMG)
  ensure(join(CACHE, 'covers'))
  extractFrames()
  extractPdf()
  const F = (n) => join(CACHE, 'frames', `${n}.png`)
  const dims = {}

  // Jumpstart phones without their opaque matte (see removeMatte).
  const phone = (n) => join(CACHE, 'covers', `proto-${n}.png`)
  for (const n of [1, 2, 3, 4]) await removeMatte(src(`JumpStart Finance/proto ${n}.png`), phone(n))

  // Carousel / shelf / next-project covers are the 3:4 compositions (task `covers`, covers3x4()).

  // PlanetArt evidence (planetart-uk, the whole storefront, is no longer made: 2026-09-29; the case page uses the
  // cp-storefront crop, scripts/crops/cafepress-uk.json)
  const pdf = (n) => join(CACHE, 'pdf', n)
  await cropTo(pdf('slide-04.png'), pdf('competitors-crop.png'), { left: 60, top: 60, width: 1880, height: 1000 })
  await cropTo(pdf('slide-05.png'), pdf('assortment-crop.png'), { left: 36, top: 60, width: 1952, height: 1040 })
  dims['planetart-competitors'] = await variants('planetart-competitors', pdf('competitors-crop.png'), [800, 1200, 1880], { quality: 'ui' })
  dims['planetart-assortment'] = await variants('planetart-assortment', pdf('assortment-crop.png'), [800, 1200, 1952], { quality: 'ui' })
  // planetart-concept-{dashboard,workflow,table} (the PDF's embedded images) are no longer generated (2026-09-29;
  // archive/media-registry-unplaced.ts).
  // The stills merch-catalog, merch-replenish, merch-ask, sheet-request, sheet-returned, sheet-list, sheet-plan, the
  // spreadsheet-agent-poster, valiance-messages and jumpstart-competitors are no longer made (2026-09-29: their entries
  // are in archive/media-registry-unplaced.ts). The frames of merch-catalog, merch-replenish, sheet-returned and
  // sheet-plan stay in FRAMES for covers3x4() and the crops.
  for (const n of ['merch-vendors', 'merch-drawer']) {
    dims[n] = await variants(n, F(n), [800, 1200, 1600], { quality: 'ui' })
  }
  // The Merchandising Dashboard poster (the page's and the homepage tile's <video poster>, src/content/field.ts):
  // JPEG and WebP only.
  dims['merch-console-poster'] = await variants('merch-console-poster', F('merch-overview'), [960, 1600], { quality: 'ui', avif: false })

  // Jumpstart (phone frames carry transparency → PNG fallback)
  for (const n of [1, 2, 3, 4]) {
    dims[`jumpstart-proto-${n}`] = await variants(`jumpstart-proto-${n}`, phone(n), [320, 640], { fallback: 'png', quality: 'ui' })
  }
  dims['jumpstart-business-model'] = await variants('jumpstart-business-model', src('JumpStart Finance/business model.png'), [800, 1200, 2016], { fallback: 'png', quality: 'ui' })
  dims['jumpstart-traction'] = await jumpstartTraction()

  // Shift: the film posters, only ever a <video poster> (FilmDialog; the Creative Production tile), at the one width
  // each is used at, JPEG and WebP only (src/content/media.ts; 2026-09-29).
  dims['aristocracy-poster'] = await variants('aristocracy-poster', F('aristocracy-poster'), [960], { avif: false })
  dims['nickleby-poster'] = await variants('nickleby-poster', F('nickleby-poster'), [1138], { avif: false })
  dims['heck-poster'] = await variants('heck-poster', F('heck-poster'), [1280], { avif: false })

  // About
  dims['headshot'] = await variants('headshot', src('personal assets/headshot copy.PNG'), [360, 640])
  dims['drawing-oldwoman'] = await variants('drawing-oldwoman', join(OLD_ART, 'oldwoman.JPG'), [480, 800, 1200])
  dims['drawing-oldman'] = await variants('drawing-oldman', join(OLD_ART, 'oldman.jpg'), [480, 800, 1200])
  dims['drawing-hands'] = await variants('drawing-hands', join(OLD_ART, 'hands.jpg'), [480, 800, 1179])

  // Social preview + résumé
  await social()
  ensure(join(ROOT, 'public', 'resume'))
  // The portfolio copy: the original without the phone number and the response-time claim (scripts/portfolio-resume.py).
  run('python3', [join(ROOT, 'scripts', 'portfolio-resume.py'), src('personal assets/Harlie Katz Resume PDF copy.pdf'), join(ROOT, 'public', 'resume', 'harlie-katz-resume.pdf')])

  writeFileSync(join(CACHE, 'dimensions.json'), JSON.stringify(dims, null, 2))
}


/* ------------------------------------------------------------------ */
/* Working Model stage (homepage atmosphere + moving fragments)          */
/* ------------------------------------------------------------------ */

const STAGE_SRC = 'inspiration/working-model-assets/background video.mp4'

/**
 * Background stage: a decorative 6s architectural loop (1112×834, 24fps).
 * Audio is stripped. Desktop keeps the full 4:3 frame (CSS covers it at
 * object-position 50% 55%); mobile gets a portrait crop so phones never
 * download the wide file. Posters are frame 0 of each, so the page never
 * flashes black before playback.
 */
async function workingModel() {
  ensure(VID); ensure(IMG); ensure(join(CACHE, 'frames'))
  const enc = (out, vf, crf) => {
    run('ffmpeg', ['-y', '-v', 'error', '-i', src(STAGE_SRC), '-an', '-vf', vf,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
      '-tune', 'grain', '-movflags', '+faststart', join(VID, out)])
    report.push(`${out} ${(statSync(join(VID, out)).size / 1e6).toFixed(2)}MB`)
  }
  // Mobile: 9:16 crop centred at 50% (the floor reflection stays in the lower third).
  enc('stage-desktop.mp4', 'scale=1112:834', 22)
  enc('stage-mobile.mp4', 'crop=470:834:(iw-470)/2:0', 22)
  const frame = (name, vf) => {
    const out = join(CACHE, 'frames', `${name}.png`)
    run('ffmpeg', ['-y', '-v', 'error', '-i', src(STAGE_SRC), '-frames:v', '1', '-vf', vf, out])
    return out
  }
  await variants('stage-poster-desktop', frame('stage-poster-desktop', 'scale=1112:834'), [1112], { quality: 'photo' })
  await variants('stage-poster-mobile', frame('stage-poster-mobile', 'crop=470:834:(iw-470)/2:0'), [470], { quality: 'photo' })

  // Film-strip stills (real frames from the three published films).
  const STILLS = [
    ['film-aristocracy-a', 'Shift Content/Aristocracy.mp4', 10, 'crop=4000:2250:0:150'],
    ['film-aristocracy-b', 'Shift Content/Aristocracy.mp4', 55, 'crop=4000:2250:0:150'],
    ['film-nickleby-a', 'Shift Content/Nickleby Capital Video 1.mp4', 25, 'null'],
    // A wide interview frame (not B-roll: individual camera credits are not documented).
    ['film-nickleby-b', 'Shift Content/Nickleby Capital Video 1.mp4', 50, 'null'],
    ['film-heck-a', 'Shift Content/Heck Video.mp4', 10, 'null'],
    ['film-heck-b', 'Shift Content/Heck Video.mp4', 20, 'null'],
  ]
  for (const [name, file, t, vf] of STILLS) {
    const out = join(CACHE, 'frames', `${name}.png`)
    run('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', src(file), '-frames:v', '1', '-vf', vf, out])
    await variants(name, out, [320, 640])
  }
  // sheet-interpreting ("Interpreting request", 18.9s of the Spreadsheet Agent recording) is no longer made
  // (2026-09-29; archive/media-registry-unplaced.ts).
}

/* ------------------------------------------------------------------ */
/* Creative work: Art and Film pages (from Harlie's previous portfolio)  */
/* ------------------------------------------------------------------ */

/* Every drawing in the previous portfolio's public/art folder (23 files); the Art archive shows them all in Harlie's own series. */
const ART = ['oldwoman.JPG', 'oldman.jpg', 'oldman2.JPG', 'eye.jpg', 'hands.jpg', 'baby.jpg', 'close.jpg', 'nyu.jpg', 'turn.jpg', 'two.jpg', 'long.jpg', 'drip.jpg', 'line.jpg', 'tree.jpg',
  'bite.jpg', 'blur.jpg', 'body.jpg', 'draw.jpg', 'man.jpg', 'scribble.jpg', 'sex.jpg', 'smoke.jpg', 'square.jpg']
const FILM_STILLS = [
  ['film-artistic-end', 'art.jpg'], ['film-before-i-wilt', 'wilt.jpg'], ['film-alex', 'shana.png'], ['film-my-world', 'world.png'],
  ['film-velvet', 'blood.png'], ['film-first-edition', 'peter.png'], ['film-relay', 'hope.png'],
]
const OLD_PUBLIC = '/Users/harliekatz/Desktop/old portfolio copy/public'

async function creative() {
  ensure(IMG)
  for (const f of ART) {
    const id = 'drawing-' + f.replace(/\.(jpe?g|JPG)$/, '').toLowerCase()
    await variants(id, join(OLD_ART, f), [480, 800, 1200])
  }
  for (const [id, f] of FILM_STILLS) await variants(id, join(OLD_PUBLIC, f), [640, 1280, 1920])
}

/* ------------------------------------------------------------------ */
/* 3:4 cover compositions (carousel tiles, Work shelf thumbnails,        */
/* next-project links). Real evidence only, each screenshot CONTAINED    */
/* (never cropped into an unreadable strip); a second, magnified crop of */
/* the same evidence fills the portrait. Ambient light: violet, green    */
/* for Jumpstart, warm for client films. Masters 1200x1600.              */
/* ------------------------------------------------------------------ */

const COVER_3x4 = [240, 480, 720, 960, 1200]

/** A dark room with one soft pool of ambient light behind the evidence. */
const room = (tint) => `
body { position: relative; width: 1200px; height: 1600px; overflow: hidden; background:
  radial-gradient(70% 42% at 50% 34%, ${tint} 0%, rgba(11,12,18,0) 72%),
  radial-gradient(90% 60% at 50% 100%, rgba(255,255,255,.035) 0%, rgba(11,12,18,0) 60%),
  #0b0c12; }
.pane { position: absolute; border-radius: 18px; overflow: hidden; background: #fff;
  box-shadow: 0 0 0 1.5px rgba(255,255,255,.10), 0 40px 80px -30px rgba(0,0,0,.85), 0 12px 30px -12px rgba(0,0,0,.6); }
.pane img { display: block; width: 100%; height: 100%; object-fit: cover; }
.crop { position: absolute; border-radius: 18px; overflow: hidden;
  box-shadow: 0 0 0 1.5px rgba(255,255,255,.10), 0 40px 80px -30px rgba(0,0,0,.85); }
.crop img { position: absolute; display: block; max-width: none; }
.tag { position: absolute; left: 60px; top: 58px; padding: 10px 18px; border-radius: 999px; background: rgba(11,12,18,.72);
  box-shadow: inset 0 0 0 1.5px rgba(238,234,226,.28); color: #eeeae2; font: 500 26px/1 Inter, sans-serif; letter-spacing: .01em; }
`

/**
 * One magnified region of a source image, shown in a box of the given size.
 * `region` is in source pixels; the region is scaled to fill the box width.
 */
const cropBox = (file, sw, sh, region, box) => {
  const k = box.w / region.w
  return `<div class="crop" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${Math.round(region.h * k)}px">
    <img src="${fileUrl(file)}" style="width:${Math.round(sw * k)}px;height:${Math.round(sh * k)}px;left:${Math.round(-region.x * k)}px;top:${Math.round(-region.y * k)}px"></div>`
}

const pane = (file, box) => `<div class="pane" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px"><img src="${fileUrl(file)}"></div>`

const doc = (tint, body) => `<!doctype html><html><head><style>${baseCss}${room(tint)}</style></head><body>${body}</body></html>`

/** `covers <id>` renders one cover only (e.g. `covers cover-cafepress-uk`). */
const only = (id) => !process.argv[3] || process.argv[3] === id

async function covers3x4() {
  ensure(IMG); ensure(join(CACHE, 'covers'))
  const F = (n) => join(CACHE, 'frames', `${n}.png`)
  const out = (id) => join(CACHE, 'covers', `${id}.png`)
  const violet = 'rgba(150,120,235,.30)'
  const uk = src('PlanetArt/cafepress uk/uk web.png')
  const msgs = src('Valiance Capital/messages.png')
  for (const n of ['merch-catalog', 'merch-replenish', 'sheet-returned', 'sheet-plan']) {
    if (!existsSync(F(n))) throw new Error(`missing frame ${n}; run the images task first`)
  }

  // CafePress UK: the whole storefront prototype, then the research behind it (the
  // Competitor Findings slide: title, competitors reviewed, key patterns observed;
  // the logo row at the bottom right is left out). The pair is centred vertically.
  const findings = join(CACHE, 'pdf', 'competitors-crop.png')
  if (!existsSync(findings)) throw new Error('missing competitors-crop.png; run the images task first')
  if (only('cover-cafepress-uk')) await renderHtml(doc(violet,
    pane(uk, { x: 60, y: 236, w: 1080, h: 608 }) +
    cropBox(findings, 1880, 1000, { x: 30, y: 24, w: 1740, h: 750 }, { x: 60, y: 898, w: 1080 })), out('cover-cafepress-uk'), 1200, 1600)

  // Merchandising Platform: the synthetic catalog, then the product drawer with its replenishment calculation.
  if (only('cover-merchandising-platform')) await renderHtml(doc(violet,
    pane(F('merch-catalog'), { x: 60, y: 150, w: 1080, h: 546 }) +
    cropBox(F('merch-replenish'), 2940, 1486, { x: 1896, y: 0, w: 1044, h: 800 }, { x: 60, y: 750, w: 1080 })), out('cover-merchandising-platform'), 1200, 1600)

  // Spreadsheet Agent: the returned sheet, then the build plan shown for review before the sheet is created.
  if (only('cover-spreadsheet-agent')) await renderHtml(doc('rgba(150,170,235,.26)',
    pane(F('sheet-returned'), { x: 60, y: 150, w: 1080, h: 546 }) +
    cropBox(F('sheet-plan'), 2940, 1486, { x: 2168, y: 240, w: 772, h: 990 }, { x: 290, y: 746, w: 620 })), out('cover-spreadsheet-agent'), 1200, 1600)

  // AI Leasing Agent: the illustrative (synthetic) conversation, labelled on the cover itself, then its message thread.
  if (only('cover-ai-leasing-agent')) await renderHtml(doc(violet,
    '<p class="tag">Illustrative conversation, invented data</p>' +
    pane(msgs, { x: 60, y: 150, w: 1080, h: 608 }) +
    cropBox(msgs, 1672, 941, { x: 268, y: 210, w: 872, h: 620 }, { x: 60, y: 808, w: 1080 })), out('cover-ai-leasing-agent'), 1200, 1600)

  // Jumpstart Finance: three prototype phones together (overview only), green ambient.
  const phone = (n) => join(CACHE, 'covers', `proto-${n}.png`)
  if (only('cover-jumpstart-finance')) await renderHtml(`<!doctype html><html><head><style>${baseCss}${room('rgba(92,201,138,.24)')}
.ph { position: absolute; height: auto; filter: drop-shadow(0 34px 44px rgba(0,0,0,.55)); }
</style></head><body>
<img class="ph" src="${fileUrl(phone(3))}" style="left:40px;top:430px;width:460px">
<img class="ph" src="${fileUrl(phone(2))}" style="right:40px;top:430px;width:452px">
<img class="ph" src="${fileUrl(phone(1))}" style="left:50%;transform:translateX(-50%);top:262px;width:560px">
</body></html>`, out('cover-jumpstart-finance'), 1200, 1600)

  // Client Work: one real frame from each of the three agency films, warm ambient.
  const still = (file, box) => `<div class="pane" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${Math.round(box.w * 9 / 16)}px;background:#000"><img src="${fileUrl(file)}"></div>`
  if (only('cover-client-work')) await renderHtml(doc('rgba(233,176,103,.22)',
    still(F('nickleby-poster'), { x: 60, y: 70, w: 1000 }) +
    still(join(CACHE, 'frames', 'film-aristocracy-b.png'), { x: 140, y: 540, w: 1000 }) +
    still(join(CACHE, 'frames', 'film-heck-a.png'), { x: 60, y: 1010, w: 1000 })), out('cover-client-work'), 1200, 1600)

  const dimsFile = join(CACHE, 'covers-3x4.json')
  const dims = existsSync(dimsFile) ? JSON.parse(readFileSync(dimsFile, 'utf8')) : {}
  for (const id of ['cover-cafepress-uk', 'cover-merchandising-platform', 'cover-spreadsheet-agent', 'cover-ai-leasing-agent', 'cover-jumpstart-finance', 'cover-client-work']) {
    if (!only(id)) continue
    dims[id] = await variants(id, out(id), COVER_3x4, { quality: id === 'cover-client-work' ? 'photo' : 'ui' })
  }
  writeFileSync(join(CACHE, 'covers-3x4.json'), JSON.stringify(dims, null, 2))
}

/* ------------------------------------------------------------------ */
/* Phone mockups (homepage carousel) and presentation mockups           */
/* ------------------------------------------------------------------ */

/**
 * The supplied transparent phone PNGs (png assets/final png tiles/) use
 * different canvases and margins, so the same CSS height would draw
 * phones of different apparent sizes. Each phone body is measured from
 * its opaque pixels (alpha ≥ 250, which excludes the soft baked halo),
 * scaled so every body is PHONE_BODY_H tall, and centred on one shared
 * transparent canvas. Artwork is never cropped, stretched, or recoloured;
 * the baked halo is kept as supplied.
 */
const PHONES = [
  { id: 'phone-cafepress-uk', src: 'png assets/final png tiles/uk.png' },
  { id: 'phone-merchandising-platform', src: 'png assets/final png tiles/merch dash.png' },
  { id: 'phone-spreadsheet-agent', src: 'png assets/final png tiles/spreadsheet.png' },
  { id: 'phone-ai-leasing-agent', src: 'png assets/final png tiles/valiance.png' },
  { id: 'phone-jumpstart-finance', src: 'png assets/final png tiles/jumpstart.png' },
  { id: 'phone-client-work', src: 'png assets/final png tiles/shift.png' },
  // Supplied redraws of the 2024 Jumpstart prototype screens (presentation only; the case uses the original screens as evidence).
  { id: 'jumpstart-mockup-home', src: 'png assets/jumpstart home.png' },
  { id: 'jumpstart-mockup-lessons', src: 'png assets/jumpstart lessons.png' },
  { id: 'jumpstart-mockup-path', src: 'png assets/jumpstart path.png' },
  { id: 'jumpstart-mockup-community', src: 'png assets/jumpstart chat.png' },
]
const PHONE_BODY_H = 1600
const PHONE_PAD = 72
const PHONE_CANVAS = { width: 944, height: PHONE_BODY_H + PHONE_PAD * 2 }
const PHONE_WIDTHS = [264, 396, 528, 792]

async function alphaBox(input, threshold) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] >= threshold) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
  }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, canvasW: info.width, canvasH: info.height }
}

async function phones() {
  ensure(join(CACHE, 'phones'))
  const dims = {}
  for (const ph of PHONES) {
    if (!only(ph.id)) continue
    const input = src(ph.src)
    const body = await alphaBox(input, 250)
    const k = PHONE_BODY_H / body.height
    const scaledW = Math.round(body.canvasW * k)
    const scaledH = Math.round(body.canvasH * k)
    const scaled = await sharp(input).ensureAlpha().resize({ width: scaledW, height: scaledH, kernel: 'lanczos3' }).png().toBuffer()
    // Place the scaled canvas so the body is centred horizontally and starts PHONE_PAD from the top.
    const bodyLeft = Math.round(body.left * k)
    const bodyTop = Math.round(body.top * k)
    const bodyW = Math.round(body.width * k)
    const offX = Math.round((PHONE_CANVAS.width - bodyW) / 2) - bodyLeft
    const offY = PHONE_PAD - bodyTop
    // Crop the scaled canvas to what falls inside the shared canvas (only transparent margin is lost).
    const cl = Math.max(0, -offX), ct = Math.max(0, -offY)
    const cw = Math.min(scaledW - cl, PHONE_CANVAS.width - Math.max(0, offX))
    const ch = Math.min(scaledH - ct, PHONE_CANVAS.height - Math.max(0, offY))
    const piece = await sharp(scaled).extract({ left: cl, top: ct, width: cw, height: ch }).png().toBuffer()
    const master = join(CACHE, 'phones', `${ph.id}.png`)
    await sharp({ create: { width: PHONE_CANVAS.width, height: PHONE_CANVAS.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: piece, left: Math.max(0, offX), top: Math.max(0, offY) }])
      .png()
      .toFile(master)
    const check = await alphaBox(master, 250)
    report.push(`${ph.id}: body ${body.width}×${body.height} in ${body.canvasW}×${body.canvasH} → body ${check.width}×${check.height} at (${check.left},${check.top})`)
    dims[ph.id] = { ...(await variants(ph.id, master, PHONE_WIDTHS, { fallback: 'png', quality: 'ui' })), body: { x: check.left, y: check.top, w: check.width, h: check.height } }
  }
  if (only('cafepress-monitor')) {
    // A desktop monitor presenting the actual storefront prototype (PlanetArt/cafepress uk/uk web.png). Trimmed to its visible pixels.
    const input = src('png assets/uk website.png')
    const b = await alphaBox(input, 8)
    const pad = 12
    const trimmed = join(CACHE, 'phones', 'cafepress-monitor.png')
    await sharp(input).extract({ left: Math.max(0, b.left - pad), top: Math.max(0, b.top - pad), width: Math.min(b.canvasW, b.width + pad * 2), height: Math.min(b.canvasH, b.height + pad * 2) }).png().toFile(trimmed)
    dims['cafepress-monitor'] = await variants('cafepress-monitor', trimmed, [720, 1080, 1400], { fallback: 'png', quality: 'ui' })
  }
  if (only('art-portfolio')) {
    // The original creative portfolio's art video, re-encoded without audio for the About preview.
    const out = join(VID, 'art-portfolio-960.mp4')
    run('ffmpeg', ['-y', '-v', 'error', '-i', join(OLD_PUBLIC, 'art-tile.mp4'), '-map', '0:v:0', '-vf', 'scale=960:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25',
      '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', out])
    report.push(`${out} ${(statSync(out).size / 1e6).toFixed(1)}MB`)
    dims['art-portfolio-poster'] = await variants('art-portfolio-poster', join(OLD_PUBLIC, 'posters', 'art-tile.jpg'), [640, 960])
  }
  writeFileSync(join(CACHE, 'phones.json'), JSON.stringify(dims, null, 2))
}

/* ------------------------------------------------------------------ */
/* Focused crops (case-study walkthroughs)                              */
/* ------------------------------------------------------------------ */

/**
 * Real crops of full-resolution evidence, so a focused view of one
 * interface detail is sharp instead of a magnified, downscaled screenshot.
 * One JSON file per page in scripts/crops/<page>.json:
 *   [{ "id": "sheet-plan-crop", "source": ".media-cache/frames/sheet-plan.png",
 *      "rect": { "x": 1500, "y": 90, "width": 1440, "height": 900 },
 *      "widths": [640, 960, 1280], "fallback": "jpg" }]
 * `rect` is in source pixels. Widths larger than the crop are dropped (no
 * upscaling). Register every id in src/content/crops/<page>.ts with the
 * printed dimensions. Usage: node scripts/prepare-media.mjs crops [page]
 */
async function crops() {
  const dir = join(ROOT, 'scripts', 'crops')
  const files = readdirSync(dir).filter((f) => f.endsWith('.json') && (!process.argv[3] || f === `${process.argv[3]}.json`))
  ensure(join(CACHE, 'crops'))
  for (const file of files) {
    const list = JSON.parse(readFileSync(join(dir, file), 'utf8'))
    const dims = {}
    for (const c of list) {
      const source = src(c.source)
      if (!existsSync(source)) throw new Error(`${file}: missing source ${c.source}`)
      const meta = await sharp(source).metadata()
      const r = c.rect
      if (r.x < 0 || r.y < 0 || r.x + r.width > meta.width || r.y + r.height > meta.height) {
        throw new Error(`${file}: ${c.id} rect ${JSON.stringify(r)} outside ${meta.width}×${meta.height}`)
      }
      const out = join(CACHE, 'crops', `${c.id}.png`)
      await sharp(source).extract({ left: r.x, top: r.y, width: r.width, height: r.height }).png().toFile(out)
      const widths = (c.widths ?? [640, 960, 1280]).filter((w) => w <= r.width)
      if (widths.length === 0 || widths[widths.length - 1] < Math.min(r.width, 1600)) widths.push(Math.min(r.width, 1600))
      dims[c.id] = await variants(c.id, out, [...new Set(widths)].sort((a, b) => a - b), { fallback: c.fallback ?? 'jpg', quality: c.quality ?? 'ui' })
    }
    writeFileSync(join(CACHE, 'crops', file), JSON.stringify(dims, null, 2))
    console.log(`${file}\n${JSON.stringify(dims)}`)
  }
}

/* ------------------------------------------------------------------ */
/* Carousel tile artwork                                                */
/* ------------------------------------------------------------------ */

/**
 * One supplied image per project (final tiles/, matched by content), plus
 * the headshot for the About Me tile, cut to
 * the carousel's upright 3:4 tile. The crop keeps the full width of the
 * narrower sources and only trims height (or width, for sources wider than
 * 3:4) around a per-image focal point, so no important content is lost and
 * nothing is stretched. Originals are never modified.
 */
const TILES = [
  { id: 'tile-cafepress-uk', src: 'final tiles/cp uk.png', focusY: 0.47 },
  { id: 'tile-merchandising-platform', src: 'final tiles/merch.png', focusY: 0.5 },
  { id: 'tile-spreadsheet-agent', src: 'final tiles/speadsheet.png', focusY: 0.5 },
  { id: 'tile-ai-leasing-agent', src: 'final tiles/valiance.png', focusY: 0.5 },
  { id: 'tile-jumpstart-finance', src: 'final tiles/jump.png', focusY: 0.45 },
  { id: 'tile-client-work', src: 'final tiles/shift.png', focusY: 0.55 },
  // The About Me tile: the existing headshot at full height, centred on the face (x ≈ 315 of 644).
  { id: 'tile-about', src: 'personal assets/headshot copy.PNG', focusX: 0.49 },
]
const TILE_RATIO = 3 / 4
const TILE_WIDTHS = [320, 480, 640, 960]

async function tiles() {
  ensure(join(CACHE, 'tiles'))
  const dims = {}
  for (const t of TILES) {
    if (!only(t.id)) continue
    const input = src(t.src)
    const { width: w, height: h } = await sharp(input).metadata()
    let rect
    if (w / h > TILE_RATIO) {
      const cw = Math.round(h * TILE_RATIO)
      const left = Math.round(Math.min(Math.max((t.focusX ?? 0.5) * w - cw / 2, 0), w - cw))
      rect = { left, top: 0, width: cw, height: h }
    } else {
      const ch = Math.round(w / TILE_RATIO)
      const top = Math.round(Math.min(Math.max((t.focusY ?? 0.5) * h - ch / 2, 0), h - ch))
      rect = { left: 0, top, width: w, height: ch }
    }
    const out = join(CACHE, 'tiles', `${t.id}.png`)
    await sharp(input).extract(rect).png().toFile(out)
    report.push(`${t.id}: ${w}×${h} crop ${JSON.stringify(rect)}`)
    dims[t.id] = { ...(await variants(t.id, out, TILE_WIDTHS, { quality: 'photo' })), crop: rect }
  }
  writeFileSync(join(CACHE, 'tiles.json'), JSON.stringify(dims, null, 2))
}

/* ------------------------------------------------------------------ */
/* Carousel objects (transparent PNG covers)                            */
/* ------------------------------------------------------------------ */

/**
 * The supplied transparent PNG objects (final png tiles/, matched by
 * content): six project covers (monitor, mug, laptop, tablet, camera,
 * phone) with their titles embedded in the artwork. The seventh, the
 * headshot cut-out (obj-about), is no longer made (2026-09-29).
 * Each is trimmed to its visible pixels (alpha ≥ 8) plus a small transparent
 * margin, so CSS sizes describe the object rather than empty canvas, then
 * exported as AVIF/WebP/PNG with alpha. Never cropped into the artwork,
 * never stretched, never recoloured. Originals are not modified.
 */
const OBJECTS = [
  { id: 'obj-merchandising-platform', src: 'final png tiles/merch dash.png' },
  { id: 'obj-cafepress-uk', src: 'final png tiles/cafepress uk.png' },
  { id: 'obj-spreadsheet-agent', src: 'final png tiles/spreadsheet agent.png' },
  { id: 'obj-ai-leasing-agent', src: 'final png tiles/ai leasing.png' },
  { id: 'obj-creative-production', src: 'final png tiles/creative production.png' },
  { id: 'obj-jumpstart-finance', src: 'final png tiles/jumpstart.png' },
]
const OBJECT_PAD = 16
const OBJECT_WIDTHS = [160, 240, 360, 480, 720, 960]

async function objects() {
  ensure(join(CACHE, 'objects'))
  const dims = {}
  for (const o of OBJECTS) {
    if (!only(o.id)) continue
    const input = src(o.src)
    const b = await alphaBox(input, 8)
    const left = Math.max(0, b.left - OBJECT_PAD)
    const top = Math.max(0, b.top - OBJECT_PAD)
    const right = Math.min(b.canvasW, b.left + b.width + OBJECT_PAD)
    const bottom = Math.min(b.canvasH, b.top + b.height + OBJECT_PAD)
    const trimmed = join(CACHE, 'objects', `${o.id}.png`)
    await sharp(input).extract({ left, top, width: right - left, height: bottom - top }).png().toFile(trimmed)
    report.push(`${o.id}: ${b.canvasW}×${b.canvasH} → trimmed ${right - left}×${bottom - top}`)
    dims[o.id] = await variants(o.id, trimmed, OBJECT_WIDTHS, { fallback: 'png', quality: 'ui' })
  }
  writeFileSync(join(CACHE, 'objects.json'), JSON.stringify(dims, null, 2))
}

/* ------------------------------------------------------------------ */
/* WebP video posters                                                   */
/* ------------------------------------------------------------------ */

/**
 * WebP copies of the video posters that exist only as JPEG (frames of their videos, made outside this script), for the
 * <video poster> attributes that name them (src/content/field.ts, src/content/pages/client-work.tsx,
 * src/pages/work/SpreadsheetAgent.tsx). A poster attribute takes one URL, with no fallback, so WebP rather than AVIF:
 * every browser the build targets decodes it, except Safari on macOS 10.15, which shows no poster until the first
 * frame. The same pixels re-encoded from the JPEG: quality 82 with sharp YUV conversion (smartSubsample) keeps each
 * at SSIM 0.9876 to 0.9935 of its JPEG (ffmpeg's ssim on the decoded pixels; luma alone at least 0.986), at 35 to 48%
 * fewer bytes (2026-09-29). Posters with a frame in this pipeline get their WebP from variants().
 */
const POSTERS_WEBP = [
  'about-tile-poster-960', 'spreadsheet-tile-poster-960', 'cafepress-tile-poster-960', 'sa-demo-poster-1440',
  'nickleby-loop-poster', 'aristocracy-loop-poster', 'heck-loop-poster',
]

async function postersWebp() {
  for (const n of POSTERS_WEBP) {
    const out = join(IMG, `${n}.webp`)
    await sharp(join(IMG, `${n}.jpg`)).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(out)
    report.push(`${out} ${statSync(out).size} bytes`)
  }
}


/* ------------------------------------------------------------------ */
/* PDR Control                                                          */
/* ------------------------------------------------------------------ */

/**
 * PDR Control (task `pdr`). The source is Harlie's screen recording of the finished prototype (Nov 3, 2026), the one
 * embedded in the final presentation deck, made public on 2026-11-04 with Harlie's approval: the opening shows the
 * prototype's vehicle as recorded (Harlie's choice), the vehicle picker's photos are blurred, and from 23.6s the door
 * lettering, the inset pictures and the vehicle thumbnails are masked. `PDR Control/pdr-walkthrough-master.mp4`,
 * 2936×1598, 30 fps, 209.8s, no audio (masking: PDR Control/keynote-recording/, git-ignored).
 * - pdr-recording-1440: the case page's stage (the recording plays each step's part).
 * - pdr-recording-1920: the larger view (dialogSrc), fetched only when it opens.
 * - pdr-tile-car-960: the homepage tile, the beginning on the car (0 to 11s: choosing the vehicle, the R1S turning, the door chosen).
 * - pdr-recording-poster-1440 and pdr-tile-car-poster-960: the car at 5s.
 * - obj-pdr-control: the same frame as an object for the Work shelf and next-project thumbnail, rounded corners on a
 *   transparent canvas (a real screen, not cover artwork).
 */
/**
 * PDR Control stills (task `pdr-stills`): the case page's gallery while the walkthrough is withheld (2026-11-04). Clean
 * 2× captures of the live prototype (pdr-control.netlify.app, 1440×900 at deviceScaleFactor 2, the project's
 * qa-redesign walkthrough, no cursor), chosen from views where no vehicle body shows: the public build's stand-in
 * vehicles are placeholders until licensed models are in. Sources in `PDR Control/stills/`.
 */
const PDR_STILLS = ['diagnosis', 'cross-section', 'eligibility', 'tool-choice', 'bridge-setup', 'telemetry', 'verification']
async function pdrStills() {
  for (const name of PDR_STILLS) await variants(`pdr-${name}`, src(`PDR Control/stills/${name}.png`), [640, 960, 1280, 1920, 2880], { quality: 'ui' })
}

const PDR = 'PDR Control/pdr-walkthrough-master.mp4'
async function pdr() {
  const master = src(PDR)
  const enc = (out, scale, crf, extra = []) => {
    const file = join(VID, out)
    run('ffmpeg', ['-y', '-v', 'error', ...extra, '-i', master, '-map', '0:v:0', '-vf', `scale=${scale}:flags=lanczos,fps=30`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-g', '60', '-an', '-movflags', '+faststart', file])
    report.push(`${file} ${statSync(file).size} bytes`)
  }
  enc('pdr-recording-1440.mp4', '1440:-2', 24)
  enc('pdr-recording-1920.mp4', '1920:-2', 22)
  // The tile: a cut that starts on a keyframe and loops cleanly.
  run('ffmpeg', ['-y', '-v', 'error', '-ss', '0', '-t', '11', '-i', master, '-map', '0:v:0', '-vf', 'scale=960:-2:flags=lanczos,fps=30',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', join(VID, 'pdr-tile-car-960.mp4')])
  report.push(`${join(VID, 'pdr-tile-car-960.mp4')} ${statSync(join(VID, 'pdr-tile-car-960.mp4')).size} bytes`)
  const frame = join(CACHE, 'pdr-frame-5.png')
  run('ffmpeg', ['-y', '-v', 'error', '-ss', '5', '-i', master, '-frames:v', '1', frame])
  for (const [name, w] of [['pdr-recording-poster-1440', 1440], ['pdr-tile-car-poster-960', 960]]) {
    await sharp(frame).resize({ width: w }).jpeg({ quality: 86, mozjpeg: true }).toFile(join(IMG, `${name}.jpg`))
    await sharp(frame).resize({ width: w }).webp({ quality: 84, smartSubsample: true }).toFile(join(IMG, `${name}.webp`))
    report.push(`${name}: ${w}`)
  }
  // The object: the frame with rounded corners (radius 2.2% of the width) on a transparent canvas.
  const meta = await sharp(frame).metadata()
  const r = Math.round(meta.width * 0.022)
  const mask = Buffer.from(`<svg width="${meta.width}" height="${meta.height}"><rect width="100%" height="100%" rx="${r}" ry="${r}" fill="#fff"/></svg>`)
  const rounded = join(CACHE, 'obj-pdr-control.png')
  await sharp(frame).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toFile(rounded)
  await variants('obj-pdr-control', rounded, [160, 240, 360, 480, 720, 960], { fallback: 'png', quality: 'ui' })
}

/**
 * IXL Design Challenge (task `ixl`). The source is a frame-by-frame browser recording of Harlie's design challenge
 * presentation as last deployed (26 August 2026), 1920×1200, 24 fps, 68.75s, no audio. The tile has its own master
 * (IXL_TILE): one continuous 14s scroll from the cover through the four feature ideas, with no pauses (Harlie's requests,
 * 2026-12-03: the tile should be colorful, not white, and should scroll). It is cropped to the right-hand area where
 * the cover's shapes, the class overview and the idea mockups sit. The tile poster is its first frame.
 */
const IXL = 'IXL Design Challenge/ixl-walkthrough-master.mp4'
const IXL_TILE = 'IXL Design Challenge/ixl-tile-master.mp4'
async function ixl() {
  const master = src(IXL)
  const TILE_CROP = 'crop=1360:850:560:110,'
  const enc = (out, scale, crf, cut = [], pre = '') => {
    const file = join(VID, out)
    run('ffmpeg', ['-y', '-v', 'error', ...cut, '-i', master, '-map', '0:v:0', '-vf', `${pre}scale=${scale}:flags=lanczos`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '48', '-an', '-movflags', '+faststart', file])
    report.push(`${file} ${statSync(file).size} bytes`)
  }
  enc('ixl-recording-1440.mp4', '1440:-2', 24)
  enc('ixl-recording-1920.mp4', '1920:-2', 22)
  {
    const file = join(VID, 'ixl-tile-960.mp4')
    run('ffmpeg', ['-y', '-v', 'error', '-i', src(IXL_TILE), '-map', '0:v:0', '-vf', `${TILE_CROP}scale=960:-2:flags=lanczos`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '48', '-an', '-movflags', '+faststart', file])
    report.push(`${file} ${statSync(file).size} bytes`)
  }
  for (const [name, at, w, pre, from] of [['ixl-recording-poster-1440', 1, 1440, '', master], ['ixl-tile-poster-960', 0, 960, TILE_CROP, src(IXL_TILE)]]) {
    const frame = join(CACHE, `${name}.png`)
    run('ffmpeg', ['-y', '-v', 'error', '-ss', String(at), '-i', from, ...(pre ? ['-vf', pre.slice(0, -1)] : []), '-frames:v', '1', frame])
    await sharp(frame).resize({ width: w }).jpeg({ quality: 86, mozjpeg: true }).toFile(join(IMG, `${name}.jpg`))
    await sharp(frame).resize({ width: w }).webp({ quality: 84, smartSubsample: true }).toFile(join(IMG, `${name}.webp`))
    report.push(`${name}: ${w}`)
  }
  const frame = join(CACHE, 'ixl-recording-poster-1440.png')
  const meta = await sharp(frame).metadata()
  const r = Math.round(meta.width * 0.022)
  const mask = Buffer.from(`<svg width="${meta.width}" height="${meta.height}"><rect width="100%" height="100%" rx="${r}" ry="${r}" fill="#fff"/></svg>`)
  const rounded = join(CACHE, 'obj-ixl.png')
  await sharp(frame).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toFile(rounded)
  await variants('obj-ixl', rounded, [160, 240, 360, 480, 720, 960], { fallback: 'png', quality: 'ui' })
}

/* ------------------------------------------------------------------ */
/* Extended Cognition                                                   */
/* ------------------------------------------------------------------ */

/**
 * Extended Cognition (task `ec`). Sources in `Extended Cognition/` (git-ignored), recorded 2026-12-03 from the local
 * prototype with synthetic data (the person, Selin, is a fictional researcher; every frame says so). Made by the app
 * repository's evaluation/record_demo.mjs. demo-1440.mp4 and demo-1920.mp4 are one scripted take of 62s (home and a thread
 * 0, the thread traced across regions 7.6, the guide asked 19.2, the Hippocampus chapter 34.8, a revised belief with its
 * source in the Prefrontal Cortex 43.1, the concept web 52.6); its guide answer is a real answer captured from one live run
 * and replayed, with a shorter wait than the live 12s. One 1.3s moment is cut (logged as cuts.json with the take). The
 * previous Selin take is kept in `Extended Cognition/selin-take1-2026-12-03/`.
 * The homepage tile is the take's opening (0 to 7.5s: the brain with the featured thread drawn through it, its first three
 * steps lighting in turn), cropped to 16:10 without the side panel and the bottom bar; the caption saying the person is
 * fictional and the data synthetic stays in frame. home.png: the home view as a still. tile-master.mp4 (the brain alone,
 * no thread) is no longer used. The earlier take with Nadia is kept in `Extended Cognition/nadia-2026-12-02/`.
 */
// The tile: the brain, its thread and the disclosure caption at 16:10; the side panel and the bottom bar fall outside.
const EC_TILE_CROP = 'crop=1480:925:440:0'
async function extendedCognition() {
  const from = (f) => src(`Extended Cognition/${f}`)
  copyFileSync(from('demo-1440.mp4'), join(VID, 'ec-recording-1440.mp4'))
  copyFileSync(from('demo-1920.mp4'), join(VID, 'ec-recording-1920.mp4'))
  run('ffmpeg', ['-y', '-v', 'error', '-ss', '0', '-t', '7.5', '-i', from('demo-1920.mp4'), '-map', '0:v:0', '-vf', `${EC_TILE_CROP},scale=960:-2:flags=lanczos,fps=30`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', join(VID, 'ec-tile-thread-960.mp4')])
  const tileFrame = join(CACHE, 'ec-tile-frame.png')
  run('ffmpeg', ['-y', '-v', 'error', '-ss', '0.5', '-i', from('demo-1920.mp4'), '-vf', EC_TILE_CROP, '-frames:v', '1', tileFrame])
  for (const [name, input, w] of [['ec-recording-poster-1440', from('home.png'), 1440], ['ec-tile-thread-poster-960', tileFrame, 960]]) {
    await sharp(input).resize({ width: w }).jpeg({ quality: 86, mozjpeg: true }).toFile(join(IMG, `${name}.jpg`))
    await sharp(input).resize({ width: w }).webp({ quality: 84, smartSubsample: true }).toFile(join(IMG, `${name}.webp`))
    report.push(`${name}: ${w}`)
  }
  // The Work shelf's object: the home view with rounded corners on a transparent canvas, like PDR Control's.
  const meta = await sharp(from('home.png')).metadata()
  const r = Math.round(meta.width * 0.022)
  const mask = Buffer.from(`<svg width="${meta.width}" height="${meta.height}"><rect width="100%" height="100%" rx="${r}" ry="${r}" fill="#fff"/></svg>`)
  const rounded = join(CACHE, 'obj-extended-cognition.png')
  await sharp(from('home.png')).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toFile(rounded)
  await variants('obj-extended-cognition', rounded, [160, 240, 360, 480, 720, 960], { fallback: 'png', quality: 'ui' })
}

/* ------------------------------------------------------------------ */

const task = process.argv[2] ?? 'all'
ensure(CACHE); ensure(OUT); ensure(VID); ensure(IMG)
if (task === 'video' || task === 'all') {
  for (const v of VIDEOS) encodeVideo(v)
  copyNickleby()
  nicklebyTileCut()
  merchPageCut()
}
if (task === 'posters' || task === 'all') await postersWebp()
if (task === 'images' || task === 'all') await images()
if (task === 'stage' || task === 'all') await workingModel()
if (task === 'creative' || task === 'all') await creative()
if (task === 'covers' || task === 'all') await covers3x4()
if (task === 'social') await social()
if (task === 'traction') await jumpstartTraction()
if (task === 'phones' || task === 'all') await phones()
if (task === 'crops' || task === 'all') await crops()
if (task === 'tiles' || task === 'all') await tiles()
if (task === 'objects' || task === 'all') await objects()
if (task === 'pdr' || task === 'all') await pdr()
if (task === 'ixl' || task === 'all') await ixl()
if (task === 'pdr-stills' || task === 'pdr' || task === 'all') await pdrStills()
if (task === 'ec' || task === 'all') await extendedCognition()
console.log(report.join('\n'))
if (existsSync(join(CACHE, 'dimensions.json'))) console.log('dimensions → .media-cache/dimensions.json')

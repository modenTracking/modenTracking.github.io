import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(__dirname, "../assets");
const bak = path.join(assets, "hero-journey-pov.edit-bak.jpg");
const src = path.join(assets, "hero-journey-pov.jpg");

if (!fs.existsSync(bak)) fs.copyFileSync(src, bak);

function bikeSvg({ size, fill = "#0a0a0a", outline = null, rotate = 0 }) {
  const h = Math.round(size * 0.62);
  const outlineLayer = outline
    ? `<g transform="rotate(${rotate} 32 20)" fill="none" stroke="${outline}" stroke-width="5.2" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="14" cy="28" r="9"/>
    <circle cx="50" cy="28" r="9"/>
    <path d="M14 28 L28 28 L36 14 L48 14"/>
    <path d="M28 28 L36 14 L22 14"/>
    <path d="M36 14 L32 8"/>
    <path d="M27 8 H39"/>
    <path d="M48 14 L50 28"/>
  </g>`
    : "";
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${h}" viewBox="0 0 64 40">
  ${outlineLayer}
  <g transform="rotate(${rotate} 32 20)" fill="none" stroke="${fill}" stroke-width="2.9" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="14" cy="28" r="9"/>
    <circle cx="50" cy="28" r="9"/>
    <circle cx="14" cy="28" r="2" fill="${fill}" stroke="none"/>
    <circle cx="50" cy="28" r="2" fill="${fill}" stroke="none"/>
    <path d="M14 28 L28 28 L36 14 L48 14"/>
    <path d="M28 28 L36 14 L22 14"/>
    <path d="M36 14 L32 8"/>
    <path d="M27 8 H39"/>
    <path d="M48 14 L50 28"/>
  </g>
</svg>`);
}

async function healBuffer(jpegBuf, region) {
  const base = sharp(jpegBuf);
  const meta = await base.metadata();
  const w = meta.width;
  const h = meta.height;
  const { data } = await sharp(jpegBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const img = Buffer.from(data);
  const orig = Buffer.from(data);
  const ch = 4;
  const idx = (x, y) => (y * w + x) * ch;

  const { left, top, width: rw, height: rh, feather = 8 } = region;
  const right = left + rw - 1;
  const bottom = top + rh - 1;

  function softMask(x, y) {
    if (x < left || x > right || y < top || y > bottom) return 0;
    const edge = Math.min(x - left, right - x, y - top, bottom - y);
    if (edge >= feather) return 1;
    return edge / feather;
  }

  const mask = new Float32Array(w * h);
  const known = new Uint8Array(w * h);
  for (let y = Math.max(0, top - 2); y <= Math.min(h - 1, bottom + 2); y++) {
    for (let x = Math.max(0, left - 2); x <= Math.min(w - 1, right + 2); x++) {
      const m = softMask(x, y);
      mask[y * w + x] = m;
      known[y * w + x] = m < 0.05 ? 1 : 0;
    }
  }

  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [-1, 1], [1, -1], [-1, -1],
    [2, 0], [-2, 0], [0, 2], [0, -2],
  ];

  for (let pass = 0; pass < 60; pass++) {
    const updates = [];
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const mi = y * w + x;
        if (known[mi] || mask[mi] < 0.05) continue;
        let r = 0, g = 0, b = 0, wsum = 0;
        for (const [dx, dy] of dirs) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          if (!known[ny * w + nx]) continue;
          const wt = 1 / (dx * dx + dy * dy);
          const p = idx(nx, ny);
          r += img[p] * wt;
          g += img[p + 1] * wt;
          b += img[p + 2] * wt;
          wsum += wt;
        }
        if (wsum > 0) updates.push([x, y, r / wsum, g / wsum, b / wsum]);
      }
    }
    if (!updates.length) break;
    for (const [x, y, r, g, b] of updates) {
      const p = idx(x, y);
      img[p] = Math.round(r);
      img[p + 1] = Math.round(g);
      img[p + 2] = Math.round(b);
      known[y * w + x] = 1;
    }
  }

  const out = Buffer.from(orig);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const m = mask[y * w + x];
      if (m < 0.01) continue;
      const p = idx(x, y);
      out[p] = Math.round(orig[p] * (1 - m) + img[p] * m);
      out[p + 1] = Math.round(orig[p + 1] * (1 - m) + img[p + 1] * m);
      out[p + 2] = Math.round(orig[p + 2] * (1 - m) + img[p + 2] * m);
    }
  }

  return sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .jpeg({ quality: 95 })
    .toBuffer();
}

const planes = [
  { left: 155, top: 8, width: 95, height: 55, feather: 6 },
  { left: 355, top: 575, width: 78, height: 52, feather: 5 },
  { left: 640, top: 1210, width: 88, height: 70, feather: 6 },
];

let buf = await sharp(bak).jpeg({ quality: 95 }).toBuffer();
for (const region of planes) {
  buf = await healBuffer(buf, region);
}

const bikeTop = await sharp(bikeSvg({ size: 72 })).png().toBuffer();
const bikeMap = await sharp(bikeSvg({ size: 70, outline: "#ffffff", rotate: -18 })).png().toBuffer();
const bikeBottom = await sharp(bikeSvg({ size: 78, rotate: 8 })).png().toBuffer();

await sharp(buf)
  .composite([
    { input: bikeTop, left: 168, top: 14 },
    { input: bikeMap, left: 358, top: 578 },
    { input: bikeBottom, left: 648, top: 1218 },
  ])
  .jpeg({ quality: 93 })
  .toFile(src);

await sharp(src).extract({ left: 80, top: 0, width: 220, height: 100 }).toFile(path.join(assets, "icons/bike-p1.png"));
await sharp(src).extract({ left: 330, top: 550, width: 130, height: 100 }).toFile(path.join(assets, "icons/bike-p2.png"));
await sharp(src).extract({ left: 560, top: 1120, width: 176, height: 180 }).toFile(path.join(assets, "icons/bike-p3.png"));

console.log("planes → bikes done");

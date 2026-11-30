import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(__dirname, "../assets");
const bak = path.join(assets, "hero-journey-pov.edit-bak.jpg");
const src = path.join(assets, "hero-journey-pov.jpg");

if (!fs.existsSync(bak)) {
  fs.copyFileSync(src, bak);
}

const meta = await sharp(bak).metadata();
const w = meta.width;
const h = meta.height;
const { data } = await sharp(bak).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const img = Buffer.from(data); // mutate clone
const channels = 4;

const idx = (x, y) => (y * w + x) * channels;

/** Soft elliptical mask: 1 = fully remove, 0 = keep */
function ellipseMask(x, y, cx, cy, rx, ry, feather) {
  const nx = (x - cx) / rx;
  const ny = (y - cy) / ry;
  const d = Math.sqrt(nx * nx + ny * ny);
  if (d >= 1) return 0;
  if (d <= 1 - feather) return 1;
  return 1 - (d - (1 - feather)) / feather;
}

/** Axis-aligned soft rect mask */
function softRect(x, y, left, top, right, bottom, feather) {
  if (x < left || x > right || y < top || y > bottom) return 0;
  const dl = x - left;
  const dr = right - x;
  const dt = y - top;
  const db = bottom - y;
  const edge = Math.min(dl, dr, dt, db);
  if (edge >= feather) return 1;
  return edge / feather;
}

function maskAt(x, y) {
  // Vans OFF THE WALL lockup (top-left of bottom area)
  const vans = softRect(x, y, 2, 972, 218, 1135, 14);
  // EDITING BY + Lr
  const lr = softRect(x, y, 8, 1188, 118, 1300, 12);
  return Math.max(vans, lr);
}

// Build mask + collect border samples just outside logo areas
const mask = new Float32Array(w * h);
const known = new Uint8Array(w * h);

for (let y = 960; y < h; y++) {
  for (let x = 0; x < 320; x++) {
    const m = maskAt(x, y);
    mask[y * w + x] = m;
    known[y * w + x] = m < 0.02 ? 1 : 0;
  }
}

// Onion-peel inpaint: fill from edges using nearby known pixels (clone stamp style)
const passes = 48;
const dirs = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
  [2, 0],
  [-2, 0],
  [0, 2],
  [0, -2],
  [3, 1],
  [-3, 1],
  [3, -1],
  [-3, -1],
];

for (let pass = 0; pass < passes; pass++) {
  const updates = [];
  for (let y = 960; y < h; y++) {
    for (let x = 0; x < 320; x++) {
      const mi = y * w + x;
      if (known[mi] || mask[mi] < 0.02) continue;

      let r = 0,
        g = 0,
        b = 0,
        wsum = 0;
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (!known[ni]) continue;
        const dist = Math.hypot(dx, dy);
        const wt = 1 / (dist * dist);
        const p = idx(nx, ny);
        r += img[p] * wt;
        g += img[p + 1] * wt;
        b += img[p + 2] * wt;
        wsum += wt;
      }
      if (wsum > 0) {
        updates.push([x, y, r / wsum, g / wsum, b / wsum]);
      }
    }
  }
  if (!updates.length) break;
  for (const [x, y, r, g, b] of updates) {
    const p = idx(x, y);
    const m = mask[y * w + x];
    // Write provisional fill into buffer; final blend applied later from bak
    img[p] = Math.round(r);
    img[p + 1] = Math.round(g);
    img[p + 2] = Math.round(b);
    known[y * w + x] = 1;
  }
}

// Soft-blend inpainted pixels with original using mask alpha
const { data: orig } = await sharp(bak).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.from(orig);
for (let y = 960; y < h; y++) {
  for (let x = 0; x < 320; x++) {
    const m = mask[y * w + x];
    if (m < 0.01) continue;
    const p = idx(x, y);
    out[p] = Math.round(orig[p] * (1 - m) + img[p] * m);
    out[p + 1] = Math.round(orig[p + 1] * (1 - m) + img[p + 1] * m);
    out[p + 2] = Math.round(orig[p + 2] * (1 - m) + img[p + 2] * m);
  }
}

// Light blur only inside logo zones to hide clone seams (Photoshop heal-ish)
const healLeft = 0;
const healTop = 960;
const healW = 320;
const healH = h - healTop;
const regionBuf = Buffer.alloc(healW * healH * 4);
for (let y = 0; y < healH; y++) {
  for (let x = 0; x < healW; x++) {
    const s = idx(healLeft + x, healTop + y);
    const d = (y * healW + x) * 4;
    regionBuf[d] = out[s];
    regionBuf[d + 1] = out[s + 1];
    regionBuf[d + 2] = out[s + 2];
    regionBuf[d + 3] = Math.round(mask[(healTop + y) * w + (healLeft + x)] * 255);
  }
}

const blurred = await sharp(regionBuf, { raw: { width: healW, height: healH, channels: 4 } })
  .blur(1.2)
  .raw()
  .toBuffer();

for (let y = 0; y < healH; y++) {
  for (let x = 0; x < healW; x++) {
    const di = (y * healW + x) * 4;
    const a = blurred[di + 3] / 255;
    if (a < 0.01) continue;
    const p = idx(healLeft + x, healTop + y);
    // Mix slight blur only where mask is strong
    const t = a * 0.55;
    out[p] = Math.round(out[p] * (1 - t) + blurred[di] * t);
    out[p + 1] = Math.round(out[p + 1] * (1 - t) + blurred[di + 1] * t);
    out[p + 2] = Math.round(out[p + 2] * (1 - t) + blurred[di + 2] * t);
  }
}

await sharp(out, { raw: { width: w, height: h, channels: 4 } })
  .jpeg({ quality: 93 })
  .toFile(src);

await sharp(src)
  .extract({ left: 0, top: 960, width: 300, height: 340 })
  .png()
  .toFile(path.join(assets, "icons/bottom-left-after.png"));

console.log("inpainted vans + Lr from surrounding fabric", { w, h });

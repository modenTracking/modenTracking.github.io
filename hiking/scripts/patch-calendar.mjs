import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(__dirname, "../assets/hero-journey-pov.jpg");
const bak = path.join(__dirname, "../assets/hero-journey-pov.bak.jpg");

const meta = await sharp(src).metadata();
const w = meta.width;
const h = meta.height;
console.log("size", w, h);

if (!fs.existsSync(bak)) fs.copyFileSync(src, bak);

// Top-left calendar block (icon + FEB + day strip)
const cal = {
  left: Math.round(w * 0.035),
  top: Math.round(h * 0.065),
  width: Math.round(w * 0.46),
  height: Math.round(h * 0.195),
};

// Sample pavement from mid-left (avoid map sticker / text)
const sample = {
  left: Math.round(w * 0.05),
  top: Math.round(h * 0.32),
  width: cal.width,
  height: cal.height,
};
sample.left = Math.min(sample.left, w - sample.width);
sample.top = Math.min(sample.top, h - sample.height);

const patch = await sharp(bak)
  .extract(sample)
  .resize(cal.width, cal.height, { fit: "fill" })
  .modulate({ brightness: 0.98 })
  .blur(0.6)
  .toBuffer();

const soft = await sharp({
  create: {
    width: cal.width,
    height: cal.height,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite([
    {
      input: Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${cal.width}" height="${cal.height}">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="white" stop-opacity="1"/>
              <stop offset="85%" stop-color="white" stop-opacity="1"/>
              <stop offset="100%" stop-color="white" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#g)"/>
        </svg>`,
      ),
      blend: "dest-in",
    },
    { input: patch, blend: "over" },
  ])
  .png()
  .toBuffer()
  .catch(async () => {
    // Fallback: plain patch without feather
    return patch;
  });

// Simpler reliable composite
await sharp(bak)
  .composite([{ input: patch, left: cal.left, top: cal.top }])
  .jpeg({ quality: 93 })
  .toFile(src);

console.log("patched calendar region", cal);

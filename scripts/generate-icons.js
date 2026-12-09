// One-off icon generator: crops the "W" ribbon mark out of public/wirra-logo.webp,
// pads it to a square, and renders every icon size the SEO/branding work needs.
// Safe to re-run; it only (re)writes files under public/icons/ and src/app/favicon.ico.
const sharp = require("sharp");
const pngToIco = require("png-to-ico").default;
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const LOGO = path.join(ROOT, "public", "wirra-logo.webp");
const ICONS_DIR = path.join(ROOT, "public", "icons");
const CROP = { left: 20, top: 55, width: 675, height: 580 };
const PAD = 60; // breathing room so the ribbon isn't flush against the icon edge

// The source logo has a flat white background (no alpha channel). Key the
// near-white pixels out to transparent so the mark composites cleanly onto
// any background (navy maskable icon, dark browser chrome, etc).
async function keyOutWhite(buffer) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r > 240 && g > 240 && b > 240) {
      data[i + 3] = 0;
    }
  }
  return sharp(data, { raw: { width, height, channels } }).png().toBuffer();
}

async function main() {
  fs.mkdirSync(ICONS_DIR, { recursive: true });

  const croppedOpaque = await sharp(LOGO).extract(CROP).toBuffer();
  const cropped = await keyOutWhite(croppedOpaque);
  const side = Math.max(CROP.width, CROP.height) + PAD * 2;

  const squared = await sharp({
    create: { width: side, height: side, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 0 } },
  })
    .composite([
      {
        input: cropped,
        left: Math.round((side - CROP.width) / 2),
        top: Math.round((side - CROP.height) / 2),
      },
    ])
    .png()
    .toBuffer();

  const sizes = [16, 32, 48, 180, 192, 512];
  for (const size of sizes) {
    const outName =
      size === 180 ? "apple-touch-icon.png" : size === 512 ? "icon-512.png" : `icon-${size}.png`;
    await sharp(squared).resize(size, size).png().toFile(path.join(ICONS_DIR, outName));
    console.log("wrote", outName);
  }

  // Maskable icon (Android adaptive-icon style): same mark, more padding so it
  // survives being cropped to a circle/squircle by the OS launcher.
  const maskableSide = 512;
  const maskableMark = await sharp(squared).resize(Math.round(maskableSide * 0.6)).toBuffer();
  await sharp({
    create: {
      width: maskableSide,
      height: maskableSide,
      channels: 4,
      background: { r: 11, g: 31, b: 58, alpha: 1 }, // brand navy #0b1f3a
    },
  })
    .composite([
      {
        input: maskableMark,
        left: Math.round((maskableSide - maskableSide * 0.6) / 2),
        top: Math.round((maskableSide - maskableSide * 0.6) / 2),
      },
    ])
    .png()
    .toFile(path.join(ICONS_DIR, "icon-maskable-512.png"));
  console.log("wrote icon-maskable-512.png");

  const icoBuffers = await Promise.all(
    [16, 32, 48].map((size) => sharp(squared).resize(size, size).png().toBuffer())
  );
  const ico = await pngToIco(icoBuffers);
  fs.writeFileSync(path.join(ROOT, "src", "app", "favicon.ico"), ico);
  console.log("wrote src/app/favicon.ico");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

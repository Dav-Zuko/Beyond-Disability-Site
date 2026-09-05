/**
 * Regenerate the site favicon from the Beyond Disability logo.
 *
 * One-time / on-demand build helper — NOT run per request or per deploy.
 * It writes static PNGs that Next serves via its app/ icon file convention:
 *   - app/icon.png        -> <link rel="icon">
 *   - app/apple-icon.png  -> <link rel="apple-touch-icon">
 *
 * Run:  node scripts/generate-favicon.mjs
 *
 * `sharp` is already available as a transitive dependency (Next image
 * optimization), so there is nothing extra to install.
 */
import sharp from "sharp";

const SRC = "public/BDC-website-logo-2.png";
const NAVY = { r: 30, g: 58, b: 95, alpha: 1 }; // #1e3a5f (brand "navy")

// Square box around the illustration only (no text), on the 2050x1155 original.
// Eyeball app/icon.png after running and nudge these if the figures are
// clipped or off-centre.
const crop = { left: 150, top: 120, width: 1010, height: 1010 };

async function build({ size, out, pad }) {
  const inner = size - pad * 2;

  const figure = await sharp(SRC)
    .extract(crop)
    .resize(inner, inner, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer();

  await sharp({
    create: { width: size, height: size, channels: 4, background: NAVY },
  })
    .composite([{ input: figure, gravity: "center" }])
    .png()
    .toFile(out);

  console.log("wrote", out);
}

await build({ size: 512, out: "app/icon.png", pad: 64 }); // Next downsizes as needed
await build({ size: 180, out: "app/apple-icon.png", pad: 20 }); // iOS home-screen

import sharp from "sharp";
import { TypeSafeClient, box, noul, image } from "@typesafe-ai/sdk";

const jev = new TypeSafeClient({ defaultHeaders: { "TypeSafe-Danger-Zone-Images": "true" } });
const pic = sharp("puzzle.jpg"), { width: W, height: H } = await pic.metadata();
const logo = image(await sharp("logo.png").toBuffer());
const ask = (state, questions) => jev.systemOne({ model: "jev-latest", state: { ...state, logo }, questions }).then((r) => r.answers);
const zoom = async (left, top, width, height) => image(await pic.clone().extract({ left, top, width, height }).resize(width * 3).jpeg().toBuffer());

// 1) split into 12 overlapping tiles (3x zoom) and ask Jev where the logo is in each
const tw = Math.ceil(W / 4) + 40, th = Math.ceil(H / 3) + 40;
const spots = await Promise.all([...Array(12)].map(async (_, i) => {
  const L = Math.min((i % 4) * (W / 4 | 0), W - tw), T = Math.min((i / 4 | 0) * (H / 3 | 0), H - th);
  const { at: { box: b } } = await ask({ tile: await zoom(L, T, tw, th) }, { at: box("the icon in `tile` with the same shape as `logo`") });
  return { x: L + (b.left + b.right) / 2 * tw, y: T + (b.top + b.bottom) / 2 * th };
}));

// 2) close-up of every candidate; Jev checks each one against the logo
const S = 120;
for (const s of spots) {
  const L = Math.max(0, Math.min(W - S, s.x - S / 2 | 0)), T = Math.max(0, Math.min(H - S, s.y - S / 2 | 0));
  s.p = (await ask({ crop: await zoom(L, T, S, S) }, { is: noul("Is the icon at the center of `crop` the same shape as `logo`?") })).is.noul;
}
const { x, y, p } = spots.reduce((m, s) => (s.p > m.p ? s : m));
console.log({ x: Math.round(x), y: Math.round(y), p: p.toFixed(2) });

await pic.composite([{ input: Buffer.from(`<svg width="${W}" height="${H}"><circle cx="${x}" cy="${y}" r="40" fill="none" stroke="#0f0" stroke-width="6"/></svg>`) }]).toFile("found.png");

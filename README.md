# jev-logo-hunt

Finds the hidden [TypeSafe](https://typesafe.ai) logo in [@prodnotgod's puzzle](https://x.com/prodnotgod/status/2132626327610278035) using only Jev. No OpenCV and no template matching.

![found](found.png)

![code](code.png)

## How it works

1. **Box on 12 tiles.** The puzzle is split into 12 overlapping tiles, and each is enlarged 3× so the ~20px icons are readable. One Jev request per tile, in parallel, asks for a `box` around "the icon with the same shape as `logo`", with the real logo passed in as a reference image.
2. **Noul check.** A close-up is cropped around each of the 12 boxes, and Jev answers a `noul`: is the icon at the center the same shape as `logo`? The highest score wins.
3. A circle is drawn there and saved as `found.png`.

That's 24 small Jev calls. It found the logo at (1182–1184, 617–619) in 3/3 runs, and the real logo sits at about (1186, 614).

## Run

```sh
bun install   # or npm install
echo "TYPESAFE_API_KEY=..." > .env
node --env-file=.env find.mjs
```

Run it with Node, not Bun: `@typesafe-ai/sdk` 0.7.0 fails on Bun (it reads the response body twice).

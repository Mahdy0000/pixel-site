# Pixel. — one page, built on Astro

A standalone scaffold. Nothing here touches the old `pixel.zip` repo, nothing is
deployed, and nothing is public.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

## Deploy it (Cloudflare Workers static assets)

Cloudflare's own docs now say Workers is the recommended target for new projects;
Pages is kept for existing projects. Static output goes up either way, with no
adapter:

```bash
npm run build
npx wrangler login      # browser sign-in, no card
npx wrangler deploy     # reads wrangler.jsonc, uploads dist/
```

First deploy gives `pixel-site.<account>.workers.dev`. When a real domain is
ready: Cloudflare dashboard → Workers & Pages → `pixel-site` → Settings →
Domains & Routes → Add custom domain. One step, because the domain's DNS is
already on Cloudflare. Nothing in this project hardcodes a domain or an absolute
URL, so that is the only change needed.

Static asset requests are served from Cloudflare's edge without invoking the
Worker, and Cloudflare's pricing page states plainly that "requests to static
assets are free and unlimited" - they do not count against the Worker request
quota. So this site can sit at zero forever, and a future `/api` route is a
one-line addition: add `"main": "./src/worker.js"` to `wrangler.jsonc` and the
Worker starts handling only the paths the assets do not cover. The only ceiling
worth knowing today is 25 MiB per file.

## What is where

```
src/config.ts                    the two facts only he can supply (price, WhatsApp number)
src/layouts/Base.astro           <html lang="ar" dir="rtl">, design tokens, base CSS
src/components/CubeScene.astro   the island: canvas, poster fallback, script import
src/scenes/cube.js               the cube scene, from cube-1a5690af.html
src/assets/cube-poster-portrait.webp  fallback frame, phone aspect
src/assets/cube-poster-wide.webp      fallback frame, desktop aspect
src/pages/index.astro            the page: hero, offer, steps, before/after, contact
wrangler.jsonc                   Workers static assets
public/_headers                  cache + security headers
```

## How the scene is mounted

The scene is his build, not a rewrite. `src/scenes/cube.js` is the script from
`cube-1a5690af.html` with four patches, each marked `[astrowrap]` in the file:

1. Scroll progress is scoped to the hero section instead of the whole document,
   so the cube opens over its own section on a multi-section page.
2. The render loop stops while the hero is off screen.
3. `markPainted()` fires after the first real `gl.draw`, which is what lets the
   poster hand over to the canvas. Nothing hides the poster before that, so the
   handover can never show a black frame.
4. `prefers-reduced-motion` draws one static frame - a second guard, because the
   page does not fetch the scene at all under reduced motion (see below).

The canvas, the fixed stage and the quality ladder are untouched.

**The poster is the first paint on every device.** It is a real `<img>` with
explicit `width` and `height`, `loading="eager"`, `fetchpriority="high"`, two
aspects and two formats:

- AVIF first, WebP as the fallback for a browser that cannot read AVIF;
- one frame per aspect, chosen by a 768px media query, so a device downloads
  exactly one image and never both.

Both the poster and the canvas are `position: fixed` and full-bleed, so the
handover cannot shift the page; measured CLS is 0.

**Reduced motion skips the scene entirely.** The scene is a dynamic import, so
under `prefers-reduced-motion` that chunk is never requested: no WebGL context, no
shader compilation, no render loop. The poster is the whole hero.

**A lost context restores the poster.** `webglcontextlost` removes the painted
class, which puts the poster back and hides the canvas, instead of leaving an
empty box.

## Two slots, deliberately empty

`src/config.ts` holds `priceEGP` and `whatsappE164`. Both render on the page as a
dashed orange slot instead of an invented number, because a price and a phone
number are his to set. Fill those two and the page has no placeholders left
except the proof frames.

## The proof section

`#proof` is built and empty on purpose: two frames at the same size, labelled
قبل and بعد, with a note in the markup. A business's old page is not ours to
publish, so a case gets named there only after that business says yes.

## The plan: two apps, two subdomains, no migration

This is the decision, not an option to revisit later.

The marketing site stays on the root domain, on Astro, permanently. It is static
HTML with one WebGL island, and it will keep being that.

Anything that needs accounts, a login, a database or a dashboard is a different
application. It goes on its own subdomain, as its own project, with its own
framework decision made at that point on that product's terms. It does not grow
out of this folder, and this folder does not turn into it.

Two things that buys:

- **No migration later.** Nothing here gets rewritten when a product arrives,
  because the product was never meant to live here.
- **No framework decision pending.** Astro is not a bet on what the product will
  need. It is the right tool for a marketing site, and the product's stack stays
  open until there is a product to build.

Practically: the domain points at this build now. When a product exists, its
subdomain points at its own deploy and this site never moves.

## Why Astro and not SvelteKit

Because this site is a document with one 3D object on it, not an app: Astro ships
the finished HTML plus the cube's 9.4 KB, while SvelteKit ships its runtime and
router to hydrate a page that has nothing to hydrate. If Pixel ever grows a
dashboard or accounts, that is a separate app on its own subdomain, and it can be
SvelteKit without this page changing at all.

## Fonts

No web font, on purpose: the page uses the system Arabic face on each device
(Noto Sans Arabic on Android, SF Arabic on iOS, Segoe UI on Windows). A
self-hosted Arabic face would add 40–90 KB, more than the entire rest of the page
costs today. If the brand needs one face everywhere, that is a trade to make
consciously.

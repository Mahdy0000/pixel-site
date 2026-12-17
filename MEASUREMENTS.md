# Measured, 17 Dec 2026

Astro 7.5.2, Node 22.24.0, `astro build`, this machine. Every byte below is a file
on disk or a number the browser reported, not an estimate.

## What the build produces

| file | raw | gzip -9 | brotli |
| --- | ---: | ---: | ---: |
| `index.html` (CSS inlined) | 15,351 | 4,500 | 3,671 |
| entry module (the island's wrapper) | 2,375 | 1,178 | 1,022 |
| scene chunk, loaded only when the hero mounts | 27,908 | 10,457 | 9,358 |
| poster, AVIF, phone aspect | 10,104 | - | - |
| poster, AVIF, desktop aspect | 11,576 | - | - |
| poster, WebP, phone aspect (fallback for old browsers) | 11,392 | - | - |
| poster, WebP, desktop aspect (fallback for old browsers) | 14,720 | - | - |
| whole `dist/` | 95,035 | | |

## First load

| | brotli | requests | scripts |
| --- | ---: | ---: | ---: |
| phone, scene running | 24,155 B (23.6 KB) | html + entry + chunk + one AVIF | 2 |
| desktop, scene running | 25,627 B (25.0 KB) | html + entry + chunk + one AVIF | 2 |
| phone, prefers-reduced-motion | 14,797 B (14.5 KB) | html + entry + one AVIF | 1 |
| page with the scene removed | 3,671 B (3.6 KB) | html | 0 |

The poster costs 10,104 B on a phone and 11,576 B on a desktop, and it is on the
critical path by design: it is the first paint, and the canvas only takes over
once a real frame has been drawn. Measured transfer in the browser was 10,404 B
and 11,876 B. One image is fetched, never both: AVIF at the aspect the viewport
needs, with WebP as the fallback for a browser that cannot read AVIF.

Verified in the browser, not by reading the build: exactly one image request per
device, exactly one AVIF, no WebP.

## What actually runs

- **Normal motion:** the entry module (2.4 KB, checks the media query, probes for a
  context, wires the context-lost handler) then the scene chunk, which creates a WebGL2 context,
  compiles three shader programs, builds the cube from 12 plates and draws. The
  scene reports tier 0, draws 3, triangles 9,744, plates 12, NaN 0, gl error 0.
- **prefers-reduced-motion:** the scene chunk is never requested. No context, no
  render loop, no shader compilation. The poster is the hero, the hero collapses to
  one screen and the scroll hint is not shown, because there is nothing to scroll
  through.
- **No WebGL:** the island probes for a context before it fetches the scene. If there
  is none, the hero collapses to one screen, the hint is dropped, the poster stays
  and the scene chunk is never requested. Same reasoning as reduced motion. Verified: the chunk does
  not appear in the resource list at all.
- **Below the hero:** nothing runs. Scrolling the offer, steps, proof and contact
  executes zero JavaScript, and the render loop stops while the hero is off screen
  (two captures 1.6 s apart past the hero are byte-identical).
- **Context lost:** the poster comes back and the canvas hides. Verified by calling
  `WEBGL_lose_context.loseContext()` on the live page.

Cumulative layout shift measured 0 on phone, desktop, reduced motion, no-WebGL and
after a lost context.

## What was not measured

**Frame rate.** This build box has no GPU. The scene rendered through SwiftShader,
a software rasterizer: that proves it compiles and draws without GL errors, and
says nothing about speed on a real phone. The scene carries its own quality ladder
and steps down if it measures under 24fps; that is a mechanism, not a measurement.

**Time to interactive on his device.** Not measured, same reason.

**Largest Contentful Paint, as a number.** Chrome does not attribute this poster as
the LCP element: with the scene blocked, the poster fully visible and covering the
viewport, and then again with a high-entropy photo swapped in as its source, the
reported LCP stayed on the headline paragraph. So the poster is the first paint and
the largest thing on screen, but I cannot claim it as the LCP element, and I am not
claiming a timing for it.

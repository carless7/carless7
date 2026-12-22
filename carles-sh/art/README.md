# Artwork sources

Every picture on carles.sh is original and comes from the code in this folder. Nothing here is part of the site build: the finished files live in `src/assets/art` and `src/assets/icons`.

| Source | What it draws |
|---|---|
| `lleida.frag` | La Seu Vella above the Segre: the masthead, its mobile crop, and the evening postcard |
| `meadow.frag` + `paint-grass.mjs` | The page backdrop, and the dewy grass in the masthead corner |
| `case.frag` | The SpotifAI jewel case and disc |
| `hifi.frag` | The hi-fi system (`V=1`) and the boombox (`V=2`) |
| `icon.frag` | House, laptop, disc, person, globe, bolt, cap, camera, planet, ball, compass (`ICON=1`…`11`) |

`common.glsl` has noise and helpers, `pt.glsl` is a small SDF path tracer, and `tone_*.glsl` are the final colour curves.

## Rendering

Needs Chrome, a GPU, and Playwright (`npm i --no-save playwright`; `sharp` already comes with Astro). Run from this folder. Arguments are scene, output, width, height, samples, then `NAME=value` defines.

```powershell
mkdir out
node render.mjs lleida.frag out/header.png 2080 580 32
node render.mjs lleida.frag out/mobile.png 1170 468 32 HFOV=50. YAW=-6.5 HORIZ=.20
node render.mjs lleida.frag out/postcard.png 1120 800 32 HFOV=25. YAW=-18.5 HORIZ=.17 "SUNDIR=vec3(-.80,.30,-.42)" "SUNCOL=vec3(4.2,2.75,1.35)" "SKYTINT=mix(c,vec3(1.15,.70,.38),.70*exp(-rd.y*7.5))" "CLOUDCOL=vec3(1.9,1.35,.98)" "CSEED=vec2(1.1,3.2)"
node render.mjs meadow.frag out/meadow.png 1920 1200 20 HFOV=74. HORIZ=.40 "CSEED=vec2(7.7,2.9)" "CAM=vec3(0.,33.,0.)"
node paint-grass.mjs
node render.mjs case.frag out/case.png 1000 680 320
node render.mjs hifi.frag out/hifi-system.png 2040 624 170 V=1 VW=102.
node render.mjs hifi.frag out/hifi-boombox.png 1008 832 200 V=2 VW=37.8
node render.mjs icon.frag out/house.png 256 256 360 ICON=1 FOVD=19.6 CY=-.06
```

`FOVD` and `CY` frame each icon; adjust them per object. The results are PNG: crop and export them to WebP (quality around 85) by hand before copying them to `src/assets`. The SpotifAI case also fades to white at its edges, because the page blends it with `multiply`.

The disc and display positions in `src/components/Deck.astro` are measured on the two hi-fi renders. If you move them in `hifi.frag`, update those percentages.

Headings and the wordmark use Noto Sans Bold and Bold Italic (SIL Open Font License 1.1, https://scripts.sil.org/OFL), subset to Latin.

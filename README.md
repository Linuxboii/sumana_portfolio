# sumanakasturi.com

Personal site of Sumana Kasturi, Product Manager (AI & GenAI products).

One content file, three ways to read it:

| Mode | What it is |
| --- | --- |
| **Minimal** (default) | Calm, professional, multi-page. |
| **Maximal** | Same pages, loud editorial poster treatment (CSS only, same DOM). |
| **Fun** | A cinematic three.js car showroom on a rain-soaked neon street. Scrolling drives a nine-shot camera walkaround; every section of the site rides along as a panel, and the key numbers float as holograms. |

Fun mode: physically based car paint with clearcoat and metallic flake, planar wet-asphalt reflections with
puddles and rain ripples (custom shader), GPU rain, procedural neon city, image-based lighting, bloom and
ACES tone mapping. Drag to turn the car; switch paint finishes, lights and doors from the HUD. A live
telemetry readout shows FPS, triangles and draw calls. The radio's stations are composed procedurally and
synthesized with the Web Audio API; no recordings are used. three.js r160 is vendored under
`src/static/vendor/three` (MIT), so nothing loads from a CDN.

### 3D model credit

“Car Concept” by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), based on a CC0 model by Unity Fan
(glTF Sample Assets). Changes: the Khronos and 3D Commerce logos were removed from the textures and the
licence plate was replaced (`scripts/delogo_model.py`).

Switch with the header buttons, or link straight to a mode with `?mode=min`, `?mode=max` or `?mode=fun`
(add `&theme=dark` / `&theme=light`). Fun-mode chapters deep-link too: `/?mode=fun#ch-payloads`.

## Edit content

Everything visible comes from `src/content.json`. Change it there and every mode updates. Set
`site.phone` to a string to show a phone number (it is `null` by default to keep it off the public web).

## Build, check, preview

Python 3.9+ only, no dependencies.

```bash
python scripts/build.py     # renders dist/
python scripts/check.py     # parity across modes, SEO, copyright hygiene
python scripts/serve.py     # http://localhost:4173
```

`scripts/check.py` fails if any content string is missing from minimal/maximal or from fun mode, if a
page breaks basic SEO rules (one h1, title/description length, canonical, OG, JSON-LD, alt text,
sitemap), or if film titles, character names or quotations appear anywhere in the output.

`scripts/make-images.ps1` (Windows) regenerates `og-image.png` and `apple-touch-icon.png`.

## Deploy

`dist/` is a plain static site. The included GitHub Actions workflow builds and publishes it to GitHub
Pages on every push to `main`; `dist/CNAME` points it at `sumanakasturi.com`.

## Rights

Code and design are original. Fonts (Bricolage Grotesque, Geist, Geist Mono) are loaded from Google
Fonts under the SIL Open Font License. Fun-mode visuals are procedurally drawn and inspired by
space-exploration cinema in general; they reproduce no film's footage, characters, names, music,
logos or dialogue, and the site is not affiliated with any studio. Portrait and résumé content
© Sumana Kasturi, all rights reserved.

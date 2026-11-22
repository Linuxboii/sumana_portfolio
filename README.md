# sumanakasturi.com

Personal site of Sumana Kasturi, Product Manager (AI & GenAI products).

One content file, three ways to read it:

| Mode | What it is |
| --- | --- |
| **Minimal** (default) | Calm, professional, multi-page. |
| **Maximal** | Same pages, loud editorial poster treatment (CSS only, same DOM). |
| **Fun** | The whole story as one scrollytelling space mission, drawn on canvas. |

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

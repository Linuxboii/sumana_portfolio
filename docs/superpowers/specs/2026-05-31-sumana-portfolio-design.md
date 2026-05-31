# Sumana Kasturi — Portfolio Website Design

**Date:** 2026-05-31
**Status:** Approved design (pending user spec review)

## Purpose

A minimalist, neutral-color personal portfolio website for Sumana Kasturi — a
Product Owner / Business Analyst / PMO professional based in Hyderabad, India.
The site presents her professional brand: experience, skills, education,
certifications, and contact. Content is sourced from `info.md`. The hero uses
her professional photo `sumana_professiona.jpeg`.

## Goals

- Clean, minimalist, neutral aesthetic that lets content lead.
- Fast, accessible, responsive (375 / 768 / 1024 / 1440).
- Multi-page structure with real routes and smooth, restrained motion.

## Non-Goals (YAGNI)

- No CMS, blog, or dynamic data source — content is static, hardcoded from `info.md`.
- No contact form / backend — contact is `mailto:` + LinkedIn links only.
- No dark mode in v1 (light mode only).
- No analytics, auth, or i18n.

## Tech Stack

- **Next.js** (App Router, TypeScript).
- **Tailwind CSS** for styling, with semantic color tokens (CSS variables).
- **next/image** for the photo.
- **Lucide** for SVG icons (no emoji as icons).
- Google Fonts: **Archivo** (headings) + **Space Grotesk** (body) via `next/font`.

## Visual System

### Style
Minimalism + restrained Motion-Driven effects: scroll-reveal via Intersection
Observer, hover transitions 200–300ms, subtle entrance animation. All motion
gated behind `prefers-reduced-motion`.

### Color tokens (neutral zinc mono + sparse rose accent)

| Role | Hex | Token |
|------|-----|-------|
| Background | `#FAFAFA` | `--color-background` |
| Foreground (ink) | `#09090B` | `--color-foreground` |
| Secondary text | `#3F3F46` | `--color-secondary` |
| Muted surface | `#F4F4F5` | `--color-muted` |
| Border | `#E4E4E7` | `--color-border` |
| Accent (sparse) | `#9F1239` | `--color-accent` |

Neutral base dominates. Rose accent (`#9F1239`, pulled from the saree in the
photo) appears ONLY on link hover, CTA underline/button, and the active nav
indicator. Verify accent-on-background contrast ≥ 4.5:1 for text usage.

### Typography
- Headings: Archivo (weights 300–700).
- Body: Space Grotesk (weights 300–700).
- Base body 16px, line-height 1.5–1.6, line length 60–75ch.
- Type scale: 12 / 14 / 16 / 18 / 24 / 32 / 48.

## Information Architecture (multi-page, real routes)

Shared layout: sticky top nav + footer on every route. Active route highlighted
with rose underline. Mobile nav collapses to a hamburger menu.

Routes:
- `/` — Home
- `/experience` — Experience
- `/skills` — Skills
- `/education` — Education & Certifications
- `/contact` — Contact

### Page: Home (`/`)
- Hero: name "Sumana Kasturi", role line "Product Owner · Business Analyst · PMO",
  one-line tagline, professional photo (`sumana_professiona.jpeg`).
- Quick stats row: "5 yrs experience", "CSPO", "CAPM", "ISO 27001 Auditor".
- Primary CTA → LinkedIn. Secondary CTA → Contact page.

### Page: Experience (`/experience`)
Vertical timeline, newest first:
- Touchcore Systems — Business Analyst / Associate Product Owner (Jan 2025–Present)
- Touchcore Systems — PMO Executive (Apr 2024–Jan 2025)
- Touchcore Systems — Associate Project Manager (Jan 2022–Apr 2024)
- RapidQuest Solutions — Associate Business Analyst (Jul 2021–Jan 2022)

Each entry: role, company, dates, location, 3–6 key responsibilities, skill tags.

### Page: Skills (`/skills`)
Grouped tag clusters:
- **Core:** Business Analysis, Product Ownership, Project Management, Strategic
  Planning, Agile Project Management, Scrum, Process Optimization.
- **Domains:** Healthcare / health research, Enterprise SaaS, GenAI applications,
  Agile delivery, Stakeholder management, QA / application testing, Product roadmap.

### Page: Education & Certifications (`/education`)
- Education list: IIM Visakhapatnam (2025–2027), BCom — Villa Marie / Osmania (2017–2020).
- Cert cards: CSPO (Scrum Alliance, Oct 2025), CAPM (PMI, Oct 2024),
  ISO 27001 ISMS Internal Auditor (IRCLASS, Aug 2024). Each card: title, issuer,
  issued date, credential ID.

### Page: Contact (`/contact`)
- LinkedIn button → `https://www.linkedin.com/in/sumana-kasturi/`.
- Email → `mailto:hello@sumanakasturi.com` (PLACEHOLDER — swap real address later).
- Location: Hyderabad, Telangana, India.

## Component Breakdown

Each unit one clear purpose, props-driven, independently understandable:

- `Nav` — sticky top nav, active-route highlight, mobile hamburger.
- `Footer` — LinkedIn link, copyright, location.
- `Hero` — name, role, tagline, photo, CTAs (Home only).
- `StatPills` — quick stats row.
- `TimelineItem` — one experience entry (role, company, dates, bullets, tags).
- `SkillGroup` — heading + tag cluster.
- `CertCard` — one certification.
- `SectionReveal` — wrapper applying scroll-reveal animation, reduced-motion aware.
- `data/profile.ts` — single typed source of truth holding all profile content
  extracted from `info.md` (experience, skills, education, certs, links).

## Data Flow

All content lives in `data/profile.ts` as typed constants. Pages import the
relevant slice and render via components. No runtime fetching.

## Error Handling

Minimal — static site. Provide a `not-found.tsx` for unknown routes. `next/image`
gets explicit width/height/alt to avoid layout shift.

## Accessibility

- Contrast ≥ 4.5:1 for text; verify rose accent where used as text.
- Visible focus rings; keyboard nav matches visual order.
- `alt` text on photo; `aria-label` on icon-only controls.
- Sequential heading hierarchy per page (one h1).
- `prefers-reduced-motion` disables scroll/entrance animation.

## Performance

- `next/image` with explicit dimensions, lazy below fold.
- `next/font` with display swap.
- Route-level code splitting (Next.js default).

## Testing

- Manual responsive check at 375 / 768 / 1024 / 1440.
- Verify reduced-motion path.
- Lighthouse a11y + perf sanity pass.
- Verify all nav routes resolve and active state is correct.

## Open Items

- Real email address to replace `hello@sumanakasturi.com` placeholder.

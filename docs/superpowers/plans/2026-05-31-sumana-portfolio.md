# Sumana Kasturi Portfolio — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimalist, neutral-color multi-page Next.js portfolio for Sumana Kasturi from `info.md` content.

**Architecture:** Next.js App Router + TypeScript. All profile content lives in one typed module (`data/profile.ts`). Shared `Nav`/`Footer` layout wraps five real routes. Tailwind CSS with semantic color tokens; Archivo + Space Grotesk via `next/font`; Lucide icons; photo via `next/image`. Vitest + React Testing Library for data-integrity and component smoke tests. Light mode only, reduced-motion aware.

**Tech Stack:** Next.js (App Router), TypeScript, Tailwind CSS v4, next/font, lucide-react, Vitest, @testing-library/react, jsdom.

---

## File Map

- `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs` — scaffold config
- `app/layout.tsx` — root layout: fonts, Nav, Footer, global metadata
- `app/globals.css` — Tailwind import + color tokens + base styles
- `app/page.tsx` — Home (Hero + StatPills)
- `app/experience/page.tsx` — Experience timeline
- `app/skills/page.tsx` — Skills groups
- `app/education/page.tsx` — Education & Certs
- `app/contact/page.tsx` — Contact
- `app/not-found.tsx` — 404
- `data/profile.ts` — typed single source of truth (content from info.md)
- `data/profile.types.ts` — TypeScript interfaces for profile data
- `components/Nav.tsx` — sticky nav, active route, mobile hamburger
- `components/Footer.tsx` — LinkedIn, location, copyright
- `components/Hero.tsx` — name, role, tagline, photo, CTAs
- `components/StatPills.tsx` — quick stats row
- `components/TimelineItem.tsx` — one experience entry
- `components/SkillGroup.tsx` — heading + tag cluster
- `components/CertCard.tsx` — one certification
- `components/SectionReveal.tsx` — scroll-reveal wrapper, reduced-motion aware
- `public/sumana_professiona.jpeg` — hero photo (moved from repo root)
- `vitest.config.ts`, `vitest.setup.ts` — test config
- Tests colocated under `__tests__/`

---

## Task 1: Scaffold Next.js project + tooling

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `next-env.d.ts`, `.gitignore`
- Create: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`
- Create: `vitest.config.ts`, `vitest.setup.ts`

- [ ] **Step 1: Scaffold with create-next-app**

Run from `C:\Users\paran\OneDrive\Documents\sumana`:
```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --use-npm --no-eslint --yes
```
If the directory-not-empty prompt blocks (info.md / docs present), scaffold in a temp subdir and move files up:
```bash
npx create-next-app@latest _scaffold --typescript --tailwind --app --no-src-dir --import-alias "@/*" --use-npm --no-eslint --yes
```
Then move all `_scaffold/*` (including dotfiles) into the project root and remove `_scaffold`. Do NOT overwrite `info.md`, `docs/`, or `.git`.

- [ ] **Step 2: Verify dev server boots**

Run: `npm run build`
Expected: build succeeds (default Next.js starter compiles).

- [ ] **Step 3: Install test + icon deps**

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react
npm install lucide-react
```

- [ ] **Step 4: Add vitest config**

Create `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
});
```

Create `vitest.setup.ts`:
```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 5: Add test script**

In `package.json` `"scripts"`, add:
```json
"test": "vitest run"
```

- [ ] **Step 6: Move photo into public/**

```bash
git mv sumana_professiona.jpeg public/sumana_professiona.jpeg
```
(If git mv fails because file untracked, use a plain move into `public/`.)

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js portfolio with vitest + lucide"
```

---

## Task 2: Profile data types + content

**Files:**
- Create: `data/profile.types.ts`
- Create: `data/profile.ts`
- Test: `__tests__/profile.test.ts`

- [ ] **Step 1: Write the failing test**

Create `__tests__/profile.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { profile } from "@/data/profile";

describe("profile data", () => {
  it("has core identity", () => {
    expect(profile.name).toBe("Sumana Kasturi");
    expect(profile.location).toMatch(/Hyderabad/);
    expect(profile.linkedin).toMatch(/linkedin\.com\/in\/sumana-kasturi/);
  });

  it("has four experience entries newest-first", () => {
    expect(profile.experience).toHaveLength(4);
    expect(profile.experience[0].role).toMatch(/Business Analyst/);
    expect(profile.experience[3].company).toBe("RapidQuest Solutions");
  });

  it("every experience entry has required fields", () => {
    for (const e of profile.experience) {
      expect(e.role).toBeTruthy();
      expect(e.company).toBeTruthy();
      expect(e.dates).toBeTruthy();
      expect(e.location).toBeTruthy();
      expect(e.responsibilities.length).toBeGreaterThan(0);
      expect(e.skills.length).toBeGreaterThan(0);
    }
  });

  it("has core and domain skill groups", () => {
    expect(profile.coreSkills.length).toBeGreaterThan(0);
    expect(profile.domains.length).toBeGreaterThan(0);
  });

  it("has three certifications with credential ids", () => {
    expect(profile.certifications).toHaveLength(3);
    for (const c of profile.certifications) {
      expect(c.title).toBeTruthy();
      expect(c.issuer).toBeTruthy();
      expect(c.credentialId).toBeTruthy();
    }
  });

  it("has education entries", () => {
    expect(profile.education.length).toBeGreaterThanOrEqual(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- profile`
Expected: FAIL — cannot resolve `@/data/profile`.

- [ ] **Step 3: Write the types**

Create `data/profile.types.ts`:
```ts
export interface ExperienceEntry {
  role: string;
  company: string;
  dates: string;
  location: string;
  responsibilities: string[];
  skills: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  issued: string;
  expires?: string;
  credentialId: string;
}

export interface EducationEntry {
  institution: string;
  degree?: string;
  field?: string;
  dates: string;
}

export interface Profile {
  name: string;
  roleLine: string;
  tagline: string;
  location: string;
  linkedin: string;
  email: string;
  photo: string;
  stats: { label: string; value: string }[];
  experience: ExperienceEntry[];
  coreSkills: string[];
  domains: string[];
  certifications: Certification[];
  education: EducationEntry[];
}
```

- [ ] **Step 4: Write the content (from info.md)**

Create `data/profile.ts`:
```ts
import type { Profile } from "./profile.types";

export const profile: Profile = {
  name: "Sumana Kasturi",
  roleLine: "Product Owner · Business Analyst · PMO",
  tagline:
    "Five years turning business needs into shipped product across healthcare and enterprise SaaS — Agile delivery, stakeholder alignment, and data-driven decisions.",
  location: "Hyderabad, Telangana, India",
  linkedin: "https://www.linkedin.com/in/sumana-kasturi/",
  email: "hello@sumanakasturi.com",
  photo: "/sumana_professiona.jpeg",
  stats: [
    { label: "Experience", value: "5 yrs" },
    { label: "Scrum Alliance", value: "CSPO" },
    { label: "PMI", value: "CAPM" },
    { label: "ISMS", value: "ISO 27001" },
  ],
  experience: [
    {
      role: "Business Analyst / Associate Product Owner",
      company: "Touchcore Systems",
      dates: "Jan 2025 – Present",
      location: "Pune, Maharashtra, India",
      responsibilities: [
        "Own and manage the product backlog for the Nof1 Health Research Platform (U.S. client).",
        "Define user stories and acceptance criteria; act as Product Owner in an Agile/Scrum environment.",
        "Gather and analyze business requirements and align stakeholders around project goals.",
        "Analyze user feedback and use data to guide platform enhancements.",
      ],
      skills: ["Business Analysis", "Agile/Scrum", "User Stories", "Stakeholder Management", "Product Ownership"],
    },
    {
      role: "Project Management Office Executive",
      company: "Touchcore Systems",
      dates: "Apr 2024 – Jan 2025",
      location: "Pune, Maharashtra, India",
      responsibilities: [
        "Lead and support PMO practices aligned with strategic goals.",
        "Coordinate timelines, resources, and budget allocations across projects.",
        "Refine project management methodologies to improve efficiency and adaptability.",
        "Collaborate with senior leadership on strategic planning and decision-making.",
      ],
      skills: ["Project Management", "Strategic Planning", "Resource Allocation", "Continuous Improvement"],
    },
    {
      role: "Associate Project Manager",
      company: "Touchcore Systems",
      dates: "Jan 2022 – Apr 2024",
      location: "Pune, Maharashtra, India",
      responsibilities: [
        "Manage projects through Agile and Scrum frameworks; deliver software on schedule.",
        "Facilitate sprint planning, stand-ups, sprint reviews, and retrospectives.",
        "Coordinate cross-functional teams and maintain communication between technical and business stakeholders.",
        "Oversee scope, timelines, and resource allocation; monitor progress and manage risks.",
      ],
      skills: ["Agile Project Management", "Scrum", "Cross-functional Team Coordination"],
    },
    {
      role: "Associate Business Analyst",
      company: "RapidQuest Solutions",
      dates: "Jul 2021 – Jan 2022",
      location: "India (Remote)",
      responsibilities: [
        "End-to-end business analysis and process optimization.",
        "Gather and analyze client requirements; create user stories and functional documentation.",
        "Identify business process improvement opportunities and align technical and business objectives.",
        "Assist with Scrum ceremonies: sprint planning, daily stand-ups, and retrospectives.",
      ],
      skills: ["Business Analysis", "Process Optimization", "User Stories"],
    },
  ],
  coreSkills: [
    "Business Analysis",
    "Product Ownership",
    "Project Management",
    "Strategic Planning",
    "Agile Project Management",
    "Scrum",
    "Process Optimization",
  ],
  domains: [
    "Healthcare / Health Research Platforms",
    "Enterprise SaaS",
    "GenAI Applications",
    "Agile & Scrum/Kanban Delivery",
    "Stakeholder Management",
    "QA / Application Testing",
    "Product Roadmap Development",
  ],
  certifications: [
    {
      title: "Certified Scrum Product Owner (CSPO)",
      issuer: "Scrum Alliance",
      issued: "Oct 2025",
      expires: "Oct 2027",
      credentialId: "001792547",
    },
    {
      title: "Certified Associate in Project Management (CAPM)",
      issuer: "Project Management Institute",
      issued: "Oct 2024",
      expires: "Oct 2027",
      credentialId: "3957914",
    },
    {
      title: "ISO 27001 ISMS Internal Auditor",
      issuer: "IRCLASS Systems and Solutions Pvt. Ltd",
      issued: "Aug 2024",
      credentialId: "IRCLASS/ISMS/IA/2024/14/05 of 06",
    },
  ],
  education: [
    {
      institution: "Indian Institute of Management Visakhapatnam",
      dates: "2025 – 2027",
    },
    {
      institution: "Villa Marie Degree College for Women",
      degree: "Bachelor of Commerce (BCom)",
      field: "International Business / Trade / Commerce",
      dates: "2017 – 2020",
    },
    {
      institution: "Osmania University",
      degree: "Bachelor of Commerce (BCom)",
      dates: "2017 – 2020",
    },
  ],
};
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- profile`
Expected: PASS (6 tests).

- [ ] **Step 6: Commit**

```bash
git add data/profile.types.ts data/profile.ts __tests__/profile.test.ts
git commit -m "feat: add typed profile data from info.md"
```

---

## Task 3: Color tokens + global styles + fonts

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Write color tokens + base styles**

Replace `app/globals.css` contents:
```css
@import "tailwindcss";

:root {
  --color-background: #fafafa;
  --color-foreground: #09090b;
  --color-secondary: #3f3f46;
  --color-muted: #f4f4f5;
  --color-border: #e4e4e7;
  --color-accent: #9f1239;
}

@theme inline {
  --color-background: var(--color-background);
  --color-foreground: var(--color-foreground);
  --color-secondary: var(--color-secondary);
  --color-muted: var(--color-muted);
  --color-border: var(--color-border);
  --color-accent: var(--color-accent);
  --font-heading: var(--font-archivo);
  --font-body: var(--font-space-grotesk);
}

html {
  scroll-behavior: smooth;
}

body {
  background: var(--color-background);
  color: var(--color-foreground);
  font-family: var(--font-body), system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading), system-ui, sans-serif;
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}
```

- [ ] **Step 2: Wire fonts + layout shell**

Replace `app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { Archivo, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-archivo",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  title: "Sumana Kasturi — Product Owner · Business Analyst · PMO",
  description:
    "Portfolio of Sumana Kasturi — Product Owner, Business Analyst, and PMO professional in Hyderabad, India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verify build (will fail until Nav/Footer exist — expected)**

Run: `npm run build`
Expected: FAIL — cannot resolve `@/components/Nav`. This is expected; Task 4 adds them. Do not commit yet.

- [ ] **Step 4: Note**

Commit happens at end of Task 4 once Nav/Footer exist and build is green.

---

## Task 4: Nav + Footer

**Files:**
- Create: `components/Nav.tsx`
- Create: `components/Footer.tsx`
- Test: `__tests__/Nav.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `__tests__/Nav.test.tsx`:
```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Nav from "@/components/Nav";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("Nav", () => {
  it("renders all five routes", () => {
    render(<Nav />);
    for (const label of ["Home", "Experience", "Skills", "Education", "Contact"]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
  });

  it("marks the active route with aria-current", () => {
    render(<Nav />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Nav`
Expected: FAIL — cannot resolve `@/components/Nav`.

- [ ] **Step 3: Implement Nav**

Create `components/Nav.tsx`:
```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/experience", label: "Experience" },
  { href: "/skills", label: "Skills" },
  { href: "/education", label: "Education" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-background)]/85 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-heading text-lg font-600 tracking-tight">
          Sumana Kasturi
        </Link>

        <ul className="hidden gap-8 md:flex">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative text-sm transition-colors hover:text-[var(--color-accent)] ${
                    active ? "text-[var(--color-accent)]" : "text-[var(--color-secondary)]"
                  }`}
                >
                  {l.label}
                  {active && (
                    <span className="absolute -bottom-1 left-0 h-px w-full bg-[var(--color-accent)]" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <ul className="flex flex-col gap-1 border-t border-[var(--color-border)] px-6 py-3 md:hidden">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`block py-2 text-sm ${
                    active ? "text-[var(--color-accent)]" : "text-[var(--color-secondary)]"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </header>
  );
}
```

- [ ] **Step 4: Implement Footer**

Create `components/Footer.tsx`:
```tsx
import { profile } from "@/data/profile";
import { Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-muted)]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-[var(--color-secondary)] sm:flex-row">
        <p>{profile.location}</p>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 transition-colors hover:text-[var(--color-accent)]"
        >
          <Linkedin size={16} aria-hidden="true" />
          LinkedIn
        </a>
        <p>© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </footer>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- Nav`
Expected: PASS (2 tests).

- [ ] **Step 6: Verify build green**

Run: `npm run build`
Expected: PASS. (Home page still the default starter — replaced in Task 5.)

- [ ] **Step 7: Commit**

```bash
git add app/globals.css app/layout.tsx components/Nav.tsx components/Footer.tsx __tests__/Nav.test.tsx
git commit -m "feat: add color tokens, fonts, Nav and Footer shell"
```

---

## Task 5: SectionReveal + Home page (Hero + StatPills)

**Files:**
- Create: `components/SectionReveal.tsx`
- Create: `components/Hero.tsx`
- Create: `components/StatPills.tsx`
- Modify: `app/page.tsx`
- Test: `__tests__/Hero.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `__tests__/Hero.test.tsx`:
```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Hero from "@/components/Hero";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...(props as object)} />;
  },
}));

describe("Hero", () => {
  it("renders name as h1 and the role line", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1, name: /Sumana Kasturi/ })).toBeInTheDocument();
    expect(screen.getByText(/Product Owner/)).toBeInTheDocument();
  });

  it("renders the photo with descriptive alt", () => {
    render(<Hero />);
    expect(screen.getByAltText(/Sumana Kasturi/)).toBeInTheDocument();
  });

  it("has a LinkedIn CTA", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: /LinkedIn/i })).toHaveAttribute(
      "href",
      expect.stringContaining("linkedin.com"),
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Hero`
Expected: FAIL — cannot resolve `@/components/Hero`.

- [ ] **Step 3: Implement SectionReveal**

Create `components/SectionReveal.tsx`:
```tsx
"use client";

import { useEffect, useRef, useState } from "react";

export default function SectionReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out ${
        shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 4: Implement StatPills**

Create `components/StatPills.tsx`:
```tsx
import { profile } from "@/data/profile";

export default function StatPills() {
  return (
    <ul className="flex flex-wrap gap-3">
      {profile.stats.map((s) => (
        <li
          key={s.label}
          className="rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2 text-sm"
        >
          <span className="font-600">{s.value}</span>{" "}
          <span className="text-[var(--color-secondary)]">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 5: Implement Hero**

Create `components/Hero.tsx`:
```tsx
import Image from "next/image";
import Link from "next/link";
import { profile } from "@/data/profile";
import StatPills from "./StatPills";
import { ArrowUpRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
      <div className="order-2 md:order-1">
        <p className="mb-3 text-sm font-500 uppercase tracking-widest text-[var(--color-accent)]">
          {profile.roleLine}
        </p>
        <h1 className="font-heading text-4xl font-700 leading-tight tracking-tight md:text-5xl">
          {profile.name}
        </h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-[var(--color-secondary)]">
          {profile.tagline}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-6 py-3 text-sm font-500 text-[var(--color-background)] transition-opacity hover:opacity-90"
          >
            View LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-6 py-3 text-sm font-500 transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            Get in touch
          </Link>
        </div>
        <div className="mt-10">
          <StatPills />
        </div>
      </div>

      <div className="order-1 md:order-2">
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-2xl border border-[var(--color-border)]">
          <Image
            src={profile.photo}
            alt={`${profile.name}, ${profile.roleLine}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Wire Home page**

Replace `app/page.tsx`:
```tsx
import Hero from "@/components/Hero";

export default function Home() {
  return <Hero />;
}
```

- [ ] **Step 7: Run test + build**

Run: `npm test -- Hero`
Expected: PASS (3 tests).
Run: `npm run build`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add components/SectionReveal.tsx components/Hero.tsx components/StatPills.tsx app/page.tsx __tests__/Hero.test.tsx
git commit -m "feat: add Home hero, stat pills, and scroll-reveal"
```

---

## Task 6: Experience page + TimelineItem

**Files:**
- Create: `components/TimelineItem.tsx`
- Create: `app/experience/page.tsx`
- Test: `__tests__/TimelineItem.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `__tests__/TimelineItem.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TimelineItem from "@/components/TimelineItem";

const entry = {
  role: "Associate Project Manager",
  company: "Touchcore Systems",
  dates: "Jan 2022 – Apr 2024",
  location: "Pune, Maharashtra, India",
  responsibilities: ["Facilitate sprint planning and retrospectives."],
  skills: ["Scrum"],
};

describe("TimelineItem", () => {
  it("renders role, company, dates, and a responsibility", () => {
    render(<TimelineItem entry={entry} />);
    expect(screen.getByText("Associate Project Manager")).toBeInTheDocument();
    expect(screen.getByText(/Touchcore Systems/)).toBeInTheDocument();
    expect(screen.getByText(/Jan 2022/)).toBeInTheDocument();
    expect(screen.getByText(/sprint planning/)).toBeInTheDocument();
    expect(screen.getByText("Scrum")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- TimelineItem`
Expected: FAIL — cannot resolve `@/components/TimelineItem`.

- [ ] **Step 3: Implement TimelineItem**

Create `components/TimelineItem.tsx`:
```tsx
import type { ExperienceEntry } from "@/data/profile.types";

export default function TimelineItem({ entry }: { entry: ExperienceEntry }) {
  return (
    <article className="relative border-l border-[var(--color-border)] pl-6 pb-12 last:pb-0">
      <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-heading text-xl font-600">{entry.role}</h3>
        <span className="text-sm text-[var(--color-secondary)]">{entry.dates}</span>
      </div>
      <p className="mt-1 text-sm text-[var(--color-secondary)]">
        {entry.company} · {entry.location}
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--color-secondary)]">
        {entry.responsibilities.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-2">
        {entry.skills.map((s) => (
          <li
            key={s}
            className="rounded-md border border-[var(--color-border)] px-2.5 py-1 text-xs text-[var(--color-secondary)]"
          >
            {s}
          </li>
        ))}
      </ul>
    </article>
  );
}
```

- [ ] **Step 4: Implement Experience page**

Create `app/experience/page.tsx`:
```tsx
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import TimelineItem from "@/components/TimelineItem";
import SectionReveal from "@/components/SectionReveal";

export const metadata: Metadata = { title: "Experience — Sumana Kasturi" };

export default function ExperiencePage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-700 tracking-tight md:text-4xl">Experience</h1>
      <p className="mt-3 text-[var(--color-secondary)]">
        Product, project, and business analysis roles across healthcare and enterprise SaaS.
      </p>
      <div className="mt-12">
        {profile.experience.map((e) => (
          <SectionReveal key={`${e.company}-${e.dates}`}>
            <TimelineItem entry={e} />
          </SectionReveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Run test + build**

Run: `npm test -- TimelineItem`
Expected: PASS (1 test).
Run: `npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add components/TimelineItem.tsx app/experience/page.tsx __tests__/TimelineItem.test.tsx
git commit -m "feat: add Experience timeline page"
```

---

## Task 7: Skills page + SkillGroup

**Files:**
- Create: `components/SkillGroup.tsx`
- Create: `app/skills/page.tsx`
- Test: `__tests__/SkillGroup.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `__tests__/SkillGroup.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SkillGroup from "@/components/SkillGroup";

describe("SkillGroup", () => {
  it("renders the group title and each skill", () => {
    render(<SkillGroup title="Core" skills={["Scrum", "Agile"]} />);
    expect(screen.getByRole("heading", { name: "Core" })).toBeInTheDocument();
    expect(screen.getByText("Scrum")).toBeInTheDocument();
    expect(screen.getByText("Agile")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- SkillGroup`
Expected: FAIL — cannot resolve `@/components/SkillGroup`.

- [ ] **Step 3: Implement SkillGroup**

Create `components/SkillGroup.tsx`:
```tsx
export default function SkillGroup({ title, skills }: { title: string; skills: string[] }) {
  return (
    <div>
      <h2 className="font-heading text-sm font-600 uppercase tracking-widest text-[var(--color-accent)]">
        {title}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {skills.map((s) => (
          <li
            key={s}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2 text-sm"
          >
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

- [ ] **Step 4: Implement Skills page**

Create `app/skills/page.tsx`:
```tsx
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import SkillGroup from "@/components/SkillGroup";
import SectionReveal from "@/components/SectionReveal";

export const metadata: Metadata = { title: "Skills — Sumana Kasturi" };

export default function SkillsPage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-700 tracking-tight md:text-4xl">Skills</h1>
      <p className="mt-3 text-[var(--color-secondary)]">
        Core competencies and the domains where they get applied.
      </p>
      <div className="mt-12 space-y-12">
        <SectionReveal>
          <SkillGroup title="Core" skills={profile.coreSkills} />
        </SectionReveal>
        <SectionReveal>
          <SkillGroup title="Domains" skills={profile.domains} />
        </SectionReveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Run test + build**

Run: `npm test -- SkillGroup`
Expected: PASS (1 test).
Run: `npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add components/SkillGroup.tsx app/skills/page.tsx __tests__/SkillGroup.test.tsx
git commit -m "feat: add Skills page"
```

---

## Task 8: Education & Certifications page + CertCard

**Files:**
- Create: `components/CertCard.tsx`
- Create: `app/education/page.tsx`
- Test: `__tests__/CertCard.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `__tests__/CertCard.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CertCard from "@/components/CertCard";

const cert = {
  title: "Certified Scrum Product Owner (CSPO)",
  issuer: "Scrum Alliance",
  issued: "Oct 2025",
  expires: "Oct 2027",
  credentialId: "001792547",
};

describe("CertCard", () => {
  it("renders title, issuer, and credential id", () => {
    render(<CertCard cert={cert} />);
    expect(screen.getByText(/Certified Scrum Product Owner/)).toBeInTheDocument();
    expect(screen.getByText(/Scrum Alliance/)).toBeInTheDocument();
    expect(screen.getByText(/001792547/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- CertCard`
Expected: FAIL — cannot resolve `@/components/CertCard`.

- [ ] **Step 3: Implement CertCard**

Create `components/CertCard.tsx`:
```tsx
import type { Certification } from "@/data/profile.types";
import { BadgeCheck } from "lucide-react";

export default function CertCard({ cert }: { cert: Certification }) {
  return (
    <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)] p-6">
      <div className="flex items-start gap-3">
        <BadgeCheck size={20} className="mt-0.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
        <div>
          <h3 className="font-heading text-base font-600">{cert.title}</h3>
          <p className="mt-1 text-sm text-[var(--color-secondary)]">{cert.issuer}</p>
          <p className="mt-2 text-xs text-[var(--color-secondary)]">
            Issued {cert.issued}
            {cert.expires ? ` · Expires ${cert.expires}` : ""}
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">ID: {cert.credentialId}</p>
        </div>
      </div>
    </article>
  );
}
```

- [ ] **Step 4: Implement Education page**

Create `app/education/page.tsx`:
```tsx
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import CertCard from "@/components/CertCard";
import SectionReveal from "@/components/SectionReveal";

export const metadata: Metadata = { title: "Education & Certifications — Sumana Kasturi" };

export default function EducationPage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-700 tracking-tight md:text-4xl">
        Education &amp; Certifications
      </h1>

      <SectionReveal>
        <h2 className="mt-12 font-heading text-sm font-600 uppercase tracking-widest text-[var(--color-accent)]">
          Education
        </h2>
        <ul className="mt-4 space-y-5">
          {profile.education.map((e) => (
            <li key={e.institution} className="border-l border-[var(--color-border)] pl-5">
              <p className="font-600">{e.institution}</p>
              {e.degree && <p className="text-sm text-[var(--color-secondary)]">{e.degree}</p>}
              {e.field && <p className="text-sm text-[var(--color-secondary)]">{e.field}</p>}
              <p className="text-xs text-[var(--color-secondary)]">{e.dates}</p>
            </li>
          ))}
        </ul>
      </SectionReveal>

      <SectionReveal>
        <h2 className="mt-14 font-heading text-sm font-600 uppercase tracking-widest text-[var(--color-accent)]">
          Certifications
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {profile.certifications.map((c) => (
            <CertCard key={c.credentialId} cert={c} />
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
```

- [ ] **Step 5: Run test + build**

Run: `npm test -- CertCard`
Expected: PASS (1 test).
Run: `npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add components/CertCard.tsx app/education/page.tsx __tests__/CertCard.test.tsx
git commit -m "feat: add Education and Certifications page"
```

---

## Task 9: Contact page + 404

**Files:**
- Create: `app/contact/page.tsx`
- Create: `app/not-found.tsx`
- Test: `__tests__/contact.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `__tests__/contact.test.tsx`:
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ContactPage from "@/app/contact/page";

describe("ContactPage", () => {
  it("renders LinkedIn and email links", () => {
    render(<ContactPage />);
    expect(screen.getByRole("link", { name: /LinkedIn/i })).toHaveAttribute(
      "href",
      expect.stringContaining("linkedin.com"),
    );
    const email = screen.getByRole("link", { name: /email/i });
    expect(email).toHaveAttribute("href", expect.stringContaining("mailto:"));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- contact`
Expected: FAIL — cannot resolve `@/app/contact/page`.

- [ ] **Step 3: Implement Contact page**

Create `app/contact/page.tsx`:
```tsx
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { Linkedin, Mail, MapPin } from "lucide-react";

export const metadata: Metadata = { title: "Contact — Sumana Kasturi" };

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="font-heading text-3xl font-700 tracking-tight md:text-4xl">Get in touch</h1>
      <p className="mt-3 text-[var(--color-secondary)]">
        Open to product ownership, business analysis, and PMO conversations.
      </p>

      <div className="mt-10 space-y-4">
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] p-5 transition-colors hover:border-[var(--color-accent)]"
        >
          <Linkedin size={22} className="text-[var(--color-accent)]" aria-hidden="true" />
          <span>
            <span className="block font-500">LinkedIn</span>
            <span className="block text-sm text-[var(--color-secondary)]">
              linkedin.com/in/sumana-kasturi
            </span>
          </span>
        </a>

        <a
          href={`mailto:${profile.email}`}
          className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] p-5 transition-colors hover:border-[var(--color-accent)]"
        >
          <Mail size={22} className="text-[var(--color-accent)]" aria-hidden="true" />
          <span>
            <span className="block font-500">Email</span>
            <span className="block text-sm text-[var(--color-secondary)]">{profile.email}</span>
          </span>
        </a>

        <div className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] p-5">
          <MapPin size={22} className="text-[var(--color-accent)]" aria-hidden="true" />
          <span>
            <span className="block font-500">Location</span>
            <span className="block text-sm text-[var(--color-secondary)]">{profile.location}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Implement 404**

Create `app/not-found.tsx`:
```tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-6 py-32 text-center">
      <h1 className="font-heading text-4xl font-700">404</h1>
      <p className="mt-3 text-[var(--color-secondary)]">This page does not exist.</p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-[var(--color-foreground)] px-6 py-3 text-sm font-500 text-[var(--color-background)]"
      >
        Back home
      </Link>
    </section>
  );
}
```

- [ ] **Step 5: Run test + build**

Run: `npm test -- contact`
Expected: PASS (1 test).
Run: `npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add app/contact/page.tsx app/not-found.tsx __tests__/contact.test.tsx
git commit -m "feat: add Contact page and 404"
```

---

## Task 10: Final verification pass

**Files:** none (verification + README)

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: PASS — all suites (profile, Nav, Hero, TimelineItem, SkillGroup, CertCard, contact).

- [ ] **Step 2: Production build**

Run: `npm run build`
Expected: PASS, all 5 routes + 404 listed as static.

- [ ] **Step 3: Manual visual check**

Run: `npm run dev`, open http://localhost:3000.
Verify each route loads, active nav state correct, photo renders, mobile hamburger works at 375px, links open correctly.

- [ ] **Step 4: Add README**

Create `README.md`:
```markdown
# Sumana Kasturi — Portfolio

Minimalist neutral-color portfolio built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Develop
- `npm run dev` — start dev server
- `npm test` — run Vitest suite
- `npm run build` — production build

## Content
All profile content lives in `data/profile.ts`. The contact email
`hello@sumanakasturi.com` is a placeholder — replace with the real address.
```

- [ ] **Step 5: Commit**

```bash
git add README.md
git commit -m "docs: add project README"
```

---

## Self-Review Notes

- **Spec coverage:** Home/Hero (T5), Experience (T6), Skills (T7), Education+Certs (T8), Contact (T9), Nav/Footer (T4), color tokens + fonts (T3), data from info.md (T2), scaffold + photo move (T1), a11y/reduced-motion (T3 globals + SectionReveal T5), final verify (T10). All spec sections mapped.
- **Placeholders:** Email `hello@sumanakasturi.com` is an intentional, documented placeholder (spec Open Item) — not a plan gap.
- **Type consistency:** `ExperienceEntry`, `Certification`, `EducationEntry`, `Profile` defined in T2 and reused unchanged in T6/T8. Component prop names (`entry`, `cert`, `title`/`skills`) consistent between tests and implementations.
- **Tailwind v4 note:** Plan assumes Tailwind v4 (`@import "tailwindcss"` + `@theme`) per current create-next-app. Arbitrary `font-600`/`font-700` utilities used; if the installed Tailwind version rejects them, substitute `font-semibold`/`font-bold` — behavior identical.

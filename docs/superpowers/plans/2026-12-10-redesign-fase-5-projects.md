# Redesign Fase 5 — Projects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the Projects page to match the mockup: giant `projects` headline + count, filter chips + Showcase/Index toggle, bento showcase, index rows, and a GitHub CTA.

**Architecture:** Data gains `category` + `summary`. A server `page.tsx` renders the header (HeadlineFX) and mounts one client component `ProjectsExplorer` that owns filter/layout/lightbox state and swaps between a bento Showcase and an Index list, both reusing the existing `pj`/tilt/`Button` primitives. New CSS is scoped under `.projects` in `globals.css`.

**Tech Stack:** Next.js 16 (App Router, RSC), React 19, next-intl, Tailwind v4 + hand-written CSS in `app/globals.css`, `@icons-pack/react-simple-icons`, `lucide-react`, `next/image`.

**Spec:** `docs/superpowers/specs/2026-12-10-redesign-fase-5-projects-design.md`

## Global Constraints

- No unit test runner exists. Every task gates on `npm run lint` (eslint) and `npm run build` (typecheck + build) — both must pass.
- All screenshot images render through `next/image` with `fill` + `objectFit: cover` / `objectPosition: top`; parent gets a fixed/aspect-sized box.
- Tech icons in the Index render the `tech.icon` React component (from `@icons-pack`) at 20px with `title` + `aria-label` = tech name; skip techs with no `icon`. Never use `next/image` for tech icons.
- `prefers-reduced-motion` must be honored: reveal/tilt/shot transitions already guard for it; do not add un-guarded animations.
- EN/ID parity: every new user-facing string exists in both `messages/en.json` and `messages/id.json`; every new data field is `{ en, id }` or a locale-neutral key.
- Do not modify `components/FeaturedProjects.tsx`, Navbar, Footer, or ChatDock.
- Category keys are exactly `"fullstack" | "frontend" | "ml"`.

## Review Focus

- A filter with zero matches (future data) must not crash — the page shows a small empty message instead of an empty grid.
- Switching Showcase↔Index must preserve the active category filter.
- Long project names/summaries must not overflow the `rt` headline or `row-meta` (wrap, not clip).
- Missing `liveUrl`/`sourceUrl` or missing tech `icon` must degrade gracefully (no disabled-button, no broken image/blank icon).
- Missing translation key must not throw at runtime — all new keys added to both message files.

---

### Task 1: Extend project data with `category` and `summary`

**Files:**
- Modify: `lib/data/projects.ts` (type + 5 project entries)

**Interfaces:**
- Produces: `export type ProjectCategory = "fullstack" | "frontend" | "ml"`; `Project` gains `summary: { en: string; id: string }` and `category: ProjectCategory`. `PROJECTS` stays `Project[]`.

- [ ] **Step 1: Add the type and fields**

In `lib/data/projects.ts`, add above `Project`:

```ts
export type ProjectCategory = "fullstack" | "frontend" | "ml";
```

Add to the `Project` interface, after `description`:

```ts
  summary: { en: string; id: string };
  category: ProjectCategory;
```

- [ ] **Step 2: Populate each of the 5 projects**

Add `category` and `summary` to every entry with these exact values (summary is EN first line shown in the Index; ID is a faithful translation):

| name | category | summary.en | summary.id |
|------|----------|-----------|-----------|
| Daily Tracker | `frontend` | `Habit quests, XP and ranks from E to S.` | `Quest kebiasaan, XP dan peringkat E sampai S.` |
| Job Application Tracker | `fullstack` | `Status pipeline, response-rate dashboard and Excel export.` | `Pipeline status, dashboard response rate dan ekspor Excel.` |
| PBI Belajar Bekerja | `fullstack` | `Web app for a project-based internship program.` | `Aplikasi web untuk program magang berbasis proyek.` |
| Project Himatif | `frontend` | `Landing page for a campus student organization.` | `Landing page untuk organisasi mahasiswa kampus.` |
| MelinjoScan | `ml` | `Melinjo ripeness classifier, 96.25% test accuracy.` | `Klasifikasi kematangan melinjo, akurasi uji 96.25%.` |

- [ ] **Step 3: Verify typecheck + lint**

Run: `npm run build` then `npm run lint`
Expected: both pass (FeaturedProjects still compiles; it ignores the new fields).

- [ ] **Step 4: Commit**

```bash
git add lib/data/projects.ts
git commit -m "feat(redesign): fase 5 — project category & summary data"
```

---

### Task 2: Add Projects-page i18n keys

**Files:**
- Modify: `messages/en.json` (`projects` object)
- Modify: `messages/id.json` (`projects` object)

**Interfaces:**
- Produces: message keys under `projects`: `filters.all`, `filters.fullstack`, `filters.frontend`, `filters.ml`, `showcase`, `indexView`, `indexTitle`, `moreTitle`, `moreSub`, `moreCta`, `emptyFilter`.

- [ ] **Step 1: Add EN keys**

Inside the `projects` object in `messages/en.json`, add:

```json
"filters": {
  "all": "All",
  "fullstack": "Full-stack",
  "frontend": "Front-end",
  "ml": "Machine learning"
},
"showcase": "Showcase",
"indexView": "Index",
"indexTitle": "All projects",
"moreTitle": "More experiments live on GitHub.",
"moreSub": "Smaller builds, learning projects and work in progress.",
"moreCta": "github.com/Deqii",
"emptyFilter": "No projects in this category yet."
```

- [ ] **Step 2: Add ID keys**

Inside the `projects` object in `messages/id.json`, add:

```json
"filters": {
  "all": "Semua",
  "fullstack": "Full-stack",
  "frontend": "Front-end",
  "ml": "Machine learning"
},
"showcase": "Showcase",
"indexView": "Index",
"indexTitle": "Semua proyek",
"moreTitle": "Eksperimen lainnya ada di GitHub.",
"moreSub": "Proyek kecil, pembelajaran, dan yang sedang dikerjakan.",
"moreCta": "github.com/Deqii",
"emptyFilter": "Belum ada proyek di kategori ini."
```

- [ ] **Step 3: Verify JSON + lint**

Run: `npm run build` (next-intl validates message shape at build)
Expected: pass. Fix any trailing-comma/JSON errors reported.

- [ ] **Step 4: Commit**

```bash
git add messages/en.json messages/id.json
git commit -m "feat(redesign): fase 5 — projects page i18n keys"
```

---

### Task 3: Add `.projects` styles to globals.css

**Files:**
- Modify: `app/globals.css` (append new section at end of file)

**Interfaces:**
- Produces: CSS scoped under `.projects` for classes: `ph`, `title` (with `sup`), `lede`, `ctrl`, `filters`, `chip-f`, `seg`, `sr`, `bento`, `cell`(`s5`/`s7`/`wide`/`s12`), `pj`(`tall`), `stage`, `badge`, `open`, `shot`, `shot-bar`, `shot-img`, `pj-body`, `desc`, `stack`, `acts`, `index`, `row`, `row-in`, `thumb`, `mini-win`, `mw-bar`, `rt`, `row-meta`, `row-stack`, `row-acts`, `more`. Tilt transforms come from the existing global `.pj[data-tilt]` rule — do not redefine them.

- [ ] **Step 1: Append the "Fase 5 — Projects" section**

Append to the end of `app/globals.css`. Port the mockup's `data-page="projects"` rules (mockup lines 253–313, 269–313) to `.projects`, and adapt bento/pj/stage/shot/stack/acts from the existing `.home` rules so they read the same tokens. Key selectors and values to include:

```css
/* ============================================================
   Fase 5 — Halaman Projects (filter, showcase/index)
   Scoped under .projects.
   ============================================================ */
.projects { overflow-x: clip; }
.projects .ph { padding-block: clamp(48px, 8vw, 104px) clamp(28px, 4vw, 48px); }
.projects .title-wrap { display: inline-flex; align-items: flex-start; flex-wrap: wrap; }
.projects .title { font-family: var(--fd); font-size: clamp(54px, 15vw, 176px); line-height: 0.88; letter-spacing: -0.034em; }
.projects .title-wrap sup { font: 500 clamp(13px, 1.4vw, 17px) / 1 var(--fm); letter-spacing: 0; color: var(--fg3); margin-left: 0.5em; vertical-align: top; position: relative; top: 0.9em; }
.projects .lede { margin-top: 24px; max-width: 50ch; font-size: clamp(17px, 1.6vw, 19px); color: var(--fg2); }
.projects .ctrl { display: flex; flex-wrap: wrap; gap: 14px 20px; justify-content: space-between; align-items: center; margin-bottom: 28px; }
.projects .filters { display: flex; flex-wrap: wrap; gap: 8px; }
.projects .chip-f { display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border: 1px solid var(--line); border-radius: 999px; font-size: 14px; color: var(--fg2); background: none; cursor: pointer; }
.projects .chip-f small { font: 500 11.5px var(--fm); color: var(--fg3); }
.projects .chip-f:hover { border-color: var(--line2); color: var(--fg); }
.projects .chip-f.on { background: var(--fg); color: #0a0a0a; border-color: var(--fg); }
.projects .chip-f.on small { color: inherit; opacity: 0.6; }
.projects .seg { display: inline-flex; padding: 4px; border: 1px solid var(--line); border-radius: 12px; background: var(--bg2); }
.projects .seg button { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px; border-radius: 9px; font-size: 14px; color: var(--fg2); background: none; border: 0; cursor: pointer; }
.projects .seg button:hover { color: var(--fg); }
.projects .seg button.on { background: var(--fg); color: #0a0a0a; }
.projects .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.projects .empty { color: var(--fg3); padding-block: 48px; }
```

Then add the showcase + index rules (values from mockup lines 269–313, 285–312): `.bento`, `.cell`/`.s5`/`.s7`/`.wide`/media queries, `.pj`/`.tall`/`.stage`/`.stage::before`/`.badge`/`.open`/`.shot`/`.shot-bar`(+`i` colors)/`.shot-img`/`.pj-body`/`.desc`/`.stack`→`.stack .tech`/`.acts`; and `.index`/`.row`/`.row-in`(grid `176px minmax(0,1fr) auto`)/`.thumb`/`.mini-win`/`.mw-bar`(+`i` colors)/`.thumb img`(`height:102px; object-fit:cover; object-position:top`)/`.rt`/`.row-meta`/`.row-stack`(+`img/svg` 20px)/`.row-acts`/media `max-width:900px` → `.row-in` single column; and `.more` + `.more p`/`.more p span`. Use the mockup's exact values for these selectors. Do not add `.pj[data-tilt]` transform rules.

- [ ] **Step 2: Verify build (CSS is not type-checked but must not break the import)**

Run: `npm run build`, then `npm run lint`
Expected: pass.

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "feat(redesign): fase 5 — projects page styles"
```

---

### Task 4: Create `ProjectsExplorer` client component

**Files:**
- Create: `components/ProjectsExplorer.tsx`

**Interfaces:**
- Consumes: `PROJECTS`, `type Project`, `type ProjectCategory` from `@/lib/data/projects`; `Button` from `@/components/ui/Button`; `TiltCard` from `@/components/ui/TiltCard`; `ScrollReveal` from `@/components/ui/ScrollReveal`; `useLocale`/`useTranslations` from `next-intl`; `Image` from `next/image`; icons from `lucide-react` (`ArrowUpRight`, `Link2`, `X`, `LayoutGrid`, `List`) and `SiGithub` from `@icons-pack/react-simple-icons`.
- Produces: `export default function ProjectsExplorer({ projects }: { projects: Project[] })` rendering inside a `.projects` wrapper.

- [ ] **Step 1: Write the component**

Create `components/ProjectsExplorer.tsx` with `"use client"`. Structure:

```tsx
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Link2, X, LayoutGrid, List } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { useLocale, useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import TiltCard from "@/components/ui/TiltCard";
import ScrollReveal from "@/components/ui/ScrollReveal";
import type { Project, ProjectCategory } from "@/lib/data/projects";

const CATEGORY_HUES: Record<string, [number, number]> = {
  "Job Application Tracker": [92, 127],
  "PBI Belajar Bekerja": [62, 97],
  "Daily Tracker": [225, 260],
  MelinjoScan: [165, 200],
  "Project Himatif": [145, 180],
};
const CATEGORY_ORDER: ProjectCategory[] = ["fullstack", "frontend", "ml"];

function stageBackground(name: string) { /* same 3-stop radial as FeaturedProjects */ }
```

Implement:
- `type Layout = "showcase" | "index"`; state `filter: "all" | ProjectCategory = "all"`, `layout: Layout = "showcase"`, `lightbox: string | null = null`.
- `const categories = useMemo(() => CATEGORY_ORDER.filter(c => projects.some(p => p.category === c)), [projects]);`
- `const filtered = filter === "all" ? projects : projects.filter(p => p.category === filter);`
- `counts`: `all` = projects.length; each category = projects.filter count.
- Filter chips: `All` + each category; each shows label `t("filters.all"|"filters."+c)` and `<small>{count}</small>`; `aria-pressed`/`on` class reflect active; onClick sets filter.
- Segmented toggle: two buttons (Showcase `LayoutGrid`, Index `List`) with `t("showcase")`/`t("indexView")`, `aria-pressed`, `on` class; onClick sets layout.
- `<h2 className="sr">{t("indexTitle")}</h2>`.
- If `filtered.length === 0` render `<p className="empty">{t("emptyFilter")}</p>`.
- **Showcase**: `<ul className="bento">` with `filtered.map`. First item: `<li className="cell wide s12">`; remaining alternate by index i (0-based within filtered): i=1 → `s5`, i=2 → `s7`, i=3 → `s7`, i=4 → `s5`; default `s5`. Card = `ShowcaseCard` (TiltCard with `className={i === 0 ? "tall" : undefined}`) containing stage (badge if `project.badge`, open link → `liveUrl ?? /projects`, `shot` button → `onPreview(project.image)` with width `i===0 ? "min(62%,560px)" : "min(78%,460px)"`, `Image fill sizes`), and `pj-body` (h3 name, p desc = `description[locale]`, stack techs with icon at 12px, acts: Website Button solid external if `liveUrl`, Source line external if `sourceUrl`).
- **Index**: `<ul className="index">` with `filtered.map`: `<li className="row">` → `.row-in` grid: `.thumb` (style `stageBackground`, containing `.mini-win` with `.mw-bar` 3 dots + `Image fill sizes` of screenshot) ; middle `div` with `<h3 className="rt">{name}</h3>`, `<p className="row-meta"><b>{t("filters."+category)}</b><span>{summary[locale]}</span></p>`, `<div className="row-stack">{tech icon 20px with title/aria-label, skip no-icon}</div>` ; `.row-acts` (Website/Source Buttons, same rules as showcase).
- **more CTA**: `<div className="more">` with `<p>{t("moreTitle")}<span>{t("moreSub")}</span></p>` and `<Button href="https://github.com/Deqii" external><SiGithub size={16} className="ic" />{t("moreCta")}</Button>`.
- **Lightbox**: when `lightbox`, fixed overlay (clone of `FeaturedProjects` lightbox) with `<Image src={lightbox} fill className="object-contain" />` and a close `X` button; clicking overlay closes.

Wrap the whole return in `<div className="projects">…</div>`.

- [ ] **Step 2: Verify build + lint**

Run: `npm run build` then `npm run lint`
Expected: pass (component is imported nowhere yet, but must typecheck).

- [ ] **Step 3: Commit**

```bash
git add components/ProjectsExplorer.tsx
git commit -m "feat(redesign): fase 5 — ProjectsExplorer client component"
```

---

### Task 5: Rewrite the Projects page to use the explorer

**Files:**
- Modify: `app/[locale]/projects/page.tsx` (full rewrite)

**Interfaces:**
- Consumes: `PROJECTS` from `@/lib/data/projects`; `ProjectsExplorer` from `@/components/ProjectsExplorer`; `Container` from `@/components/Container`; `HeadlineFX` from `@/components/ui/HeadlineFX`; `getTranslations` from `next-intl/server`.

- [ ] **Step 1: Rewrite the page**

Replace `app/[locale]/projects/page.tsx` with:

```tsx
import { getTranslations } from "next-intl/server";
import Container from "@/components/Container";
import HeadlineFX from "@/components/ui/HeadlineFX";
import ProjectsExplorer from "@/components/ProjectsExplorer";
import { PROJECTS } from "@/lib/data/projects";

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  const t = await getTranslations("projects");

  return (
    <Container>
      <div className="projects">
        <div className="ph">
          <div className="title-wrap">
            <HeadlineFX
              text={t("pageHeading")}
              fx="fx2"
              as="h1"
              className="title"
              ariaLabel={`${t("pageHeading")} ${PROJECTS.length}`}
              swell
            />
            <sup aria-hidden="true">{PROJECTS.length}</sup>
          </div>
          <p className="lede">{t("pageSubheading")}</p>
        </div>
        <ProjectsExplorer projects={PROJECTS} />
      </div>
    </Container>
  );
}
```

The `sup` is a sibling of the headline inside `.title-wrap`, so its CSS must be keyed on `.title-wrap`, not `.title`. Add to the Task 3 section: `.projects .title-wrap { display: inline-flex; align-items: flex-start; flex-wrap: wrap; }` and `.projects .title-wrap sup { font: 500 clamp(13px, 1.4vw, 17px) / 1 var(--fm); letter-spacing: 0; color: var(--fg3); margin-left: 0.5em; vertical-align: top; position: relative; top: 0.9em; }`. If you already added `.projects .title sup` in Task 3, keep it harmless or rename it to `.title-wrap sup`.

- [ ] **Step 2: Verify build + lint**

Run: `npm run build` then `npm run lint`
Expected: pass; no unused imports (`FadeInSection`, `HoverScale`, `ProjectImageLightbox`, `SiGithub`, `ExternalLink`, `LinkIcon` removed).

- [ ] **Step 3: Manual smoke test**

Run: `npm run dev`, open `/en/projects` and `/id/projects`. Check: giant headline + count, chips show counts (All 5, Full-stack 2, Front-end 2, Machine learning 1), chips filter, Showcase/Index toggle works and keeps filter, Index thumbs/icons/actions render, More-on-GitHub CTA links to GitHub, lightbox opens on image click, copy is EN on `/en` and ID on `/id`.

- [ ] **Step 4: Commit**

```bash
git add "app/[locale]/projects/page.tsx"
git commit -m "feat(redesign): fase 5 — projects page"
```

---

### Task 6: Final verification

**Files:** none (verification only)

- [ ] **Step 1: Full gate**

Run: `npm run lint` then `npm run build`
Expected: both clean; build has no type errors and lists `/en/projects` and `/id/projects` routes.

- [ ] **Step 2: Reduced-motion + responsive spot-check**

In devtools: emulate `prefers-reduced-motion: reduce` (no reveal/tilt/shot animation, page still usable); narrow to <1000px (bento 1 column), <900px (wide card stacks, index single column). Screenshots still fill their boxes without distortion.

- [ ] **Step 3: Commit (only if Step 1/2 required fixes)**

```bash
git add -A
git commit -m "fix(redesign): fase 5 — projects page polish"
```

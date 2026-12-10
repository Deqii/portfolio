# Redesign Fase 6 — Certificates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the Certificates page to match the mockup: per-year grouped cards with multi-category filter chips, preview mini-windows, and lightbox.

**Architecture:** A server `page.tsx` renders the header (HeadlineFX + sup count + lede) and mounts a `"use client"` `CertificatesExplorer` that owns filter + lightbox state, derives groups per year, and renders chips + `cgrid` cards. Styling is a new scoped `.certificates` section in `app/globals.css`, mirroring the `.projects` pattern. Certificate data gains `year` and multi-value `categories`.

**Tech Stack:** Next.js 16 (App Router), React 19, next-intl, lucide-react, `next/image`, Tailwind v4 + global CSS.

**Spec:** `docs/superpowers/specs/2026-12-11-redesign-fase-6-certificates-design.md`

## Global Constraints

- No test runner exists in this repo. Verification is `npx tsc --noEmit`, `npm run lint`, and `npm run build` (not unit tests). Do not add a test framework.
- All copy must exist in both `messages/en.json` and `messages/id.json` (parity).
- Category value union: `"web" | "cloud-data" | "programming" | "ai" | "other"`.
- Category counts must be: Web 4, Cloud & data 2, Programming 2, AI 2, Other 3 (multi-membership).
- Group order: 2026 → 2025 → 2024 → 2023 → undated last. Cards render in array order within a year.
- All 11 certificates keep their existing `image` (including Class Captain → `certificate-luarsekolah.webp`). The `noimg` fallback is implemented but will not appear with current data.
- Preview uses `next/image` with `fill` inside a `.shot-img` container of `aspect-ratio: 7 / 5`, `object-fit: cover`.
- Scope all new CSS under `.certificates`. Do not modify `.projects`/`.home` blocks.
- Respect `prefers-reduced-motion` for the `shot` transition.

## Review Focus

- A category chip selected with zero matches in some year must hide that year section (not render an empty `cgrid`).
- Sup count stays total (11) regardless of active filter.
- View on an image-but-no-link certificate opens the lightbox; Escape closes and restores focus; body scroll is locked while open.
- Long titles/issuers (e.g. "Microsoft Office Specialist – Excel Associate", "AI Ready ASEAN, ASEAN Foundation x Google.org") must wrap without overflowing the card.
- `next/image` previews must not collapse (fixed `7/5` container) and must not distort (`object-fit: cover`).

---

### Task 1: Data model + certificate stage helper

**Files:**
- Modify: `lib/data/certificates.ts` (whole file)
- Create: `lib/certificate-stage.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `export type CertificateCategory = "web" | "cloud-data" | "programming" | "ai" | "other";`
  - `export interface Certificate { title: string; issuer: string; date?: string; year?: number; categories: CertificateCategory[]; tags: string[]; link?: string; image?: string; }`
  - `export const CERTIFICATES: Certificate[]`
  - `export function certificateStageHue(name: string): number;` (first hue; default 200)
  - `export function certificateStageBackground(name: string): { background: string };`

> Note: do NOT modify `lib/stage-background.ts` (it is not on `main`; it belongs to the unmerged Fase 5 branch). Keep certificates self-contained.

- [ ] **Step 1: Rewrite `lib/data/certificates.ts`** with the new `CertificateCategory` type, the extended `Certificate` interface, and the 11 entries in mockup order with `year` + `categories`:

  Order + values (title → year, categories):
  1. `AI Class ASEAN` → 2026, `["ai"]`
  2. `TOEFL Prediction Test` → 2026, `["other"]`
  3. `Microsoft Office Specialist – Excel Associate` → 2025, `["other"]`
  4. `Coding Camp 2025 powered by DBS Foundation` → 2025, `["web","ai"]`
  5. `React, The Complete Guide 2025` → 2025, `["web"]`
  6. `Belajar Pengembangan Web Intermediate` → 2025, `["web"]`
  7. `Cloud Practitioner Essentials (Belajar Dasar AWS Cloud)` → 2024, `["cloud-data"]`
  8. `Java Programming` → 2023, `["programming"]`
  9. `Java Fundamentals` → 2023, `["programming"]`
  10. `Database Foundations` → 2023, `["cloud-data"]`
  11. `Certificate of Appreciation – Class Captain` → no `year`, `["web","other"]`

  Keep each entry's existing `issuer`, `date`, `tags`, `image` verbatim from the current file. Dropping `year` on the last entry means undated.

- [ ] **Step 2: Create `lib/certificate-stage.ts`** with the hue map and helper:

  ```ts
  const CERT_HUES: Record<string, [number, number]> = {
    "AI Class ASEAN": [150, 185],
    "TOEFL Prediction Test": [85, 120],
    "Microsoft Office Specialist – Excel Associate": [240, 275],
    "Coding Camp 2025 powered by DBS Foundation": [255, 290],
    "React, The Complete Guide 2025": [305, 340],
    "Belajar Pengembangan Web Intermediate": [255, 290],
    "Cloud Practitioner Essentials (Belajar Dasar AWS Cloud)": [255, 290],
    "Java Programming": [28, 63],
    "Java Fundamentals": [28, 63],
    "Database Foundations": [28, 63],
    "Certificate of Appreciation – Class Captain": [350, 25],
  };

  export function certificateStageHue(name: string) {
    return (CERT_HUES[name] ?? [200, 240])[0];
  }

  export function certificateStageBackground(name: string) {
    const [a, b] = CERT_HUES[name] ?? [200, 240];
    return {
      background: [
        `radial-gradient(120% 100% at 90% -10%, oklch(0.5 0.14 ${a} / 0.85), transparent 60%)`,
        `radial-gradient(90% 80% at 0% 110%, oklch(0.36 0.1 ${b} / 0.8), transparent 60%)`,
        `oklch(0.21 0.045 ${a})`,
      ].join(", "),
    };
  }
  ```

- [ ] **Step 3: Typecheck**

  Run: `npx tsc --noEmit`
  Expected: no errors.

- [ ] **Step 4: Commit**

  ```bash
  git add lib/data/certificates.ts lib/certificate-stage.ts
  git commit -m "feat(redesign): fase 6 — certificate year & categories data"
  ```

---

### Task 2: i18n messages (EN/ID)

**Files:**
- Modify: `messages/en.json:54-58`
- Modify: `messages/id.json:54-58`

**Interfaces:**
- Consumes: nothing.
- Produces message keys under `certificates`: `filters.all`, `filters.web`, `filters.cloudData`, `filters.programming`, `filters.ai`, `filters.other`, `undated`, `credentialCount`, `noPreview`, `view`, `filterAriaLabel`, plus existing `pageHeading`, `pageSubheading`.

- [ ] **Step 1: Update `messages/en.json`** `certificates` object to:

  ```json
  "certificates": {
    "pageHeading": "certificates",
    "pageSubheading": "Certifications and training completed.",
    "filters": {
      "all": "All",
      "web": "Web",
      "cloudData": "Cloud & data",
      "programming": "Programming",
      "ai": "AI",
      "other": "Other"
    },
    "filterAriaLabel": "Filter certificates",
    "undated": "undated",
    "credentialCount": "{count, plural, one {# credential} other {# credentials}}",
    "noPreview": "No preview added yet",
    "view": "View"
  }
  ```

  Remove the old `viewCertificate` key.

- [ ] **Step 2: Update `messages/id.json`** `certificates` object to:

  ```json
  "certificates": {
    "pageHeading": "sertifikat",
    "pageSubheading": "Sertifikasi dan pelatihan yang telah diselesaikan.",
    "filters": {
      "all": "Semua",
      "web": "Web",
      "cloudData": "Cloud & data",
      "programming": "Pemrograman",
      "ai": "AI",
      "other": "Lainnya"
    },
    "filterAriaLabel": "Filter sertifikat",
    "undated": "tanpa tanggal",
    "credentialCount": "{count, plural, one {# kredensial} other {# kredensial}}",
    "noPreview": "Belum ada pratinjau",
    "view": "Lihat"
  }
  ```

  Remove the old `viewCertificate` key.

- [ ] **Step 3: Validate JSON**

  Run: `node -e "JSON.parse(require('fs').readFileSync('messages/en.json'));JSON.parse(require('fs').readFileSync('messages/id.json'));console.log('ok')"`
  Expected: `ok`

- [ ] **Step 4: Commit**

  ```bash
  git add messages/en.json messages/id.json
  git commit -m "feat(redesign): fase 6 — certificates i18n keys"
  ```

---

### Task 3: `.certificates` CSS section

**Files:**
- Modify: `app/globals.css` (append a new section at end of file)

**Interfaces:**
- Consumes: global tokens/classes already defined (`.btn`, `.btn-line`, `.rv`).
- Produces selectors consumed by Task 4: `.certificates`, `.ph`, `.title-wrap`, `.title`, `.title-wrap sup`, `.lede`, `.ctrl`, `.filters`, `.chip-f`, `.year`, `.year-h`, `.year-n`, `.year-n.sm`, `.year-c`, `.cgrid`, `.cc-cell`, `.pj.cc` (as `.certificates .cc`), `.stage`, `.shot`, `.shot-bar`, `.shot-img`, `.noimg`, `.pj-body`, `.cc-top`, `.logo`, `.by`, `.mini`, `.cc-foot`.

- [ ] **Step 1: Append this block to `app/globals.css`** (values from mockup; scoped under `.certificates`):

  ```css
  /* ============================================================
     Fase 6 — Halaman Certificates (group per-tahun)
     Scoped under .certificates.
     ============================================================ */
  .certificates { overflow-x: clip; }
  .certificates .ph {
    padding-block: clamp(48px, 8vw, 104px) clamp(28px, 4vw, 48px);
    overflow-x: clip;
  }
  .certificates .title-wrap {
    display: inline-flex;
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .certificates .title {
    font-family: var(--fd);
    font-size: clamp(54px, 15vw, 176px);
    line-height: 0.88;
    letter-spacing: -0.034em;
    color: var(--fg);
  }
  .certificates .title-wrap sup {
    font: 500 clamp(13px, 1.4vw, 17px) / 1 var(--fm);
    letter-spacing: 0;
    color: var(--fg3);
    margin-left: 0.5em;
    vertical-align: top;
    position: relative;
    top: 0.9em;
  }
  .certificates .lede {
    margin-top: 24px;
    max-width: 50ch;
    font-size: clamp(17px, 1.6vw, 19px);
    color: var(--fg2);
  }
  .certificates .ctrl {
    display: flex;
    flex-wrap: wrap;
    gap: 14px 20px;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 28px;
  }
  .certificates .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .certificates .chip-f {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 44px;
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 999px;
    font-size: 14px;
    color: var(--fg2);
    background: none;
    cursor: pointer;
  }
  .certificates .chip-f small {
    font: 500 11.5px var(--fm);
    color: var(--fg3);
  }
  .certificates .chip-f:hover {
    border-color: var(--line2);
    color: var(--fg);
  }
  .certificates .chip-f.on {
    background: var(--fg);
    color: #0a0a0a;
    border-color: var(--fg);
  }
  .certificates .chip-f.on small {
    color: inherit;
    opacity: 0.6;
  }
  .certificates .year {
    display: grid;
    gap: 12px 40px;
    padding-block: 36px;
    border-top: 1px solid var(--line);
  }
  @media (min-width: 900px) {
    .certificates .year {
      grid-template-columns: 200px minmax(0, 1fr);
    }
  }
  .certificates .year-n {
    font: 800 clamp(52px, 6.5vw, 80px) / 0.88 var(--fd);
    font-stretch: 78%;
    letter-spacing: -0.034em;
    color: var(--fg);
  }
  .certificates .year-n.sm {
    font-size: clamp(36px, 4.2vw, 48px);
  }
  .certificates .year-c {
    margin-top: 10px;
    font-size: 14px;
    color: var(--fg3);
  }
  .certificates .cgrid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
    list-style: none;
    padding: 0;
    margin: 0;
  }
  @media (max-width: 700px) {
    .certificates .cgrid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .certificates .cc-cell {
    display: flex;
    min-width: 0;
  }
  .certificates .cc {
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    border: 1px solid var(--line);
    border-radius: 28px;
    background: var(--bg2);
    overflow: hidden;
  }
  .certificates .cc:hover {
    border-color: var(--line2);
  }
  .certificates .stage {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    flex: 1 1 auto;
    min-height: 226px;
  }
  .certificates .stage::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background-image: radial-gradient(rgb(255 255 255 / 0.13) 1px, transparent 1.3px);
    background-size: 16px 16px;
    -webkit-mask-image: linear-gradient(to bottom, #000, transparent 85%);
    mask-image: linear-gradient(to bottom, #000, transparent 85%);
  }
  .certificates .shot {
    position: absolute;
    left: 50%;
    bottom: -12px;
    width: min(84%, 460px);
    translate: -50% 0;
    border-radius: 12px 12px 0 0;
    overflow: hidden;
    background: #fff;
    border: 1px solid rgb(255 255 255 / 0.16);
    border-bottom: 0;
    box-shadow: 0 40px 70px -20px rgb(0 0 0 / 0.65);
    transition: translate 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
    text-align: left;
    padding: 0;
    display: flex;
    flex-direction: column;
    cursor: pointer;
  }
  .certificates .shot-bar {
    height: 28px;
    flex: none;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 0 12px;
    background: #1c1c1e;
    color: #a1a1a6;
    font: 500 10.5px var(--fb);
  }
  .certificates .shot-bar i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ff5f57;
    box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.2);
    flex: none;
  }
  .certificates .shot-bar i:nth-child(2) { background: #febc2e; }
  .certificates .shot-bar i:nth-child(3) { background: #28c840; }
  .certificates .shot-bar b {
    font-weight: 500;
    flex: 1;
    text-align: center;
    margin-right: 44px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .certificates .shot-img {
    position: relative;
    width: 100%;
    aspect-ratio: 7 / 5;
    flex: none;
  }
  .certificates .shot-img img { display: block; }
  .certificates .noimg {
    aspect-ratio: 7 / 5;
    display: grid;
    place-items: center;
    align-content: center;
    gap: 6px;
    background: #f1f1f1;
    color: #686868;
    font-size: 13px;
  }
  @media (hover: hover) {
    .certificates .cc:hover .shot { translate: -50% -8px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .certificates .shot { transition: none; }
  }
  .certificates .pj-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
    flex: none;
    padding: 20px 22px 22px;
  }
  .certificates .cc-top {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .certificates .logo {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: grid;
    place-items: center;
    font: 800 16px var(--fd);
    letter-spacing: -0.02em;
  }
  .certificates .cc h3 {
    font: 600 17px / 1.3 var(--fb);
    letter-spacing: -0.01em;
    color: var(--fg);
    overflow-wrap: anywhere;
  }
  .certificates .by {
    margin-top: 2px;
    color: var(--fg3);
    font-size: 14px;
    overflow-wrap: anywhere;
  }
  .certificates .mini {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .certificates .mini span {
    padding: 2px 9px;
    border: 1px solid var(--line);
    border-radius: 999px;
    font: 500 11.5px var(--fm);
    color: var(--fg3);
  }
  .certificates .cc-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: auto;
    padding-top: 6px;
  }
  .certificates .cc-foot time {
    font-size: 14px;
    color: var(--fg2);
  }
  ```

  (The `.shot` rule above already includes `cursor: pointer`. Do not add duplicate selectors.)

- [ ] **Step 2: Lint the stylesheet's consumer build** (CSS checked during build in Task 6). For now run:

  Run: `npm run lint`
  Expected: no new errors from other files.

- [ ] **Step 3: Commit**

  ```bash
  git add app/globals.css
  git commit -m "feat(redesign): fase 6 — certificates page styles"
  ```

---

### Task 4: `CertificatesExplorer` client component

**Files:**
- Create: `components/CertificatesExplorer.tsx`

**Interfaces:**
- Consumes: `CERTIFICATES`, `Certificate`, `CertificateCategory` from `@/lib/data/certificates`; `certificateStageBackground`, `certificateStageHue` from `@/lib/certificate-stage`; `Button` from `@/components/ui/Button`; `ScrollReveal` from `@/components/ui/ScrollReveal`; `useTranslations` from `next-intl`; `Image` from `next/image`; `Award`, `ExternalLink`, `X` from `lucide-react`.
- Produces: `export default function CertificatesExplorer(): JSX.Element` (no props), consumed by Task 5.

- [ ] **Step 1: Create `components/CertificatesExplorer.tsx`** with:

  - `"use client"`.
  - `type Filter = "all" | CertificateCategory;`
  - `const CATEGORY_ORDER: CertificateCategory[] = ["web", "cloud-data", "programming", "ai", "other"];`
  - `const CATEGORY_MSG: Record<CertificateCategory, string> = { web: "web", "cloud-data": "cloudData", programming: "programming", ai: "ai", other: "other" };`
  - A `groups` derivation: filter `CERTIFICATES` by `filter === "all" || cert.categories.includes(filter)`; build `Map<number, Certificate[]>` from items with `year`; produce sorted-descending year groups `{ key: string; label: string; sm: boolean; items }` then, if any item lacks `year`, append `{ key: "undated", label: t("undated"), sm: true, items: undatedItems }`.
  - `countFor(f)` = all length or count of `categories.includes(f)`.
  - Chips: `["all", ...CATEGORY_ORDER.filter((c) => CERTIFICATES.some((x) => x.categories.includes(c)))]`; label via `t(\`filters.${c === "all" ? "all" : CATEGORY_MSG[c]}\`)`; `className={\`chip-f${filter===c?" on":""}\`}`, `aria-pressed`, `onClick`.
  - Lightbox state + effect mirroring `ProjectsExplorer` (Escape, `document.body.style.overflow`, focus close button, restore last focus).
  - `CertificateCard` sub-component:
    - `<li className="cc-cell"><ScrollReveal as="article" className="cc">…</ScrollReveal></li>` (or wrap the card; `ScrollReveal` adds `rv`).
    - `<div className="stage" style={certificateStageBackground(cert.title)}>` → if `cert.image`: `<button type="button" className="shot" onClick={() => onPreview(cert.image!)} aria-label={\`Preview ${cert.title}\`}>` with `.shot-bar` (3 `<i/>` + `<b>{cert.title}</b>`) and `.shot-img` containing `<Image src={cert.image} alt={...} fill sizes="(max-width: 700px) 84vw, 460px" style={{ objectFit: "cover" }} />`. Else `<div className="shot">` with `.shot-bar` + `<div className="noimg"><Award size={24} className="ic" /><span>{t("noPreview")}</span></div>`.
    - `<div className="pj-body">` → `.cc-top` with `<div className="logo" aria-hidden="true" style={{ background: \`oklch(0.27 0.06 ${h})\`, color: \`oklch(0.86 0.12 ${h})\` }}>{cert.issuer.charAt(0).toUpperCase()}</div>` where `h = certificateStageHue(cert.title)`; and `<div><h3>{cert.title}</h3><p className="by">{cert.issuer}</p></div>`.
    - `.mini` with `cert.tags.map(tag => <span key={tag}>{tag}</span>)`.
    - `.cc-foot` with `<time>{cert.date}</time>` (empty `<span />` if undated) and the View control:
      - `cert.link` → `<Button href={cert.link} variant="line" size="sm" external>{t("view")} <ExternalLink size={14} className="ic" /></Button>`
      - else `cert.image` → `<Button variant="line" size="sm" onClick={() => onPreview(cert.image!)}>{t("view")} <ExternalLink size={14} className="ic" /></Button>`
      - else → `<Button variant="line" size="sm" disabled>{t("view")} <ExternalLink size={14} className="ic" /></Button>`
  - Render: `.ctrl` → `.filters` with `role="group"` `aria-label={t("filterAriaLabel")}`; then `groups.map(g => <section className="year" key={g.key}> ... <div className="year-h"><h2 className={\`year-n${g.sm?" sm":""}\`}>{g.label}</h2><p className="year-c">{t("credentialCount", { count: g.items.length })}</p></div><ul className="cgrid">cards</ul></section>)`. Each card is `<li className="cc-cell"><ScrollReveal as="article" className="cc">…</ScrollReveal></li>` so the `<ul>` keeps valid `li` children and the `rv` animation lands on the `article.cc`.
  - Lightbox overlay identical in behavior to `ProjectsExplorer` (role dialog, aria-modal, dark overlay, close button with ref, `next/image` `object-contain`, stopPropagation on image wrapper).

- [ ] **Step 2: Typecheck**

  Run: `npx tsc --noEmit`
  Expected: no errors (page not yet wired — component compiles standalone).

- [ ] **Step 3: Lint**

  Run: `npm run lint`
  Expected: no errors in `components/CertificatesExplorer.tsx`.

- [ ] **Step 4: Commit**

  ```bash
  git add components/CertificatesExplorer.tsx
  git commit -m "feat(redesign): fase 6 — CertificatesExplorer client component"
  ```

---

### Task 5: Server page

**Files:**
- Modify: `app/[locale]/certificates/page.tsx` (replace entirely)

**Interfaces:**
- Consumes: `getTranslations` from `next-intl/server`; `Container`; `HeadlineFX`; `CertificatesExplorer`; `CERTIFICATES`.
- Produces: the route's default async page component.

- [ ] **Step 1: Replace `app/[locale]/certificates/page.tsx`** with a server component mirroring `app/[locale]/projects/page.tsx`:

  ```tsx
  import { getTranslations } from "next-intl/server";
  import Container from "@/components/Container";
  import HeadlineFX from "@/components/ui/HeadlineFX";
  import CertificatesExplorer from "@/components/CertificatesExplorer";
  import { CERTIFICATES } from "@/lib/data/certificates";

  export default async function CertificatesPage({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }) {
    await params;
    const t = await getTranslations("certificates");

    return (
      <Container>
        <div className="certificates">
          <div className="ph">
            <div className="title-wrap">
              <HeadlineFX
                text={t("pageHeading")}
                fx="fx2"
                as="h1"
                className="title"
                ariaLabel={`${t("pageHeading")} ${CERTIFICATES.length}`}
                swell
              />
              <sup aria-hidden="true">{CERTIFICATES.length}</sup>
            </div>
            <p className="lede">{t("pageSubheading")}</p>
          </div>
          <CertificatesExplorer />
        </div>
      </Container>
    );
  }
  ```

- [ ] **Step 2: Typecheck**

  Run: `npx tsc --noEmit`
  Expected: no errors.

- [ ] **Step 3: Commit**

  ```bash
  git add "app/[locale]/certificates/page.tsx"
  git commit -m "feat(redesign): fase 6 — certificates page"
  ```

---

### Task 6: Whole-page verification

**Files:** none (verification only).

- [ ] **Step 1: Lint**

  Run: `npm run lint`
  Expected: passes, no errors.

- [ ] **Step 2: Production build (typecheck + compile)**

  Run: `npm run build`
  Expected: build succeeds; `/en/certificates` and `/id/certificates` routes generate.

- [ ] **Step 3: Manual smoke (optional)** — run `npm run dev`, open `/en/certificates` and `/id/certificates`; confirm:
  - Chips: All 11, Web 4, Cloud & data 2, Programming 2, AI 2, Other 3.
  - Groups 2026(2)/2025(4)/2024(1)/2023(3)/undated(1) with correct plural labels.
  - Selecting a chip hides empty years and recounts.
  - Clicking a preview opens the lightbox; Escape closes; body doesn't scroll behind it.
  - No console errors.

- [ ] **Step 4: Final commit** (only if Step 3 produced fixes)

  ```bash
  git add -A
  git commit -m "fix(redesign): fase 6 — verification fixes"
  ```

# Redesign Fase 8 & 9 — Content, i18n & QA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish epic #68: i18n every remaining hardcoded a11y/UI string (literal and templated) with EN/ID parity, wire `home.socials.*` in Hero, then verify the whole app passes build/lint/typecheck and the a11y/reduced-motion audit.

**Architecture:** Pure content/i18n refactor across 7 client components — replace hardcoded English `aria-label`/`alt`/`role` strings with `t(...)` calls (new keys added to `messages/{en,id}.json`). No layout, CSS, data-model, or routing changes. QA is verification-only via the repo's tsc/lint/build gate plus grep audits.

**Tech Stack:** Next.js 16 (App Router), React 19, next-intl, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-11-redesign-fase-8-9-content-qa-design.md`

## Global Constraints

- No test runner exists in this repo. Verification is `npx tsc --noEmit`, `npm run lint`, and `npm run build` (not unit tests). Do not add a test framework.
- Every new copy string must exist in BOTH `messages/en.json` and `messages/id.json` with identical key paths (parity).
- Keys are placed per existing namespace: `nav`, `chat`, `projects`, `home`. Do NOT introduce an `a11y` namespace.
- Do NOT modify `app/globals.css`, page layouts, `lib/data/*`, or routing.
- `tech.name` in `ProjectsExplorer` is data, not UI copy — leave it.
- Define "no hardcoded EN" as: no English literal text in `aria-label`/`alt`/`placeholder`/`role` attributes, whether string literal or template literal. All must route through `t(...)` (interpolation `{name}` allowed).
- `ProjectImageLightbox` is currently unused (dead code) — i18n it for consistency but do NOT delete it in this plan.
- Do not commit `docs/superpowers/specs/2026-12-10-redesign-fase-4-home-design.md` (pre-existing untracked file, out of scope).

## Review Focus

- Missing ID translation: a key present in `en.json` but absent in `id.json` must fail the parity script, not silently fall back to English at runtime.
- Templated labels: `Open {name}` / `Preview {name}` / `{name} screenshot` / `Enlarge {name}` must render the interpolated value (no literal `{name}` leaking) in both locales.
- Hero social labels: an unknown `link.label` must not throw or print `socials.undefined` — it falls back to the raw label.
- `TeamMarquee`/`TechMarquee` and lightbox `Close` labels must stay correct after refactor (the refactor must not drop the `aria-label` entirely).
- Build-time next-intl: an unknown key path throws in StrictMode/some setups — ensure no `t()` is called with a key that was not added.

---

### Task 1: Add all new i18n keys (EN + ID) and parity script

**Files:**
- Modify: `messages/en.json`
- Modify: `messages/id.json`

**Interfaces:**
- Consumes: nothing.
- Produces: the following key paths in BOTH files (used by Tasks 2–4):
  - `nav.brandAria`, `nav.primaryAria`, `nav.downloadResumeAria`, `nav.toggleThemeAria`, `nav.switchLangAria`
  - `chat.assistantAria`, `chat.messageAria`
  - `projects.filterAriaLabel`, `projects.layoutAriaLabel`, `projects.previewAriaLabel`, `projects.closeLabel`, `projects.fullSizeAlt`, `projects.openAria`, `projects.previewAria`, `projects.screenshotAlt`, `projects.enlargeAria`
  - `home.portraitAlt`, `home.techStackAria`
  - (`home.socials.*` already exist — linkedin/github/email; unchanged.)

- [ ] **Step 1: Add the new keys to `messages/en.json`**

Merge these into the existing `nav`, `chat`, `projects`, `home` objects:

```json
"nav": { "brandAria": "tio.dev, home", "primaryAria": "Primary", "downloadResumeAria": "Download resume", "toggleThemeAria": "Toggle dark mode", "switchLangAria": "Switch language" }
"chat": { "assistantAria": "Chat assistant", "messageAria": "Message" }
"projects": { "filterAriaLabel": "Filter projects", "layoutAriaLabel": "Layout", "previewAriaLabel": "Screenshot preview", "closeLabel": "Close", "fullSizeAlt": "Full size screenshot", "openAria": "Open {name}", "previewAria": "Preview {name}", "screenshotAlt": "{name} screenshot", "enlargeAria": "Enlarge {name}" }
"home": { "portraitAlt": "Tio in a graduation sash, standing on a staircase outdoors", "techStackAria": "Tech stack" }
```

- [ ] **Step 2: Add the same keys to `messages/id.json`**

```json
"nav": { "brandAria": "tio.dev, beranda", "primaryAria": "Utama", "downloadResumeAria": "Unduh resume", "toggleThemeAria": "Ubah mode gelap", "switchLangAria": "Ganti bahasa" }
"chat": { "assistantAria": "Asisten chat", "messageAria": "Pesan" }
"projects": { "filterAriaLabel": "Filter proyek", "layoutAriaLabel": "Tata letak", "previewAriaLabel": "Pratinjau tangkapan layar", "closeLabel": "Tutup", "fullSizeAlt": "Tangkapan layar ukuran penuh", "openAria": "Buka {name}", "previewAria": "Pratinjau {name}", "screenshotAlt": "Tangkapan layar {name}", "enlargeAria": "Perbesar {name}" }
"home": { "portraitAlt": "Tio memakai selempang wisuda, berdiri di tangga luar ruangan", "techStackAria": "Tumpukan teknologi" }
```

- [ ] **Step 3: Verify parity (key sets identical)**

Run:
```bash
node -e "const f=(d,p='')=>Object.entries(d).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]);const en=f(require('./messages/en.json')).sort(),id=f(require('./messages/id.json')).sort();const a=en.filter(k=>!id.includes(k)),b=id.filter(k=>!en.includes(k));if(a.length||b.length){console.error('MISSING in ID:',a,'MISSING in EN:',b);process.exit(1)}console.log('parity ok',en.length)"
```
Expected: `parity ok <N>` (N = total keys; no MISSING output).

- [ ] **Step 4: Commit**

```bash
git add messages/en.json messages/id.json
git commit -m "feat(redesign): fase 8 — a11y i18n keys (en/id)"
```

---

### Task 2: i18n Navbar + ChatDock + TechMarquee (simple labels)

**Files:**
- Modify: `components/Navbar.tsx` (lines ~36, 40, 59, 65, 77)
- Modify: `components/ChatDock.tsx` (lines ~118, 159)
- Modify: `components/TechMarquee.tsx` (line ~45)

**Interfaces:**
- Consumes: keys from Task 1 (`nav.brandAria`, `nav.primaryAria`, `nav.downloadResumeAria`, `nav.toggleThemeAria`, `nav.switchLangAria`, `chat.assistantAria`, `chat.messageAria`, `home.techStackAria`).
- Produces: no exports; UI strings routed through `t(...)`.

- [ ] **Step 1: Navbar** — `Navbar.tsx` already has `const t = useTranslations("nav")`. Replace the hardcoded `aria-label` values:

```tsx
<Link href="/" className="brand" aria-label={t("brandAria")}>
<nav className="pill" aria-label={t("primaryAria")}>
<a href={RESUME_HREF} download aria-label={t("downloadResumeAria")} className="icon-btn">
<IconButton aria-label={t("toggleThemeAria")} onClick={toggleTheme}>
<Link href={pathname} locale={otherLocale} aria-label={t("switchLangAria")} className="lang">
```

- [ ] **Step 2: ChatDock** — already has `const t = useTranslations("chat")`. Replace:

```tsx
aria-label={t("assistantAria")}                 // was "Chat assistant" (line ~118)
aria-label={t("messageAria")}                   // was "Message" (line ~159)
```

- [ ] **Step 3: TechMarquee** — this is a **sync server component** (no `"use client"`, rendered from `app/[locale]/page.tsx`). `useTranslations` (client hook) is NOT valid here. Convert it to an async server component:

```tsx
import { getTranslations } from "next-intl/server";
// ...
export default async function TechMarquee() {
  const t = await getTranslations("home");
  // ...
```

Then replace:

```tsx
<section className="band" aria-label={t("techStackAria")}>
```
(No other changes to `TechMarquee`; `Home` in `app/[locale]/page.tsx` stays as-is — Next.js supports rendering an async server component from a sync parent.)

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add components/Navbar.tsx components/ChatDock.tsx components/TechMarquee.tsx
git commit -m "feat(redesign): fase 8 — i18n navbar, chat, tech marquee labels"
```

---

### Task 3: i18n Hero (portrait alt + social labels)

**Files:**
- Modify: `components/Hero.tsx` (line ~65 aria-label, line ~83 alt)

**Interfaces:**
- Consumes: `home.socials.{linkedin|github|email}` (existing), `home.portraitAlt` (Task 1).
- Produces: adds a module-level typed map `SOCIAL_KEY`.

- [ ] **Step 1: Add the typed social-key map** near the top of `Hero.tsx` (after the `socialIcons` const):

```tsx
const SOCIAL_KEY = {
  Email: "email",
  LinkedIn: "linkedin",
  GitHub: "github",
} as const;
```

- [ ] **Step 2: Use it for the social `aria-label`** — replace `aria-label={link.label}` (line ~65):

```tsx
aria-label={t(`socials.${SOCIAL_KEY[link.label as keyof typeof SOCIAL_KEY] ?? "email"}`)}
```

(`Hero` already has `const t = useTranslations("home")`.)

- [ ] **Step 3: Replace the portrait `alt`** (line ~83):

```tsx
alt={t("portraitAlt")}
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add components/Hero.tsx
git commit -m "feat(redesign): fase 8 — i18n hero portrait + social labels"
```

---

### Task 4: i18n both project explorers (literal + templated labels)

**Files:**
- Modify: `components/ProjectsExplorer.tsx` (lines ~62, 74, 85, 146, 157, 252, 267, 337, 345, 356)
- Modify: `components/FeaturedProjects.tsx` (lines ~38, 50, 61, 155, 163)
- Modify: `components/ProjectImageLightbox.tsx` (lines ~51, 67, 76)

**Interfaces:**
- Consumes: `projects.openAria`, `projects.previewAria`, `projects.screenshotAlt`, `projects.enlargeAria`, `projects.filterAriaLabel`, `projects.layoutAriaLabel`, `projects.previewAriaLabel`, `projects.closeLabel`, `projects.fullSizeAlt` (Task 1).
- Produces: no exports; both explorers + lightbox route all labels through `t(...)`.

- [ ] **Step 1: ProjectsExplorer** — already has `const t = useTranslations("projects")`. Replace each:

```tsx
aria-label={t("openAria", { name: project.name })}       // was `Open ${project.name}`
aria-label={t("previewAria", { name: project.name })}    // was `Preview ${project.name}`
alt={t("screenshotAlt", { name: project.name })}         // was `${project.name} screenshot`
aria-label={t("filterAriaLabel")}                         // was "Filter projects" (role group)
aria-label={t("layoutAriaLabel")}                         // was "Layout" (role group)
aria-label={t("previewAriaLabel")}                        // was "Screenshot preview"
aria-label={t("closeLabel")}                              // was "Close"
alt={t("fullSizeAlt")}                                    // was "Full size screenshot"
```
(Leave `aria-label={tech.name}` at line ~181 unchanged — it is data.)

- [ ] **Step 2: FeaturedProjects** — already has `const t = useTranslations("projects")`. Replace:

```tsx
aria-label={t("openAria", { name: project.name })}
aria-label={t("previewAria", { name: project.name })}
alt={t("screenshotAlt", { name: project.name })}
aria-label={t("closeLabel")}      // line ~155
alt={t("fullSizeAlt")}            // line ~163
```

- [ ] **Step 3: ProjectImageLightbox** — add `import { useTranslations } from "next-intl";` and `const t = useTranslations("projects");` in the component body (it currently has none). Replace:

```tsx
aria-label={t("enlargeAria", { name: alt })}   // was `Enlarge ${alt}` (line ~51)
aria-label={t("closeLabel")}                   // was "Close" (line ~67)
alt={t("fullSizeAlt")}                         // was "Full size screenshot" (line ~76)
```
(Keep the existing `aria-label={alt}` at line ~59 — `alt` is the caller-provided description, not UI copy.)

- [ ] **Step 4: Typecheck + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add components/ProjectsExplorer.tsx components/FeaturedProjects.tsx components/ProjectImageLightbox.tsx
git commit -m "feat(redesign): fase 8 — i18n project explorers + lightbox labels"
```

---

### Task 5: Fase 9 QA — build + audit

**Files:** none (verification only).

- [ ] **Step 1: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: success; routes for `/en`,`/id` and `/[locale]/{projects,certificates,contact}` present.

- [ ] **Step 4: Audit — no hardcoded English in aria/alt/role/placeholder**

Run:
```bash
grep -rn 'aria-label="[A-Za-z]\|alt="[A-Za-z]\|placeholder="[A-Za-z]' components/ || echo "clean"
```
Expected: `clean` OR only matches inside `t(...)`-derived expressions. Manually confirm every hit in Task 2–4 files is now templated (no bare English literal). `ProjectImageLightbox`'s `aria-label={alt}` is allowed (dynamic prop, not copy).

- [ ] **Step 5: Audit — parity script passes**

Run the Step 3 command from Task 1.
Expected: `parity ok <N>`.

- [ ] **Step 6: Audit — focused checks (read, not automate)**

Confirm by reading code: `:focus-visible` token present in `app/globals.css`; Navbar sets `aria-current="page"`; reduced-motion blocks present (`grep -c "prefers-reduced-motion" app/globals.css` → ≥ 16). Record results in the commit/ledger.

- [ ] **Step 7: Commit (only if Steps 1–6 required fixes)**

```bash
git add -A
git commit -m "fix(redesign): fase 9 — QA audit fixes"
```

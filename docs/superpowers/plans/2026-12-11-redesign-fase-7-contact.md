# Redesign Fase 7 — Contact Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the Contact page to match the mockup: giant `contact` headline, big email row with Send + accessible Copy-to-clipboard, a "hello from bandung" postcard, LinkedIn/GitHub link rows + Download Resume, and a Based in / Availability aside.

**Architecture:** `app/[locale]/contact/page.tsx` becomes a server component (Fase 6 pattern) wrapped in `<div className="contact"><Container>`. A new `"use client"` `ContactActions` owns the email row (mailto link, Send email button, Copy email button with copied state + `aria-live`). Static header, postcard, links, and aside are server-rendered; reveal via `ScrollReveal`. Styling is a new scoped `.contact` block in `app/globals.css`, reusing the global `.btn`/`.btn-solid`/`.btn-line` primitives.

**Tech Stack:** Next.js 16 (App Router), React 19, next-intl, lucide-react, `next/image`, Tailwind v4 + global CSS.

**Spec:** `docs/superpowers/specs/2026-12-11-redesign-fase-7-contact-design.md`

## Global Constraints

- No test runner exists in this repo. Verification is `npx tsc --noEmit`, `npm run lint`, and `npm run build` (not unit tests). Do not add a test framework.
- All copy must exist in both `messages/en.json` and `messages/id.json` (parity). Exact strings are in the spec's Copy/i18n section.
- New CSS selector prefix is `.contact`; do NOT modify `.home`/`.projects`/`.certificates`/`.chat` blocks.
- Reuse global `.btn`/`.btn-solid`/`.btn-line`/`.btn-sm` — do not redefine them.
- Wrap the page as `<div className="contact"><Container>…</Container></div>` (matches `.home`); `Container` renders `.wrap`.
- Page root is a **server component** using `getTranslations("contact")`; only `ContactActions` is `"use client"`.
- `ContactActions` props are exactly: `email: string; sendLabel: string; copyLabel: string; copiedLabel: string; copyAriaLabel: string`.
- Copy uses `navigator.clipboard.writeText` with an `execCommand("copy")` textarea fallback; reset after 2000ms; announced via `aria-live="polite"`.
- Portrait uses `next/image` (repo ESLint enables `@next/next/no-img-element` via core-web-vitals) with `unoptimized` (SVG).
- Respect `prefers-reduced-motion` for copy icon/label transitions.
- Download Resume links to `/img/resume.pdf` with `download`; Send email + email link use `mailto:`.

## Review Focus

- Copy fails (clipboard API unavailable / permission denied): the fallback still copies and the ✓ state appears; if both fail, no false "Copied!".
- Copy state resets after ~2s — double-clicking does not leave a stuck ✓.
- `aria-live` region announces the copied message once per copy (screen reader), without announcing on mount.
- Long email or narrow viewport: the big email wraps (`overflow-wrap: anywhere`) and never overflows the page (page root has `overflow-x: clip`).
- EN/ID parity: switching locale shows translated Send/Copy/Copied/aside labels; no missing-key warnings.

---

### Task 1: Contact data + i18n copy

**Files:**
- Modify: `lib/data/contact.ts` (append exports)
- Modify: `messages/en.json` (`contact` object)
- Modify: `messages/id.json` (`contact` object)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `export const CONTACT_EMAIL: string;` — `"tioprayudha04@gmail.com"`
  - `export interface ContactAside { location: string; timezone: string; }`
  - `export const CONTACT_ASIDE: ContactAside;` — `{ location: "Bandung, Indonesia", timezone: "WIB (UTC+7)" }`
  - Keeps existing `ContactLink`, `CONTACT_LINKS`.

- [ ] **Step 1: Append the new exports to `lib/data/contact.ts`**

After the existing `CONTACT_LINKS` array, append:

```ts
export const CONTACT_EMAIL = "tioprayudha04@gmail.com";

export interface ContactAside {
  location: string;
  timezone: string;
}

export const CONTACT_ASIDE: ContactAside = {
  location: "Bandung, Indonesia",
  timezone: "WIB (UTC+7)",
};
```

- [ ] **Step 2: Add the copy keys to `messages/en.json`**

Add these keys inside the existing `contact` object (keep `pageHeading`, `pageSubheading`, `downloadResume`):

```json
"sendEmail": "Send email",
"copyEmail": "Copy email",
"copied": "Copied!",
"copyAriaLabel": "Copy email address",
"basedIn": "Based in",
"availability": "Availability",
"openToWork": "Open to work",
"availabilityNote": "Full-time roles, remote work and freelance projects.",
"postcardAlt": "Illustrated postcard: a volcano at sunset above city lights, with a stamp and a Bandung postmark"
```

- [ ] **Step 3: Add the same keys to `messages/id.json`**

```json
"sendEmail": "Kirim email",
"copyEmail": "Salin email",
"copied": "Tersalin!",
"copyAriaLabel": "Salin alamat email",
"basedIn": "Berdomisili di",
"availability": "Ketersediaan",
"openToWork": "Terbuka untuk kerja",
"availabilityNote": "Posisi penuh waktu, kerja remote, dan proyek freelance.",
"postcardAlt": "Postcard ilustrasi: gunung api saat senja di atas lampu kota, dengan perangko dan cap pos Bandung"
```

- [ ] **Step 4: Verify JSON parses and keys exist**

Run: `node -e "const en=require('./messages/en.json'),id=require('./messages/id.json');['sendEmail','copyEmail','copied','copyAriaLabel','basedIn','availability','openToWork','availabilityNote','postcardAlt'].forEach(k=>{if(!en.contact[k]||!id.contact[k])throw new Error('missing '+k)});console.log('ok')"`
Expected: prints `ok`

- [ ] **Step 5: Commit**

```bash
git add lib/data/contact.ts messages/en.json messages/id.json
git commit -m "feat(redesign): fase 7 — contact data + i18n copy"
```

---

### Task 2: ContactActions client component (email row + copy)

**Files:**
- Create: `components/ContactActions.tsx`

**Interfaces:**
- Consumes: `next-intl` hooks not needed (labels passed as props); `Button` from `@/components/ui/Button` for the Send email button; `lucide-react` `Mail` icon.
- Produces: `export default function ContactActions(props: { email: string; sendLabel: string; copyLabel: string; copiedLabel: string; copyAriaLabel: string }): JSX.Element`
  - Renders `<div className="mail-row">` containing: `<a className="mail-big" href={`mailto:${email}`}>{email}</a>`, a `Button` (variant `line`, `href` mailto) labeled `sendLabel` with `Mail` icon, a raw `<button className="btn btn-line cp">` copy button, and `<span className="sr" aria-live="polite">`.

- [ ] **Step 1: Create `components/ContactActions.tsx`**

```tsx
"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Mail, Copy, Check } from "lucide-react";
import Button from "@/components/ui/Button";

interface ContactActionsProps {
  email: string;
  sendLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyAriaLabel: string;
}

export default function ContactActions({
  email,
  sendLabel,
  copyLabel,
  copiedLabel,
  copyAriaLabel,
}: ContactActionsProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mailto = `mailto:${email}`;

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = useCallback(() => {
    const done = () => {
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    };

    const fallback = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) done();
      } catch {
        /* https://developer.mozilla.org/en-US/docs/Web/API/Document/execCommand */
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(done, fallback);
    } else {
      fallback();
    }
  }, [email]);

  return (
    <div className="mail-row">
      <a className="mail-big" href={mailto}>
        {email}
      </a>
      <Button href={mailto} variant="line">
        <Mail size={16} className="ic" />
        {sendLabel}
      </Button>
      <button
        type="button"
        className={copied ? "btn btn-line cp done" : "btn btn-line cp"}
        onClick={copy}
        aria-label={copyAriaLabel}
      >
        <span className="cp-ic" aria-hidden="true">
          <Copy className="ic cpy" size={16} />
          <Check className="ic chk" size={16} />
        </span>
        <span className="cp-t">{copied ? copiedLabel : copyLabel}</span>
      </button>
      <span className="sr" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck the component**

Run: `npx tsc --noEmit`
Expected: no errors. (Page not wired yet; if unused-import lint fires it is only on the page task.)

- [ ] **Step 3: Commit**

```bash
git add components/ContactActions.tsx
git commit -m "feat(redesign): fase 7 — ContactActions client component"
```

---

### Task 3: Rewrite the Contact page (server component)

**Files:**
- Modify: `app/[locale]/contact/page.tsx` (full rewrite)
- Uses asset: `public/img/contact-postcard.svg` (already present)

**Interfaces:**
- Consumes: `getTranslations("contact")`, `Container`, `HeadlineFX`, `ScrollReveal`, `Button`, `ContactActions` (Task 2), `CONTACT_LINKS`/`CONTACT_EMAIL`/`CONTACT_ASIDE` (Task 1), `next/image`, `lucide-react` icons.
- Produces: the rendered Contact page — no exported symbols.

- [ ] **Step 1: Rewrite `app/[locale]/contact/page.tsx`**

```tsx
import Image from "next/image";
import { Download, Link as LinkIcon, ArrowUpRight } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { getTranslations } from "next-intl/server";
import Container from "@/components/Container";
import HeadlineFX from "@/components/ui/HeadlineFX";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Button from "@/components/ui/Button";
import ContactActions from "@/components/ContactActions";
import { CONTACT_LINKS, CONTACT_EMAIL, CONTACT_ASIDE } from "@/lib/data/contact";

const linkIcons = { LinkedIn: LinkIcon, GitHub: SiGithub } as const;

export default async function ContactPage() {
  const t = await getTranslations("contact");

  const links = CONTACT_LINKS.filter((l) => l.label !== "Email");

  return (
    <div className="contact">
      <Container>
        <div className="c-hero">
          <div>
            <div className="ph">
              <HeadlineFX
                text={t("pageHeading")}
                fx="fx2"
                as="h1"
                className="title"
                ariaLabel={t("pageHeading")}
                swell
              />
              <p className="lede">{t("pageSubheading")}</p>
            </div>
            <ContactActions
              email={CONTACT_EMAIL}
              sendLabel={t("sendEmail")}
              copyLabel={t("copyEmail")}
              copiedLabel={t("copied")}
              copyAriaLabel={t("copyAriaLabel")}
            />
          </div>
          <figure className="portrait">
            <div className="frame">
              <Image
                src="/img/contact-postcard.svg"
                alt={t("postcardAlt")}
                fill
                unoptimized
                sizes="(max-width: 899px) 220px, 320px"
                className="object-cover"
              />
              <p className="pc-hi" aria-hidden="true">
                hello from
                <br />
                bandung
              </p>
            </div>
          </figure>
        </div>

        <div className="c-grid">
          <div>
            <ul className="links">
              {links.map((link) => {
                const Icon =
                  linkIcons[link.label as keyof typeof linkIcons] ?? link.icon;
                return (
                  <ScrollReveal as="li" key={link.label}>
                    <a
                      className="link-row"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="ico">
                        <Icon size={19} className="ic" />
                      </span>
                      <span>
                        <span className="lbl">{link.label}</span>
                        <span className="val">{link.value}</span>
                      </span>
                      <ArrowUpRight className="ic go" size={22} />
                    </a>
                  </ScrollReveal>
                );
              })}
            </ul>
            <ScrollReveal className="c-cta">
              <Button href="/img/resume.pdf" variant="solid">
                <Download size={16} className="ic" />
                {t("downloadResume")}
              </Button>
            </ScrollReveal>
          </div>

          <ScrollReveal as="dl" className="aside">
            <div>
              <dt>{t("basedIn")}</dt>
              <dd>
                {CONTACT_ASIDE.location}
                <small>{CONTACT_ASIDE.timezone}</small>
              </dd>
            </div>
            <div>
              <dt>{t("availability")}</dt>
              <dd>
                <span className="status">
                  <span className="dot" aria-hidden="true" />
                  {t("openToWork")}
                </span>
              </dd>
              <dd className="avail">{t("availabilityNote")}</dd>
            </div>
          </ScrollReveal>
        </div>

        <div className="c-bottom-space" />
      </Container>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: no errors (no `@next/next/no-img-element` because `next/image` is used).

- [ ] **Step 4: Commit**

```bash
git add "app/[locale]/contact/page.tsx"
git commit -m "feat(redesign): fase 7 — contact page"
```

---

### Task 4: Contact page styles

**Files:**
- Modify: `app/globals.css` (append a new scoped `.contact` block after the last section)

**Interfaces:**
- Consumes: global tokens (`--fg`, `--fg2`, `--fg3`, `--line`, `--line2`, `--bg`, `--bg2`, `--bg3`, `--fd`, `--fm`, `--fb`), `.btn` primitives, `.hd`/`.rv` classes.
- Produces: styles for `.contact` + descendants: `.c-hero`, `.ph`, `.title`, `.lede`, `.portrait`, `.frame`, `.pc-hi`, `.mail-row`, `.mail-big`, `.cp`, `.cp-ic`, `.cpy`, `.chk`, `.cp-t`, `.sr`, `.c-grid`, `.links`, `.link-row`, `.ico`, `.lbl`, `.val`, `.go`, `.c-cta`, `.aside`, `.status`, `.dot`, `.avail`, `.c-bottom-space`.

- [ ] **Step 1: Append the `.contact` block to the end of `app/globals.css`**

```css
/* ============================================================
   Fase 7 — Halaman Contact (postcard, copy email)
   Scoped under .contact.
   ============================================================ */
.contact {
  overflow-x: clip;
}
.contact .ph {
  padding-block: clamp(48px, 8vw, 104px) 0;
}
.contact .title {
  font-family: var(--fd);
  font-size: clamp(54px, 15vw, 176px);
  line-height: 0.88;
  letter-spacing: -0.034em;
  color: var(--fg);
}
.contact .lede {
  margin-top: 24px;
  max-width: 50ch;
  font-size: clamp(17px, 1.6vw, 19px);
  color: var(--fg2);
}
.contact .c-hero {
  display: grid;
  gap: 36px;
  align-items: end;
}
@media (min-width: 900px) {
  .contact .c-hero {
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 72px;
  }
}
.contact .portrait {
  position: relative;
  width: min(100%, 320px);
  justify-self: end;
  margin-top: 24px;
}
.contact .portrait::before {
  content: "";
  position: absolute;
  inset: 0;
  border: 1px solid var(--line2);
  border-radius: 14px;
  rotate: -5deg;
}
.contact .frame {
  position: relative;
  rotate: 3deg;
  aspect-ratio: 420 / 448;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 36px 70px -30px rgb(0 0 0 / 0.75);
  background: var(--bg3);
  container-type: inline-size;
}
.contact .frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.contact .pc-hi {
  position: absolute;
  left: 7%;
  top: 6.5%;
  margin: 0;
  font-family: var(--fd);
  font-weight: 800;
  font-stretch: 78%;
  letter-spacing: -0.034em;
  line-height: 0.88;
  font-size: 12.5cqw;
  color: oklch(0.97 0.02 85);
  text-shadow: 0 2px 18px rgb(20 10 50 / 0.45);
}
@media (max-width: 899px) {
  .contact .portrait {
    justify-self: start;
    width: 220px;
    margin-left: 8px;
  }
}
.contact .mail-row {
  margin-top: clamp(36px, 5vw, 64px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px 28px;
}
.contact .mail-big {
  font: 800 clamp(26px, 4.4vw, 56px) / 1 var(--fd);
  font-stretch: 80%;
  letter-spacing: -0.04em;
  padding-bottom: 8px;
  border-bottom: 3px solid var(--line2);
  overflow-wrap: anywhere;
  color: var(--fg);
}
.contact .mail-big:hover {
  border-color: var(--fg);
}
.contact .mail-row .btn .ic {
  width: 16px;
  height: 16px;
}
.contact .cp-ic {
  position: relative;
  width: 16px;
  height: 16px;
  flex: none;
}
.contact .cp-ic .ic {
  position: absolute;
  inset: 0;
}
.contact .cp .cpy {
  transition: opacity 0.2s, scale 0.2s;
}
.contact .cp .chk {
  opacity: 0;
  transition: opacity 0.15s;
}
.contact .cp.done .cpy {
  opacity: 0;
  scale: 0.6;
}
.contact .cp.done .chk {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .contact .cp .cpy,
  .contact .cp .chk {
    transition: none;
  }
}
.contact .sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.contact .c-grid {
  display: grid;
  gap: 48px;
  margin-top: clamp(48px, 7vw, 88px);
  align-items: start;
}
@media (min-width: 900px) {
  .contact .c-grid {
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 72px;
  }
}
.contact .links {
  border-top: 1px solid var(--line);
  list-style: none;
  padding: 0;
  margin: 0;
}
.contact .links li {
  border-bottom: 1px solid var(--line);
}
.contact .link-row {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) auto;
  gap: 16px;
  align-items: center;
  padding: 22px 4px;
  text-decoration: none;
  color: inherit;
}
.contact .link-row:hover {
  background: var(--bg2);
}
.contact .link-row .ico {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--bg3);
  font-size: 19px;
}
.contact .lbl {
  display: block;
  font: 700 24px / 1.1 var(--fd);
  font-stretch: 90%;
  letter-spacing: -0.025em;
}
.contact .val {
  display: block;
  margin-top: 4px;
  color: var(--fg3);
  font: 400 13.5px var(--fm);
  overflow-wrap: anywhere;
}
.contact .go {
  font-size: 22px;
  color: var(--fg3);
}
.contact .c-cta {
  margin-top: 32px;
}
.contact .aside {
  border: 1px solid var(--line);
  border-radius: 28px;
  padding: 26px;
  background: var(--bg2);
  display: grid;
  gap: 22px;
  margin: 0;
}
.contact .aside dt {
  color: var(--fg3);
  font-size: 13.5px;
}
.contact .aside dd {
  margin: 2px 0 0;
  font-size: 17px;
  line-height: 1.4;
  font-weight: 500;
}
.contact .aside dd small {
  display: block;
  margin-top: 2px;
  color: var(--fg3);
  font: 400 13px var(--fm);
  font-weight: 400;
}
.contact .status {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 14px 7px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  font-size: 13.5px;
  color: var(--fg2);
  background: var(--bg);
  margin-top: 2px;
}
.contact .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
}
.contact .avail {
  font-weight: 400;
  font-size: 15px;
  color: var(--fg2);
  margin-top: 10px;
}
.contact .c-bottom-space {
  height: clamp(56px, 8vw, 112px);
}
```

- [ ] **Step 2: Build to verify CSS compiles into the pipeline**

Run: `npm run build`
Expected: build succeeds (compile + lint + typecheck).

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "feat(redesign): fase 7 — contact page styles"
```

---

### Task 5: Final verification

**Files:** none (verification only).

- [ ] **Step 1: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: success, `/contact` route present for both locales.

- [ ] **Step 4: Manual smoke (dev)**

Run: `npm run dev`, open `/en/contact` and `/id/contact`. Confirm: copy button copies the email and shows ✓ + reset after ~2s; Send email and the big email link open a mailto; portrait postcard renders with "hello from bandung" overlay; links + Download Resume work; aside shows Based in/Availability; EN/ID labels differ. Then stop the dev server.

- [ ] **Step 5: Commit (if Step 4 required fixes)**

```bash
git add -A
git commit -m "fix(redesign): fase 7 — contact smoke-test fixes"
```

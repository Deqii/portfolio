# Redesign Fase 7 — Halaman Contact (postcard, copy email)

Issue: [#67](https://github.com/Deqii/portfolio/issues/67)
Tanggal: 2026-12-11
Depends on: Fase 1 (tokens/fonts/wrap shell), Fase 2 (primitives: Button, HeadlineFX, ScrollReveal, IconButton), Fase 3 (navbar/footer/chat). Semua sudah ada/merge.

## Intent

Menyesuaikan halaman Contact (`app/[locale]/contact/page.tsx`) dengan mockup `mockups/tio-dev-mockup.html` (`data-page="contact"`, markup line 896–905, CSS line 532–670). Hasil akhir: judul raksasa `contact` dengan efek per-huruf + lede, baris email besar + tombol **Send email** + tombol **Copy email** (copy-to-clipboard dengan state ✓), portrait postcard "hello from bandung" (ilustrasi SVG ter-embed), daftar `links` (LinkedIn/GitHub) + CTA **Download Resume**, dan aside **Based in / Availability** (status dot "Open to work").

## Goals

- Header: H1 `contact` (`HeadlineFX` `fx2` + `swell`, pola Fase 5/6) + lede dari `contact.pageSubheading`.
- Baris email: alamat email besar (link `mailto:`), tombol **Send email** (`mailto:`), tombol **Copy email** yang menyalin email ke clipboard. Saat sukses: ikon berubah ke ✓, label berganti ("Copied!"), lalu kembali setelah ±2s. State diumumkan via `aria-live="polite"` (`sr`-only).
- Portrait postcard: `<figure class="portrait">` berisi `<div class="frame">` dengan ilustrasi `public/img/contact-postcard.svg` (di-extract dari mockup) + overlay teks "hello from bandung". Frame sedikit miring (rotate 3deg) + outline miring -5deg (pseudo `::before`), mengikuti mockup.
- `links`: daftar baris LinkedIn + GitHub (dari `CONTACT_LINKS`, selain Email), tiap baris: ikon, label, value, ikon "go". Hover mengubah background.
- CTA **Download Resume**: tombol solid ke `/img/resume.pdf` (`download`).
- Aside: card `Based in` (Bandung, Indonesia — WIB (UTC+7)) dan `Availability` (status pill "Open to work" + tagline).
- Paritas EN/ID penuh (messages).
- Hormati `prefers-reduced-motion` (animasi copy/check dimatikan; reveal tetap).
- Aksesibel: tombol copy fokusable, `aria-live` mengumumkan hasil, email link berlabel jelas.

## Non-goals

- Tidak menyentuh Home/Projects/Certificates.
- Tidak mengubah Navbar/Footer/ChatDock.
- Tidak mengubah `lib/data/contact.ts` menjadi i18n penuh untuk value email/link (nilai tetap data mentah), hanya menambah field aside.
- Tidak membuat halaman baru.

## Decisions (human-decided)

- **Portrait asset diambil dari mockup HTML**, bukan `profile.png`. Gambar adalah SVG ilustrasi ter-embed (`data-a="8e94bf745eeac7101cf8ca097826f20d"`) yang sudah di-decode ke `public/img/contact-postcard.svg` (viewBox `0 0 320 341`, `preserveAspectRatio="xMidYMid slice"`). Overlay teks "hello from bandung" dirender sebagai HTML di atas SVG (seperti mockup `<p class="d pc-hi">`).
- **Resume tetap `href="/img/resume.pdf"` + `download`** (bukan placeholder `#top` mockup).
- **Aside via `lib/data/contact.ts` + i18n.** Tambah struktur data aside (location + timezone + availability keys) di `contact.ts`; label ("Based in", "Availability", "Open to work", tagline) dari messages EN/ID. Nilai kota/timezone sebagai string data.

## Data model — `lib/data/contact.ts`

Tetap mempertahankan `ContactLink` dan `CONTACT_LINKS` (Email, LinkedIn, GitHub). Tambahan:

```ts
export interface ContactAside {
  location: string;       // "Bandung, Indonesia"
  timezone: string;       // "WIB (UTC+7)"
}

export const CONTACT_ASIDE: ContactAside = {
  location: "Bandung, Indonesia",
  timezone: "WIB (UTC+7)",
};

export const CONTACT_EMAIL = "tioprayudha04@gmail.com";
```

`CONTACT_EMAIL` dipakai untuk tombol copy & mailto konsisten. Label aside/availability dari messages.

## Copy / i18n (`messages/*.json`, key `contact`)

Tambahan key (EN + ID parity):

- `sendEmail` — "Send email" / "Kirim email"
- `copyEmail` — "Copy email" / "Salin email"
- `copied` — "Copied!" / "Tersalin!"
- `copyAriaLabel` — "Copy email address" / "Salin alamat email"
- `basedIn` — "Based in" / "Berdomisili di"
- `availability` — "Availability" / "Ketersediaan"
- `openToWork` — "Open to work" / "Terbuka untuk kerja"
- `availabilityNote` — "Full-time roles, remote work and freelance projects." / "Posisi penuh waktu, kerja remote, dan proyek freelance."
- `postcardAlt` — "Illustrated postcard: a volcano at sunset above city lights, with a stamp and a Bandung postmark" / versi ID.

`pageHeading`, `pageSubheading`, `downloadResume` tetap.

## Component structure

`app/[locale]/contact/page.tsx` menjadi **server component** (pola Fase 6) yang memakai `getTranslations("contact")`, lalu me-render:

- Inline header + hero (H1 `HeadlineFX`, lede, `mail-row`) — tombol copy butuh client state, jadi `mail-row` + copy button dipisah ke komponen client `components/ContactActions.tsx` (H1/lede boleh server).
- `figure.portrait` (SVG via `next/image` atau `<img>`; SVG statis — pakai `next/image` dengan width/height atau plain `<img>` untuk SVG). Overlay text.
- `div.c-grid`: kiri = `ul.links` (LinkRow) + `div.c-cta` (Download Resume), kanan = `dl.aside`.
- `ScrollReveal` untuk baris links, CTA, dan aside.

Komponen client baru: **`components/ContactActions.tsx`** — props: `email`, `sendLabel`, `copyLabel`, `copiedLabel`, `copyAriaLabel`. Mengelola state `copied` + `navigator.clipboard.writeText` dengan fallback (`document.execCommand('copy')` via textarea) untuk browser tanpa Clipboard API. `aria-live` region.

## CSS — scope `.contact` di `app/globals.css`

Terjemahkan CSS mockup line 532–670 (bagian yang relevan: `.c-hero`, `.portrait`, `.frame`, `.pc-hi`, `.mail-row`, `.mail-big`, `.c-grid`, `.links`, `.link-row`, `.ico`, `.lbl`, `.val`, `.go`, `.c-cta`, `.aside`, `.status`, `.dot`, `.avail`, plus state copy `.cp`, `.cp-ic`, `.cpy`, `.chk`, `.cp-t`, `sr`). Semua selector di-prefix `.contact`. Tombol memakai primitive `.btn`/`.btn-solid`/`.btn-line` yang sudah ada di globals (dari mockup yang sama) — verifikasi tersedia; jika belum, tambahkan tone minimal yang tidak konflik.

Tidak memodifikasi blok `.home`/`.projects`/`.certificates`.

## Accessibility

- Copy button: `<button type="button">`, `aria-label` jelas, saat sukses ganti label teks + ✓, `aria-live="polite"` mengumumkan "Copied!".
- Email `mailto:` link berisi teks alamat email.
- Status pill: teks + dot; dot `aria-hidden`.
- Focus-visible pakai outline bawaan (`:focus-visible` sudah di-scope global).

## Reduced motion

- Transisi `.cpy`/`.chk`/`.cp-t` dimatikan di `prefers-reduced-motion: reduce`.
- Reveal mengikuti `ScrollReveal` (sudah hormati reduced-motion).

## Verification

- `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- Manual: copy email menyalin ke clipboard + state ✓ muncul lalu reset; mailto berfungsi; layout responsif (hero 2 kolom ≥900px, portrait turun ke bawah di mobile); EN/ID paritas.

## Builder check — resolved calls

Builder-check dijawab sebagai berikut (keputusan builder, mengikuti pola existing):

1. **Portrait asset ADA.** Sudah di-extract dari mockup `assets` JSON (`data-a="8e94...") → `public/img/contact-postcard.svg` (SVG 29 KB, `viewBox 0 0 320 341`). Bukan task generate; verifikasi visual atas file ini.
2. **Primitives lama diganti.** `page.tsx` di-rewrite mengikuti pola Home/Fase 6: wrapper `<div className="contact">`, di dalamnya `<Container>` (yang merender `.wrap`). `FadeInSection`/`HoverScale` lama dihapus. H1/lede bisa server; bagian ber-state client di `ContactActions`.
3. **Wrapper scope = `<div className="contact">` di page**, persis pola `.home`/`.projects`/`.certificates`. Token (`--fg`, `--bg3`, `--sw`, `--ease`, `--fd`, dll) sudah global.
4. **Download Resume tetap i18n** `t("downloadResume")` (EN/ID ada), bukan literal.
5. **Copy button = raw `<button className="btn btn-line cp">`**, bukan `Button.tsx` (butuh class state `cp/done` + span ikon + sibling `aria-live`). Send email & Download Resume pakai `Button.tsx` (`variant="line"`/`"solid"`). Tidak mengubah `Button.tsx`.
6. **`.btn` base + swipe fill sudah global** (globals line 266–331). Tidak menyentuh primitive.
7. **Status dot hijau `#4ade80` literal** (ikut mockup; `.home`/mockup juga pakai literal). Keputusan builder; bisa ditoken-kan nanti.
8. **Portrait SVG pakai plain `<img>`** (SVG statis, butuh `object-fit:cover` berbasis CSS; `next/image` tidak memberi nilai untuk SVG). Verifikasi apakah ESLint melarang `<img>` — jika ya, pakai `next/image` `unoptimized`. Build akan mengonfirmasi.

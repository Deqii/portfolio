# Redesign Fase 6 — Halaman Certificates (group per-tahun)

Issue: [#66](https://github.com/Deqii/portfolio/issues/66)
Tanggal: 2026-12-11
Depends on: Fase 1 (tokens/fonts/wrap shell), Fase 2 (primitives: Button, TiltCard, HeadlineFX, ScrollReveal, TechChip), Fase 3 (navbar/footer/chat), Fase 5 (filter chips + `.projects` page pattern). Semua sudah ada/merge.

## Intent

Menyesuaikan halaman Certificates (`app/[locale]/certificates/page.tsx`) dengan mockup `mockups/tio-dev-mockup.html` (`data-page="certificates"`, line 852–893). Hasil akhir: judul raksasa `certificates` + sup jumlah dengan efek per-huruf, lede, filter chips (All/Web/Cloud & data/Programming/AI/Other) dengan count, lalu daftar yang **dikelompokkan per-tahun** (2026, 2025, 2024, 2023, undated). Tiap tahun: heading tahun + grid `cgrid` berisi kartu `pj cc` (mini-window `shot` berisi preview/fallback, logo huruf dari issuer, judul, issuer, tags, tanggal, tombol View).

## Goals

- Header: H1 `certificates` (`HeadlineFX` `fx2` + `swell`, pola Fase 5) + `<sup>` total sertifikat, lede dari `certificates.pageSubheading`.
- Filter chips: All + kategori turunan dari data, dengan count per chip. Client-side, tanpa reload.
- Grouping **per-tahun** menurun (2026 → 2023), lalu `undated` di akhir. Heading tahun + label jumlah ("N credentials", plural).
- Kartu: stage gradient (dari `stageBackground`), mini-window `shot` (shot-bar 3 dot + judul + `next/image`), atau fallback `noimg` ("No preview added yet") bila tak ada gambar.
- Body kartu: logo huruf (inisial issuer) berwarna dari hue stage, judul, issuer, tags (`mini`), footer: tanggal + tombol View.
- Tombol View: buka `cert.link` (eksternal) bila ada; jika tidak ada link tapi ada gambar → buka lightbox; bila keduanya tidak ada → disabled.
- Lightbox overlay (klik `shot` atau View) dengan Escape, body scroll lock, fokus ke tombol close, restore fokus (pola `ProjectsExplorer`).
- Paritas EN/ID penuh (messages).
- Hormati `prefers-reduced-motion` (transisi `shot` dimatikan; reveal via `ScrollReveal`).
- Filter dan grouping berfungsi; fallback tanpa preview tampil benar.

## Non-goals

- Tidak menyentuh Home/Projects/Contact.
- Tidak mengubah Navbar/Footer/ChatDock.
- Tidak menambah gambar baru; pakai `cert.image` existing.
- Tidak menambah field link baru ke data (semua `link` saat ini kosong — View jatuh ke lightbox/disabled).

## Decisions (human-decided)

- **Model kategori = multi-nilai.** Tambah `categories: CertificateCategory[]` ke `Certificate` (bukan `category` tunggal). Alasannya: mockup menghitung 13 keanggotaan dari 11 sertifikat (All 11, Web 4, Cloud & data 2, Programming 2, AI 2, Other 3); Coding Camp (tag Web Development + Machine Learning) dan Class Captain (tag Web Development + Leadership) dihitung di dua kategori.
- Kategori stabil: `"web" | "cloud-data" | "programming" | "ai" | "other"`. Label ditampilkan dari messages.
- Mapping (mengikuti mockup persis):
  - `web`: React Guide, Belajar Web Intermediate, Coding Camp 2025, Class Captain.
  - `cloud-data`: Cloud Practitioner (AWS), Database Foundations.
  - `programming`: Java Programming, Java Fundamentals.
  - `ai`: AI Class ASEAN, Coding Camp 2025 (jadi Web + AI).
  - `other`: MOS Excel, TOEFL, Class Captain (jadi Web + Other).
  - Hasil count: Web 4, Cloud & data 2, Programming 2, AI 2, Other 3 — persis mockup.
- Tambah `year?: number` ke `Certificate` (undefined = undated). Nilai: AI Class ASEAN & TOEFL = 2026; React, Web Intermediate, Coding Camp, MOS = 2025; Cloud = 2024; DB Foundations, Java Programming, Java Fundamentals = 2023; Class Captain = undefined.
- Copy baru (`filters.*`, `undated`, `credentialCount`, `noPreview`, `view`, `filterAriaLabel`) ditulis builder EN + ID, direview di diff (pola Fase 4/5).
- **Semua 11 sertifikat tetap memakai `image` existing**, termasuk Class Captain (`certificate-luarsekolah.webp`). Fallback `noimg` tetap diimplementasikan untuk kartu tanpa `image`, tetapi **tidak muncul** dengan data saat ini (diputuskan human).

## Data model — `lib/data/certificates.ts`

```ts
export type CertificateCategory =
  | "web"
  | "cloud-data"
  | "programming"
  | "ai"
  | "other";

export interface Certificate {
  title: string;
  issuer: string;
  date?: string;
  year?: number;                        // baru; undefined = undated
  categories: CertificateCategory[];    // baru (multi)
  tags: string[];
  link?: string;
  image?: string;
}
```

Tambah `year` + `categories` pada kesebelas sertifikat sesuai mapping di atas.

## Stage hue

- Buat `lib/certificate-stage.ts` (self-contained; **tidak** menyentuh `lib/stage-background.ts` yang hanya ada di branch Fase 5 yang belum merge):
  - `CERT_HUES` per judul (nilai dari mockup): AI Class ASEAN `[150,185]`, TOEFL `[85,120]`, MOS `[240,275]`, Coding Camp `[255,290]`, React `[305,340]`, Web Intermediate `[255,290]`, Cloud `[255,290]`, Java Programming/Fundamentals/Database `[28,63]`, Class Captain `[350,25]`.
  - `certificateStageHue(name): number` (hue `a`) untuk warna logo `oklch(0.27 0.06 H)` bg + `oklch(0.86 0.12 H)` color.
  - `certificateStageBackground(name): { background: string }` (gradient 3-lapis seperti `stage-background`).

## Komponen

- `app/[locale]/certificates/page.tsx` — **server component** (menggantikan versi `"use client"` lama):
  - `Container` > `<div className="certificates">` > `.ph` (`HeadlineFX` `fx2` `swell` judul = `t("pageHeading")`, `<sup>` = `CERTIFICATES.length`, `.lede` = `t("pageSubheading")`) > `<CertificatesExplorer />`.
- `components/CertificatesExplorer.tsx` (baru, `"use client"`):  - State `filter: "all" | CertificateCategory`, `lightbox: string | null`.
  - Derivasi: `categories` = urutan tetap `["web","cloud-data","programming","ai","other"]` difilter yang punya sertifikat.
  - `filtered` = all atau `cert.categories.includes(filter)`.
  - `groups` = grup per `year` menurun, `undated` (year undefined) paling akhir; hanya tahun yang punya item setelah filter.
  - Render `.ctrl` > `.filters` chips (count `countFor`), lalu tiap grup `<section className="year">` (dibungkus `ScrollReveal` untuk `rv`) berisi `.year-h` (`h2.d.year-n` + `p.year-c` plural) + `<ul className="cgrid">` kartu `li.cc-cell` > `article.pj.cc`.
  - Sub-komponen dalam file: `CertificateCard`, `Lightbox`.
  - Card: `stage` (`stageBackground(title)`), `shot` (button → lightbox) berisi `shot-bar` + media area `.shot-img` (`aspect-ratio: 7 / 5`) dengan `Image` `fill`/`object-cover` (atau `.noimg` fallback dengan ikon `Award` + `t("noPreview")`), `pj-body` (`.cc-top` logo + h3 + `.by`; `.mini` tags; `.cc-foot` `<time>{date}</time>` + View).
  - Logo huruf = `issuer.charAt(0).toUpperCase()`.
  - View: `cert.link` → `Button variant="line" size="sm" external`; else `cert.image` → `Button` onClick lightbox; else `Button disabled`.
  - Lightbox: overlay gelap, `next/image` `object-contain`, tombol close, a11y seperti `ProjectsExplorer` (role dialog, aria-modal, Escape, scroll lock, restore focus).
- `app/globals.css` — section baru "Fase 6 — Certificates" discope `.certificates`: `.ph`, `.title-wrap`, `.title`, `.title-wrap sup`, `.lede`, `.ctrl`, `.filters`, `.chip-f` (+`.on`/small/hover), `.year`, `.year-h`, `.year-n` (+`.sm`), `.year-c`, `.cgrid`, `.cc-cell`, `.pj`/`.cc`, `.stage` (+`::before` dot grid), `.shot`, `.shot-bar` (+ dots/b), `.noimg`, `.pj-body`, `.cc-top`, `.logo`, `.cc h3`, `.by`, `.mini`, `.cc-foot`. Ukuran mengikuti mockup: stage `min-height:226px`, shot `bottom:-12px` `width:min(84%,460px)`, cgrid 2 kolom → 1 kolom <700px, year grid 1 kolom → `200px 1fr` ≥900px. `@media (hover:hover)` shot naik, `prefers-reduced-motion` transisi none.
- `messages/en.json` & `id.json` — di `certificates`: tambah `filters.all/web/cloudData/programming/ai/other`, `undated`, `credentialCount` (ICU plural), `noPreview`, `view`, `filterAriaLabel`. Ganti `viewCertificate` lama → `view` (halaman lama diganti). Pertahankan `pageHeading`/`pageSubheading`.

## Catatan implementasi (builder's call)

- **Scope CSS diduplikasi** ke `.certificates` (bukan `:is(.projects,.certificates)`), mengikuti keputusan Fase 5 agar CSS projects tidak tersentuh. Ukuran/shape cert-specific (radius 28px, shot lebih kecil, stage 226px).
- **Label jumlah tahun** memakai ICU plural via `t("credentialCount", { count })`. EN: `{count, plural, one {# credential} other {# credentials}}`; ID: `{count, plural, one {# kredensial} other {# kredensial}}`.
- **Heading undated** memakai `year-n sm` (lebih kecil), teks `t("undated")` ("undated"/"tanpa tanggal").
- **Filter count** dihitung multi-keanggotaan (`categories.includes`) sehingga Web 4 / AI 2 / Other 3 sesuai mockup.
- **Urutan data disusun ulang mengikuti mockup** agar grid per-tahun identik: 2026 (AI Class ASEAN, TOEFL), 2025 (MOS, Coding Camp, React, Web Intermediate), 2024 (Cloud), 2023 (Java Programming, Java Fundamentals, Database Foundations), undated (Class Captain). Grid merender sesuai urutan array (tidak sort tambahan selain pengelompokan tahun).
- **Preview pakai rasio tetap `7 / 5`** pada `.shot-img` karena `next/image fill` butuh container berdimensi; `object-fit: cover`. Rasio gambar asli 1.30–1.42 sehingga crop minimal. `.noimg` memakai rasio sama agar kartu konsisten (sedikit beda dari mockup 679/254, tetapi lebih rapi dengan `fill`).
- **Sup count** tetap total 11 (semua sertifikat), tidak berubah saat filter aktif.
- **Reveal** memakai `ScrollReveal` pada tiap `.year` (class `rv`), otomatis menghormati reduced-motion & timeline API.
- **`FadeInSection`/`HoverScale`/lightbox lama** tidak dipakai lagi di halaman ini (boleh tetap ada di repo).

## Acceptance / Verification

- `npm run lint` bersih.
- `npm run build` sukses (typecheck + build).
- Filter chips: All 11, Web 4, Cloud & data 2, Programming 2, AI 2, Other 3 (dari `categories`). Menyaring menghitung ulang grup tahun; tahun kosong disembunyikan.
- Grouping: 2026 (2), 2025 (4), 2024 (1), 2023 (3), undated (1); label plural benar.
- Fallback: kode `noimg` + View disabled ada dan benar secara implementasi, tetapi **tidak tampil** karena semua 11 sertifikat punya gambar (Class Captain tetap memakai `certificate-luarsekolah.webp`).
- View: sertifikat dengan gambar tanpa link membuka lightbox; Escape menutup.
- `next/image` untuk semua preview.
- Konten EN/ID lengkap (next-intl tidak throw).
- Responsif: cgrid 1 kolom ≤700px, year single column ≤900px; reduced-motion dihormati.

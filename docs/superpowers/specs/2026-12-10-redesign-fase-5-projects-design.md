# Redesign Fase 5 — Halaman Projects

Issue: [#65](https://github.com/Deqii/portfolio/issues/65)
Tanggal: 2026-12-10
Depends on: Fase 1 (tokens/fonts/wrap shell), Fase 2 (primitives: Button, TiltCard, HeadlineFX, ScrollReveal, TechChip), Fase 3 (navbar/footer/chat), Fase 4 (home `pj` bento styles) — semua sudah merge di `main`.

## Intent

Menyesuaikan halaman Projects (`app/[locale]/projects/page.tsx`) dengan mockup `mockups/tio-dev-mockup.html` (`data-page="projects"`, line 833–849). Hasil akhir: judul raksasa `projects` + sup jumlah dengan efek per-huruf, lede, kontrol filter chips + segmented Showcase/Index, dua layout (bento showcase dan baris index), dan CTA "More on GitHub". Filter dan toggle layout adalah client-side.

## Goals

- Header: H1 `projects` (HeadlineFX `fx2`, leakag Style dari Fase 4) + `<sup>` jumlah project, lede dari `projects.pageSubheading`.
- Kontrol: filter chips (All + kategori turunan dari data, dengan count per chip) + segmented toggle Showcase/Index (ikon grid/list).
- **Showcase** (bento): satu kartu wide (first project) + kombinasi `s5`/`s7`; tiap kartu = `pj` (dari Fase 4) dengan stage gradient + badge + tombol open, mini browser `shot` dari `project.image` via `next/image`, body (judul, deskripsi, stack tech, aksi Website/Source).
- **Index**: daftar baris `row` = thumb mini-window (`mini-win` + `mw-bar` + gambar) + meta (kategori + summary) + stack (ikon tech) + aksi (Website/Source).
- CTA footer section: "More experiments live on GitHub." + subteks + tombol github.com/Deqii.
- Data dari `lib/data/projects.ts`; kategori filter diturunkan dari field `category` baru di data.
- Paritas EN/ID penuh (messages + data baru).
- Tilt pada kartu showcase, reduced-motion dihormati, gambar `next/image`.
- Filter & toggle berfungsi di client (client component), tanpa reload.

## Non-goals

- Tidak menyentuh Home/Certificates/Contact.
- Tidak mengubah Navbar/Footer/ChatDock (Fase 3).
- Tidak menambah gambar baru; pakai `project.image` existing.
- Tidak menyentuh `FeaturedProjects` (home) selain tidak merusak tipe `Project` (field baru opsional/backward-compatible).

## Decisions (human-decided)

- **`category` field** ditambahkan ke `Project`: `"fullstack" | "frontend" | "ml"`. Chip filter diturunkan dari data (hitung distinct + count). Nilai per project: Job Application Tracker + PBI Belajar Bekerja = `fullstack`; Daily Tracker + Project Himatif = `frontend`; MelinjoScan = `ml`.
- **`summary` field** ditambahkan ke `Project`: `{ en, id }` — satu baris pendek untuk meta di layout Index (menggantikan kebutuhan memotong `description`).
- **Copy baru (summary, label chip, CTA, subteks CTA) ditulis builder** dalam EN + ID, direview di diff (mengikuti pola Fase 4).
- **Label kategori** disimpan di messages (`projects.filters.all/fullstack/frontend/ml`) agar EN/ID; `category` di data tetap key stabil.

## Builder check — settled (dari review subagent)

- **Tilt tidak bentrok**: transform tilt ada di `.pj[data-tilt]` (global, globals.css:470), bukan di `.home`. Kartu `.projects .pj[data-tilt]` otomatis dapat tilt tanpa menyentuh blok global. CSS `.projects` hanya menambah tata letak (bento/cell/s5/s7/wide, index, row, dll), bukan meng-override transform.
- **Index row DOM** (sesuai mockup line 926): `.row-in` = grid 3 kolom `[thumb] [konten] [row-acts]`. Konten = `<h3 class="rt">{project.name}</h3>` + `<p class="row-meta"><b>{categoryLabel}</b><span>{summary}</span></p>` + `<div class="row-stack">{ikon tech}</div>`. Kolom ke-3 = `row-acts` (Website/Source). `rt` = `project.name` (judul besar).
- **Index memakai filter yang sama**: `ProjectsExplorer` memfilter `PROJECTS` sekali; hasil terfilter dipakai baik untuk Showcase maupun Index (filter aktif saat toggle layout).
- **Ikon tech di Index** = komponen `tech.icon` (SVG dari `@icons-pack`) di 20px dengan `title`+`aria-label` = nama; bukan `next/image`. Tech tanpa `icon` di-skip. Hanya screenshot (`shot`/`mini-win`) memakai `next/image`.
- **Image strategy**: standarkan `fill` + `objectFit:cover`/`objectPosition:top` seperti `FeaturedProjects`; parent `shot-img`/`mini-win` diberi tinggi/aspect tetap. Tidak mengikuti `height:auto` mockup untuk `next/image` (tidak kompatibel dengan `fill`).
- **Shell halaman**: `page.tsx` sepenuhnya diganti. `Container` tetap dipakai sebagai wrapper `.wrap` (konsisten dengan home yang membungkus `.home` dalam `Container`). `FadeInSection`, `HoverScale`, `ProjectImageLightbox` lama tidak dipakai lagi di halaman ini (boleh tetap ada di repo; tidak dihapus kecuali jadi orphan tak terpakai — builder putuskan saat implementasi). Reveal memakai `ScrollReveal`; lightbox memakai overlay lokal di `ProjectsExplorer`.
- **`FeaturedProjects` (home) tidak diubah**: tetap render `description`; field `summary`/`category` hanya dipakai halaman Projects.

## Builder's call (settled without human)

- **Struktur komponen**: halaman server (`page.tsx`) tetap async, membaca locale + render judul/lede statis dan me-render satu client component `<ProjectsExplorer projects locale />`. `ProjectsExplorer` (client) memegang state `filter` + `layout`, merender kontrol, lalu Showcase atau Index, lalu CTA. Lightbox state ikut di `ProjectsExplorer` (pola dari `FeaturedProjects`).
- **Deduplikasi style**: class `pj`, `stage`, `badge`, `open`, `shot*`, `bento`, `cell`, `stack`, `tech`, `acts`, `pj-body`, `desc`, `seg`, `btn*` sudah ada di `.home` (Fase 4). Halaman projects memakai wrapper class baru `.projects` dan **me-reuse** aturan `.home .pj` dkk. dengan cara menambahkan selector gabungan `:is(.home, .projects) .pj` (atau menyalin blok ke section "Fase 5" dengan scope `.projects`). Keputusan: **scope baru `.projects`** dengan aturan sendiri di section "Fase 5 — Projects" agar tidak menyentuh CSS home; blok bento/pj/stage/shot/stack/acts disalin+disesuaikan (dipersingkat) ke `.projects`. `.btn`/`.seg` dasar sudah global (dipakai `Button`); `.projects` menambah varian khusus bila perlu.
- **Wide card**: project pertama diberi class `cell wide` + `pj tall`; `wide` membuat `pj` row-layout di ≥900px (body kiri 43%, stage kanan). Pola showcase: `[wide(12)], [s7],[s5], [s7],[s5]` mengikuti mockup (JAT wide, PBI s5, Daily s7, Melinjo s7, Himatif s5). `s5`/`s7` hanya berlaku ≥1000px.
- **Index meta**: `row-meta` = `<b>{label kategory}</b><span>{summary}</span>`. Label kategori diambil dari messages via lookup key → t().
- **Index stack**: ikon tech saja (20px) dengan `title`/`alt` = nama tech (sesuai mockup). Tech tanpa `icon` di-skip dari stack index (mis. Playwright) — fallback aman.
- **Lightbox**: klik thumb pada Index atau stage/shot pada Showcase membuka lightbox gambar (state lokal, overlay like `FeaturedProjects`).
- **Filter empty**: bila kategori terpilih tidak punya project, render pesan kosong kecil (jarang terjadi; tetap aman). Default = `all`.
- **Reduced-motion**: hindari animasi reveal/translate bila `prefers-reduced-motion`. Gunakan `ScrollReveal` existing untuk reveal (otomatis menghormati reduced-motion). TiltCard sudah guard.
- **Heading FX**: pakai `HeadlineFX` `fx2` untuk judul `projects`; `<sup>` jumlah dirender terpisah (bukan bagian FX) agar count dinamis.

## Data model — `lib/data/projects.ts`

```ts
export type ProjectCategory = "fullstack" | "frontend" | "ml";

export interface Project {
  name: string;
  description: { en: string; id: string };
  summary: { en: string; id: string };       // baru
  category: ProjectCategory;                  // baru
  tech: ProjectTech[];
  image: string;
  sourceUrl: string | null;
  liveUrl?: string;
  featured?: boolean;
  badge?: { en: string; id: string };
}
```

Tambah `summary` + `category` pada kelima project. `FeaturedProjects` (home) tidak wajib memakai field baru (backward-compatible karena semua project mengisinya).

## Komponen

- `app/[locale]/projects/page.tsx` — server: header (HeadlineFX + sup count + lede) + `<ProjectsExplorer>`.
- `components/ProjectsExplorer.tsx` (baru, `"use client"`) — state filter/layout/lightbox; render kontrol (`filters` chips, `seg` toggle), Showcase (`bento`, `ShowcaseCard`/`PjCard`), Index (`index`, `IndexRow`), CTA `more`, lightbox overlay.
  - Sub-komponen di file yang sama: `ShowcaseCard` (pakai `TiltCard`, `Button`, `Image`), `IndexRow`, `Lightbox`.
- `app/globals.css` — section "Fase 5 — Projects" discope `.projects`: `ph/title/lede` (reuse pola home `title`), `ctrl`, `filters`, `chip-f`, `seg`, `bento`/`cell`/`s5`/`s7`/`wide`, `pj`/`stage`/`badge`/`open`/`shot*`/`pj-body`/`desc`/`stack`/`acts` petit set, `index`/`row`/`row-in`/`thumb`/`mini-win`/`mw-bar`/`rt`/`row-meta`/`row-stack`/`row-acts`, `more`, `sr`.
- `messages/en.json` & `id.json` — tambah di `projects`: `filters.all/fullstack/frontend/ml`, `showcase`, `indexView`, `indexTitle` (sr heading "All projects"), `moreTitle`, `moreSub`, `moreCta`, `emptyFilter` (opsional). Pertahankan key lama (`websiteButton`, `sourceButton`, `pageHeading`, `pageSubheading`).

## Acceptance / Verification

- `npm run lint` bersih.
- `npm run build` sukses (typecheck + build).
- Filter chips menghitung & menyaring benar; count cocok dengan data (all=5, fullstack=2, frontend=2, ml=1).
- Toggle Showcase/Index mengubah layout tanpa reload; ARIA (aria-pressed) benar.
- Kategori diturunkan dari `PROJECTS` (bukan hardcode).
- Konten EN/ID lengkap (next-intl tidak throw).
- `next/image` untuk semua screenshot.
- reduced-motion dihormati (reveal/tilt/shot non-animasi).
- Responsif: bento 1 kolom di <1000px, wide card stack di <900px, index 1 kolom di ≤900px.

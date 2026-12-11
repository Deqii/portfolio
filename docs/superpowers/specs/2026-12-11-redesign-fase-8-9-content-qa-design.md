# Redesign Fase 8 & 9 — Content, i18n & QA (epic #68 remainder)

Issues: [#69](https://github.com/Deqii/portfolio/issues/69) (Fase 8), [#70](https://github.com/Deqii/portfolio/issues/70) (Fase 9), epic [#68](https://github.com/Deqii/portfolio/issues/68).
Tanggal: 2026-12-11
Depends on: Fase 1–7 (semua merge di `main`).

## Intent

Menutup sisa epic #68: melengkapi i18n (tidak ada string a11y/UI hardcoded yang seharusnya di-i18n), merapikan key, dan QA akhir (build/lint/typecheck bersih + audit a11y & reduced-motion). Bukan redesign visual baru — halaman sudah sesuai mockup; ini penyelesaian konten/aksesibilitas/QA.

## Recon (state saat ini)

- Paritas EN/ID penuh (89/89 key, tidak ada selisih).
- `lib/data/experience.ts` sudah ada dan dipakai `Background.tsx`.
- Hampir semua komponen sudah i18n; `CertificatesExplorer` jadi acuan benar (`t("previewAriaLabel", …)` dst).
- **Gap Fase 8**: string `aria-label`/`alt` hardcoded EN di 7 file.
- **Key tak terpakai nyata**: `home.socials.*` (Hero render `link.label` mentah). `certificates.filters.*`, `projects.filters.*`, `chat.answers.*`, `nav.*` **terpakai** via dynamic key (bukan gap).

## Goals

- Semua string a11y/UI yang relevan via i18n, paritas EN/ID.
- `home.socials.*` dipakai untuk `aria-label` sosmed di Hero (atau dihapus jika tak relevan).
- Tidak ada key i18n yatim yang jelas tidak terpakai (kecuali dynamic-key yang memang dipakai).
- Build/lint/typecheck hijau; audit a11y (fokus-visible, aria-current, alt, reduced-motion) tanpa regresi.

## Non-goals

- Tidak mengubah layout/desain halaman.
- Tidak menambah fitur baru.
- Tidak meng-commit `docs/superpowers/specs/2026-12-10-redesign-fase-4-home-design.md` (untracked, di luar scope).

## Decisions (human-decided)

- **i18n semua string hardcoded** ke `messages/en.json` & `messages/id.json` (bukan hanya sebagian).
- **`home.socials.*` dipakai/rapikan** — dipakai untuk aria-label sosmed Hero.
- **Fase 9 = verifikasi otomatis + audit kode** (build/lint/tsc, a11y & reduced-motion audit); tidak ada cek visual browser manual oleh agent.

## Inventory string hardcoded → i18n

Key ditempatkan **per-namespace yang ada** (`nav`, `chat`, `projects`, `home`) — tidak ada namespace `a11y` global (guidance lama dibuang; key sibling di namespace yang sama tidak bentrok dengan key dynamic yang ada). Semua punya EN + ID.

| File:line | Current (EN) | Proposed key |
|---|---|---|
| Navbar.tsx:36 | `tio.dev, home` | `nav.brandAria` |
| Navbar.tsx:40 | `Primary` | `nav.primaryAria` |
| Navbar.tsx:59 | `Download resume` | `nav.downloadResumeAria` |
| Navbar.tsx:65 | `Toggle dark mode` | `nav.toggleThemeAria` |
| Navbar.tsx:77 | `Switch language` | `nav.switchLangAria` |
| ChatDock.tsx:118 | `Chat assistant` | `chat.assistantAria` |
| ChatDock.tsx:159 | `Message` | `chat.messageAria` |
| ProjectsExplorer.tsx:252 | `Filter projects` | `projects.filterAriaLabel` |
| ProjectsExplorer.tsx:267 | `Layout` | `projects.layoutAriaLabel` |
| ProjectsExplorer.tsx:337 | `Screenshot preview` | `projects.previewAriaLabel` |
| ProjectsExplorer.tsx:345 | `Close` | `projects.closeLabel` |
| ProjectsExplorer.tsx:356 | `Full size screenshot` | `projects.fullSizeAlt` |
| ProjectImageLightbox.tsx:67 | `Close` | `projects.closeLabel` |
| ProjectImageLightbox.tsx:76 | `Full size screenshot` | `projects.fullSizeAlt` |
| FeaturedProjects.tsx:155 | `Close` | `projects.closeLabel` |
| FeaturedProjects.tsx:163 | `Full size screenshot` | `projects.fullSizeAlt` |
| Hero.tsx:83 | `Tio in a graduation sash…` | `home.portraitAlt` |
| Hero.tsx:65 | `link.label` (raw) | `t(\`socials.${key}\`)` via `home.socials.*` |
| TechMarquee.tsx:45 | `Tech stack` | `home.techStackAria` |

### Composed (interpolated) aria-label / alt — juga hardcoded EN, WAJIB i18n

- `ProjectsExplorer.tsx:62` `Open ${project.name}` → `t("projects.openAria", { name })` (EN "Open {name}" / ID "Buka {name}")
- `ProjectsExplorer.tsx:74,146` `Preview ${project.name}` → `t("projects.previewAria", { name })` (EN "Preview {name}" / ID "Pratinjau {name}")
- `ProjectsExplorer.tsx:85,157` `${project.name} screenshot` → `t("projects.screenshotAlt", { name })` (EN "{name} screenshot" / ID "Tangkapan layar {name}")
- `FeaturedProjects.tsx:38` `Open ${project.name}` → `projects.openAria`
- `FeaturedProjects.tsx:50` `Preview ${project.name}` → `projects.previewAria`
- `FeaturedProjects.tsx:61` `${project.name} screenshot` → `projects.screenshotAlt`
- `ProjectImageLightbox.tsx:51` `Enlarge ${alt}` → `t("projects.enlargeAria", { name: alt })` (EN "Enlarge {name}" / ID "Perbesar {name}")
- (`tech.name` di ProjectsExplorer:181 adalah nama teknologi dari data — bukan string UI; biarkan.)

Catatan translator scope:
- `FeaturedProjects` dan `ProjectImageLightbox` keduanya client; gunakan `useTranslations("projects")` (namespace proyek benar untuk keduanya). `ProjectImageLightbox` saat ini **tidak dipakai di mana pun** (dead code) — tetap di-i18n demi konsistensi, jangan dihapus di fase ini (catat sebagai temuan QA, bukan scope).

Definition of "no hardcoded EN" (Fase 9): tidak ada teks Inggris literal di atribut `aria-label`/`alt`/`placeholder`/`role` — baik string literal maupun template literal. Semua harus via `t(...)` (interpolasi `{name}` diperbolehkan).

## Copy baru (EN / ID)

- `nav.brandAria`: "tio.dev, home" / "tio.dev, beranda"
- `nav.primaryAria`: "Primary" / "Utama"
- `nav.downloadResumeAria`: "Download resume" / "Unduh resume"
- `nav.toggleThemeAria`: "Toggle dark mode" / "Ubah mode gelap"
- `nav.switchLangAria`: "Switch language" / "Ganti bahasa"
- `chat.assistantAria`: "Chat assistant" / "Asisten chat"
- `chat.messageAria`: "Message" / "Pesan"
- `projects.filterAriaLabel`: "Filter projects" / "Filter proyek"
- `projects.layoutAriaLabel`: "Layout" / "Tata letak"
- `projects.previewAriaLabel`: "Screenshot preview" / "Pratinjau tangkapan layar"
- `projects.closeLabel`: "Close" / "Tutup"
- `projects.fullSizeAlt`: "Full size screenshot" / "Tangkapan layar ukuran penuh"
- `home.portraitAlt`: "Tio in a graduation sash, standing on a staircase outdoors" / "Tio memakai selempang wisuda, berdiri di tangga luar ruangan"
- `home.techStackAria`: "Tech stack" / "Tumpukan teknologi"
- `projects.openAria`: "Open {name}" / "Buka {name}"
- `projects.previewAria`: "Preview {name}" / "Pratinjau {name}"
- `projects.screenshotAlt`: "{name} screenshot" / "Tangkapan layar {name}"
- `projects.enlargeAria`: "Enlarge {name}" / "Perbesar {name}"
- `home.socials.*` sudah ada (linkedin/github/email) — dipakai sebagai aria-label.

## Hero social wiring

`CONTACT_LINKS` punya `label` ∈ {Email, LinkedIn, GitHub}. Map typed constant (compile-time safe):
`const SOCIAL_KEY = { Email: "email", LinkedIn: "linkedin", GitHub: "github" } as const;`
`aria-label={t(\`socials.${SOCIAL_KEY[link.label as keyof typeof SOCIAL_KEY]}\`)}`. Fallback ke `link.label` bila label tak dikenal (tetap aman).

## QA (Fase 9)

- `npx tsc --noEmit`, `npm run lint`, `npm run build` — bersih.
- Audit: setiap `aria-label`/`alt` yang tampil di komponen menggunakan `t(...)` (grep memastikan tak ada sisa hardcoded EN — literal maupun template literal — pada string yang di-inventarisasi; `tech.name` dikecualikan).
- Audit fokus-visible: token `:focus-visible` global sudah ada.
- Audit `aria-current`: Navbar sudah set di link aktif.
- Audit reduced-motion: 16 blok `@media (prefers-reduced-motion)` ada; verifikasi reveal/animasi utama tercakup.
- Paritas EN/ID: skrip bandingkan key set = sama.

## Verification

- Skrip paritas i18n (key set EN == ID) → same.
- Grep hardcoded `aria-label="<huruf>`/`alt="<huruf>` pada file yang diinventarisasi → hanya tersisa yang memang di-inline via `t(...)`.
- `npx tsc --noEmit` / `npm run lint` / `npm run build` hijau.

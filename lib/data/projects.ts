import {
  SiNextdotjs,
  SiTailwindcss,
  SiFlask,
  SiLaravel,
  SiDocker,
  SiMysql,
  SiPython,
  SiScikitlearn,
  SiReact,
  SiTypescript,
  SiExpress,
  SiPrisma,
  SiSvelte,
  SiVite,
  SiVitest,
} from "@icons-pack/react-simple-icons";

export interface ProjectTech {
  name: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
}

export type ProjectCategory = "fullstack" | "frontend" | "ml";

export interface ProjectGalleryImage {
  src: string;
  alt: { en: string; id: string };
}

export interface Project {
  name: string;
  slug: string;
  description: { en: string; id: string };
  summary: { en: string; id: string };
  category: ProjectCategory;
  tech: ProjectTech[];
  image: string;
  gallery?: ProjectGalleryImage[];
  sourceUrl: string | null;
  liveUrl?: string;
  featured?: boolean;
  badge?: { en: string; id: string };
}

export const PROJECTS: Project[] = [
  {
    name: "Daily Tracker",
    slug: "daily-tracker",
    description: {
      en: "Gamified habit tracker with daily quests across five stats, XP, ranks from E to S, streaks, and a rewards wallet. Data stays in localStorage with JSON import and export. The rules engine is framework-free TypeScript with unit tests.",
      id: "Pelacak kebiasaan bergaya game dengan quest harian untuk lima stat, XP, peringkat E sampai S, streak, dan dompet hadiah. Data tersimpan di localStorage dengan impor dan ekspor JSON. Rules engine ditulis sebagai TypeScript tanpa framework dan diuji dengan unit test.",
    },
    summary: {
      en: "Habit quests, XP and ranks from E to S.",
      id: "Quest kebiasaan, XP dan peringkat E sampai S.",
    },
    category: "frontend",
    tech: [
      { name: "Svelte", icon: SiSvelte },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Vite", icon: SiVite },
      { name: "Vitest", icon: SiVitest },
      { name: "Playwright" },
    ],
    image: "/img/projects/daily-tracker/cover.webp",
    gallery: [
      {
        src: "/img/projects/daily-tracker/cover.webp",
        alt: {
          en: "Daily Tracker cover showing the dashboard with stats, level and daily quests",
          id: "Sampul Daily Tracker menampilkan dashboard dengan stat, level, dan quest harian",
        },
      },
      {
        src: "/img/projects/daily-tracker/tasks.webp",
        alt: {
          en: "Tasks page listing daily quests with progress and completion controls",
          id: "Halaman tugas yang menampilkan quest harian dengan progres dan kontrol penyelesaian",
        },
      },
      {
        src: "/img/projects/daily-tracker/add-task.webp",
        alt: {
          en: "Add task dialog for creating a new daily quest",
          id: "Dialog tambah tugas untuk membuat quest harian baru",
        },
      },
      {
        src: "/img/projects/daily-tracker/rewards.webp",
        alt: {
          en: "Rewards wallet page showing available rewards and collected coins",
          id: "Halaman dompet hadiah yang menampilkan hadiah tersedia dan koin yang terkumpul",
        },
      },
      {
        src: "/img/projects/daily-tracker/add-reward.webp",
        alt: {
          en: "Add reward dialog for creating a new reward",
          id: "Dialog tambah hadiah untuk membuat hadiah baru",
        },
      },
      {
        src: "/img/projects/daily-tracker/history.webp",
        alt: {
          en: "History page showing past quest completions and XP gains",
          id: "Halaman riwayat yang menampilkan penyelesaian quest dan perolehan XP sebelumnya",
        },
      },
      {
        src: "/img/projects/daily-tracker/settings.webp",
        alt: {
          en: "Settings page with data import, export and reset options",
          id: "Halaman pengaturan dengan opsi impor, ekspor, dan reset data",
        },
      },
    ],
    sourceUrl: "https://github.com/Deqii/daily-tracker",
    liveUrl: "https://dq-daily-tracker.vercel.app",
    featured: false,
  },
  {
    name: "Job Application Tracker",
    slug: "job-application-tracker",
    description: {
      en: "Full-stack job application tracker with JWT authentication, a status pipeline with an append-only history timeline, a response-rate dashboard, and server-side Excel export. Built as an npm workspaces monorepo.",
      id: "Aplikasi pelacak lamaran kerja full-stack dengan autentikasi JWT, pipeline status dengan riwayat append-only, dashboard response rate, dan ekspor Excel di sisi server. Dibangun sebagai monorepo npm workspaces.",
    },
    summary: {
      en: "Status pipeline, response-rate dashboard and Excel export.",
      id: "Pipeline status, dashboard response rate dan ekspor Excel.",
    },
    category: "fullstack",
    tech: [
      { name: "React.js", icon: SiReact },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Express.js", icon: SiExpress },
      { name: "Prisma ORM", icon: SiPrisma },
      { name: "MySQL", icon: SiMysql },
      { name: "Tailwind CSS", icon: SiTailwindcss },
    ],
    image: "/img/projects/job-application-tracker/cover.webp",
    sourceUrl: "https://github.com/Deqii/dq-job-tracker",
    featured: true,
    badge: { en: "npm workspaces monorepo", id: "monorepo npm workspaces" },
  },
  {
    name: "MelinjoScan",
    slug: "melinjoscan",
    description: {
      en: "Melinjo seed ripeness classifier using Color Moment HSV and Random Forest, reaching 96.25% test accuracy. Undergraduate thesis project.",
      id: "Pengklasifikasi kematangan biji melinjo menggunakan Color Moment HSV dan Random Forest, mencapai akurasi uji 96.25%. Proyek skripsi sarjana.",
    },
    summary: {
      en: "Melinjo ripeness classifier, 96.25% test accuracy.",
      id: "Klasifikasi kematangan melinjo, akurasi uji 96.25%.",
    },
    category: "ml",
    tech: [
      { name: "Flask", icon: SiFlask },
      { name: "Python", icon: SiPython },
      { name: "scikit-learn", icon: SiScikitlearn },
    ],
    image: "/img/projects/melinjoscan/cover.webp",
    gallery: [
      {
        src: "/img/projects/melinjoscan/cover.webp",
        alt: {
          en: "MelinjoScan scan page with an uploaded seed photo and a ripe result at 94.2% confidence, plus the color guide and history panel",
          id: "Halaman pindai MelinjoScan dengan foto biji yang diunggah dan hasil matang pada keyakinan 94,2%, beserta panduan warna dan panel riwayat",
        },
      },
      {
        src: "/img/projects/melinjoscan/about.webp",
        alt: {
          en: "About page explaining melinjo seeds, the four ripeness levels and a comparison table",
          id: "Halaman tentang yang menjelaskan biji melinjo, empat tingkat kematangan, dan tabel perbandingan",
        },
      },
    ],
    sourceUrl: "https://github.com/Deqii/melinjoscan",
    liveUrl: "https://melinjoscan.streamlit.app/",
    featured: false,
  },
  {
    name: "PBI Belajar Bekerja",
    slug: "pbi-belajar-bekerja",
    description: {
      en: "Collaborated with a 5 person team as Front-End Developer to build a web application using Laravel and Tailwind CSS, with MySQL for data and Docker for containerization. The team included a Digital Marketing specialist, two UI/UX Designers, and a Back-End Developer, working together from design through deployment.",
      id: "Berkolaborasi dengan tim beranggotakan 5 orang sebagai Front-End Developer untuk membangun aplikasi web menggunakan Laravel dan Tailwind CSS, dengan MySQL untuk data dan Docker untuk containerization. Tim terdiri dari satu spesialis Digital Marketing, dua UI/UX Designer, dan satu Back-End Developer, bekerja sama mulai dari desain hingga deployment.",
    },
    summary: {
      en: "Web app for a project-based internship program.",
      id: "Aplikasi web untuk program magang berbasis proyek.",
    },
    category: "fullstack",
    tech: [
      { name: "Laravel", icon: SiLaravel },
      { name: "Tailwind CSS", icon: SiTailwindcss },
      { name: "Docker", icon: SiDocker },
      { name: "MySQL", icon: SiMysql },
    ],
    image: "/img/projects/pbi-belajar-bekerja/cover.webp",
    sourceUrl: "https://github.com/Deqii/pbi-belajar-bekerja",
    liveUrl: "https://belajar-bekerja.vercel.app/",
    featured: true,
    badge: {
      en: "Team of 5, Front-End role",
      id: "Tim 5 orang, peran Front-End",
    },
  },
  {
    name: "Makna Sholat",
    slug: "makna-sholat",
    description: {
      en: "Reading site that explains the meaning of every sholat recitation, from iftitah to salam. Each step shows Arabic text, transliteration, translation, and a short explanation, with a practice mode that hides the latin and translation, adjustable Arabic size, and light, dark, and sepia themes.",
      id: "Situs baca yang menjelaskan makna setiap bacaan sholat, dari iftitah sampai salam. Tiap langkah menampilkan teks Arab, latin, arti, dan makna singkat, dengan mode latihan yang menyembunyikan latin dan arti, ukuran teks Arab yang bisa diatur, serta tema terang, gelap, dan sepia.",
    },
    summary: {
      en: "Meanings of sholat recitations, step by step.",
      id: "Makna bacaan sholat, langkah demi langkah.",
    },
    category: "frontend",
    tech: [
      { name: "Svelte", icon: SiSvelte },
      { name: "TypeScript", icon: SiTypescript },
      { name: "Vite", icon: SiVite },
    ],
    image: "/img/projects/makna/cover.webp",
    gallery: [
      {
        src: "/img/projects/makna/cover.webp",
        alt: {
          en: "Makna Sholat landing page with the hero section, feature cards and a preview of the sholat steps",
          id: "Halaman utama Makna Sholat dengan bagian hero, kartu fitur, dan pratinjau alur sholat",
        },
      },
      {
        src: "/img/projects/makna/bacaan-iftitah.webp",
        alt: {
          en: "Iftitah reading page with Arabic text, transliteration, translation, meaning and practice mode toggles",
          id: "Halaman bacaan iftitah dengan teks Arab, latin, arti, makna, dan pengaturan mode latihan",
        },
      },
      {
        src: "/img/projects/makna/tentang.webp",
        alt: {
          en: "About page explaining the site purpose, sources and verification, and differences of opinion",
          id: "Halaman tentang yang menjelaskan tujuan situs, sumber dan verifikasi, serta perbedaan pendapat",
        },
      },
    ],
    sourceUrl: "https://github.com/Deqii/makna",
    liveUrl: "https://makna-seven.vercel.app/",
    featured: false,
  },
  {
    name: "Project Himatif",
    slug: "project-himatif",
    description: {
      en: "Landing page for a campus student organization (Himpunan Mahasiswa).",
      id: "Landing page untuk organisasi mahasiswa kampus (Himpunan Mahasiswa).",
    },
    summary: {
      en: "Landing page for a campus student organization.",
      id: "Landing page untuk organisasi mahasiswa kampus.",
    },
    category: "frontend",
    tech: [
      { name: "Next.js", icon: SiNextdotjs },
      { name: "Tailwind CSS", icon: SiTailwindcss },
    ],
    image: "/img/projects/project-himatif/cover.webp",
    sourceUrl: "https://github.com/Deqii/himatif-ypkp",
    liveUrl: "https://himatif-ypkp.vercel.app/",
    featured: false,
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

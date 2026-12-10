export interface TimelineEntry {
  company: string;
  logo: string;
  role: { en: string; id: string };
  when: { en: string; id: string };
  points: { en: string[]; id: string[] };
  wins: { en: string[]; id: string[] };
}

export const EXPERIENCE: TimelineEntry[] = [
  {
    company: "PT Teknologi Edukasi Indonesia",
    logo: "/img/logo-tei.jpg",
    role: { en: "Front-End Developer Intern", id: "Front-End Developer Intern" },
    when: { en: "Oct 2025 – Jan 2026", id: "Okt 2025 – Jan 2026" },
    points: {
      en: [
        "Redesigned the Luarsekolah landing page with Laravel Blade and Tailwind CSS, raising its desktop Lighthouse Performance score from 68 to 92 (+24 points) through code refactoring and PNG-to-WebP image conversion.",
        "Translated UI/UX designs from Figma into visual elements in code (layouts, typography, spacing and components) as Blade templates styled with Tailwind CSS.",
        "Developed 8+ reusable Blade components to reduce template duplication.",
        "Worked in a cross-functional team of 2 UI/UX designers, 1 backend developer and 1 digital marketer, coordinating through daily standups and pull requests.",
      ],
      id: [
        "Mendesain ulang landing page Luarsekolah dengan Laravel Blade dan Tailwind CSS, menaikkan skor Lighthouse Performance desktop dari 68 ke 92 (+24 poin) melalui refactoring kode dan konversi gambar PNG ke WebP.",
        "Menerjemahkan desain UI/UX dari Figma menjadi elemen visual dalam kode (layout, tipografi, spacing, dan komponen) sebagai template Blade dengan Tailwind CSS.",
        "Mengembangkan lebih dari 8 komponen Blade yang dapat digunakan kembali untuk mengurangi duplikasi template.",
        "Bekerja dalam tim lintas fungsi berisi 2 UI/UX designer, 1 backend developer, dan 1 digital marketer, berkoordinasi melalui daily standup dan pull request.",
      ],
    },
    wins: {
      en: ["Lighthouse 68 to 92", "8+ Blade components", "Cross-functional team of 5"],
      id: ["Lighthouse 68 ke 92", "8+ komponen Blade", "Tim lintas fungsi 5 orang"],
    },
  },
  {
    company: "DBS Foundation x Dicoding",
    logo: "/img/logo-dicoding.jpg",
    role: {
      en: "Front-End & Back-End Developer (Team Lead)",
      id: "Front-End & Back-End Developer (Team Lead)",
    },
    when: { en: "May 2025 – Jul 2025", id: "Mei 2025 – Jul 2025" },
    points: {
      en: [
        "Led a 5-person team to build Nutrilance, an ML app for personalized diet plans, food recommendations and recipes.",
        "Aligned the team on shared goals through weekly meetings, defining most tasks through group discussion so work was divided fairly and evenly; final score 87/100.",
        "Built the complete responsive React.js and Tailwind CSS frontend, reaching a Lighthouse Performance score of 88.",
        "Developed the Flask REST APIs (SQLite) that deliver the ML model's predictions to the UI.",
      ],
      id: [
        "Memimpin tim beranggotakan 5 orang untuk membangun Nutrilance, aplikasi ML untuk rencana diet personal, rekomendasi makanan, dan resep.",
        "Menyelaraskan tim pada tujuan bersama melalui rapat mingguan, menetapkan sebagian besar tugas lewat diskusi kelompok agar pekerjaan terbagi adil dan merata; skor akhir 87/100.",
        "Membangun seluruh frontend responsif dengan React.js dan Tailwind CSS, meraih skor Lighthouse Performance 88.",
        "Mengembangkan REST API Flask (SQLite) yang mengantarkan prediksi model ML ke UI.",
      ],
    },
    wins: {
      en: ["Led a team of 5", "Lighthouse 88", "Scored 87/100"],
      id: ["Memimpin tim 5 orang", "Lighthouse 88", "Skor 87/100"],
    },
  },
];

export const EDUCATION: TimelineEntry[] = [
  {
    company: "Universitas Sangga Buana YPKP",
    logo: "/img/logo-usb.jpg",
    role: {
      en: "Bachelor of Engineering, Informatics Engineering",
      id: "S1 Teknik Informatika",
    },
    when: { en: "Graduated Oct 2026", id: "Lulus Okt 2026" },
    points: {
      en: [
        "Thesis: melinjo seed ripeness classifier (scikit-learn, Flask web app), 96.25% test accuracy on 4 classes.",
      ],
      id: [
        "Skripsi: pengklasifikasi kematangan biji melinjo (scikit-learn, aplikasi web Flask), akurasi uji 96.25% pada 4 kelas.",
      ],
    },
    wins: {
      en: ["GPA 3.88 / 4.00", "Thesis 96.25% accuracy"],
      id: ["IPK 3.88 / 4.00", "Skripsi akurasi 96.25%"],
    },
  },
];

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
  year?: number;
  categories: CertificateCategory[];
  tags: string[];
  link?: string;
  image?: string;
}

export const CERTIFICATES: Certificate[] = [
  {
    title: "AI Class ASEAN",
    issuer: "AI Ready ASEAN, ASEAN Foundation x Google.org",
    date: "Aug 2026",
    year: 2026,
    categories: ["ai"],
    tags: ["Artificial Intelligence"],
    image: "/img/certificates/certificate-ai-class-asean.webp",
  },
  {
    title: "TOEFL Prediction Test",
    issuer: "Central Course",
    date: "Aug 2026",
    year: 2026,
    categories: ["other"],
    tags: ["English Proficiency"],
    image: "/img/certificates/certificate-toefl.webp",
  },
  {
    title: "Microsoft Office Specialist – Excel Associate",
    issuer: "Microsoft",
    date: "Nov 2025",
    year: 2025,
    categories: ["other"],
    tags: ["Microsoft 365", "Spreadsheet"],
    image: "/img/certificates/certificate-mos.webp",
  },
  {
    title: "Coding Camp 2025 powered by DBS Foundation",
    issuer: "Dicoding x DBS Foundation",
    date: "Jul 2025",
    year: 2025,
    categories: ["web", "ai"],
    tags: ["Web Development", "Machine Learning"],
    image: "/img/certificates/certificate-coding-camp.webp",
  },
  {
    title: "React, The Complete Guide 2025",
    issuer: "Udemy",
    date: "Jun 2025",
    year: 2025,
    categories: ["web"],
    tags: ["React", "Next.js"],
    image: "/img/certificates/certificate-react.webp",
  },
  {
    title: "Belajar Pengembangan Web Intermediate",
    issuer: "Dicoding Indonesia",
    date: "Jun 2025",
    year: 2025,
    categories: ["web"],
    tags: ["Web Development"],
    image: "/img/certificates/certificate-web-intermediate.webp",
  },
  {
    title: "Cloud Practitioner Essentials (Belajar Dasar AWS Cloud)",
    issuer: "Dicoding Indonesia",
    date: "Oct 2024",
    year: 2024,
    categories: ["cloud-data"],
    tags: ["Cloud Computing", "AWS"],
    image: "/img/certificates/certificate-cloud.webp",
  },
  {
    title: "Java Programming",
    issuer: "Oracle Academy",
    date: "Jun 2023",
    year: 2023,
    categories: ["programming"],
    tags: ["Java", "Programming"],
    image: "/img/certificates/certificate-java-programming.webp",
  },
  {
    title: "Java Fundamentals",
    issuer: "Oracle Academy",
    date: "Jun 2023",
    year: 2023,
    categories: ["programming"],
    tags: ["Java", "Programming"],
    image: "/img/certificates/certificate-java-fundamentals.webp",
  },
  {
    title: "Database Foundations",
    issuer: "Oracle Academy",
    date: "Jun 2023",
    year: 2023,
    categories: ["cloud-data"],
    tags: ["Database", "SQL"],
    image: "/img/certificates/certificate-dbms.webp",
  },
  {
    title: "Certificate of Appreciation – Class Captain",
    issuer: "Luarsekolah",
    categories: ["web", "other"],
    tags: ["Web Development", "Leadership"],
    image: "/img/certificates/certificate-luarsekolah.webp",
  },
];

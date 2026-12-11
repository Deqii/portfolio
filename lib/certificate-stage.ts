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

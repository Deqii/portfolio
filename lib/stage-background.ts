const STAGE_HUES: Record<string, [number, number]> = {
  "Job Application Tracker": [92, 127],
  "PBI Belajar Bekerja": [62, 97],
  "Daily Tracker": [225, 260],
  MelinjoScan: [165, 200],
  "Project Himatif": [145, 180],
};

export function stageBackground(name: string) {
  const [a, b] = STAGE_HUES[name] ?? [200, 240];
  return {
    background: [
      `radial-gradient(120% 100% at 90% -10%, oklch(0.5 0.14 ${a} / 0.85), transparent 60%)`,
      `radial-gradient(90% 80% at 0% 110%, oklch(0.36 0.1 ${b} / 0.8), transparent 60%)`,
      `oklch(0.21 0.045 ${a})`,
    ].join(", "),
  };
}

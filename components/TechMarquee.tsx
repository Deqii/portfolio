import { getTranslations } from "next-intl/server";
import Container from "@/components/Container";
import { SKILL_GROUPS, type Skill } from "@/lib/data/skills";

function group(label: string): Skill[] {
  return SKILL_GROUPS.find((g) => g.label === label)?.skills ?? [];
}

const TRACKS: Skill[][] = [
  group("Frontend"),
  group("Backend"),
  [...group("Testing"), ...group("Database"), ...group("ML/Data"), ...group("Tools")],
];

function Track({
  skills,
  className,
}: {
  skills: Skill[];
  className?: string;
}) {
  const loop = [...skills, ...skills];
  return (
    <ul className={["trk", className ?? ""].filter(Boolean).join(" ")}>
      {loop.map((skill, i) => {
        const Icon = skill.icon;
        return (
          <li
            key={`${skill.name}-${i}`}
            className="mi"
            aria-hidden={i >= skills.length}
          >
            {Icon ? <Icon size={20} color="currentColor" /> : null}
            <span>{skill.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default async function TechMarquee() {
  const t = await getTranslations("home");
  return (
    <div className="home">
      <Container>
        <section className="band" aria-label={t("techStackAria")}>
          <div className="mq">
            <Track skills={TRACKS[0]} />
            <Track skills={TRACKS[1]} className="r2" />
            <Track skills={TRACKS[2]} className="r3" />
          </div>
        </section>
      </Container>
    </div>
  );
}

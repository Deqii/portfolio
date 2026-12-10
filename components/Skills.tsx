"use client";

import { useTranslations } from "next-intl";
import Container from "@/components/Container";
import TechChip from "@/components/ui/TechChip";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { SKILL_GROUPS } from "@/lib/data/skills";

export default function Skills() {
  const t = useTranslations("skills");

  return (
    <div className="home">
      <Container>
        <section className="sec">
          <div className="split">
            <div className="split-head">
              <h2 className="sec-h">{t("heading")}</h2>
              <p className="sec-sub">{t("sub")}</p>
            </div>
            <div className="skills">
              {SKILL_GROUPS.map((group) => (
                <ScrollReveal key={group.label} as="div" className="srow">
                  <h3>{group.label}</h3>
                  <div className="tags">
                    {group.skills.map((skill) => (
                      <TechChip
                        key={skill.name}
                        label={skill.name}
                        icon={skill.icon}
                      />
                    ))}
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}

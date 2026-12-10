"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Link2, X } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { useLocale, useTranslations } from "next-intl";
import Container from "@/components/Container";
import Button from "@/components/ui/Button";
import TiltCard from "@/components/ui/TiltCard";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { PROJECTS, type Project } from "@/lib/data/projects";

const STAGE_HUES: Record<string, [number, number]> = {
  "Job Application Tracker": [92, 127],
  "PBI Belajar Bekerja": [62, 97],
};

function stageBackground(name: string) {
  const [a, b] = STAGE_HUES[name] ?? [200, 240];
  return {
    background: [
      `radial-gradient(120% 100% at 90% -10%, oklch(0.5 0.14 ${a} / 0.85), transparent 60%)`,
      `radial-gradient(90% 80% at 0% 110%, oklch(0.36 0.1 ${b} / 0.8), transparent 60%)`,
      `oklch(0.21 0.045 ${a})`,
    ].join(", "),
  };
}

function ProjectCard({
  project,
  locale,
  tall,
  onOpenImage,
}: {
  project: Project;
  locale: "en" | "id";
  tall: boolean;
  onOpenImage: (src: string) => void;
}) {
  const t = useTranslations("projects");

  return (
    <li className="cell">
      <TiltCard className={tall ? "tall" : undefined}>
        <div className="stage" style={stageBackground(project.name)}>
          {project.badge && (
            <span className="badge">{project.badge[locale]}</span>
          )}
          <a
            className="open"
            href={project.liveUrl ?? "/projects"}
            aria-label={`Open ${project.name}`}
            {...(project.liveUrl
              ? { target: "_blank", rel: "noreferrer" }
              : {})}
          >
            <ArrowUpRight size={18} className="ic" />
          </a>
          <button
            type="button"
            className="shot"
            style={{ width: tall ? "min(62%, 560px)" : "min(78%, 460px)" }}
            onClick={() => onOpenImage(project.image)}
            aria-label={`Preview ${project.name}`}
          >
            <div className="shot-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <b>{project.name}</b>
            </div>
            <div className="shot-img">
              <Image
                src={project.image}
                alt={`${project.name} screenshot`}
                fill
                sizes="(max-width: 1000px) 80vw, 40vw"
                style={{ objectFit: "cover", objectPosition: "top" }}
              />
            </div>
          </button>
        </div>

        <div className="pj-body">
          <h3>{project.name}</h3>
          <p className="desc">{project.description[locale]}</p>
          <div className="stack">
            {project.tech.map((tech) => {
              const Icon = tech.icon;
              return (
                <span key={tech.name} className="tech">
                  {Icon ? <Icon size={12} color="currentColor" /> : null}
                  <span>{tech.name}</span>
                </span>
              );
            })}
          </div>
          <div className="acts">
            {project.liveUrl && (
              <Button
                href={project.liveUrl}
                variant="solid"
                size="sm"
                external
              >
                <Link2 size={16} className="ic" />
                {t("websiteButton")}
              </Button>
            )}
            {project.sourceUrl && (
              <Button
                href={project.sourceUrl}
                variant="line"
                size="sm"
                external
              >
                <SiGithub size={16} className="ic" />
                {t("sourceButton")}
              </Button>
            )}
          </div>
        </div>
      </TiltCard>
    </li>
  );
}

export default function FeaturedProjects() {
  const [lightbox, setLightbox] = useState<string | null>(null);
  const locale = useLocale() as "en" | "id";
  const t = useTranslations("projects");

  const featured = PROJECTS.filter((p) => p.featured);

  return (
    <div className="home">
      <Container>
        <section className="sec">
          <ScrollReveal as="div" className="feat-head">
            <h2 className="sec-h">{t("featuredHeading")}</h2>
            <Button href="/projects" variant="line" size="sm">
              {t("allProjects")}
              <ArrowRight size={16} className="ic" />
            </Button>
          </ScrollReveal>

          <ul className="bento">
            {featured.map((project, i) => (
              <ProjectCard
                key={project.name}
                project={project}
                locale={locale}
                tall={i === 0}
                onOpenImage={setLightbox}
              />
            ))}
          </ul>
        </section>
      </Container>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 cursor-pointer"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close"
            className="absolute top-6 right-6 text-white cursor-pointer hover:opacity-70 transition-opacity"
          >
            <X size={28} />
          </button>
          <div className="relative w-full max-w-3xl h-[70vh]">
            <Image
              src={lightbox}
              alt="Full size screenshot"
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

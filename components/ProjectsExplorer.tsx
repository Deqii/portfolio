"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Link2, X, LayoutGrid, List } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { useLocale, useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import TiltCard from "@/components/ui/TiltCard";
import { PROJECTS, type Project, type ProjectCategory } from "@/lib/data/projects";

type Layout = "showcase" | "index";
type Filter = "all" | ProjectCategory;

const CATEGORY_ORDER: ProjectCategory[] = ["fullstack", "frontend", "ml"];

const STAGE_HUES: Record<string, [number, number]> = {
  "Job Application Tracker": [92, 127],
  "PBI Belajar Bekerja": [62, 97],
  "Daily Tracker": [225, 260],
  MelinjoScan: [165, 200],
  "Project Himatif": [145, 180],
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

const SHOWCASE_SPANS = ["wide s12", "s5", "s7", "s7", "s5"];

function ShowcaseCard({
  project,
  locale,
  wide,
  onPreview,
}: {
  project: Project;
  locale: "en" | "id";
  wide: boolean;
  onPreview: (src: string) => void;
}) {
  const t = useTranslations("projects");
  const tall = wide;

  return (
    <TiltCard className={tall ? "tall" : undefined}>
      <div className="stage" style={stageBackground(project.name)}>
        {project.badge && <span className="badge">{project.badge[locale]}</span>}
        <a
          className="open"
          href={project.liveUrl ?? "/projects"}
          aria-label={`Open ${project.name}`}
          {...(project.liveUrl
            ? { target: "_blank", rel: "noreferrer" }
            : {})}
        >
          <ArrowUpRight size={18} />
        </a>
        <button
          type="button"
          className="shot"
          style={{ width: wide ? "min(62%, 560px)" : "min(78%, 460px)" }}
          onClick={() => onPreview(project.image)}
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
              sizes={wide ? "(max-width: 1000px) 62vw, 560px" : "(max-width: 1000px) 78vw, 460px"}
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
            <Button href={project.liveUrl} variant="solid" size="sm" external>
              <Link2 size={16} className="ic" />
              {t("websiteButton")}
            </Button>
          )}
          {project.sourceUrl && (
            <Button href={project.sourceUrl} variant="line" size="sm" external>
              <SiGithub size={16} className="ic" />
              {t("sourceButton")}
            </Button>
          )}
        </div>
      </div>
    </TiltCard>
  );
}

function IndexRow({
  project,
  locale,
  onPreview,
}: {
  project: Project;
  locale: "en" | "id";
  onPreview: (src: string) => void;
}) {
  const t = useTranslations("projects");

  return (
    <li className="row">
      <div className="row-in">
        <button
          type="button"
          className="thumb"
          style={stageBackground(project.name)}
          onClick={() => onPreview(project.image)}
          aria-label={`Preview ${project.name}`}
        >
          <div className="mini-win">
            <div className="mw-bar" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className="mini-img">
              <Image
                src={project.image}
                alt={`${project.name} screenshot`}
                fill
                sizes="176px"
                style={{ objectFit: "cover", objectPosition: "top" }}
              />
            </div>
          </div>
        </button>

        <div>
          <h3 className="rt">{project.name}</h3>
          <p className="row-meta">
            <b>{t(`filters.${project.category}`)}</b>
            <span>{project.summary[locale]}</span>
          </p>
          <div className="row-stack">
            {project.tech.map((tech) => {
              const Icon = tech.icon;
              if (!Icon) return null;
              return (
                <span
                  key={tech.name}
                  className="tech-icon"
                  title={tech.name}
                  aria-label={tech.name}
                  role="img"
                >
                  <Icon size={20} color="currentColor" />
                </span>
              );
            })}
          </div>
        </div>

        <div className="row-acts">
          {project.liveUrl && (
            <Button href={project.liveUrl} variant="solid" size="sm" external>
              <Link2 size={16} className="ic" />
              {t("websiteButton")}
            </Button>
          )}
          {project.sourceUrl && (
            <Button href={project.sourceUrl} variant="line" size="sm" external>
              <SiGithub size={16} className="ic" />
              {t("sourceButton")}
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

export default function ProjectsExplorer() {
  const projects = PROJECTS;
  const locale = useLocale() as "en" | "id";
  const t = useTranslations("projects");
  const [filter, setFilter] = useState<Filter>("all");
  const [layout, setLayout] = useState<Layout>("showcase");
  const [lightbox, setLightbox] = useState<string | null>(null);

  const categories = useMemo(
    () => CATEGORY_ORDER.filter((c) => projects.some((p) => p.category === c)),
    [projects]
  );

  const filtered =
    filter === "all" ? projects : projects.filter((p) => p.category === filter);

  const countFor = (f: Filter) =>
    f === "all" ? projects.length : projects.filter((p) => p.category === f).length;

  const chips: Filter[] = ["all", ...categories];

  return (
    <div className="projects">
      <div className="ctrl">
        <div className="filters" role="group" aria-label="Filter projects">
          {chips.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip-f${filter === c ? " on" : ""}`}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {t(`filters.${c}`)}
              <small>{countFor(c)}</small>
            </button>
          ))}
        </div>

        <div className="seg" role="group" aria-label="Layout">
          <button
            type="button"
            className={layout === "showcase" ? "on" : ""}
            aria-pressed={layout === "showcase"}
            onClick={() => setLayout("showcase")}
          >
            <LayoutGrid size={16} className="ic" />
            {t("showcase")}
          </button>
          <button
            type="button"
            className={layout === "index" ? "on" : ""}
            aria-pressed={layout === "index"}
            onClick={() => setLayout("index")}
          >
            <List size={16} className="ic" />
            {t("indexView")}
          </button>
        </div>
      </div>

      <h2 className="sr">{t("indexTitle")}</h2>

      {filtered.length === 0 ? (
        <p className="empty">{t("emptyFilter")}</p>
      ) : layout === "showcase" ? (
        <ul className="bento">
          {filtered.map((project, i) => (
            <li key={project.name} className={`cell ${SHOWCASE_SPANS[i] ?? "s5"}`}>
              <ShowcaseCard
                project={project}
                locale={locale}
                wide={i === 0}
                onPreview={setLightbox}
              />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="index">
          {filtered.map((project) => (
            <IndexRow
              key={project.name}
              project={project}
              locale={locale}
              onPreview={setLightbox}
            />
          ))}
        </ul>
      )}

      <div className="more">
        <p>
          {t("moreTitle")}
          <span>{t("moreSub")}</span>
        </p>
        <Button href="https://github.com/Deqii" external>
          <SiGithub size={16} className="ic" />
          {t("moreCta")}
        </Button>
      </div>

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

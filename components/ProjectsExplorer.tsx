"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Link2, X, LayoutGrid, List } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { useLocale, useTranslations } from "next-intl";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "@/i18n/navigation";
import Button from "@/components/ui/Button";
import TiltCard from "@/components/ui/TiltCard";
import { PROJECTS, type Project, type ProjectCategory } from "@/lib/data/projects";
import { stageBackground } from "@/lib/stage-background";

type Layout = "showcase" | "index";
type Filter = "all" | ProjectCategory;

const CATEGORY_ORDER: ProjectCategory[] = ["fullstack", "frontend", "ml"];

const SHOWCASE_SPANS = ["wide s12", "s5", "s7", "s7", "s5"];

function localize(
  field: { en: string; id: string },
  locale: string
): string {
  return field[locale as "en" | "id"] ?? field.en;
}

function showcaseSpans(count: number, all: boolean): string[] {
  if (all) return SHOWCASE_SPANS;
  const spans = ["wide s12"];
  const rest = count - 1;
  for (let i = 0; i < rest; i++) {
    const remaining = rest - i;
    spans.push(remaining === 1 && rest % 2 === 1 ? "s12" : "s6");
  }
  return spans;
}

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
        {project.badge && (
          <span className="badge">{localize(project.badge, locale)}</span>
        )}
        <Link
          className="open"
          href={`/projects/${project.slug}`}
          aria-label={t("openAria", { name: project.name })}
        >
          <ArrowUpRight size={18} />
        </Link>
        <button
          type="button"
          className="shot"
          style={{ width: wide ? "min(62%, 560px)" : "min(78%, 460px)" }}
          onClick={() => onPreview(project.image)}
          aria-label={t("previewAria", { name: project.name })}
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
              alt={t("screenshotAlt", { name: project.name })}
              fill
              sizes={wide ? "(max-width: 1000px) 62vw, 560px" : "(max-width: 1000px) 78vw, 460px"}
              style={{ objectFit: "cover", objectPosition: "top" }}
            />
          </div>
        </button>
      </div>

      <div className="pj-body">
        <h3>
          <Link href={`/projects/${project.slug}`}>{project.name}</Link>
        </h3>
        <p className="desc">{localize(project.description, locale)}</p>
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
          <Link
            className="btn btn-line btn-sm"
            href={`/projects/${project.slug}`}
          >
            {t("detail.viewDetails")}
          </Link>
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
  index,
  onPreview,
}: {
  project: Project;
  locale: "en" | "id";
  index: number;
  onPreview: (src: string) => void;
}) {
  const t = useTranslations("projects");
  const reduceMotion = useReducedMotion();

  return (
    <li className="row">
      <motion.div
        className="row-in"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          ease: "easeOut",
          delay: reduceMotion ? 0 : Math.min(index * 0.05, 0.25),
        }}
      >
        <button
          type="button"
          className="thumb"
          style={stageBackground(project.name)}
          onClick={() => onPreview(project.image)}
          aria-label={t("previewAria", { name: project.name })}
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
                alt={t("screenshotAlt", { name: project.name })}
                fill
                sizes="176px"
                style={{ objectFit: "cover", objectPosition: "top" }}
              />
            </div>
          </div>
        </button>

        <div>
          <h3 className="rt">
            <Link href={`/projects/${project.slug}`}>{project.name}</Link>
          </h3>
          <p className="row-meta">
            <b>{t(`filters.${project.category}`)}</b>
            <span>{localize(project.summary, locale)}</span>
          </p>
          <div className="row-stack">
            {project.tech.map((tech) => {
              const Icon = tech.icon;
              if (!Icon) return null;
              return (
                <span
                  key={tech.name}
                  className="tech-icon"
                  role="img"
                  aria-label={tech.name}
                >
                  <Icon size={20} color="currentColor" />
                </span>
              );
            })}
          </div>
        </div>

        <div className="row-acts">
          <Link
            className="btn btn-line btn-sm"
            href={`/projects/${project.slug}`}
          >
            {t("detail.viewDetails")}
          </Link>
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
      </motion.div>
    </li>
  );
}

export default function ProjectsExplorer() {
  const projects = PROJECTS;
  const locale = useLocale() as "en" | "id";
  const t = useTranslations("projects");
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("all");
  const [layout, setLayout] = useState<Layout>("showcase");
  const [lightbox, setLightbox] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    lastFocused.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lastFocused.current?.focus?.();
    };
  }, [lightbox]);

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
    <>
      <div className="ctrl">
        <div className="filters" role="group" aria-label={t("filterAriaLabel")}>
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

        <div className="seg" role="group" aria-label={t("layoutAriaLabel")}>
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

      <motion.div
        key={`${layout}-${filter}`}
        className="results"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
      >
        {filtered.length === 0 ? (
          <p className="empty">{t("emptyFilter")}</p>
        ) : layout === "showcase" ? (
          <ul className="bento">
            {(() => {
              const spans = showcaseSpans(filtered.length, filter === "all");
              return filtered.map((project, i) => (
                <motion.li
                  key={project.name}
                  className={`cell ${spans[i] ?? "s5"}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.45,
                    ease: "easeOut",
                    delay: reduceMotion ? 0 : Math.min(i * 0.06, 0.3),
                  }}
                >
                  <ShowcaseCard
                    project={project}
                    locale={locale}
                    wide={i === 0}
                    onPreview={setLightbox}
                  />
                </motion.li>
              ));
            })()}
          </ul>
        ) : (
          <ul className="index">
            {filtered.map((project, i) => (
              <IndexRow
                key={project.name}
                project={project}
                locale={locale}
                index={i}
                onPreview={setLightbox}
              />
            ))}
          </ul>
        )}
      </motion.div>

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
          role="dialog"
          aria-modal="true"
          aria-label={t("previewAriaLabel")}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 cursor-pointer"
        >
          <button
            type="button"
            ref={closeBtnRef}
            onClick={() => setLightbox(null)}
            aria-label={t("closeLabel")}
            className="absolute top-6 right-6 text-white cursor-pointer hover:opacity-70 transition-opacity"
          >
            <X size={28} />
          </button>
          <div
            className="relative w-full max-w-3xl h-[70vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightbox}
              alt={t("fullSizeAlt")}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}

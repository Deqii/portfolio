import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Link2 } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import Container from "@/components/Container";
import Button from "@/components/ui/Button";
import ProjectGallery from "@/components/ProjectGallery";
import { PROJECTS, getProjectBySlug } from "@/lib/data/projects";

type PageParams = { locale: string; slug: string };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PROJECTS.map((project) => ({ locale, slug: project.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) return {};

  const loc = locale as "en" | "id";

  return {
    title: `${project.name} — Tio Prayuda`,
    description: project.summary[loc],
    openGraph: { images: [project.image] },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { locale, slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  const loc = locale as "en" | "id";
  const t = await getTranslations("projects");
  const td = await getTranslations("projects.detail");

  return (
    <Container>
      <article className="project-detail">
        <Link href="/projects" className="pd-back">
          <ArrowLeft size={16} aria-hidden="true" />
          {td("backToProjects")}
        </Link>

        <header className="pd-head">
          <span className="pd-kicker">{t(`filters.${project.category}`)}</span>
          <h1>{project.name}</h1>
          <p className="pd-lede">{project.description[loc]}</p>

          <ul className="pd-stack">
            {project.tech.map((tech) => {
              const Icon = tech.icon;
              return (
                <li key={tech.name} className="tech">
                  {Icon ? <Icon size={12} color="currentColor" /> : null}
                  <span>{tech.name}</span>
                </li>
              );
            })}
          </ul>

          <div className="pd-actions">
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
        </header>

        <div className="pd-cover relative aspect-[16/10] overflow-hidden rounded-xl">
          <Image
            src={project.image}
            alt={t("screenshotAlt", { name: project.name })}
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover"
          />
        </div>

        <ProjectGallery
          images={project.gallery ?? []}
          projectName={project.name}
          locale={loc}
        />
      </article>
    </Container>
  );
}

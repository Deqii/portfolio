import { getTranslations } from "next-intl/server";
import Container from "@/components/Container";
import HeadlineFX from "@/components/ui/HeadlineFX";
import ProjectsExplorer from "@/components/ProjectsExplorer";
import { PROJECTS } from "@/lib/data/projects";

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  const t = await getTranslations("projects");

  return (
    <Container>
      <div className="projects">
        <div className="ph">
          <div className="title-wrap">
            <HeadlineFX
              text={t("pageHeading")}
              fx="fx2"
              as="h1"
              className="title"
              ariaLabel={`${t("pageHeading")} ${PROJECTS.length}`}
              swell
            />
            <sup aria-hidden="true">{PROJECTS.length}</sup>
          </div>
          <p className="lede">{t("pageSubheading")}</p>
        </div>
        <ProjectsExplorer />
      </div>
    </Container>
  );
}

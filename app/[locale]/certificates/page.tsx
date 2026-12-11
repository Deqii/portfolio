import { getTranslations } from "next-intl/server";
import Container from "@/components/Container";
import HeadlineFX from "@/components/ui/HeadlineFX";
import CertificatesExplorer from "@/components/CertificatesExplorer";
import { CERTIFICATES } from "@/lib/data/certificates";

export default async function CertificatesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  const t = await getTranslations("certificates");

  return (
    <Container>
      <div className="certificates">
        <div className="ph">
          <div className="title-wrap">
            <HeadlineFX
              text={t("pageHeading")}
              fx="fx2"
              as="h1"
              className="title"
              ariaLabel={`${t("pageHeading")} ${CERTIFICATES.length}`}
              swell
            />
            <sup aria-hidden="true">{CERTIFICATES.length}</sup>
          </div>
          <p className="lede">{t("pageSubheading")}</p>
        </div>
        <CertificatesExplorer />
      </div>
    </Container>
  );
}

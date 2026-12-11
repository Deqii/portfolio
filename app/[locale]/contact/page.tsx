import Image from "next/image";
import { Download, Link as LinkIcon, ArrowUpRight } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { getTranslations } from "next-intl/server";
import Container from "@/components/Container";
import HeadlineFX from "@/components/ui/HeadlineFX";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Button from "@/components/ui/Button";
import ContactActions from "@/components/ContactActions";
import {
  CONTACT_LINKS,
  CONTACT_EMAIL,
  CONTACT_ASIDE,
} from "@/lib/data/contact";

const linkIcons = { LinkedIn: LinkIcon, GitHub: SiGithub } as const;

export default async function ContactPage() {
  const t = await getTranslations("contact");

  const links = CONTACT_LINKS.filter((l) => l.label !== "Email");

  return (
    <div className="contact">
      <Container>
        <div className="c-hero">
          <div>
            <div className="ph">
              <HeadlineFX
                text={t("pageHeading")}
                fx="fx2"
                as="h1"
                className="title"
                ariaLabel={t("pageHeading")}
                swell
              />
              <p className="lede">{t("pageSubheading")}</p>
            </div>
            <ContactActions
              email={CONTACT_EMAIL}
              sendLabel={t("sendEmail")}
              copyLabel={t("copyEmail")}
              copiedLabel={t("copied")}
              copyAriaLabel={t("copyAriaLabel")}
            />
          </div>
          <figure className="portrait">
            <div className="frame">
              <Image
                src="/img/contact-postcard.svg"
                alt={t("postcardAlt")}
                fill
                unoptimized
                sizes="(max-width: 899px) 220px, 320px"
                className="object-cover"
              />
              <p className="pc-hi" aria-hidden="true">
                hello from
                <br />
                bandung
              </p>
            </div>
          </figure>
        </div>

        <div className="c-grid">
          <div>
            <ul className="links">
              {links.map((link) => {
                const Icon =
                  linkIcons[link.label as keyof typeof linkIcons] ?? link.icon;
                return (
                  <ScrollReveal as="li" key={link.label}>
                    <a
                      className="link-row"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="ico">
                        <Icon size={19} className="ic" />
                      </span>
                      <span>
                        <span className="lbl">{link.label}</span>
                        <span className="val">{link.value}</span>
                      </span>
                      <ArrowUpRight className="ic go" size={22} />
                    </a>
                  </ScrollReveal>
                );
              })}
            </ul>
            <ScrollReveal className="c-cta">
              <Button href="/img/resume.pdf" variant="solid" download>
                <Download size={16} className="ic" />
                {t("downloadResume")}
              </Button>
            </ScrollReveal>
          </div>

          <ScrollReveal as="dl" className="aside">
            <div>
              <dt>{t("basedIn")}</dt>
              <dd>
                {CONTACT_ASIDE.location}
                <small>{CONTACT_ASIDE.timezone}</small>
              </dd>
            </div>
            <div>
              <dt>{t("availability")}</dt>
              <dd>
                <span className="status">
                  <span className="dot" aria-hidden="true" />
                  {t("openToWork")}
                </span>
              </dd>
              <dd className="avail">{t("availabilityNote")}</dd>
            </div>
          </ScrollReveal>
        </div>

        <div className="c-bottom-space" />
      </Container>
    </div>
  );
}

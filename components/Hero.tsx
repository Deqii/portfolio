"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  FileText,
  MapPin,
  Link as LinkIcon,
  Mail,
} from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import Container from "@/components/Container";
import HeadlineFX from "@/components/ui/HeadlineFX";
import Button from "@/components/ui/Button";
import { CONTACT_LINKS } from "@/lib/data/contact";

const socialIcons = {
  LinkedIn: LinkIcon,
  GitHub: SiGithub,
  Email: Mail,
} as const;

const SOCIAL_KEY = {
  Email: "email",
  LinkedIn: "linkedin",
  GitHub: "github",
} as const;

export default function Hero() {
  const t = useTranslations("home");

  const greeting = t("greeting");
  const emoji = greeting.match(/\p{Emoji_Presentation}|\p{Extended_Pictographic}/u)?.[0] ?? "👋";
  const text = greeting.replace(emoji, "").trim();

  return (
    <div className="home">
      <Container>
        <section className="hero">
          <div>
            <h1 className="h1" aria-label={greeting}>
              <HeadlineFX as="span" text={text} fx="fx1" ariaLabel={text} swell />
              <span className="wave" aria-hidden="true">
                {emoji}
              </span>
            </h1>

            <p className="role">{t("location")}</p>
            <p className="pitch">{t("pitch")}</p>

            <div className="cta">
              <Button href="/projects" variant="solid">
                {t("viewProjects")}
                <ArrowRight size={16} className="ic" />
              </Button>
              <Button href="/img/resume.pdf" variant="line" external>
                {t("resumeButton")}
                <FileText size={16} className="ic" />
              </Button>
              <span className="cta-icons">
                {CONTACT_LINKS.map((link) => {
                  const Icon =
                    socialIcons[link.label as keyof typeof socialIcons] ??
                    link.icon;
                  const isExternal = link.href.startsWith("http");
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      aria-label={t(
                        `socials.${SOCIAL_KEY[link.label as keyof typeof SOCIAL_KEY] ?? "email"}`
                      )}
                      className="icon-btn bd"
                      {...(isExternal
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      <Icon size={18} className="ic" />
                    </a>
                  );
                })}
              </span>
            </div>
          </div>

          <figure className="portrait">
            <div className="frame">
              <Image
                src="/img/profile.png"
                alt={t("portraitAlt")}
                fill
                priority
                sizes="(max-width: 899px) 200px, 300px"
                className="object-cover"
              />
            </div>
            <figcaption className="here">
              <MapPin className="ic" />
              <span>
                {t("hereCity")}
                <small>{t("hereZone")}</small>
              </span>
            </figcaption>
          </figure>
        </section>
      </Container>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Award, ExternalLink, X } from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import ScrollReveal from "@/components/ui/ScrollReveal";
import {
  CERTIFICATES,
  type Certificate,
  type CertificateCategory,
} from "@/lib/data/certificates";
import {
  certificateStageBackground,
  certificateStageHue,
} from "@/lib/certificate-stage";

type Filter = "all" | CertificateCategory;

const CATEGORY_ORDER: CertificateCategory[] = [
  "web",
  "cloud-data",
  "programming",
  "ai",
  "other",
];

const CATEGORY_MSG: Record<CertificateCategory, string> = {
  web: "web",
  "cloud-data": "cloudData",
  programming: "programming",
  ai: "ai",
  other: "other",
};

interface Group {
  key: string;
  label: string;
  sm: boolean;
  items: Certificate[];
}

function CertificateCard({
  cert,
  onPreview,
}: {
  cert: Certificate;
  onPreview: (src: string) => void;
}) {
  const t = useTranslations("certificates");
  const hue = certificateStageHue(cert.title);

  return (
    <li className="cc-cell">
      <ScrollReveal as="article" className="cc">
        <div className="stage" style={certificateStageBackground(cert.title)}>
          {cert.image ? (
            <div
              className="shot"
              role="button"
              tabIndex={0}
              onClick={() => onPreview(cert.image!)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onPreview(cert.image!);
                }
              }}
              aria-label={t("previewAriaLabel", { title: cert.title })}
            >
              <div className="shot-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <b>{cert.title}</b>
              </div>
              <div className="shot-img">
                <Image
                  src={cert.image}
                  alt={t("previewAlt", {
                    title: cert.title,
                    issuer: cert.issuer,
                  })}
                  fill
                  sizes="(max-width: 700px) 84vw, 460px"
                  style={{ objectFit: "cover" }}
                />
              </div>
            </div>
          ) : (
            <div className="shot static">
              <div className="shot-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <b>{cert.title}</b>
              </div>
              <div className="noimg">
                <Award size={24} className="ic" />
                <span>{t("noPreview")}</span>
              </div>
            </div>
          )}
        </div>

        <div className="pj-body">
          <div className="cc-top">
            <div
              className="logo"
              aria-hidden="true"
              style={{
                background: `oklch(0.27 0.06 ${hue})`,
                color: `oklch(0.86 0.12 ${hue})`,
              }}
            >
              {cert.issuer.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3>{cert.title}</h3>
              <p className="by">{cert.issuer}</p>
            </div>
          </div>

          <div className="mini">
            {cert.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <div className="cc-foot">
            {cert.date ? (
              <span className="when">{cert.date}</span>
            ) : (
              <span />
            )}
            {cert.link ? (
              <Button href={cert.link} variant="line" size="sm" external>
                {t("view")} <ExternalLink size={14} className="ic" />
              </Button>
            ) : cert.image ? (
              <Button
                variant="line"
                size="sm"
                onClick={() => onPreview(cert.image!)}
              >
                {t("view")} <ExternalLink size={14} className="ic" />
              </Button>
            ) : (
              <Button variant="line" size="sm" disabled>
                {t("view")} <ExternalLink size={14} className="ic" />
              </Button>
            )}
          </div>
        </div>
      </ScrollReveal>
    </li>
  );
}

export default function CertificatesExplorer() {
  const t = useTranslations("certificates");
  const [filter, setFilter] = useState<Filter>("all");
  const [lightbox, setLightbox] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    lastFocused.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null);
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        closeBtnRef.current?.focus();
      }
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

  const chips = useMemo<Filter[]>(
    () => [
      "all",
      ...CATEGORY_ORDER.filter((category) =>
        CERTIFICATES.some((cert) => cert.categories.includes(category))
      ),
    ],
    []
  );

  const countFor = (value: Filter) =>
    value === "all"
      ? CERTIFICATES.length
      : CERTIFICATES.filter((cert) => cert.categories.includes(value)).length;

  const groups = useMemo<Group[]>(() => {
    const filtered =
      filter === "all"
        ? CERTIFICATES
        : CERTIFICATES.filter((cert) => cert.categories.includes(filter));

    const byYear = new Map<number, Certificate[]>();
    const undated: Certificate[] = [];
    for (const cert of filtered) {
      if (typeof cert.year === "number") {
        const list = byYear.get(cert.year) ?? [];
        list.push(cert);
        byYear.set(cert.year, list);
      } else {
        undated.push(cert);
      }
    }

    const result: Group[] = [...byYear.keys()]
      .sort((a, b) => b - a)
      .map((year) => ({
        key: String(year),
        label: String(year),
        sm: false,
        items: byYear.get(year)!,
      }));

    if (undated.length > 0) {
      result.push({
        key: "undated",
        label: t("undated"),
        sm: true,
        items: undated,
      });
    }

    return result;
  }, [filter, t]);

  return (
    <>
      <div className="ctrl">
        <div className="filters" role="group" aria-label={t("filterAriaLabel")}>
          {chips.map((category) => (
            <button
              key={category}
              type="button"
              className={`chip-f${filter === category ? " on" : ""}`}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
            >
              {t(
                `filters.${category === "all" ? "all" : CATEGORY_MSG[category]}`
              )}
              <small>{countFor(category)}</small>
            </button>
          ))}
        </div>
      </div>

      {groups.map((group) => (
        <section className="year" key={group.key}>
          <div className="year-h">
            <h2 className={`year-n${group.sm ? " sm" : ""}`}>{group.label}</h2>
            <p className="year-c">
              {t("credentialCount", { count: group.items.length })}
            </p>
          </div>
          <ul className="cgrid">
            {group.items.map((cert) => (
              <CertificateCard
                key={cert.title}
                cert={cert}
                onPreview={setLightbox}
              />
            ))}
          </ul>
        </section>
      ))}

      {lightbox && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("lightboxLabel")}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 cursor-pointer"
        >
          <button
            type="button"
            ref={closeBtnRef}
            onClick={() => setLightbox(null)}
            aria-label={t("close")}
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

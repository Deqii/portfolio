"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import Container from "@/components/Container";
import { EXPERIENCE, EDUCATION, type TimelineEntry } from "@/lib/data/experience";

type Tab = "experience" | "education";

function Job({ entry, locale }: { entry: TimelineEntry; locale: "en" | "id" }) {
  return (
    <article className="job">
      <div className="logo" aria-hidden="true">
        <Image
          src={entry.logo}
          alt={`${entry.company} logo`}
          fill
          sizes="48px"
          className="object-cover"
        />
      </div>
      <div>
        <div className="job-top">
          <h3>{entry.company}</h3>
          <span className="when">{entry.when[locale]}</span>
        </div>
        <p className="jrole">{entry.role[locale]}</p>
        <ul className="pts">
          {entry.points[locale].map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className="wins">
          {entry.wins[locale].map((win) => (
            <span key={win}>{win}</span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function Background() {
  const [tab, setTab] = useState<Tab>("experience");
  const t = useTranslations("background");
  const locale = useLocale() as "en" | "id";
  const entries = tab === "experience" ? EXPERIENCE : EDUCATION;

  return (
    <div className="home">
      <Container>
        <section className="sec">
          <div className="split">
            <div className="split-head">
              <h2 className="sec-h">{t("heading")}</h2>
              <p className="sec-sub">{t("sub")}</p>
              <div className="seg" role="group" aria-label={t("heading")}>
                <button
                  type="button"
                  className={tab === "experience" ? "on" : ""}
                  aria-pressed={tab === "experience"}
                  onClick={() => setTab("experience")}
                >
                  {t("experienceTab")}
                </button>
                <button
                  type="button"
                  className={tab === "education" ? "on" : ""}
                  aria-pressed={tab === "education"}
                  onClick={() => setTab("education")}
                >
                  {t("educationTab")}
                </button>
              </div>
            </div>
            <div>
              {entries.map((entry) => (
                <Job key={`${tab}-${entry.company}`} entry={entry} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}

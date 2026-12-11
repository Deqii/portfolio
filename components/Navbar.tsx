"use client";

import { useState } from "react";
import { useTheme } from "@/components/ThemeToggleProvider";
import { Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { FileText, Moon, Sun, Globe } from "lucide-react";
import IconButton from "@/components/ui/IconButton";
import { useScroll, useMotionValueEvent } from "motion/react";

const NAV_LINKS = [
  { href: "/", label: "home" },
  { href: "/projects", label: "projects" },
  { href: "/certificates", label: "certificates" },
  { href: "/contact", label: "contact" },
];

const RESUME_HREF = "/img/resume.pdf";

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, mounted } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const locale = useLocale();
  const t = useTranslations("nav");
  const otherLocale = locale === "en" ? "id" : "en";

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 8);
  });

  return (
    <header className="site-header" data-scrolled={scrolled ? "true" : "false"}>
      <div className="wrap nav-in">
        <Link href="/" className="brand" aria-label={t("brandAria")}>
          tio<i>.dev</i>
        </Link>

        <nav className="pill" aria-label={t("primaryAria")}>
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
              >
                {t(link.label)}
              </Link>
            );
          })}
        </nav>

        <div className="nav-tools">
          <a
            href={RESUME_HREF}
            download
            aria-label={t("downloadResumeAria")}
            className="icon-btn"
          >
            <FileText size={18} />
          </a>
          <IconButton
            aria-label={t("toggleThemeAria")}
            onClick={toggleTheme}
          >
            {mounted && theme === "dark" ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </IconButton>
          <Link
            href={pathname}
            locale={otherLocale}
            aria-label={t("switchLangAria")}
            className="lang"
          >
            <Globe size={18} />
            <span className="uppercase">{otherLocale}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

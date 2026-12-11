"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/ThemeToggleProvider";
import { Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { FileText, Moon, Sun, Globe, Menu, X } from "lucide-react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const locale = useLocale();
  const t = useTranslations("nav");
  const otherLocale = locale === "en" ? "id" : "en";
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 8);
  });

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        burgerRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = drawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      if (!focusables || focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const renderLinks = (onNavigate?: () => void) =>
    NAV_LINKS.map((link) => {
      const isActive = pathname === link.href;
      return (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive ? "page" : undefined}
          onClick={onNavigate}
        >
          {t(link.label)}
        </Link>
      );
    });

  return (
    <header className="site-header" data-scrolled={scrolled ? "true" : "false"}>
      <div className="wrap nav-in">
        <Link href="/" className="brand" aria-label={t("brandAria")}>
          tio<i>.dev</i>
        </Link>

        <nav className="pill" aria-label={t("primaryAria")}>
          {renderLinks()}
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
          <IconButton
            ref={burgerRef}
            className="nav-burger"
            aria-label={menuOpen ? t("closeMenuAria") : t("openMenuAria")}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </IconButton>
        </div>
      </div>

      <div
        className="nav-drawer-backdrop"
        data-open={menuOpen ? "true" : "false"}
        aria-hidden="true"
        onClick={closeMenu}
      />

      <div
        id="mobile-nav"
        ref={drawerRef}
        className="nav-drawer"
        data-open={menuOpen ? "true" : "false"}
        role="dialog"
        aria-modal="true"
        aria-label={t("menuAria")}
        inert={!menuOpen ? true : undefined}
      >
        <nav className="nav-drawer-links" aria-label={t("primaryAria")}>
          {renderLinks(closeMenu)}
        </nav>
      </div>
    </header>
  );
}

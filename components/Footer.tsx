import { getTranslations } from "next-intl/server";
import { CONTACT_LINKS } from "@/lib/data/contact";

export default async function Footer() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="wrap foot-in">
        <p>{t("copyright", { year })}</p>
        <div className="flex items-center gap-1">
          {CONTACT_LINKS.map((link) => {
            const Icon = link.icon;
            const external = link.href.startsWith("http");
            return (
              <a
                key={link.label}
                href={link.href}
                aria-label={link.label}
                className="icon-btn"
                {...(external
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
              >
                <Icon size={16} />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}

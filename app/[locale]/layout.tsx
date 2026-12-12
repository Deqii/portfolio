import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatDock from "@/components/ChatDock";
import { ThemeToggleProvider } from "@/components/ThemeToggleProvider";
import { themeInitScript } from "@/lib/theme-script";

import "../globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--fd",
  subsets: ["latin"],
  fallback: ["system-ui", "sans-serif"],
});

const geist = Geist({
  variable: "--fb",
  subsets: ["latin"],
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--fm",
  subsets: ["latin"],
  fallback: ["ui-monospace", "SF Mono", "Menlo", "monospace"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tio.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Tio Prayuda",
  description: "Personal portfolio site",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${bricolage.variable} ${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeToggleProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <ChatDock />
          </ThemeToggleProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

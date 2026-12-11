"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function Footer() {
  const { locale, setLocale, t } = useI18n();

  return (
    <footer className="bg-brand-600 text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-brand-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 21s-6.5-4.35-8.5-8.35C2 9.65 3.6 6 7.25 6c2.05 0 3.7 1.1 4.75 2.6C13.05 7.1 14.7 6 16.75 6 20.4 6 22 9.65 20.5 12.65 18.5 16.65 12 21 12 21Z"
                  />
                </svg>
              </span>
              <span className="text-base font-bold tracking-tight">{t.appName}</span>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-white/85">
              {t.footer.description}
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/95">
              {t.footer.orgHeading}
            </h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li>
                <Link href="/support" className="hover:text-white">
                  {t.nav.support}
                </Link>
              </li>
              <li>
                <Link href="/documentation" className="hover:text-white">
                  {t.nav.documentation}
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-white">
                  {t.nav.community}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white">
                  {t.nav.dashboard}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/95">
              {t.footer.safetyHeading}
            </h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li>
                <Link href="/documentation" className="hover:text-white">
                  {t.home.safetyTitle}
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-white">
                  {t.home.featuredTitle}
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-white">
                  {t.community.emotionalHeading}
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-white">
                  {t.nav.opportunities}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-[11px] text-white/80">
          <p>{t.footer.copyright}</p>
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "am" : "en")}
            className="font-medium text-white/90 hover:text-white"
          >
            English • አማርኛ
          </button>
        </div>
      </div>
    </footer>
  );
}

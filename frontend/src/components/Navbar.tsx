"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const { session, profile, signOut } = useAuth();

  const handleQuickExit = () => {
    window.location.replace("https://www.google.com");
  };

  const navLinks = [
    { href: "/support", label: t.nav.support },
    { href: "/documentation", label: t.nav.documentation },
    { href: "/community", label: t.nav.community },
    { href: "/opportunities", label: t.nav.opportunities },
    { href: "/dashboard", label: t.nav.dashboard },
  ];

  const isAdminOrMod =
    profile?.role === "admin" || profile?.role === "moderator";

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950 text-center">
        {t.prototypeNotice}
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-brand-700">{t.appName}</span>
          <span className="hidden text-xs text-slate-500 md:inline">
            {t.tagline}
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "text-brand-700 font-semibold underline underline-offset-4"
                    : "hover:text-brand-700"
                }
              >
                {item.label}
              </Link>
            );
          })}
          {session && (
            <Link
              href="/settings"
              className={
                pathname === "/settings"
                  ? "text-brand-700 font-semibold underline underline-offset-4"
                  : "hover:text-brand-700"
              }
            >
              {t.nav.settings}
            </Link>
          )}
          {isAdminOrMod && (
            <Link
              href="/admin"
              className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
            >
              {t.nav.admin}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "am" : "en")}
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            aria-label="Toggle language"
          >
            {locale === "en" ? "አማርኛ" : "English"}
          </button>

          {session ? (
            <button
              type="button"
              onClick={() => void signOut()}
              className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {t.nav.signOut}
            </button>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-brand-700 px-3 py-1 text-xs font-semibold text-white hover:bg-brand-600"
            >
              {t.nav.login}
            </Link>
          )}

          <button
            type="button"
            onClick={handleQuickExit}
            className="rounded-md bg-rose-700 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-800"
          >
            {t.quickExit}
          </button>
        </div>
      </div>
    </header>
  );
}

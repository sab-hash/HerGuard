"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const { session, profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleQuickExit = () => {
    window.location.replace("https://www.google.com");
  };

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/support", label: t.nav.support },
    { href: "/documentation", label: t.nav.documentation },
    { href: "/community", label: t.nav.community },
    { href: "/opportunities", label: t.nav.opportunities },
  ];

  const isAdminOrMod =
    profile?.role === "admin" || profile?.role === "moderator";

  return (
    <header className="sticky top-0 z-40 border-b border-surface-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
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
          <span className="text-lg font-bold tracking-tight text-brand-900">
            {t.appName}
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-surface-muted lg:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "font-semibold text-brand-700 underline decoration-brand-600 decoration-2 underline-offset-8"
                    : "transition hover:text-brand-700"
                }
              >
                {item.label}
              </Link>
            );
          })}
          {session && (
            <Link
              href="/dashboard"
              className={
                pathname === "/dashboard"
                  ? "font-semibold text-brand-700 underline decoration-brand-600 decoration-2 underline-offset-8"
                  : "transition hover:text-brand-700"
              }
            >
              {t.nav.dashboard}
            </Link>
          )}
          {session && (
            <Link
              href="/settings"
              className={
                pathname === "/settings"
                  ? "font-semibold text-brand-700 underline decoration-brand-600 decoration-2 underline-offset-8"
                  : "transition hover:text-brand-700"
              }
            >
              {t.nav.settings}
            </Link>
          )}
          {isAdminOrMod && (
            <Link
              href="/admin"
              className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
            >
              {t.nav.admin}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {/* Segmented language pill matching Stitch design */}
          <div
            className="inline-flex items-center rounded-lg border border-surface-border bg-[#F6F1ED] p-0.5 text-xs font-medium"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-md px-2.5 py-1 transition ${
                locale === "en"
                  ? "bg-brand-600 font-semibold text-white shadow-sm"
                  : "text-surface-muted hover:text-brand-900"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLocale("am")}
              className={`rounded-md px-2.5 py-1 transition ${
                locale === "am"
                  ? "bg-brand-600 font-semibold text-white shadow-sm"
                  : "text-surface-muted hover:text-brand-900"
              }`}
            >
              አማርኛ
            </button>
          </div>

          {session ? (
            <button
              type="button"
              onClick={() => void signOut()}
              className="hidden rounded-lg border border-surface-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-900 transition hover:bg-surface-cream sm:inline-flex"
            >
              {t.nav.signOut}
            </button>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-lg border border-surface-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-900 transition hover:bg-surface-cream"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/support"
                className="rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                {t.nav.getStarted}
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={handleQuickExit}
            title="Immediately leave this site"
            className="rounded-lg bg-[#B42318] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#911D14]"
          >
            {t.quickExit}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border text-brand-900 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-surface-border bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-brand-900">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-2 py-1.5 ${
                  pathname === item.href ? "bg-brand-50 font-semibold text-brand-700" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
            {session ? (
              <>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-1.5">
                  {t.nav.dashboard}
                </Link>
                <Link href="/settings" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-1.5">
                  {t.nav.settings}
                </Link>
                {isAdminOrMod && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-1.5 text-brand-700">
                    {t.nav.admin}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="mt-1 rounded-lg border border-surface-border px-3 py-1.5 text-left text-xs font-semibold"
                >
                  {t.nav.signOut}
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-surface-border px-3 py-2 text-center text-xs font-semibold"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/support"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-brand-600 px-3 py-2 text-center text-xs font-semibold text-white"
                >
                  {t.nav.getStarted}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

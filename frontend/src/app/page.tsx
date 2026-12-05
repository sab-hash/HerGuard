"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/I18nProvider";

export default function HomePage() {
  const { t } = useI18n();

  const cards = [
    {
      title: t.support.title,
      description: t.support.subtitle,
      href: "/support",
    },
    {
      title: t.documentation.title,
      description: t.documentation.subtitle,
      href: "/documentation",
    },
    {
      title: t.community.title,
      description: t.community.subtitle,
      href: "/community",
    },
    {
      title: t.opportunities.title,
      description: t.opportunities.subtitle,
      href: "/opportunities",
    },
  ];

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
          {t.home.badge}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {t.home.heroTitle}
        </h1>
        <p className="mt-4 max-w-2xl text-slate-600">{t.home.heroSubtitle}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/support"
            className="rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
          >
            {t.home.ctaSupport}
          </Link>
          <Link
            href="/documentation"
            className="rounded-lg border border-brand-700 px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            {t.home.ctaDocs}
          </Link>
          <Link
            href="/opportunities"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {t.home.ctaOpportunities}
          </Link>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-600"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {card.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{card.description}</p>
          </Link>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-100 p-6">
        <h2 className="text-sm font-semibold text-slate-900">
          {t.home.safetyTitle}
        </h2>
        <p className="mt-1 text-sm text-slate-700">{t.home.safetyBody}</p>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { opportunitiesApi, supportApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Opportunity, SupportOrganization } from "@/types/domain";

type SupportFilterTab = "all" | "medical_shelter" | "legal_aid" | "counseling";

const categoryLabelMap: Record<string, { en: string; am: string }> = {
  shelter: { en: "Medical & Shelter", am: "ህክምና እና መጠለያ" },
  medical: { en: "Medical & Legal", am: "ህክምና እና ህግ" },
  legal_aid: { en: "Legal Aid & Advocacy", am: "የህግ ድጋፍ" },
  counseling: { en: "Emotional Support", am: "የስነ-ልቦና ድጋፍ" },
  hotline: { en: "Crisis Hotline", am: "የድንገተኛ ስልክ" },
  economic: { en: "Economic Support", am: "የኢኮኖሚ ድጋፍ" },
  other: { en: "Support Center", am: "የድጋፍ ማዕከል" },
};

const oppTypeLabelMap: Record<string, { en: string; am: string }> = {
  scholarship: { en: "Scholarships", am: "ስኮላርሺፕ" },
  job: { en: "Job Opportunities", am: "የስራ እድል" },
  grant: { en: "Business & Grants", am: "የንግድ ድጋፍ" },
  training: { en: "Training Programs", am: "የስልጠና ፕሮግራም" },
  entrepreneurship: { en: "Entrepreneurship", am: "ስራ ፈጠራ" },
};

export default function HomePage() {
  const { t, locale } = useI18n();
  const [supportOrgs, setSupportOrgs] = useState<SupportOrganization[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [activeTab, setActiveTab] = useState<SupportFilterTab>("all");

  useEffect(() => {
    void supportApi.list({ verified_only: true }).then((res) => {
      setSupportOrgs(res.data);
    });
    void opportunitiesApi.list({}).then((res) => {
      setOpportunities(res.data.slice(0, 4));
    });
  }, []);

  const filteredOrgs = useMemo(() => {
    const matches = supportOrgs.filter((org) => {
      if (activeTab === "all") return true;
      if (activeTab === "medical_shelter") {
        return org.category === "medical" || org.category === "shelter";
      }
      if (activeTab === "legal_aid") return org.category === "legal_aid";
      if (activeTab === "counseling") return org.category === "counseling";
      return true;
    });
    return matches.slice(0, 4);
  }, [supportOrgs, activeTab]);

  const pathways = [
    {
      href: "/support",
      title: t.nav.support,
      description: t.home.pathwaySupportDesc,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6-4.35-6-10a6 6 0 1 1 12 0c0 5.65-6 10-6 10Z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      ),
    },
    {
      href: "/documentation",
      title: t.home.pathwayDocsTitle,
      description: t.home.pathwayDocsDesc,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h4M7 4h7l5 5v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
        </svg>
      ),
    },
    {
      href: "/community",
      title: t.home.pathwayEmotionalTitle,
      description: t.home.pathwayEmotionalDesc,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 20s-6.5-4.35-8.5-8.35C2 8.65 3.6 5 7.25 5c2.05 0 3.7 1.1 4.75 2.6C13.05 6.1 14.7 5 16.75 5 20.4 5 22 8.65 20.5 11.65 18.5 15.65 12 20 12 20Z" />
        </svg>
      ),
    },
    {
      href: "/opportunities",
      title: t.home.pathwayOpportunitiesTitle,
      description: t.home.pathwayOpportunitiesDesc,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-12 3h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9Z" />
        </svg>
      ),
    },
  ];

  const steps = [
    { num: 1, label: t.home.step1Label, title: t.home.step1Title, body: t.home.step1Body },
    { num: 2, label: t.home.step2Label, title: t.home.step2Title, body: t.home.step2Body },
    { num: 3, label: t.home.step3Label, title: t.home.step3Title, body: t.home.step3Body },
  ];

  const filterTabs: { key: SupportFilterTab; label: string }[] = [
    { key: "all", label: t.home.filterAll },
    { key: "medical_shelter", label: t.home.filterMedicalShelter },
    { key: "legal_aid", label: t.home.filterLegal },
    { key: "counseling", label: t.home.filterCounseling },
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="bg-surface-cream py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-700">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3Z" />
              </svg>
              {t.home.badge}
            </span>

            <h1 className="text-4xl font-extrabold tracking-tight text-brand-900 sm:text-[44px] sm:leading-[1.12]">
              {t.home.heroTitleLine1}
              <br />
              {t.home.heroTitleLine2}
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-surface-muted">
              {t.home.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/support"
                className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                {t.home.ctaSupport}
              </Link>
              <Link
                href="/community"
                className="rounded-lg border border-surface-border bg-white px-6 py-3 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-[#FAF6F2]"
              >
                {t.home.ctaExplore}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-surface-muted">
              <span className="inline-flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-brand-600">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                {t.home.trustNoAccount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-brand-600">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                </svg>
                {t.home.trustBilingual}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border-[6px] border-brand-200 bg-white shadow-md">
              <img
                src="/images/hero-support.jpg"
                alt="Two women in Ethiopia having a warm, supportive conversation"
                className="h-[300px] w-full object-cover sm:h-[360px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Where would you like to start? */}
      <section className="bg-surface-ivory py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
              {t.home.startTitle}
            </h2>
            <p className="mt-2 text-sm text-surface-muted">{t.home.startSubtitle}</p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pathways.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-2xl border border-surface-border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      {item.icon}
                    </span>
                    <span className="text-surface-muted transition group-hover:translate-x-0.5 group-hover:text-brand-600">
                      →
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-brand-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-surface-muted">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Verified Support */}
      <section className="bg-[#F4F2EC] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
                {t.home.featuredTitle}
              </h2>
              <p className="mt-2 text-sm text-surface-muted">
                {t.home.featuredSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {filterTabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-brand-600 text-white shadow-sm"
                        : "border border-surface-border bg-white text-brand-900 hover:bg-brand-50"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {filteredOrgs.length === 0 ? (
              <div className="col-span-2 rounded-2xl border border-surface-border bg-white p-8 text-center text-sm text-surface-muted">
                No organizations in this category yet.{" "}
                <Link href="/support" className="font-semibold text-brand-600 underline">
                  Browse full directory →
                </Link>
              </div>
            ) : (
              filteredOrgs.map((org) => {
                const name = locale === "am" && org.name_am ? org.name_am : org.name;
                const desc =
                  locale === "am" && org.description_am
                    ? org.description_am
                    : org.description;
                const catLabel = categoryLabelMap[org.category]
                  ? locale === "am"
                    ? categoryLabelMap[org.category].am
                    : categoryLabelMap[org.category].en
                  : org.category;

                return (
                  <Link
                    key={org.id}
                    href="/support"
                    className="flex flex-col justify-between rounded-2xl border border-surface-border bg-white p-6 shadow-sm transition hover:border-brand-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                          {catLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                            <path
                              fillRule="evenodd"
                              d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.3a1 1 0 0 1-1.42-.003L4.29 10.22a1 1 0 1 1 1.42-1.408l3.043 3.068 6.537-6.584a1 1 0 0 1 1.414-.006Z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {t.support.verifiedBadge}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-bold text-brand-900">
                        {name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-xs text-surface-muted">
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5 shrink-0">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10 17.5s-5-3.6-5-8.3A5 5 0 1 1 15 9.2c0 4.7-5 8.3-5 8.3Z" />
                          <circle cx="10" cy="9.2" r="1.7" />
                        </svg>
                        {org.city} • {org.region}
                      </p>

                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-surface-muted">
                        {desc}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-surface-border pt-3.5 text-xs text-surface-muted">
                      <span className="inline-flex items-center gap-1.5 font-medium text-brand-900">
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5 text-brand-600">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 4.5a1 1 0 0 1 1-1h2.2a1 1 0 0 1 .98.8l.45 2.2a1 1 0 0 1-.29.93l-1.2 1.2a11.5 11.5 0 0 0 4.73 4.73l1.2-1.2a1 1 0 0 1 .93-.29l2.2.45a1 1 0 0 1 .8.98v2.2a1 1 0 0 1-1 1h-.5C8.5 16.5 3.5 11.5 3.5 5v-.5Z" />
                        </svg>
                        {org.phone ?? "Confidential intake"}
                      </span>
                      <span>
                        {org.is_24_7 ? t.support.open247 : org.languages.join(" / ").toUpperCase()}
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* 4. How HerConnect Works (Soft Blush Peach Band) */}
      <section className="bg-brand-100 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-brand-800 sm:text-3xl">
              {t.home.howTitle}
            </h2>
            <p className="mt-2 text-sm text-brand-800/80">{t.home.howSubtitle}</p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
                    {step.num}
                  </span>
                  <span className="text-xs font-semibold text-surface-muted">
                    {step.label}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-brand-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-surface-muted">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Opportunities to Move Forward */}
      <section className="bg-surface-stone py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
                {t.home.opportunitiesTitle}
              </h2>
              <p className="mt-2 text-sm text-surface-muted">
                {t.home.opportunitiesSubtitle}
              </p>
            </div>
            <Link
              href="/opportunities"
              className="text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline"
            >
              {t.home.viewAllOpportunities} →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {opportunities.map((op) => {
              const title = locale === "am" && op.title_am ? op.title_am : op.title;
              const desc =
                locale === "am" && op.description_am
                  ? op.description_am
                  : op.description;
              const typeBadge = oppTypeLabelMap[op.opportunity_type]
                ? locale === "am"
                  ? oppTypeLabelMap[op.opportunity_type].am
                  : oppTypeLabelMap[op.opportunity_type].en
                : op.opportunity_type;

              return (
                <article
                  key={op.id}
                  className="flex flex-col justify-between rounded-2xl border border-surface-border bg-white p-5 shadow-sm transition hover:border-brand-300"
                >
                  <div>
                    <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                      {typeBadge}
                    </span>
                    <h3 className="mt-3 text-sm font-bold leading-snug text-brand-900">
                      {title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-surface-muted">
                      {desc}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-surface-border pt-3 text-[11px]">
                    <span className="text-surface-muted">{op.location}</span>
                    <Link
                      href="/opportunities"
                      className="font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800"
                    >
                      {t.home.learnMore}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

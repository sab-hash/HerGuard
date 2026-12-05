"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { opportunitiesApi, supportApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Opportunity, SupportOrganization } from "@/types/domain";

export default function DashboardPage() {
  const { t, locale } = useI18n();
  const { session, profile, loading } = useAuth();
  const [verifiedServices, setVerifiedServices] = useState<SupportOrganization[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);

  useEffect(() => {
    void supportApi.list({ verified_only: true }).then((res) => {
      setVerifiedServices(res.data.slice(0, 3));
    });
    void opportunitiesApi.list({}).then((res) => {
      setOpportunities(res.data.slice(0, 3));
    });
  }, []);

  if (loading) {
    return <p className="text-sm text-slate-600">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          {profile
            ? `Welcome, ${profile.anonymous_display_name}`
            : t.nav.dashboard}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {session
            ? "Your private tools, saved language preferences, and quick support shortcuts."
            : "Sign in to access private Safe Documentation, community posting, and profile settings."}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/documentation"
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            {t.nav.documentation}
          </Link>
          <Link
            href="/support"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {t.nav.support}
          </Link>
          <Link
            href="/community"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {t.nav.community}
          </Link>
          {session ? (
            <Link
              href="/settings"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.nav.settings}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-lg border border-brand-700 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              {t.nav.login}
            </Link>
          )}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {t.support.verifiedBadge} — {t.nav.support}
            </h2>
            <Link href="/support" className="text-xs font-medium text-brand-700 hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {verifiedServices.map((org) => (
              <li key={org.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="font-medium text-slate-900">
                  {locale === "am" && org.name_am ? org.name_am : org.name}
                </p>
                <p className="text-xs text-slate-600">
                  {org.city} • {org.phone ?? "No phone listed"}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {t.nav.opportunities}
            </h2>
            <Link href="/opportunities" className="text-xs font-medium text-brand-700 hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {opportunities.map((op) => (
              <li key={op.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="font-medium text-slate-900">
                  {locale === "am" && op.title_am ? op.title_am : op.title}
                </p>
                <p className="text-xs text-slate-600">
                  {op.organization_name} • {op.opportunity_type}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { supportApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { SupportOrganization } from "@/types/domain";

const SupportMap = dynamic(() => import("@/features/support/SupportMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-80 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
      Loading map...
    </div>
  ),
});

export default function SupportPage() {
  const { t, locale } = useI18n();
  const [organizations, setOrganizations] = useState<SupportOrganization[]>([]);
  const [fromMock, setFromMock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void supportApi
      .list({ category, city, verified_only: verifiedOnly, q: query })
      .then((res) => {
        if (!active) return;
        setOrganizations(res.data);
        setFromMock(res.fromMock);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, city, verifiedOnly, query]);

  const cities = useMemo(() => {
    const set = new Set(organizations.map((o) => o.city));
    return Array.from(set).sort();
  }, [organizations]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-900">{t.support.title}</h1>
        <p className="mt-1 text-sm text-surface-muted">{t.support.subtitle}</p>
      </div>

      {fromMock && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs text-brand-800">
          {t.demoModeBanner}
        </div>
      )}

      {/* Filter bar */}
      <div className="grid gap-3 rounded-2xl border border-surface-border bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.support.searchPlaceholder}
          className="rounded-lg border px-3 py-2 text-sm"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="">{t.support.allCategories}</option>
          <option value="shelter">Shelter</option>
          <option value="legal_aid">Legal Aid</option>
          <option value="medical">Medical</option>
          <option value="counseling">Counseling</option>
          <option value="hotline">Hotline</option>
          <option value="economic">Economic</option>
        </select>

        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="">{t.support.allCities}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-sm text-brand-900">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-surface-border text-brand-600"
          />
          {t.support.verifiedOnly}
        </label>
      </div>

      {/* Interactive Leaflet Map */}
      <SupportMap
        organizations={organizations}
        locale={locale}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />

      {/* Directory list */}
      {loading ? (
        <p className="text-sm text-slate-600">Loading support organizations...</p>
      ) : organizations.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          No organizations matched your filters.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {organizations.map((org) => {
            const isVerified = org.verification_status === "verified";
            const isPending = org.verification_status === "pending_review";
            const displayName =
              locale === "am" && org.name_am ? org.name_am : org.name;
            const displayDesc =
              locale === "am" && org.description_am
                ? org.description_am
                : org.description;

            return (
              <article
                key={org.id}
                onClick={() => setSelectedId(org.id)}
                className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-sm transition ${
                  selectedId === org.id
                    ? "border-brand-600 ring-1 ring-brand-600"
                    : "border-surface-border hover:border-brand-300"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-lg font-bold text-brand-900">
                    {displayName}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isVerified
                        ? "bg-brand-50 text-brand-700"
                        : isPending
                        ? "bg-amber-100 text-amber-800"
                        : "bg-[#F3EEEA] text-surface-muted"
                    }`}
                  >
                    {isVerified
                      ? t.support.verifiedBadge
                      : isPending
                      ? t.support.pendingBadge
                      : t.support.unverifiedBadge}
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                  {org.category.replace("_", " ")} • {org.city}, {org.region}
                  {org.is_24_7 ? ` • ${t.support.open247}` : ""}
                </p>

                <p className="mt-3 text-sm text-slate-700">{displayDesc}</p>

                {!isVerified && (
                  <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    {t.support.unverifiedWarning}
                  </p>
                )}

                <dl className="mt-4 space-y-1 text-xs text-slate-600">
                  <div>
                    <span className="font-semibold">Address:</span> {org.address}
                  </div>
                  {org.phone && (
                    <div>
                      <span className="font-semibold">Phone:</span> {org.phone}
                    </div>
                  )}
                  {org.email && (
                    <div>
                      <span className="font-semibold">Email:</span> {org.email}
                    </div>
                  )}
                  <div>
                    <span className="font-semibold">Languages:</span>{" "}
                    {org.languages.join(", ")}
                  </div>
                  <div>
                    <span className="font-semibold">{t.support.lastVerified}:</span>{" "}
                    {org.last_verified_at
                      ? new Date(org.last_verified_at).toLocaleDateString()
                      : t.support.notVerifiedYet}
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

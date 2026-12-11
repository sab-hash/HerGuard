"use client";

import { useEffect, useState } from "react";
import { opportunitiesApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Opportunity } from "@/types/domain";

export default function OpportunitiesPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Opportunity[]>([]);
  const [fromMock, setFromMock] = useState(false);
  const [loading, setLoading] = useState(true);

  const [typeFilter, setTypeFilter] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    void opportunitiesApi
      .list({ type: typeFilter, remote: remoteOnly, q: query })
      .then((res) => {
        if (!active) return;
        setItems(res.data);
        setFromMock(res.fromMock);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [typeFilter, remoteOnly, query]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-900">
          {t.opportunities.title}
        </h1>
        <p className="mt-1 text-sm text-surface-muted">{t.opportunities.subtitle}</p>
      </div>

      {fromMock && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs text-brand-800">
          {t.demoModeBanner}
        </div>
      )}

      <div className="grid gap-3 rounded-2xl border border-surface-border bg-white p-4 shadow-sm sm:grid-cols-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search jobs, grants, scholarships..."
          className="rounded-lg border px-3 py-2 text-sm"
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="">{t.opportunities.allTypes}</option>
          <option value="job">Jobs</option>
          <option value="scholarship">Scholarships</option>
          <option value="training">Training Programs</option>
          <option value="grant">Grants</option>
          <option value="entrepreneurship">Entrepreneurship</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-brand-900">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => setRemoteOnly(e.target.checked)}
            className="h-4 w-4 rounded border-surface-border text-brand-600"
          />
          {t.opportunities.remoteOnly}
        </label>
      </div>

      {loading ? (
        <p className="text-sm text-surface-muted">Loading opportunities...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-surface-border bg-white p-6 text-sm text-surface-muted">
          No active opportunities matched your filters.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((op) => {
            const title = locale === "am" && op.title_am ? op.title_am : op.title;
            const desc =
              locale === "am" && op.description_am
                ? op.description_am
                : op.description;
            const eligibility =
              locale === "am" && op.eligibility_am
                ? op.eligibility_am
                : op.eligibility;

            return (
              <article
                key={op.id}
                className="flex flex-col justify-between rounded-2xl border border-surface-border bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-brand-700">
                      {op.opportunity_type}
                    </span>
                    {op.is_remote && (
                      <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-800">
                        Remote / Hybrid
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-brand-900">
                    {title}
                  </h2>
                  <p className="text-xs font-medium text-surface-muted">
                    {op.organization_name} • {op.location}
                  </p>
                  <p className="mt-3 text-sm text-brand-900/85">{desc}</p>
                  {eligibility && (
                    <p className="mt-2 text-xs text-surface-muted">
                      <span className="font-semibold">Eligibility:</span>{" "}
                      {eligibility}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-surface-border pt-3">
                  <span className="text-xs text-surface-muted">
                    {t.opportunities.deadline}:{" "}
                    {op.deadline
                      ? new Date(op.deadline).toLocaleDateString()
                      : "Rolling"}
                  </span>
                  <a
                    href={op.application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                  >
                    {t.opportunities.applyNow}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { adminApi, supportApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type {
  OpportunityType,
  PostReportAdminView,
  SupportOrganization,
  VerificationStatus,
} from "@/types/domain";

export default function AdminPage() {
  const { t } = useI18n();
  const { accessToken, profile, loading } = useAuth();

  const [orgs, setOrgs] = useState<SupportOrganization[]>([]);
  const [reports, setReports] = useState<PostReportAdminView[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Publish opportunity form
  const [opTitle, setOpTitle] = useState("");
  const [opOrg, setOpOrg] = useState("");
  const [opType, setOpType] = useState<OpportunityType>("training");
  const [opLocation, setOpLocation] = useState("Addis Ababa");
  const [opUrl, setOpUrl] = useState("https://herconnect.example/apply");
  const [opDesc, setOpDesc] = useState("");
  const [opRemote, setOpRemote] = useState(false);

  const isAuthorized =
    profile?.role === "admin" || profile?.role === "moderator";

  const loadAdminData = useCallback(async () => {
    if (!accessToken || !isAuthorized) return;
    const [orgRes, repRes] = await Promise.all([
      supportApi.list({}),
      adminApi.listReports(accessToken),
    ]);
    setOrgs(orgRes.data);
    setReports(repRes.data);
  }, [accessToken, isAuthorized]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleVerificationChange = async (
    orgId: string,
    status: VerificationStatus
  ) => {
    if (!accessToken) return;
    try {
      await adminApi.updateVerification(accessToken, orgId, status);
      setNotice("Organization verification status updated.");
      await loadAdminData();
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Failed to update verification."
      );
    }
  };

  const handleResolveReport = async (
    reportId: string,
    action: "keep" | "hide" | "remove"
  ) => {
    if (!accessToken) return;
    try {
      await adminApi.resolveReport(accessToken, reportId, action);
      setNotice(`Report resolved (${action}).`);
      await loadAdminData();
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Failed to resolve report."
      );
    }
  };

  const handleCreateOpportunity = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    try {
      await adminApi.createOpportunity(accessToken, {
        title: opTitle,
        organization_name: opOrg,
        opportunity_type: opType,
        location: opLocation,
        application_url: opUrl,
        description: opDesc,
        is_remote: opRemote,
      });
      setOpTitle("");
      setOpOrg("");
      setOpDesc("");
      setNotice("Opportunity published.");
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Failed to publish opportunity."
      );
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-600">Checking permissions...</p>;
  }

  if (!accessToken || !isAuthorized) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        {t.admin.forbiddenNotice}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t.admin.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{t.admin.subtitle}</p>
      </div>

      {notice && (
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800">
          {notice}
        </div>
      )}

      {/* Verification Queue */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          {t.admin.verifyTab}
        </h2>
        <div className="mt-4 space-y-3">
          {orgs.map((org) => (
            <div
              key={org.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"
            >
              <div>
                <p className="font-medium text-slate-900">{org.name}</p>
                <p className="text-xs text-slate-500">
                  {org.city} • Current: {org.verification_status}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleVerificationChange(org.id, "verified")}
                  className="rounded bg-emerald-700 px-3 py-1 text-xs font-semibold text-white"
                >
                  Verify
                </button>
                <button
                  type="button"
                  onClick={() => handleVerificationChange(org.id, "unverified")}
                  className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  Mark Unverified
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Moderation Queue */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          {t.admin.reportsTab}
        </h2>
        <div className="mt-4 space-y-3">
          {reports.length === 0 ? (
            <p className="text-sm text-slate-500">No pending reports.</p>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-lg border border-slate-100 bg-slate-50 p-4"
              >
                <p className="text-xs font-semibold uppercase text-rose-700">
                  Reason: {rep.reason}
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {rep.post_title}
                </p>
                <p className="mt-1 text-xs text-slate-600">{rep.post_content}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleResolveReport(rep.id, "keep")}
                    className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-semibold"
                  >
                    Keep Visible
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveReport(rep.id, "hide")}
                    className="rounded bg-amber-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Hide
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveReport(rep.id, "remove")}
                    className="rounded bg-rose-700 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Publish Opportunity */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          {t.admin.opportunitiesTab}
        </h2>
        <form onSubmit={handleCreateOpportunity} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={opTitle}
              onChange={(e) => setOpTitle(e.target.value)}
              placeholder="Opportunity title"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={opOrg}
              onChange={(e) => setOpOrg(e.target.value)}
              placeholder="Organization name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={opType}
              onChange={(e) => setOpType(e.target.value as OpportunityType)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="job">Job</option>
              <option value="scholarship">Scholarship</option>
              <option value="training">Training</option>
              <option value="grant">Grant</option>
              <option value="entrepreneurship">Entrepreneurship</option>
            </select>
            <input
              type="text"
              required
              value={opLocation}
              onChange={(e) => setOpLocation(e.target.value)}
              placeholder="Location"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="url"
              required
              value={opUrl}
              onChange={(e) => setOpUrl(e.target.value)}
              placeholder="Application URL"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            required
            minLength={10}
            rows={3}
            value={opDesc}
            onChange={(e) => setOpDesc(e.target.value)}
            placeholder="Opportunity description"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={opRemote}
              onChange={(e) => setOpRemote(e.target.checked)}
            />
            Remote / Hybrid available
          </label>
          <button
            type="submit"
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Publish Opportunity
          </button>
        </form>
      </section>
    </div>
  );
}

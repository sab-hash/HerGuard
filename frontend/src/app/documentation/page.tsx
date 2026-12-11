"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { incidentsApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { IncidentCategory, IncidentRecord } from "@/types/domain";

export default function DocumentationPage() {
  const { t } = useI18n();
  const { session, accessToken, loading: authLoading } = useAuth();

  const [records, setRecords] = useState<IncidentRecord[]>([]);
  const [order, setOrder] = useState<"desc" | "asc">("desc");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create record form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<IncidentCategory>("other");
  const [incidentDate, setIncidentDate] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [locationText, setLocationText] = useState("");
  const [description, setDescription] = useState("");
  const [safetyNotes, setSafetyNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadIncidents = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await incidentsApi.list(accessToken, order);
      setRecords(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load private records."
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken, order]);

  useEffect(() => {
    void loadIncidents();
  }, [loadIncidents]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setError(null);
    try {
      await incidentsApi.create(accessToken, {
        title,
        category,
        incident_date: new Date(incidentDate).toISOString(),
        location_text: locationText || undefined,
        description,
        safety_notes: safetyNotes || undefined,
      });
      setTitle("");
      setLocationText("");
      setDescription("");
      setSafetyNotes("");
      await loadIncidents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save incident record."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!accessToken) return;
    try {
      await incidentsApi.delete(accessToken, id);
      await loadIncidents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete record.");
    }
  };

  const handleUpload = async (incidentId: string, file: File | null) => {
    if (!accessToken || !file) return;
    setError(null);
    try {
      await incidentsApi.uploadAttachment(accessToken, incidentId, file);
      await loadIncidents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Attachment upload failed.");
    }
  };

  const handleDownload = async (incidentId: string, attachmentId: string) => {
    if (!accessToken) return;
    try {
      const res = await incidentsApi.getDownloadUrl(
        accessToken,
        incidentId,
        attachmentId
      );
      window.open(res.data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to open attachment."
      );
    }
  };

  const handleExport = async (format: "json" | "text") => {
    if (!accessToken) return;
    try {
      const resp = await incidentsApi.exportSummary(accessToken, format);
      if (!resp.ok) throw new Error("Export failed.");
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        format === "json"
          ? "herconnect-personal-summary.json"
          : "herconnect-personal-summary.txt";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-sm text-surface-muted">Checking session...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-900">
          {t.documentation.title}
        </h1>
        <p className="mt-1 text-sm text-surface-muted">{t.documentation.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4 text-xs text-brand-800">
        {t.documentation.privacyBanner}
      </div>

      {!session || !accessToken ? (
        <div className="rounded-2xl border border-surface-border bg-white p-6 shadow-sm">
          <p className="text-sm text-brand-900">{t.documentation.signInRequired}</p>
          <Link
            href="/login"
            className="mt-4 inline-block rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            {t.nav.login}
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {/* Create Incident Form */}
          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {t.documentation.newRecord}
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Title
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Brief summary title"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IncidentCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="physical">Physical</option>
                  <option value="emotional">Emotional</option>
                  <option value="financial">Financial</option>
                  <option value="digital">Digital</option>
                  <option value="workplace">Workplace</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Location (optional)
                </label>
                <input
                  type="text"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="City, neighborhood, or workplace"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                What happened
              </label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Safety / Context Notes (optional)
              </label>
              <input
                type="text"
                value={safetyNotes}
                onChange={(e) => setSafetyNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : t.documentation.newRecord}
            </button>
          </form>

          {/* Controls + Export */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-600">Timeline order:</span>
              <button
                type="button"
                onClick={() => setOrder(order === "desc" ? "asc" : "desc")}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium hover:bg-slate-50"
              >
                {order === "desc" ? "Newest first" : "Oldest first"}
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleExport("json")}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.documentation.exportJson}
              </button>
              <button
                type="button"
                onClick={() => void handleExport("text")}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.documentation.exportText}
              </button>
            </div>
          </div>

          {/* Chronological Timeline */}
          {loading ? (
            <p className="text-sm text-slate-600">Loading private timeline...</p>
          ) : records.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              {t.documentation.emptyState}
            </div>
          ) : (
            <div className="space-y-4">
              {records.map((rec) => (
                <article
                  key={rec.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium uppercase text-brand-700">
                        {rec.category} •{" "}
                        {new Date(rec.incident_date).toLocaleString()}
                      </span>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900">
                        {rec.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDelete(rec.id)}
                      className="text-xs font-medium text-rose-700 hover:underline"
                    >
                      Delete
                    </button>
                  </div>

                  {rec.location_text && (
                    <p className="mt-1 text-xs text-slate-500">
                      Location: {rec.location_text}
                    </p>
                  )}
                  <p className="mt-3 whitespace-pre-line text-sm text-slate-700">
                    {rec.description}
                  </p>
                  {rec.safety_notes && (
                    <p className="mt-2 text-xs text-slate-600">
                      <span className="font-semibold">Safety Notes:</span>{" "}
                      {rec.safety_notes}
                    </p>
                  )}

                  {/* Private Attachments */}
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-700">
                        Private Attachments ({rec.attachments.length})
                      </span>
                      <label className="cursor-pointer text-xs font-semibold text-brand-700 hover:underline">
                        + Upload (JPEG/PNG/WEBP/PDF, max 10MB)
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          className="hidden"
                          onChange={(e) =>
                            void handleUpload(
                              rec.id,
                              e.target.files?.[0] ?? null
                            )
                          }
                        />
                      </label>
                    </div>
                    {rec.attachments.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {rec.attachments.map((att) => (
                          <li
                            key={att.id}
                            className="flex items-center justify-between rounded bg-slate-50 px-3 py-1.5 text-xs"
                          >
                            <span>{att.file_name}</span>
                            <button
                              type="button"
                              onClick={() => void handleDownload(rec.id, att.id)}
                              className="font-semibold text-brand-700 hover:underline"
                            >
                              Download (60s link)
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

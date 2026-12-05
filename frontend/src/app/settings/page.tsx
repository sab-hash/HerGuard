"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { profileApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Locale } from "@/types/domain";

export default function SettingsPage() {
  const { t, locale, setLocale } = useI18n();
  const { session, accessToken, profile, refreshProfile, loading } = useAuth();

  const [alias, setAlias] = useState("");
  const [preferredLang, setPreferredLang] = useState<Locale>(locale);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setAlias(profile.anonymous_display_name);
      setPreferredLang(profile.preferred_language);
    }
  }, [profile]);

  if (loading) {
    return <p className="text-sm text-slate-600">Loading settings...</p>;
  }

  if (!session || !accessToken) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-700">Please sign in to manage your profile and settings.</p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white"
        >
          {t.nav.login}
        </Link>
      </div>
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setStatusMsg(null);
    try {
      await profileApi.updateMe(accessToken, {
        anonymous_display_name: alias,
        preferred_language: preferredLang,
      });
      setLocale(preferredLang);
      await refreshProfile();
      setStatusMsg(t.settings.savedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">{t.settings.title}</h1>
      <p className="mt-2 text-xs text-slate-600">{t.anonymityDisclaimer}</p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            {t.settings.aliasLabel}
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={40}
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            {t.settings.languageLabel}
          </label>
          <select
            value={preferredLang}
            onChange={(e) => setPreferredLang(e.target.value as Locale)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="en">English (en)</option>
            <option value="am">አማርኛ (am)</option>
          </select>
        </div>

        <div className="text-xs text-slate-500">
          {t.settings.roleLabel}: <span className="font-semibold">{profile?.role ?? "member"}</span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {saving ? "..." : t.settings.saveBtn}
        </button>
      </form>
    </div>
  );
}

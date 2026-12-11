"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { communityApi } from "@/lib/api/services";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type {
  CommunityPost,
  EmotionalResource,
  PostCategory,
  ReportReason,
} from "@/types/domain";

export default function CommunityPage() {
  const { t, locale } = useI18n();
  const { session, accessToken } = useAuth();

  const [resources, setResources] = useState<EmotionalResource[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [fromMock, setFromMock] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");

  // New post form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PostCategory>("support");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Report modal state
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>("identifying_info");
  const [reportDetails, setReportDetails] = useState("");

  const loadData = useCallback(async () => {
    const [resR, postsR] = await Promise.all([
      communityApi.listEmotionalResources(),
      communityApi.listPosts(categoryFilter || undefined),
    ]);
    setResources(resR.data);
    setPosts(postsR.data);
    setFromMock(resR.fromMock || postsR.fromMock);
  }, [categoryFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await communityApi.createPost(accessToken, { title, content, category });
      setTitle("");
      setContent("");
      setFeedback("Post published using your display pseudonym.");
      await loadData();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Failed to publish post.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken || !reportingPostId) return;
    try {
      await communityApi.reportPost(accessToken, reportingPostId, {
        reason: reportReason,
        details: reportDetails || undefined,
      });
      setReportingPostId(null);
      setReportDetails("");
      setFeedback("Thank you. Your report has been queued for moderator review.");
      await loadData();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Unable to submit report.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-900">{t.community.title}</h1>
        <p className="mt-1 text-sm text-surface-muted">{t.community.subtitle}</p>
      </div>

      {fromMock && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs text-brand-800">
          {t.demoModeBanner}
        </div>
      )}

      {/* Emotional Support Resources */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-brand-900">
          {t.community.emotionalHeading}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {resources.map((res) => (
            <article
              key={res.id}
              className="rounded-2xl border border-surface-border bg-white p-6 shadow-sm"
            >
              <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                {res.resource_type.replace("_", " ")}
              </span>
              <h3 className="mt-2.5 text-base font-bold text-brand-900">
                {locale === "am" && res.title_am ? res.title_am : res.title}
              </h3>
              <p className="mt-1 text-xs text-surface-muted">
                {locale === "am" && res.summary_am ? res.summary_am : res.summary}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-brand-900/85">
                {locale === "am" && res.content_am ? res.content_am : res.content}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Community Space */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-brand-900">
            {t.community.postsHeading}
          </h2>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border bg-white px-3 py-1.5 text-sm"
          >
            <option value="">All topics</option>
            <option value="support">Support</option>
            <option value="healing">Healing</option>
            <option value="resources">Resources</option>
            <option value="encouragement">Encouragement</option>
            <option value="question">Question</option>
          </select>
        </div>

        <p className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs text-brand-800">
          {t.community.pseudonymNotice}
        </p>

        {feedback && (
          <div className="rounded-xl border border-surface-border bg-white px-4 py-2.5 text-sm text-brand-900">
            {feedback}
          </div>
        )}

        {session && accessToken ? (
          <form
            onSubmit={handleCreatePost}
            className="space-y-3 rounded-2xl border border-surface-border bg-white p-6 shadow-sm"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Post title"
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="support">Support</option>
                <option value="healing">Healing</option>
                <option value="resources">Resources</option>
                <option value="encouragement">Encouragement</option>
                <option value="question">Question</option>
              </select>
            </div>
            <textarea
              required
              minLength={10}
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Avoid sharing real names, phone numbers, or addresses."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              {submitting ? "..." : t.community.newPostBtn}
            </button>
          </form>
        ) : (
          <div className="rounded-2xl border border-surface-border bg-white p-4 text-sm text-surface-muted">
            <Link href="/login" className="font-semibold text-brand-700 hover:underline">
              {t.nav.login}
            </Link>{" "}
            to share a post or report inappropriate content.
          </div>
        )}

        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-surface-border bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-brand-700">
                    {post.author_alias}
                  </span>
                  <span className="mx-2 text-slate-300">•</span>
                  <span className="text-xs uppercase text-slate-500">
                    {post.category}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">
                    {post.title}
                  </h3>
                </div>
                {session && (
                  <button
                    type="button"
                    onClick={() => setReportingPostId(post.id)}
                    className="text-xs font-medium text-slate-500 hover:text-rose-700"
                  >
                    {t.community.reportBtn}
                  </button>
                )}
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
                {post.content}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Report Modal */}
      {reportingPostId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleReportSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">Report Post</h3>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Reason
              </label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value as ReportReason)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="identifying_info">Contains identifying info</option>
                <option value="harassment">Harassment</option>
                <option value="harmful_advice">Harmful advice</option>
                <option value="spam">Spam</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Additional context (optional)
              </label>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportingPostId(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

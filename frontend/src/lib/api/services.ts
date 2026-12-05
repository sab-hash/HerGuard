import { apiRequest } from "@/lib/api/client";
import {
  mockAdminReports,
  mockCommunityPosts,
  mockEmotionalResources,
  mockOpportunities,
  mockSupportOrganizations,
} from "@/lib/mocks/data";
import type {
  CommunityPost,
  EmotionalResource,
  IncidentAttachment,
  IncidentExport,
  IncidentRecord,
  Locale,
  Opportunity,
  PostReportAdminView,
  Profile,
  ReportReason,
  SignedDownloadResponse,
  SupportOrganization,
  VerificationStatus,
} from "@/types/domain";

export interface ApiResult<T> {
  data: T;
  fromMock: boolean;
}

export const profileApi = {
  getMe: (token: string) => apiRequest<Profile>("/me", { token }),
  updateMe: (
    token: string,
    payload: { anonymous_display_name?: string; preferred_language?: Locale }
  ) =>
    apiRequest<Profile>("/me", {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }),
};

export const supportApi = {
  async list(params: {
    category?: string;
    city?: string;
    verified_only?: boolean;
    q?: string;
  }): Promise<ApiResult<SupportOrganization[]>> {
    const qs = new URLSearchParams();
    if (params.category) qs.set("category", params.category);
    if (params.city) qs.set("city", params.city);
    if (params.verified_only) qs.set("verified_only", "true");
    if (params.q) qs.set("q", params.q);

    try {
      const res = await apiRequest<SupportOrganization[]>(
        `/support-services?${qs.toString()}`
      );
      return { data: res.data, fromMock: false };
    } catch {
      const filtered = mockSupportOrganizations.filter((org) => {
        if (params.category && org.category !== params.category) return false;
        if (params.city && org.city.toLowerCase() !== params.city.toLowerCase())
          return false;
        if (params.verified_only && org.verification_status !== "verified")
          return false;
        if (params.q) {
          const needle = params.q.toLowerCase();
          const hay = `${org.name} ${org.description} ${org.city}`.toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      });
      return { data: filtered, fromMock: true };
    }
  },
};

export const incidentsApi = {
  list: (token: string, order: "asc" | "desc" = "desc") =>
    apiRequest<IncidentRecord[]>(`/incidents?order=${order}`, { token }),
  create: (
    token: string,
    payload: {
      title: string;
      description: string;
      incident_date: string;
      location_text?: string;
      category: IncidentRecord["category"];
      safety_notes?: string;
    }
  ) =>
    apiRequest<IncidentRecord>("/incidents", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  delete: (token: string, id: string) =>
    apiRequest<null>(`/incidents/${id}`, { method: "DELETE", token }),
  uploadAttachment: (token: string, incidentId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<IncidentAttachment>(
      `/incidents/${incidentId}/attachments`,
      {
        method: "POST",
        token,
        body: formData,
      }
    );
  },
  getDownloadUrl: (token: string, incidentId: string, attachmentId: string) =>
    apiRequest<SignedDownloadResponse>(
      `/incidents/${incidentId}/attachments/${attachmentId}/download`,
      { token }
    ),
  exportSummary: (token: string, format: "json" | "text" = "json") => {
    const base =
      process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api/v1";
    return fetch(`${base}/incidents/export?format=${format}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
  buildLocalExport: (records: IncidentRecord[]): IncidentExport => ({
    exported_at: new Date().toISOString(),
    notice:
      "Personal export generated from HerConnect Safe Documentation prototype. Store securely.",
    total_count: records.length,
    records,
  }),
};

export const communityApi = {
  async listPosts(category?: string): Promise<ApiResult<CommunityPost[]>> {
    const qs = category ? `?category=${encodeURIComponent(category)}` : "";
    try {
      const res = await apiRequest<CommunityPost[]>(`/community/posts${qs}`);
      return { data: res.data, fromMock: false };
    } catch {
      const filtered = mockCommunityPosts.filter(
        (p) => !category || p.category === category
      );
      return { data: filtered, fromMock: true };
    }
  },
  createPost: (
    token: string,
    payload: {
      title: string;
      content: string;
      category: CommunityPost["category"];
    }
  ) =>
    apiRequest<CommunityPost>("/community/posts", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  reportPost: (
    token: string,
    postId: string,
    payload: { reason: ReportReason; details?: string }
  ) =>
    apiRequest<{ reported: boolean }>(`/community/posts/${postId}/report`, {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  async listEmotionalResources(): Promise<ApiResult<EmotionalResource[]>> {
    try {
      const res = await apiRequest<EmotionalResource[]>("/emotional-resources");
      return { data: res.data, fromMock: false };
    } catch {
      return { data: mockEmotionalResources, fromMock: true };
    }
  },
};

export const opportunitiesApi = {
  async list(params: {
    type?: string;
    remote?: boolean;
    q?: string;
  }): Promise<ApiResult<Opportunity[]>> {
    const qs = new URLSearchParams();
    if (params.type) qs.set("type", params.type);
    if (params.remote) qs.set("remote", "true");
    if (params.q) qs.set("q", params.q);

    try {
      const res = await apiRequest<Opportunity[]>(
        `/opportunities?${qs.toString()}`
      );
      return { data: res.data, fromMock: false };
    } catch {
      const filtered = mockOpportunities.filter((op) => {
        if (params.type && op.opportunity_type !== params.type) return false;
        if (params.remote && !op.is_remote) return false;
        if (params.q) {
          const needle = params.q.toLowerCase();
          const hay = `${op.title} ${op.organization_name} ${op.description}`.toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      });
      return { data: filtered, fromMock: true };
    }
  },
};

export const adminApi = {
  updateVerification: (
    token: string,
    orgId: string,
    verification_status: VerificationStatus
  ) =>
    apiRequest<SupportOrganization>(
      `/admin/support-services/${orgId}/verification`,
      {
        method: "PATCH",
        token,
        body: JSON.stringify({ verification_status }),
      }
    ),
  async listReports(token: string): Promise<ApiResult<PostReportAdminView[]>> {
    try {
      const res = await apiRequest<PostReportAdminView[]>("/admin/reports", {
        token,
      });
      return { data: res.data, fromMock: false };
    } catch {
      return { data: mockAdminReports, fromMock: true };
    }
  },
  resolveReport: (
    token: string,
    reportId: string,
    action: "keep" | "hide" | "remove"
  ) =>
    apiRequest<PostReportAdminView>(`/admin/reports/${reportId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ action }),
    }),
  createOpportunity: (
    token: string,
    payload: {
      title: string;
      organization_name: string;
      opportunity_type: Opportunity["opportunity_type"];
      description: string;
      location: string;
      is_remote: boolean;
      application_url: string;
      deadline?: string;
    }
  ) =>
    apiRequest<Opportunity>("/admin/opportunities", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
};

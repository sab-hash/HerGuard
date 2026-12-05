export type Locale = "en" | "am";
export type UserRole = "member" | "moderator" | "admin";

export interface Profile {
  id: string;
  anonymous_display_name: string;
  role: UserRole;
  preferred_language: Locale;
  created_at: string;
  updated_at: string;
}

export type SupportCategory =
  | "shelter"
  | "legal_aid"
  | "medical"
  | "counseling"
  | "hotline"
  | "economic"
  | "other";

export type VerificationStatus = "verified" | "unverified" | "pending_review";

export interface SupportOrganization {
  id: string;
  name: string;
  name_am?: string | null;
  category: SupportCategory;
  description: string;
  description_am?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  address: string;
  city: string;
  region: string;
  latitude: number;
  longitude: number;
  languages: string[];
  is_24_7: boolean;
  verification_status: VerificationStatus;
  last_verified_at?: string | null;
  verified_by?: string | null;
  created_at: string;
  updated_at: string;
}

export type IncidentCategory =
  | "physical"
  | "emotional"
  | "financial"
  | "digital"
  | "workplace"
  | "other";

export interface IncidentAttachment {
  id: string;
  incident_id: string;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  created_at: string;
}

export interface IncidentRecord {
  id: string;
  title: string;
  description: string;
  incident_date: string;
  location_text?: string | null;
  category: IncidentCategory;
  safety_notes?: string | null;
  attachments: IncidentAttachment[];
  created_at: string;
  updated_at: string;
}

export interface SignedDownloadResponse {
  url: string;
  expires_in_seconds: number;
  file_name: string;
}

export interface IncidentExport {
  exported_at: string;
  notice: string;
  total_count: number;
  records: IncidentRecord[];
}

export type PostCategory =
  | "support"
  | "healing"
  | "resources"
  | "encouragement"
  | "question";

export type ModerationStatus = "visible" | "flagged" | "hidden" | "removed";

export interface CommunityPost {
  id: string;
  author_alias: string;
  title: string;
  content: string;
  category: PostCategory;
  moderation_status: ModerationStatus;
  report_count: number;
  created_at: string;
  updated_at: string;
}

export type ReportReason =
  | "harassment"
  | "identifying_info"
  | "spam"
  | "harmful_advice"
  | "other";

export interface PostReportAdminView {
  id: string;
  post_id: string;
  post_title: string;
  post_content: string;
  post_moderation_status: ModerationStatus;
  reason: ReportReason;
  details?: string | null;
  status: "pending" | "reviewed_kept" | "reviewed_removed";
  created_at: string;
  reviewed_at?: string | null;
}

export type EmotionalResourceType =
  | "grounding"
  | "breathing"
  | "article"
  | "safety_planning";

export interface EmotionalResource {
  id: string;
  title: string;
  title_am?: string | null;
  summary: string;
  summary_am?: string | null;
  content: string;
  content_am?: string | null;
  resource_type: EmotionalResourceType;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type OpportunityType =
  | "job"
  | "scholarship"
  | "training"
  | "grant"
  | "entrepreneurship";

export interface Opportunity {
  id: string;
  title: string;
  title_am?: string | null;
  organization_name: string;
  opportunity_type: OpportunityType;
  description: string;
  description_am?: string | null;
  eligibility?: string | null;
  eligibility_am?: string | null;
  location: string;
  is_remote: boolean;
  application_url: string;
  deadline?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

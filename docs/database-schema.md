# HerConnect Database Schema (Supabase PostgreSQL)

## Tables Overview

1. `profiles` — 1:1 with `auth.users(id)`, stores `anonymous_display_name`, `role` (`member`, `moderator`, `admin`), and `preferred_language` (`en`, `am`).
2. `support_organizations` — Support directory & Leaflet coordinates, with `verification_status` (`verified`, `unverified`, `pending_review`) and `last_verified_at`.
3. `incident_records` — Strictly private, owner-only (`user_id`) chronological documentation.
4. `incident_attachments` — Private attachment metadata linked to `incident_records` and `profiles` (`<= 10 MB`, `image/jpeg`, `image/png`, `image/webp`, `application/pdf`).
5. `community_posts` — Pseudonymous posts (`author_alias`, `moderation_status`, `report_count`).
6. `post_reports` — Report queue with `UNIQUE (post_id, reporter_id)` to prevent duplicate reports.
7. `emotional_resources` — Bilingual (`en`/`am`) grounding, breathing, safety planning, and coping resources.
8. `opportunities` — Bilingual (`en`/`am`) jobs, scholarships, trainings, grants, and entrepreneurship listings.

## Privacy & Security Constraints
- `incident_records` and `incident_attachments` are scoped strictly by `user_id` in both Go repositories and PostgreSQL RLS policies.
- `support_organizations` enforces `CHECK ((verification_status <> 'verified') OR (last_verified_at IS NOT NULL))` so verified organizations always display a verification date.
- `community_posts` API responses never include `author_id`.

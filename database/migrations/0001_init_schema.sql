-- HerConnect Initial Schema (Supabase PostgreSQL)
-- Run in Supabase SQL Editor or via psql.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. User Profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    anonymous_display_name VARCHAR(40) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'member'
        CHECK (role IN ('member', 'moderator', 'admin')),
    preferred_language VARCHAR(5) NOT NULL DEFAULT 'en'
        CHECK (preferred_language IN ('en', 'am')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. Support Organizations (Map & Directory)
CREATE TABLE IF NOT EXISTS support_organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(160) NOT NULL,
    name_am VARCHAR(160),
    category VARCHAR(30) NOT NULL
        CHECK (category IN ('shelter', 'legal_aid', 'medical', 'counseling', 'hotline', 'economic', 'other')),
    description TEXT NOT NULL,
    description_am TEXT,
    phone VARCHAR(40),
    email VARCHAR(120),
    website VARCHAR(255),
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    region VARCHAR(80) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    languages TEXT[] NOT NULL DEFAULT ARRAY['en', 'am'],
    is_24_7 BOOLEAN NOT NULL DEFAULT FALSE,
    verification_status VARCHAR(20) NOT NULL DEFAULT 'unverified'
        CHECK (verification_status IN ('verified', 'unverified', 'pending_review')),
    last_verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_verified_requires_timestamp
        CHECK ((verification_status <> 'verified') OR (last_verified_at IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS idx_support_orgs_filters
    ON support_organizations (city, category, verification_status);

CREATE TRIGGER trg_support_organizations_updated_at
    BEFORE UPDATE ON support_organizations
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 3. Incident Records (Strictly Private - Owner Only)
CREATE TABLE IF NOT EXISTS incident_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    incident_date TIMESTAMPTZ NOT NULL,
    location_text VARCHAR(200),
    category VARCHAR(30) NOT NULL
        CHECK (category IN ('physical', 'emotional', 'financial', 'digital', 'workplace', 'other')),
    safety_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_incidents_user_date
    ON incident_records (user_id, incident_date DESC);

CREATE TRIGGER trg_incident_records_updated_at
    BEFORE UPDATE ON incident_records
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 4. Incident Attachments (Strictly Private - Owner Only)
CREATE TABLE IF NOT EXISTS incident_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES incident_records(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    storage_path TEXT NOT NULL UNIQUE,
    mime_type VARCHAR(100) NOT NULL
        CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
    file_size_bytes BIGINT NOT NULL
        CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attachments_incident_user
    ON incident_attachments (incident_id, user_id);

-- 5. Community Posts (Pseudonymous Display Names)
CREATE TABLE IF NOT EXISTS community_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    author_alias VARCHAR(40) NOT NULL,
    title VARCHAR(180) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(30) NOT NULL
        CHECK (category IN ('support', 'healing', 'resources', 'encouragement', 'question')),
    moderation_status VARCHAR(20) NOT NULL DEFAULT 'visible'
        CHECK (moderation_status IN ('visible', 'flagged', 'hidden', 'removed')),
    report_count INTEGER NOT NULL DEFAULT 0 CHECK (report_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_status_created
    ON community_posts (moderation_status, created_at DESC);

CREATE TRIGGER trg_community_posts_updated_at
    BEFORE UPDATE ON community_posts
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. Post Reports
CREATE TABLE IF NOT EXISTS post_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reason VARCHAR(40) NOT NULL
        CHECK (reason IN ('harassment', 'identifying_info', 'spam', 'harmful_advice', 'other')),
    details TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'reviewed_kept', 'reviewed_removed')),
    reviewed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_post_reports_post_reporter UNIQUE (post_id, reporter_id)
);

CREATE INDEX IF NOT EXISTS idx_post_reports_status
    ON post_reports (status, created_at DESC);

-- 7. Emotional Resources
CREATE TABLE IF NOT EXISTS emotional_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(180) NOT NULL,
    title_am VARCHAR(180),
    summary TEXT NOT NULL,
    summary_am TEXT,
    content TEXT NOT NULL,
    content_am TEXT,
    resource_type VARCHAR(30) NOT NULL
        CHECK (resource_type IN ('grounding', 'breathing', 'article', 'safety_planning')),
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_emotional_resources_updated_at
    BEFORE UPDATE ON emotional_resources
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 8. Financial & Career Opportunities
CREATE TABLE IF NOT EXISTS opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(180) NOT NULL,
    title_am VARCHAR(180),
    organization_name VARCHAR(160) NOT NULL,
    opportunity_type VARCHAR(30) NOT NULL
        CHECK (opportunity_type IN ('job', 'scholarship', 'training', 'grant', 'entrepreneurship')),
    description TEXT NOT NULL,
    description_am TEXT,
    eligibility TEXT,
    eligibility_am TEXT,
    location VARCHAR(120) NOT NULL,
    is_remote BOOLEAN NOT NULL DEFAULT FALSE,
    application_url VARCHAR(500) NOT NULL,
    deadline TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_opportunities_type_active
    ON opportunities (opportunity_type, is_active, deadline);

CREATE TRIGGER trg_opportunities_updated_at
    BEFORE UPDATE ON opportunities
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

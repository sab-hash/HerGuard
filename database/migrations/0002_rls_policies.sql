-- HerConnect Defense-in-Depth Row Level Security (Supabase PostgreSQL)
-- The Go backend enforces ownership and RBAC explicitly; RLS additionally prevents
-- unauthorized direct access via the public Supabase anon key.

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE emotional_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update only their own profile
CREATE POLICY "profiles_select_own" ON profiles
    FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Support organizations: public read
CREATE POLICY "support_orgs_public_read" ON support_organizations
    FOR SELECT USING (true);

-- Incident records: strictly owner-only (zero access for other users or admins)
CREATE POLICY "incidents_owner_all" ON incident_records
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Incident attachments: strictly owner-only
CREATE POLICY "attachments_owner_all" ON incident_attachments
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Community posts: public read only for visible posts; authors manage own
CREATE POLICY "community_posts_read_visible" ON community_posts
    FOR SELECT USING (moderation_status = 'visible' OR auth.uid() = author_id);
CREATE POLICY "community_posts_insert_own" ON community_posts
    FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "community_posts_delete_own" ON community_posts
    FOR DELETE USING (auth.uid() = author_id);

-- Post reports: reporter can insert/view own report
CREATE POLICY "post_reports_insert_own" ON post_reports
    FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "post_reports_select_own" ON post_reports
    FOR SELECT USING (auth.uid() = reporter_id);

-- Emotional resources & opportunities: public read of published/active items
CREATE POLICY "emotional_resources_public_read" ON emotional_resources
    FOR SELECT USING (is_published = true);
CREATE POLICY "opportunities_public_read" ON opportunities
    FOR SELECT USING (is_active = true);

package repositories

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"herconnect/backend/internal/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

// CommunityRepository manages community_posts, post_reports, and emotional_resources.
type CommunityRepository struct {
	pool *pgxpool.Pool
}

// NewCommunityRepository constructs a CommunityRepository.
func NewCommunityRepository(pool *pgxpool.Pool) *CommunityRepository {
	return &CommunityRepository{pool: pool}
}

// Ready reports whether a database pool is available.
func (r *CommunityRepository) Ready() bool {
	return r.pool != nil
}

// ListVisiblePosts returns visible community posts without exposing author_id.
func (r *CommunityRepository) ListVisiblePosts(ctx context.Context, category string, limit, offset int) ([]models.CommunityPost, int, error) {
	whereParts := []string{"moderation_status = 'visible'"}
	args := []any{}
	argIdx := 1

	if category != "" {
		whereParts = append(whereParts, fmt.Sprintf("category = $%d", argIdx))
		args = append(args, category)
		argIdx++
	}
	whereClause := strings.Join(whereParts, " AND ")

	var total int
	if err := r.pool.QueryRow(ctx, fmt.Sprintf("SELECT COUNT(*) FROM community_posts WHERE %s", whereClause), args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("count community posts: %w", err)
	}

	argsWithPage := append(args, limit, offset)
	query := fmt.Sprintf(`
		SELECT id, author_alias, title, content, category, moderation_status, report_count, created_at, updated_at
		FROM community_posts
		WHERE %s
		ORDER BY created_at DESC
		LIMIT $%d OFFSET $%d
	`, whereClause, argIdx, argIdx+1)

	rows, err := r.pool.Query(ctx, query, argsWithPage...)
	if err != nil {
		return nil, 0, fmt.Errorf("list community posts: %w", err)
	}
	defer rows.Close()

	posts := make([]models.CommunityPost, 0)
	for rows.Next() {
		var p models.CommunityPost
		if err := rows.Scan(
			&p.ID, &p.AuthorAlias, &p.Title, &p.Content, &p.Category,
			&p.ModerationStatus, &p.ReportCount, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return nil, 0, fmt.Errorf("scan community post: %w", err)
		}
		posts = append(posts, p)
	}
	return posts, total, nil
}

// CreatePost inserts a pseudonymous post using the author's display alias.
func (r *CommunityRepository) CreatePost(ctx context.Context, authorID, authorAlias string, req models.CreatePostRequest) (models.CommunityPost, error) {
	const query = `
		INSERT INTO community_posts (author_id, author_alias, title, content, category)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, author_alias, title, content, category, moderation_status, report_count, created_at, updated_at
	`
	var p models.CommunityPost
	err := r.pool.QueryRow(ctx, query, authorID, authorAlias, req.Title, req.Content, req.Category).Scan(
		&p.ID, &p.AuthorAlias, &p.Title, &p.Content, &p.Category,
		&p.ModerationStatus, &p.ReportCount, &p.CreatedAt, &p.UpdatedAt,
	)
	if err != nil {
		return models.CommunityPost{}, fmt.Errorf("create community post: %w", err)
	}
	return p, nil
}

// DeletePost deletes a post if the caller is the author or has admin/moderator privileges.
func (r *CommunityRepository) DeletePost(ctx context.Context, postID, callerID string, isModerator bool) error {
	var query string
	var args []any
	if isModerator {
		query = `DELETE FROM community_posts WHERE id = $1`
		args = []any{postID}
	} else {
		query = `DELETE FROM community_posts WHERE id = $1 AND author_id = $2`
		args = []any{postID, callerID}
	}

	tag, err := r.pool.Exec(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("delete community post: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// CreateReportAndFlag records a report and flags the post if report_count reaches threshold (3).
func (r *CommunityRepository) CreateReportAndFlag(ctx context.Context, postID, reporterID string, req models.CreateReportRequest) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin report tx: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var exists bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM community_posts WHERE id = $1)`, postID).Scan(&exists); err != nil {
		return fmt.Errorf("check post existence: %w", err)
	}
	if !exists {
		return ErrNotFound
	}

	const insertReport = `
		INSERT INTO post_reports (post_id, reporter_id, reason, details)
		VALUES ($1, $2, $3, $4)
	`
	if _, err := tx.Exec(ctx, insertReport, postID, reporterID, req.Reason, req.Details); err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return ErrConflict
		}
		return fmt.Errorf("insert post report: %w", err)
	}

	const updatePost = `
		UPDATE community_posts
		SET
			report_count = report_count + 1,
			moderation_status = CASE
				WHEN report_count + 1 >= 3 AND moderation_status = 'visible' THEN 'flagged'
				ELSE moderation_status
			END
		WHERE id = $1
	`
	if _, err := tx.Exec(ctx, updatePost, postID); err != nil {
		return fmt.Errorf("increment post report count: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit report tx: %w", err)
	}
	return nil
}

// ListPendingReports returns reported posts for moderator/admin review.
func (r *CommunityRepository) ListPendingReports(ctx context.Context, status string) ([]models.PostReportAdminView, error) {
	if status == "" {
		status = "pending"
	}
	const query = `
		SELECT pr.id, pr.post_id, cp.title, cp.content, cp.moderation_status,
		       pr.reason, pr.details, pr.status, pr.created_at, pr.reviewed_at
		FROM post_reports pr
		JOIN community_posts cp ON cp.id = pr.post_id
		WHERE pr.status = $1
		ORDER BY pr.created_at DESC
	`
	rows, err := r.pool.Query(ctx, query, status)
	if err != nil {
		return nil, fmt.Errorf("list pending reports: %w", err)
	}
	defer rows.Close()

	reports := make([]models.PostReportAdminView, 0)
	for rows.Next() {
		var rep models.PostReportAdminView
		if err := rows.Scan(
			&rep.ID, &rep.PostID, &rep.PostTitle, &rep.PostContent, &rep.PostStatus,
			&rep.Reason, &rep.Details, &rep.Status, &rep.CreatedAt, &rep.ReviewedAt,
		); err != nil {
			return nil, fmt.Errorf("scan report: %w", err)
		}
		reports = append(reports, rep)
	}
	return reports, nil
}

// ResolveReport applies a moderator's decision (keep, hide, remove) to a report and its post.
func (r *CommunityRepository) ResolveReport(ctx context.Context, reportID, moderatorID, action string) (models.PostReportAdminView, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return models.PostReportAdminView{}, fmt.Errorf("begin resolve tx: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()

	reportStatus := "reviewed_kept"
	postStatus := "visible"
	switch action {
	case "hide":
		reportStatus = "reviewed_removed"
		postStatus = "hidden"
	case "remove":
		reportStatus = "reviewed_removed"
		postStatus = "removed"
	}

	var postID string
	const updateReport = `
		UPDATE post_reports
		SET status = $2, reviewed_by = $3, reviewed_at = NOW()
		WHERE id = $1
		RETURNING post_id
	`
	if err := tx.QueryRow(ctx, updateReport, reportID, reportStatus, moderatorID).Scan(&postID); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return models.PostReportAdminView{}, ErrNotFound
		}
		return models.PostReportAdminView{}, fmt.Errorf("update report status: %w", err)
	}

	if _, err := tx.Exec(ctx, `UPDATE community_posts SET moderation_status = $2 WHERE id = $1`, postID, postStatus); err != nil {
		return models.PostReportAdminView{}, fmt.Errorf("update post moderation status: %w", err)
	}

	var out models.PostReportAdminView
	const fetchView = `
		SELECT pr.id, pr.post_id, cp.title, cp.content, cp.moderation_status,
		       pr.reason, pr.details, pr.status, pr.created_at, pr.reviewed_at
		FROM post_reports pr
		JOIN community_posts cp ON cp.id = pr.post_id
		WHERE pr.id = $1
	`
	if err := tx.QueryRow(ctx, fetchView, reportID).Scan(
		&out.ID, &out.PostID, &out.PostTitle, &out.PostContent, &out.PostStatus,
		&out.Reason, &out.Details, &out.Status, &out.CreatedAt, &out.ReviewedAt,
	); err != nil {
		return models.PostReportAdminView{}, fmt.Errorf("reload resolved report: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return models.PostReportAdminView{}, fmt.Errorf("commit resolve tx: %w", err)
	}
	return out, nil
}

// ListEmotionalResources returns published emotional support resources filtered by resource_type.
func (r *CommunityRepository) ListEmotionalResources(ctx context.Context, resourceType string) ([]models.EmotionalResource, error) {
	whereParts := []string{"is_published = true"}
	args := []any{}
	if resourceType != "" {
		whereParts = append(whereParts, "resource_type = $1")
		args = append(args, resourceType)
	}

	query := fmt.Sprintf(`
		SELECT id, title, title_am, summary, summary_am, content, content_am,
		       resource_type, is_published, created_at, updated_at
		FROM emotional_resources
		WHERE %s
		ORDER BY created_at DESC
	`, strings.Join(whereParts, " AND "))

	rows, err := r.pool.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("list emotional resources: %w", err)
	}
	defer rows.Close()

	list := make([]models.EmotionalResource, 0)
	for rows.Next() {
		var er models.EmotionalResource
		if err := rows.Scan(
			&er.ID, &er.Title, &er.TitleAm, &er.Summary, &er.SummaryAm,
			&er.Content, &er.ContentAm, &er.ResourceType, &er.IsPublished, &er.CreatedAt, &er.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan emotional resource: %w", err)
		}
		list = append(list, er)
	}
	return list, nil
}

// CreateEmotionalResource inserts a curated emotional resource (admin/moderator).
func (r *CommunityRepository) CreateEmotionalResource(ctx context.Context, req models.CreateEmotionalResourceRequest) (models.EmotionalResource, error) {
	published := true
	if req.IsPublished != nil {
		published = *req.IsPublished
	}

	const query = `
		INSERT INTO emotional_resources (title, title_am, summary, summary_am, content, content_am, resource_type, is_published)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id, title, title_am, summary, summary_am, content, content_am,
		          resource_type, is_published, created_at, updated_at
	`
	var er models.EmotionalResource
	err := r.pool.QueryRow(
		ctx, query,
		req.Title, req.TitleAm, req.Summary, req.SummaryAm, req.Content, req.ContentAm, req.ResourceType, published,
	).Scan(
		&er.ID, &er.Title, &er.TitleAm, &er.Summary, &er.SummaryAm,
		&er.Content, &er.ContentAm, &er.ResourceType, &er.IsPublished, &er.CreatedAt, &er.UpdatedAt,
	)
	if err != nil {
		return models.EmotionalResource{}, fmt.Errorf("create emotional resource: %w", err)
	}
	return er, nil
}

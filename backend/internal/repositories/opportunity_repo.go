package repositories

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"herconnect/backend/internal/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// OpportunityRepository manages opportunities queries.
type OpportunityRepository struct {
	pool *pgxpool.Pool
}

// NewOpportunityRepository constructs an OpportunityRepository.
func NewOpportunityRepository(pool *pgxpool.Pool) *OpportunityRepository {
	return &OpportunityRepository{pool: pool}
}

// Ready reports whether a database pool is available.
func (r *OpportunityRepository) Ready() bool {
	return r.pool != nil
}

// ListActive returns active opportunities matching filters.
func (r *OpportunityRepository) ListActive(ctx context.Context, f models.OpportunityFilter) ([]models.Opportunity, int, error) {
	whereParts := []string{"is_active = true"}
	args := []any{}
	argIdx := 1

	if f.Type != "" {
		whereParts = append(whereParts, fmt.Sprintf("opportunity_type = $%d", argIdx))
		args = append(args, f.Type)
		argIdx++
	}
	if f.RemoteOnly {
		whereParts = append(whereParts, "is_remote = true")
	}
	if f.Query != "" {
		whereParts = append(whereParts, fmt.Sprintf("(title ILIKE $%d OR organization_name ILIKE $%d OR description ILIKE $%d)", argIdx, argIdx, argIdx))
		args = append(args, "%"+f.Query+"%")
		argIdx++
	}

	whereClause := strings.Join(whereParts, " AND ")

	var total int
	if err := r.pool.QueryRow(ctx, fmt.Sprintf("SELECT COUNT(*) FROM opportunities WHERE %s", whereClause), args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("count opportunities: %w", err)
	}

	argsWithPage := append(args, f.Limit, f.Offset)
	query := fmt.Sprintf(`
		SELECT id, title, title_am, organization_name, opportunity_type,
		       description, description_am, eligibility, eligibility_am,
		       location, is_remote, application_url, deadline, is_active, created_at, updated_at
		FROM opportunities
		WHERE %s
		ORDER BY deadline ASC NULLS LAST, created_at DESC
		LIMIT $%d OFFSET $%d
	`, whereClause, argIdx, argIdx+1)

	rows, err := r.pool.Query(ctx, query, argsWithPage...)
	if err != nil {
		return nil, 0, fmt.Errorf("list opportunities: %w", err)
	}
	defer rows.Close()

	list := make([]models.Opportunity, 0)
	for rows.Next() {
		var op models.Opportunity
		if err := rows.Scan(
			&op.ID, &op.Title, &op.TitleAm, &op.OrganizationName, &op.OpportunityType,
			&op.Description, &op.DescriptionAm, &op.Eligibility, &op.EligibilityAm,
			&op.Location, &op.IsRemote, &op.ApplicationURL, &op.Deadline, &op.IsActive,
			&op.CreatedAt, &op.UpdatedAt,
		); err != nil {
			return nil, 0, fmt.Errorf("scan opportunity: %w", err)
		}
		list = append(list, op)
	}
	return list, total, nil
}

// GetByID returns a single opportunity by ID.
func (r *OpportunityRepository) GetByID(ctx context.Context, id string) (models.Opportunity, error) {
	const query = `
		SELECT id, title, title_am, organization_name, opportunity_type,
		       description, description_am, eligibility, eligibility_am,
		       location, is_remote, application_url, deadline, is_active, created_at, updated_at
		FROM opportunities
		WHERE id = $1
	`
	var op models.Opportunity
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&op.ID, &op.Title, &op.TitleAm, &op.OrganizationName, &op.OpportunityType,
		&op.Description, &op.DescriptionAm, &op.Eligibility, &op.EligibilityAm,
		&op.Location, &op.IsRemote, &op.ApplicationURL, &op.Deadline, &op.IsActive,
		&op.CreatedAt, &op.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Opportunity{}, ErrNotFound
	}
	if err != nil {
		return models.Opportunity{}, fmt.Errorf("get opportunity: %w", err)
	}
	return op, nil
}

// Create inserts a new opportunity listing (admin/moderator).
func (r *OpportunityRepository) Create(ctx context.Context, adminID string, req models.CreateOpportunityRequest) (models.Opportunity, error) {
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}

	const query = `
		INSERT INTO opportunities (
			title, title_am, organization_name, opportunity_type,
			description, description_am, eligibility, eligibility_am,
			location, is_remote, application_url, deadline, is_active, created_by
		) VALUES (
			$1, $2, $3, $4,
			$5, $6, $7, $8,
			$9, $10, $11, $12, $13, $14
		)
		RETURNING id, title, title_am, organization_name, opportunity_type,
		          description, description_am, eligibility, eligibility_am,
		          location, is_remote, application_url, deadline, is_active, created_at, updated_at
	`
	var op models.Opportunity
	err := r.pool.QueryRow(
		ctx, query,
		req.Title, req.TitleAm, req.OrganizationName, req.OpportunityType,
		req.Description, req.DescriptionAm, req.Eligibility, req.EligibilityAm,
		req.Location, req.IsRemote, req.ApplicationURL, req.Deadline, active, adminID,
	).Scan(
		&op.ID, &op.Title, &op.TitleAm, &op.OrganizationName, &op.OpportunityType,
		&op.Description, &op.DescriptionAm, &op.Eligibility, &op.EligibilityAm,
		&op.Location, &op.IsRemote, &op.ApplicationURL, &op.Deadline, &op.IsActive,
		&op.CreatedAt, &op.UpdatedAt,
	)
	if err != nil {
		return models.Opportunity{}, fmt.Errorf("create opportunity: %w", err)
	}
	return op, nil
}

// Update modifies an existing opportunity listing (admin/moderator).
func (r *OpportunityRepository) Update(ctx context.Context, id string, req models.UpdateOpportunityRequest) (models.Opportunity, error) {
	const query = `
		UPDATE opportunities
		SET
			title = COALESCE($2, title),
			title_am = COALESCE($3, title_am),
			organization_name = COALESCE($4, organization_name),
			opportunity_type = COALESCE($5, opportunity_type),
			description = COALESCE($6, description),
			description_am = COALESCE($7, description_am),
			eligibility = COALESCE($8, eligibility),
			eligibility_am = COALESCE($9, eligibility_am),
			location = COALESCE($10, location),
			is_remote = COALESCE($11, is_remote),
			application_url = COALESCE($12, application_url),
			deadline = COALESCE($13, deadline),
			is_active = COALESCE($14, is_active)
		WHERE id = $1
		RETURNING id, title, title_am, organization_name, opportunity_type,
		          description, description_am, eligibility, eligibility_am,
		          location, is_remote, application_url, deadline, is_active, created_at, updated_at
	`
	var op models.Opportunity
	err := r.pool.QueryRow(
		ctx, query, id,
		req.Title, req.TitleAm, req.OrganizationName, req.OpportunityType,
		req.Description, req.DescriptionAm, req.Eligibility, req.EligibilityAm,
		req.Location, req.IsRemote, req.ApplicationURL, req.Deadline, req.IsActive,
	).Scan(
		&op.ID, &op.Title, &op.TitleAm, &op.OrganizationName, &op.OpportunityType,
		&op.Description, &op.DescriptionAm, &op.Eligibility, &op.EligibilityAm,
		&op.Location, &op.IsRemote, &op.ApplicationURL, &op.Deadline, &op.IsActive,
		&op.CreatedAt, &op.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Opportunity{}, ErrNotFound
	}
	if err != nil {
		return models.Opportunity{}, fmt.Errorf("update opportunity: %w", err)
	}
	return op, nil
}

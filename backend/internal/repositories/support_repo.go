package repositories

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"herconnect/backend/internal/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// SupportRepository manages support_organizations queries.
type SupportRepository struct {
	pool *pgxpool.Pool
}

// NewSupportRepository constructs a SupportRepository.
func NewSupportRepository(pool *pgxpool.Pool) *SupportRepository {
	return &SupportRepository{pool: pool}
}

// Ready reports whether a database pool is available.
func (r *SupportRepository) Ready() bool {
	return r.pool != nil
}

// List returns filtered support organizations with total count.
func (r *SupportRepository) List(ctx context.Context, f models.SupportFilter) ([]models.SupportOrganization, int, error) {
	whereParts := []string{"1=1"}
	args := []any{}
	argIdx := 1

	if f.Category != "" {
		whereParts = append(whereParts, fmt.Sprintf("category = $%d", argIdx))
		args = append(args, f.Category)
		argIdx++
	}
	if f.City != "" {
		whereParts = append(whereParts, fmt.Sprintf("LOWER(city) = LOWER($%d)", argIdx))
		args = append(args, f.City)
		argIdx++
	}
	if f.Language != "" {
		whereParts = append(whereParts, fmt.Sprintf("$%d = ANY(languages)", argIdx))
		args = append(args, f.Language)
		argIdx++
	}
	if f.VerifiedOnly {
		whereParts = append(whereParts, "verification_status = 'verified'")
	}
	if f.Is247Only {
		whereParts = append(whereParts, "is_24_7 = true")
	}
	if f.Query != "" {
		whereParts = append(whereParts, fmt.Sprintf("(name ILIKE $%d OR description ILIKE $%d OR city ILIKE $%d)", argIdx, argIdx, argIdx))
		args = append(args, "%"+f.Query+"%")
		argIdx++
	}

	whereClause := strings.Join(whereParts, " AND ")

	var total int
	countSQL := fmt.Sprintf("SELECT COUNT(*) FROM support_organizations WHERE %s", whereClause)
	if err := r.pool.QueryRow(ctx, countSQL, args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("count support organizations: %w", err)
	}

	argsWithPage := append(args, f.Limit, f.Offset)
	listSQL := fmt.Sprintf(`
		SELECT id, name, name_am, category, description, description_am,
		       phone, email, website, address, city, region,
		       latitude, longitude, languages, is_24_7,
		       verification_status, last_verified_at, verified_by, created_at, updated_at
		FROM support_organizations
		WHERE %s
		ORDER BY (verification_status = 'verified') DESC, city ASC, name ASC
		LIMIT $%d OFFSET $%d
	`, whereClause, argIdx, argIdx+1)

	rows, err := r.pool.Query(ctx, listSQL, argsWithPage...)
	if err != nil {
		return nil, 0, fmt.Errorf("list support organizations: %w", err)
	}
	defer rows.Close()

	orgs := make([]models.SupportOrganization, 0)
	for rows.Next() {
		var o models.SupportOrganization
		if err := rows.Scan(
			&o.ID, &o.Name, &o.NameAm, &o.Category, &o.Description, &o.DescriptionAm,
			&o.Phone, &o.Email, &o.Website, &o.Address, &o.City, &o.Region,
			&o.Latitude, &o.Longitude, &o.Languages, &o.Is247,
			&o.VerificationStatus, &o.LastVerifiedAt, &o.VerifiedBy, &o.CreatedAt, &o.UpdatedAt,
		); err != nil {
			return nil, 0, fmt.Errorf("scan support organization: %w", err)
		}
		orgs = append(orgs, o)
	}
	return orgs, total, nil
}

// GetByID returns one support organization by ID.
func (r *SupportRepository) GetByID(ctx context.Context, id string) (models.SupportOrganization, error) {
	const query = `
		SELECT id, name, name_am, category, description, description_am,
		       phone, email, website, address, city, region,
		       latitude, longitude, languages, is_24_7,
		       verification_status, last_verified_at, verified_by, created_at, updated_at
		FROM support_organizations
		WHERE id = $1
	`
	var o models.SupportOrganization
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&o.ID, &o.Name, &o.NameAm, &o.Category, &o.Description, &o.DescriptionAm,
		&o.Phone, &o.Email, &o.Website, &o.Address, &o.City, &o.Region,
		&o.Latitude, &o.Longitude, &o.Languages, &o.Is247,
		&o.VerificationStatus, &o.LastVerifiedAt, &o.VerifiedBy, &o.CreatedAt, &o.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.SupportOrganization{}, ErrNotFound
	}
	if err != nil {
		return models.SupportOrganization{}, fmt.Errorf("get support organization: %w", err)
	}
	return o, nil
}

// Create inserts a new support organization listing (admin/moderator).
func (r *SupportRepository) Create(ctx context.Context, adminID string, req models.CreateSupportOrgRequest) (models.SupportOrganization, error) {
	status := req.VerificationStatus
	if status == "" {
		status = "unverified"
	}
	langs := req.Languages
	if len(langs) == 0 {
		langs = []string{"en", "am"}
	}

	var verifiedAt *time.Time
	var verifiedBy *string
	if status == "verified" {
		now := time.Now().UTC()
		verifiedAt = &now
		verifiedBy = &adminID
	}

	const query = `
		INSERT INTO support_organizations (
			name, name_am, category, description, description_am,
			phone, email, website, address, city, region,
			latitude, longitude, languages, is_24_7,
			verification_status, last_verified_at, verified_by
		) VALUES (
			$1, $2, $3, $4, $5,
			$6, $7, $8, $9, $10, $11,
			$12, $13, $14, $15,
			$16, $17, $18
		)
		RETURNING id, name, name_am, category, description, description_am,
		          phone, email, website, address, city, region,
		          latitude, longitude, languages, is_24_7,
		          verification_status, last_verified_at, verified_by, created_at, updated_at
	`
	var o models.SupportOrganization
	err := r.pool.QueryRow(
		ctx, query,
		req.Name, req.NameAm, req.Category, req.Description, req.DescriptionAm,
		req.Phone, req.Email, req.Website, req.Address, req.City, req.Region,
		req.Latitude, req.Longitude, langs, req.Is247,
		status, verifiedAt, verifiedBy,
	).Scan(
		&o.ID, &o.Name, &o.NameAm, &o.Category, &o.Description, &o.DescriptionAm,
		&o.Phone, &o.Email, &o.Website, &o.Address, &o.City, &o.Region,
		&o.Latitude, &o.Longitude, &o.Languages, &o.Is247,
		&o.VerificationStatus, &o.LastVerifiedAt, &o.VerifiedBy, &o.CreatedAt, &o.UpdatedAt,
	)
	if err != nil {
		return models.SupportOrganization{}, fmt.Errorf("create support organization: %w", err)
	}
	return o, nil
}

// UpdateVerification updates verification_status and stamps last_verified_at when verified.
func (r *SupportRepository) UpdateVerification(ctx context.Context, orgID, adminID, status string) (models.SupportOrganization, error) {
	var verifiedAt *time.Time
	var verifiedBy *string
	if status == "verified" {
		now := time.Now().UTC()
		verifiedAt = &now
		verifiedBy = &adminID
	}

	const query = `
		UPDATE support_organizations
		SET
			verification_status = $2,
			last_verified_at = CASE WHEN $2 = 'verified' THEN $3 ELSE last_verified_at END,
			verified_by = CASE WHEN $2 = 'verified' THEN $4::uuid ELSE verified_by END
		WHERE id = $1
		RETURNING id, name, name_am, category, description, description_am,
		          phone, email, website, address, city, region,
		          latitude, longitude, languages, is_24_7,
		          verification_status, last_verified_at, verified_by, created_at, updated_at
	`
	var o models.SupportOrganization
	err := r.pool.QueryRow(ctx, query, orgID, status, verifiedAt, verifiedBy).Scan(
		&o.ID, &o.Name, &o.NameAm, &o.Category, &o.Description, &o.DescriptionAm,
		&o.Phone, &o.Email, &o.Website, &o.Address, &o.City, &o.Region,
		&o.Latitude, &o.Longitude, &o.Languages, &o.Is247,
		&o.VerificationStatus, &o.LastVerifiedAt, &o.VerifiedBy, &o.CreatedAt, &o.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.SupportOrganization{}, ErrNotFound
	}
	if err != nil {
		return models.SupportOrganization{}, fmt.Errorf("update organization verification: %w", err)
	}
	return o, nil
}

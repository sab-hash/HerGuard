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

var ErrNotFound = errors.New("record not found")
var ErrConflict = errors.New("record conflict")

// ProfileRepository handles PostgreSQL operations for user profiles.
type ProfileRepository struct {
	pool *pgxpool.Pool
}

// NewProfileRepository constructs a ProfileRepository.
func NewProfileRepository(pool *pgxpool.Pool) *ProfileRepository {
	return &ProfileRepository{pool: pool}
}

// Ready reports whether a database pool is available.
func (r *ProfileRepository) Ready() bool {
	return r.pool != nil
}

// GetOrCreateRole resolves the user's role, provisioning a default member profile if absent.
func (r *ProfileRepository) GetOrCreateRole(ctx context.Context, userID string) (string, error) {
	if r.pool == nil {
		return "member", nil
	}
	profile, err := r.GetOrCreateByID(ctx, userID)
	if err != nil {
		return "", err
	}
	return profile.Role, nil
}

// GetOrCreateByID returns the profile for userID, creating a pseudonymous default on first login.
func (r *ProfileRepository) GetOrCreateByID(ctx context.Context, userID string) (models.Profile, error) {
	defaultAlias := "Sister-" + strings.ToUpper(userID[:min(6, len(userID))])

	const insertQuery = `
		INSERT INTO profiles (id, anonymous_display_name)
		VALUES ($1, $2)
		ON CONFLICT (id) DO NOTHING
	`
	if _, err := r.pool.Exec(ctx, insertQuery, userID, defaultAlias); err != nil {
		return models.Profile{}, fmt.Errorf("ensure profile: %w", err)
	}

	const selectQuery = `
		SELECT id, anonymous_display_name, role, preferred_language, created_at, updated_at
		FROM profiles
		WHERE id = $1
	`
	var p models.Profile
	err := r.pool.QueryRow(ctx, selectQuery, userID).Scan(
		&p.ID, &p.AnonymousDisplayName, &p.Role, &p.PreferredLanguage, &p.CreatedAt, &p.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Profile{}, ErrNotFound
	}
	if err != nil {
		return models.Profile{}, fmt.Errorf("fetch profile: %w", err)
	}
	return p, nil
}

// UpdateByID updates mutable profile fields for the authenticated user.
func (r *ProfileRepository) UpdateByID(ctx context.Context, userID string, req models.UpdateProfileRequest) (models.Profile, error) {
	const query = `
		UPDATE profiles
		SET
			anonymous_display_name = COALESCE($2, anonymous_display_name),
			preferred_language = COALESCE($3, preferred_language)
		WHERE id = $1
		RETURNING id, anonymous_display_name, role, preferred_language, created_at, updated_at
	`
	var p models.Profile
	err := r.pool.QueryRow(ctx, query, userID, req.AnonymousDisplayName, req.PreferredLanguage).Scan(
		&p.ID, &p.AnonymousDisplayName, &p.Role, &p.PreferredLanguage, &p.CreatedAt, &p.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Profile{}, ErrNotFound
	}
	if err != nil {
		return models.Profile{}, fmt.Errorf("update profile: %w", err)
	}
	return p, nil
}

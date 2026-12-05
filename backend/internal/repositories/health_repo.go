package repositories

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
)

// HealthRepository verifies PostgreSQL connectivity when a pool is configured.
type HealthRepository struct {
	pool *pgxpool.Pool
}

// NewHealthRepository constructs a HealthRepository with an optional pgxpool.Pool.
func NewHealthRepository(pool *pgxpool.Pool) *HealthRepository {
	return &HealthRepository{pool: pool}
}

// Ping checks database availability and returns a safe status label.
func (r *HealthRepository) Ping(ctx context.Context) string {
	if r.pool == nil {
		return "not_configured"
	}
	if err := r.pool.Ping(ctx); err != nil {
		return "unreachable"
	}
	return "connected"
}

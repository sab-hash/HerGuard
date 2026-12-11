package services

import (
	"context"
	"time"

	"herconnect/backend/internal/repositories"
)

// HealthStatus represents the public healthcheck response data.
type HealthStatus struct {
	Service   string `json:"service"`
	Status    string `json:"status"`
	Database  string `json:"database"`
	Timestamp string `json:"timestamp"`
}

// HealthService coordinates system health checks.
type HealthService struct {
	repo *repositories.HealthRepository
}

// NewHealthService constructs a HealthService.
func NewHealthService(repo *repositories.HealthRepository) *HealthService {
	return &HealthService{repo: repo}
}

// Check evaluates API and database readiness.
func (s *HealthService) Check(ctx context.Context) HealthStatus {
	dbCtx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()

	dbStatus := s.repo.Ping(dbCtx)
	overall := "ok"
	if dbStatus == "unreachable" {
		overall = "degraded"
	}

	return HealthStatus{
		Service:   "herconnect-api",
		Status:    overall,
		Database:  dbStatus,
		Timestamp: time.Now().UTC().Format(time.RFC3339),
	}
}

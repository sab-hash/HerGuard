package services

import (
	"context"

	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
)

// SupportService manages support organization queries and admin verification.
type SupportService struct {
	repo *repositories.SupportRepository
}

// NewSupportService constructs a SupportService.
func NewSupportService(repo *repositories.SupportRepository) *SupportService {
	return &SupportService{repo: repo}
}

func (s *SupportService) Ready() bool {
	return s.repo.Ready()
}

func (s *SupportService) List(ctx context.Context, filter models.SupportFilter) ([]models.SupportOrganization, int, error) {
	return s.repo.List(ctx, filter)
}

func (s *SupportService) GetByID(ctx context.Context, id string) (models.SupportOrganization, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *SupportService) Create(ctx context.Context, adminID string, req models.CreateSupportOrgRequest) (models.SupportOrganization, error) {
	return s.repo.Create(ctx, adminID, req)
}

func (s *SupportService) UpdateVerification(ctx context.Context, orgID, adminID, status string) (models.SupportOrganization, error) {
	return s.repo.UpdateVerification(ctx, orgID, adminID, status)
}

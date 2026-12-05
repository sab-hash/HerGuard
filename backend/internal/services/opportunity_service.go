package services

import (
	"context"

	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
)

// OpportunityService manages financial and career opportunities.
type OpportunityService struct {
	repo *repositories.OpportunityRepository
}

// NewOpportunityService constructs an OpportunityService.
func NewOpportunityService(repo *repositories.OpportunityRepository) *OpportunityService {
	return &OpportunityService{repo: repo}
}

func (s *OpportunityService) Ready() bool {
	return s.repo.Ready()
}

func (s *OpportunityService) List(ctx context.Context, filter models.OpportunityFilter) ([]models.Opportunity, int, error) {
	return s.repo.ListActive(ctx, filter)
}

func (s *OpportunityService) GetByID(ctx context.Context, id string) (models.Opportunity, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *OpportunityService) Create(ctx context.Context, adminID string, req models.CreateOpportunityRequest) (models.Opportunity, error) {
	return s.repo.Create(ctx, adminID, req)
}

func (s *OpportunityService) Update(ctx context.Context, id string, req models.UpdateOpportunityRequest) (models.Opportunity, error) {
	return s.repo.Update(ctx, id, req)
}

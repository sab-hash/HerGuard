package services

import (
	"context"

	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
)

// ProfileService manages caller profile retrieval and updates.
type ProfileService struct {
	repo *repositories.ProfileRepository
}

// NewProfileService constructs a ProfileService.
func NewProfileService(repo *repositories.ProfileRepository) *ProfileService {
	return &ProfileService{repo: repo}
}

func (s *ProfileService) Ready() bool {
	return s.repo.Ready()
}

func (s *ProfileService) GetMe(ctx context.Context, userID string) (models.Profile, error) {
	return s.repo.GetOrCreateByID(ctx, userID)
}

func (s *ProfileService) UpdateMe(ctx context.Context, userID string, req models.UpdateProfileRequest) (models.Profile, error) {
	return s.repo.UpdateByID(ctx, userID, req)
}

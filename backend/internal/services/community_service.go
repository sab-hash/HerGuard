package services

import (
	"context"

	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
)

// CommunityService manages pseudonymous posts, reports, and emotional resources.
type CommunityService struct {
	communityRepo *repositories.CommunityRepository
	profileRepo   *repositories.ProfileRepository
}

// NewCommunityService constructs a CommunityService.
func NewCommunityService(communityRepo *repositories.CommunityRepository, profileRepo *repositories.ProfileRepository) *CommunityService {
	return &CommunityService{
		communityRepo: communityRepo,
		profileRepo:   profileRepo,
	}
}

func (s *CommunityService) Ready() bool {
	return s.communityRepo.Ready()
}

func (s *CommunityService) ListPosts(ctx context.Context, category string, limit, offset int) ([]models.CommunityPost, int, error) {
	return s.communityRepo.ListVisiblePosts(ctx, category, limit, offset)
}

func (s *CommunityService) CreatePost(ctx context.Context, userID string, req models.CreatePostRequest) (models.CommunityPost, error) {
	profile, err := s.profileRepo.GetOrCreateByID(ctx, userID)
	if err != nil {
		return models.CommunityPost{}, err
	}
	return s.communityRepo.CreatePost(ctx, userID, profile.AnonymousDisplayName, req)
}

func (s *CommunityService) DeletePost(ctx context.Context, postID, callerID, role string) error {
	isMod := role == "admin" || role == "moderator"
	return s.communityRepo.DeletePost(ctx, postID, callerID, isMod)
}

func (s *CommunityService) ReportPost(ctx context.Context, postID, reporterID string, req models.CreateReportRequest) error {
	return s.communityRepo.CreateReportAndFlag(ctx, postID, reporterID, req)
}

func (s *CommunityService) ListReports(ctx context.Context, status string) ([]models.PostReportAdminView, error) {
	return s.communityRepo.ListPendingReports(ctx, status)
}

func (s *CommunityService) ResolveReport(ctx context.Context, reportID, moderatorID, action string) (models.PostReportAdminView, error) {
	return s.communityRepo.ResolveReport(ctx, reportID, moderatorID, action)
}

func (s *CommunityService) ListEmotionalResources(ctx context.Context, resourceType string) ([]models.EmotionalResource, error) {
	return s.communityRepo.ListEmotionalResources(ctx, resourceType)
}

func (s *CommunityService) CreateEmotionalResource(ctx context.Context, req models.CreateEmotionalResourceRequest) (models.EmotionalResource, error) {
	return s.communityRepo.CreateEmotionalResource(ctx, req)
}

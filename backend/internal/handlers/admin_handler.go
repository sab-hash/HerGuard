package handlers

import (
	"errors"
	"net/http"

	"herconnect/backend/internal/middleware"
	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
	"herconnect/backend/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// AdminHandler manages role-protected moderation, verification, and curation endpoints.
// Admins never have access to private incident_records.
type AdminHandler struct {
	supportService     *services.SupportService
	communityService   *services.CommunityService
	opportunityService *services.OpportunityService
}

// NewAdminHandler constructs an AdminHandler.
func NewAdminHandler(
	supportService *services.SupportService,
	communityService *services.CommunityService,
	opportunityService *services.OpportunityService,
) *AdminHandler {
	return &AdminHandler{
		supportService:     supportService,
		communityService:   communityService,
		opportunityService: opportunityService,
	}
}

func (h *AdminHandler) CreateSupportOrg(c *gin.Context) {
	if !models.RequireDBOr503(c, h.supportService.Ready()) {
		return
	}
	var req models.CreateSupportOrgRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid support organization payload", nil)
		return
	}
	org, err := h.supportService.Create(c.Request.Context(), middleware.GetUserID(c), req)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "SUPPORT_CREATE_FAILED", "Failed to create support organization", nil)
		return
	}
	c.JSON(http.StatusCreated, models.SuccessResponse{Data: org})
}

func (h *AdminHandler) UpdateVerification(c *gin.Context) {
	if !models.RequireDBOr503(c, h.supportService.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid organization identifier", nil)
		return
	}
	var req models.UpdateVerificationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid verification status payload", nil)
		return
	}
	org, err := h.supportService.UpdateVerification(c.Request.Context(), id, middleware.GetUserID(c), req.VerificationStatus)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Support organization not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "VERIFICATION_UPDATE_FAILED", "Failed to update verification status", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: org})
}

func (h *AdminHandler) ListReports(c *gin.Context) {
	if !models.RequireDBOr503(c, h.communityService.Ready()) {
		return
	}
	reports, err := h.communityService.ListReports(c.Request.Context(), c.Query("status"))
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "REPORT_LIST_FAILED", "Failed to load moderation reports", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: reports})
}

func (h *AdminHandler) ResolveReport(c *gin.Context) {
	if !models.RequireDBOr503(c, h.communityService.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid report identifier", nil)
		return
	}
	var req models.ResolveReportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid moderation resolution payload", nil)
		return
	}
	resolved, err := h.communityService.ResolveReport(c.Request.Context(), id, middleware.GetUserID(c), req.Action)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Report not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "REPORT_RESOLVE_FAILED", "Failed to resolve report", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: resolved})
}

func (h *AdminHandler) CreateOpportunity(c *gin.Context) {
	if !models.RequireDBOr503(c, h.opportunityService.Ready()) {
		return
	}
	var req models.CreateOpportunityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid opportunity payload", nil)
		return
	}
	op, err := h.opportunityService.Create(c.Request.Context(), middleware.GetUserID(c), req)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "OPPORTUNITY_CREATE_FAILED", "Failed to create opportunity", nil)
		return
	}
	c.JSON(http.StatusCreated, models.SuccessResponse{Data: op})
}

func (h *AdminHandler) UpdateOpportunity(c *gin.Context) {
	if !models.RequireDBOr503(c, h.opportunityService.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid opportunity identifier", nil)
		return
	}
	var req models.UpdateOpportunityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid opportunity update payload", nil)
		return
	}
	op, err := h.opportunityService.Update(c.Request.Context(), id, req)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Opportunity not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "OPPORTUNITY_UPDATE_FAILED", "Failed to update opportunity", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: op})
}

func (h *AdminHandler) CreateEmotionalResource(c *gin.Context) {
	if !models.RequireDBOr503(c, h.communityService.Ready()) {
		return
	}
	var req models.CreateEmotionalResourceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid emotional resource payload", nil)
		return
	}
	res, err := h.communityService.CreateEmotionalResource(c.Request.Context(), req)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "RESOURCE_CREATE_FAILED", "Failed to create emotional resource", nil)
		return
	}
	c.JSON(http.StatusCreated, models.SuccessResponse{Data: res})
}

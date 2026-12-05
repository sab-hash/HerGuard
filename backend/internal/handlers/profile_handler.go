package handlers

import (
	"errors"
	"net/http"

	"herconnect/backend/internal/middleware"
	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
	"herconnect/backend/internal/services"

	"github.com/gin-gonic/gin"
)

// ProfileHandler manages /api/v1/me endpoints.
type ProfileHandler struct {
	service *services.ProfileService
}

// NewProfileHandler constructs a ProfileHandler.
func NewProfileHandler(service *services.ProfileService) *ProfileHandler {
	return &ProfileHandler{service: service}
}

func (h *ProfileHandler) GetMe(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	userID := middleware.GetUserID(c)
	profile, err := h.service.GetMe(c.Request.Context(), userID)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "PROFILE_FETCH_FAILED", "Failed to retrieve profile", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: profile})
}

func (h *ProfileHandler) UpdateMe(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	var req models.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid profile update payload", nil)
		return
	}
	userID := middleware.GetUserID(c)
	profile, err := h.service.UpdateMe(c.Request.Context(), userID, req)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Profile not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "PROFILE_UPDATE_FAILED", "Failed to update profile", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: profile})
}

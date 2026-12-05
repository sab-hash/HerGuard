package handlers

import (
	"errors"
	"net/http"

	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
	"herconnect/backend/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// SupportHandler manages public support organization endpoints.
type SupportHandler struct {
	service *services.SupportService
}

// NewSupportHandler constructs a SupportHandler.
func NewSupportHandler(service *services.SupportService) *SupportHandler {
	return &SupportHandler{service: service}
}

func (h *SupportHandler) List(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	page, limit, offset := models.ParsePagination(c)
	filter := models.SupportFilter{
		Category:     c.Query("category"),
		City:         c.Query("city"),
		Language:     c.Query("language"),
		VerifiedOnly: c.Query("verified_only") == "true",
		Is247Only:    c.Query("is_24_7") == "true",
		Query:        c.Query("q"),
		Page:         page,
		Limit:        limit,
		Offset:       offset,
	}

	orgs, total, err := h.service.List(c.Request.Context(), filter)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "SUPPORT_LIST_FAILED", "Failed to load support services", nil)
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Data: orgs,
		Meta: &models.Meta{Page: page, Limit: limit, Total: total},
	})
}

func (h *SupportHandler) GetByID(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid organization identifier", nil)
		return
	}

	org, err := h.service.GetByID(c.Request.Context(), id)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Support organization not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "SUPPORT_FETCH_FAILED", "Failed to load support organization", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: org})
}

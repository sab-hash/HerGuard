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

// OpportunityHandler manages public opportunity endpoints.
type OpportunityHandler struct {
	service *services.OpportunityService
}

// NewOpportunityHandler constructs an OpportunityHandler.
func NewOpportunityHandler(service *services.OpportunityService) *OpportunityHandler {
	return &OpportunityHandler{service: service}
}

func (h *OpportunityHandler) List(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	page, limit, offset := models.ParsePagination(c)
	filter := models.OpportunityFilter{
		Type:       c.Query("type"),
		RemoteOnly: c.Query("remote") == "true",
		Query:      c.Query("q"),
		Page:       page,
		Limit:      limit,
		Offset:     offset,
	}

	items, total, err := h.service.List(c.Request.Context(), filter)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "OPPORTUNITY_LIST_FAILED", "Failed to load opportunities", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{
		Data: items,
		Meta: &models.Meta{Page: page, Limit: limit, Total: total},
	})
}

func (h *OpportunityHandler) GetByID(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid opportunity identifier", nil)
		return
	}
	item, err := h.service.GetByID(c.Request.Context(), id)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Opportunity not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "OPPORTUNITY_FETCH_FAILED", "Failed to load opportunity", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: item})
}

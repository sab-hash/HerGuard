package handlers

import (
	"net/http"

	"herconnect/backend/internal/models"
	"herconnect/backend/internal/services"

	"github.com/gin-gonic/gin"
)

// HealthHandler serves the /api/v1/health endpoint.
type HealthHandler struct {
	service *services.HealthService
}

// NewHealthHandler constructs a HealthHandler.
func NewHealthHandler(service *services.HealthService) *HealthHandler {
	return &HealthHandler{service: service}
}

// GetHealth returns API and database readiness status.
func (h *HealthHandler) GetHealth(c *gin.Context) {
	status := h.service.Check(c.Request.Context())
	code := http.StatusOK
	if status.Status != "ok" {
		code = http.StatusServiceUnavailable
	}
	c.JSON(code, models.SuccessResponse{Data: status})
}

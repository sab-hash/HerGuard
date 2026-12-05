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

// CommunityHandler manages community posts, reporting, and emotional resources.
type CommunityHandler struct {
	service *services.CommunityService
}

// NewCommunityHandler constructs a CommunityHandler.
func NewCommunityHandler(service *services.CommunityService) *CommunityHandler {
	return &CommunityHandler{service: service}
}

func (h *CommunityHandler) ListPosts(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	page, limit, offset := models.ParsePagination(c)
	posts, total, err := h.service.ListPosts(c.Request.Context(), c.Query("category"), limit, offset)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "POST_LIST_FAILED", "Failed to load community posts", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{
		Data: posts,
		Meta: &models.Meta{Page: page, Limit: limit, Total: total},
	})
}

func (h *CommunityHandler) CreatePost(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	var req models.CreatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid community post payload", nil)
		return
	}
	userID := middleware.GetUserID(c)
	post, err := h.service.CreatePost(c.Request.Context(), userID, req)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "POST_CREATE_FAILED", "Failed to publish post", nil)
		return
	}
	c.JSON(http.StatusCreated, models.SuccessResponse{Data: post})
}

func (h *CommunityHandler) DeletePost(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid post identifier", nil)
		return
	}
	err := h.service.DeletePost(c.Request.Context(), id, middleware.GetUserID(c), middleware.GetUserRole(c))
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Post not found or not authorized to delete", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "POST_DELETE_FAILED", "Failed to delete post", nil)
		return
	}
	c.Status(http.StatusNoContent)
}

func (h *CommunityHandler) ReportPost(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid post identifier", nil)
		return
	}
	var req models.CreateReportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid report payload", nil)
		return
	}
	err := h.service.ReportPost(c.Request.Context(), id, middleware.GetUserID(c), req)
	switch {
	case errors.Is(err, repositories.ErrNotFound):
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Post not found", nil)
	case errors.Is(err, repositories.ErrConflict):
		models.RespondError(c, http.StatusConflict, "ALREADY_REPORTED", "You have already reported this post", nil)
	case err != nil:
		models.RespondError(c, http.StatusInternalServerError, "REPORT_FAILED", "Failed to submit report", nil)
	default:
		c.JSON(http.StatusCreated, models.SuccessResponse{Data: gin.H{"reported": true}})
	}
}

func (h *CommunityHandler) ListEmotionalResources(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	resources, err := h.service.ListEmotionalResources(c.Request.Context(), c.Query("resource_type"))
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "RESOURCES_FETCH_FAILED", "Failed to load emotional resources", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: resources})
}

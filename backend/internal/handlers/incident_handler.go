package handlers

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"herconnect/backend/internal/middleware"
	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
	"herconnect/backend/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// IncidentHandler manages strictly owner-scoped Safe Documentation endpoints.
type IncidentHandler struct {
	service *services.IncidentService
}

// NewIncidentHandler constructs an IncidentHandler.
func NewIncidentHandler(service *services.IncidentService) *IncidentHandler {
	return &IncidentHandler{service: service}
}

func (h *IncidentHandler) List(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	userID := middleware.GetUserID(c)
	asc := c.Query("order") == "asc"

	records, err := h.service.List(c.Request.Context(), userID, asc)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "INCIDENT_LIST_FAILED", "Failed to retrieve incident records", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: records})
}

func (h *IncidentHandler) Create(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	var req models.CreateIncidentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid incident record payload", nil)
		return
	}
	userID := middleware.GetUserID(c)
	rec, err := h.service.Create(c.Request.Context(), userID, req)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "INCIDENT_CREATE_FAILED", "Failed to save incident record", nil)
		return
	}
	c.JSON(http.StatusCreated, models.SuccessResponse{Data: rec})
}

func (h *IncidentHandler) GetByID(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid incident identifier", nil)
		return
	}
	userID := middleware.GetUserID(c)
	rec, err := h.service.Get(c.Request.Context(), id, userID)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Incident record not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "INCIDENT_FETCH_FAILED", "Failed to load incident record", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: rec})
}

func (h *IncidentHandler) Update(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid incident identifier", nil)
		return
	}
	var req models.UpdateIncidentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		models.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Invalid incident update payload", nil)
		return
	}
	userID := middleware.GetUserID(c)
	rec, err := h.service.Update(c.Request.Context(), id, userID, req)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Incident record not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "INCIDENT_UPDATE_FAILED", "Failed to update incident record", nil)
		return
	}
	c.JSON(http.StatusOK, models.SuccessResponse{Data: rec})
}

func (h *IncidentHandler) Delete(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	id := c.Param("id")
	if _, err := uuid.Parse(id); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid incident identifier", nil)
		return
	}
	userID := middleware.GetUserID(c)
	err := h.service.Delete(c.Request.Context(), id, userID)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Incident record not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "INCIDENT_DELETE_FAILED", "Failed to delete incident record", nil)
		return
	}
	c.Status(http.StatusNoContent)
}

func (h *IncidentHandler) UploadAttachment(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	incidentID := c.Param("id")
	if _, err := uuid.Parse(incidentID); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid incident identifier", nil)
		return
	}

	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, h.service.MaxUploadBytes()+1024*64)
	fileHeader, err := c.FormFile("file")
	if err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_UPLOAD", "Multipart field 'file' is required within size limit", nil)
		return
	}

	file, err := fileHeader.Open()
	if err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_UPLOAD", "Unable to read uploaded file", nil)
		return
	}
	defer file.Close()

	data, err := io.ReadAll(io.LimitReader(file, h.service.MaxUploadBytes()+1))
	if err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_UPLOAD", "Failed to read uploaded file", nil)
		return
	}

	userID := middleware.GetUserID(c)
	att, err := h.service.UploadAttachment(c.Request.Context(), incidentID, userID, fileHeader.Filename, data)
	switch {
	case errors.Is(err, services.ErrFileTooLarge):
		models.RespondError(c, http.StatusRequestEntityTooLarge, "FILE_TOO_LARGE", "Attachment exceeds 10 MB limit", nil)
	case errors.Is(err, services.ErrUnsupportedMediaType):
		models.RespondError(c, http.StatusBadRequest, "UNSUPPORTED_MEDIA_TYPE", "Allowed file types: JPEG, PNG, WEBP, PDF", nil)
	case errors.Is(err, repositories.ErrNotFound):
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Incident record not found", nil)
	case errors.Is(err, services.ErrStorageNotConfigured):
		models.RespondError(c, http.StatusServiceUnavailable, "STORAGE_NOT_CONFIGURED", "Private attachment storage is not configured", nil)
	case err != nil:
		models.RespondError(c, http.StatusInternalServerError, "UPLOAD_FAILED", "Failed to upload attachment", nil)
	default:
		c.JSON(http.StatusCreated, models.SuccessResponse{Data: att})
	}
}

func (h *IncidentHandler) DownloadAttachment(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	incidentID := c.Param("id")
	attachmentID := c.Param("attachmentId")
	if _, err := uuid.Parse(incidentID); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid incident identifier", nil)
		return
	}
	if _, err := uuid.Parse(attachmentID); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid attachment identifier", nil)
		return
	}

	userID := middleware.GetUserID(c)
	res, err := h.service.GetSignedDownload(c.Request.Context(), incidentID, attachmentID, userID)
	switch {
	case errors.Is(err, repositories.ErrNotFound):
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Attachment not found", nil)
	case errors.Is(err, services.ErrStorageNotConfigured):
		models.RespondError(c, http.StatusServiceUnavailable, "STORAGE_NOT_CONFIGURED", "Private attachment storage is not configured", nil)
	case err != nil:
		models.RespondError(c, http.StatusInternalServerError, "DOWNLOAD_FAILED", "Failed to generate attachment link", nil)
	default:
		c.JSON(http.StatusOK, models.SuccessResponse{Data: res})
	}
}

func (h *IncidentHandler) DeleteAttachment(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	incidentID := c.Param("id")
	attachmentID := c.Param("attachmentId")
	if _, err := uuid.Parse(incidentID); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid incident identifier", nil)
		return
	}
	if _, err := uuid.Parse(attachmentID); err != nil {
		models.RespondError(c, http.StatusBadRequest, "INVALID_ID", "Invalid attachment identifier", nil)
		return
	}

	userID := middleware.GetUserID(c)
	err := h.service.DeleteAttachment(c.Request.Context(), incidentID, attachmentID, userID)
	if errors.Is(err, repositories.ErrNotFound) {
		models.RespondError(c, http.StatusNotFound, "NOT_FOUND", "Attachment not found", nil)
		return
	}
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "DELETE_FAILED", "Failed to delete attachment", nil)
		return
	}
	c.Status(http.StatusNoContent)
}

func (h *IncidentHandler) Export(c *gin.Context) {
	if !models.RequireDBOr503(c, h.service.Ready()) {
		return
	}
	userID := middleware.GetUserID(c)
	exportData, err := h.service.BuildExport(c.Request.Context(), userID)
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "EXPORT_FAILED", "Failed to export incident summary", nil)
		return
	}

	if c.Query("format") == "text" {
		c.Header("Content-Disposition", `attachment; filename="herconnect-personal-summary.txt"`)
		c.Data(http.StatusOK, "text/plain; charset=utf-8", []byte(services.FormatExportText(exportData)))
		return
	}

	payload, err := json.MarshalIndent(models.SuccessResponse{Data: exportData}, "", "  ")
	if err != nil {
		models.RespondError(c, http.StatusInternalServerError, "EXPORT_FAILED", "Failed to encode export", nil)
		return
	}
	c.Header("Content-Disposition", `attachment; filename="herconnect-personal-summary.json"`)
	c.Data(http.StatusOK, "application/json; charset=utf-8", payload)
}

package models

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

// Meta holds pagination metadata for list responses.
type Meta struct {
	Page  int `json:"page"`
	Limit int `json:"limit"`
	Total int `json:"total"`
}

// SuccessResponse wraps standard API payloads.
type SuccessResponse struct {
	Data any   `json:"data"`
	Meta *Meta `json:"meta,omitempty"`
}

// ErrorDetail defines the structured API error payload.
type ErrorDetail struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Details any    `json:"details,omitempty"`
}

// ErrorResponse wraps standard API error payloads.
type ErrorResponse struct {
	Error ErrorDetail `json:"error"`
}

// RespondError writes a consistent JSON error response without leaking internal stack details.
func RespondError(c *gin.Context, status int, code, message string, details any) {
	c.AbortWithStatusJSON(status, ErrorResponse{
		Error: ErrorDetail{
			Code:    code,
			Message: message,
			Details: details,
		},
	})
}

// ParsePagination extracts bounded page and limit query parameters.
func ParsePagination(c *gin.Context) (page int, limit int, offset int) {
	page = 1
	limit = 20

	if p, err := strconv.Atoi(c.Query("page")); err == nil && p > 0 {
		page = p
	}
	if l, err := strconv.Atoi(c.Query("limit")); err == nil && l > 0 {
		if l > 100 {
			l = 100
		}
		limit = l
	}
	offset = (page - 1) * limit
	return page, limit, offset
}

// RequireDBOr503 ensures endpoints requiring PostgreSQL fail gracefully if DATABASE_URL is unset.
func RequireDBOr503(c *gin.Context, ready bool) bool {
	if !ready {
		RespondError(c, http.StatusServiceUnavailable, "DB_NOT_CONFIGURED", "Database connection is not configured", nil)
		return false
	}
	return true
}

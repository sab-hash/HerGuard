package middleware

import (
	"net/http"

	"herconnect/backend/internal/models"

	"github.com/gin-gonic/gin"
)

// RequireRole enforces backend role-based access control for admin/moderator routes.
func RequireRole(allowedRoles ...string) gin.HandlerFunc {
	allowed := make(map[string]bool, len(allowedRoles))
	for _, r := range allowedRoles {
		allowed[r] = true
	}

	return func(c *gin.Context) {
		role := GetUserRole(c)
		if !allowed[role] {
			models.RespondError(c, http.StatusForbidden, "FORBIDDEN", "Insufficient permissions for this resource", nil)
			return
		}
		c.Next()
	}
}

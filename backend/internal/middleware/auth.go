package middleware

import (
	"context"
	"fmt"
	"net/http"
	"strings"

	"herconnect/backend/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

const (
	ContextUserIDKey   = "auth_user_id"
	ContextUserRoleKey = "auth_user_role"
)

// RoleLookup resolves a user's application role from persistent storage.
type RoleLookup interface {
	GetOrCreateRole(ctx context.Context, userID string) (string, error)
}

// RequireAuth validates a Supabase JWT access token (HS256) and attaches user_id and role to context.
func RequireAuth(jwtSecret string, roleLookup RoleLookup) gin.HandlerFunc {
	return func(c *gin.Context) {
		if strings.TrimSpace(jwtSecret) == "" {
			models.RespondError(c, http.StatusServiceUnavailable, "AUTH_NOT_CONFIGURED", "Authentication secret is not configured", nil)
			return
		}

		authHeader := c.GetHeader("Authorization")
		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
			models.RespondError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Missing or invalid Authorization header", nil)
			return
		}

		tokenStr := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
		if tokenStr == "" {
			models.RespondError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Empty bearer token", nil)
			return
		}

		token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (any, error) {
			if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fmt.Errorf("unexpected signing method: %v", t.Header["alg"])
			}
			return []byte(jwtSecret), nil
		}, jwt.WithValidMethods([]string{"HS256"}))
		if err != nil || !token.Valid {
			models.RespondError(c, http.StatusUnauthorized, "INVALID_TOKEN", "Invalid or expired authentication token", nil)
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			models.RespondError(c, http.StatusUnauthorized, "INVALID_TOKEN", "Malformed token claims", nil)
			return
		}

		sub, err := claims.GetSubject()
		if err != nil || strings.TrimSpace(sub) == "" {
			models.RespondError(c, http.StatusUnauthorized, "INVALID_TOKEN", "Token subject is missing", nil)
			return
		}
		if _, err := uuid.Parse(sub); err != nil {
			models.RespondError(c, http.StatusUnauthorized, "INVALID_TOKEN", "Token subject must be a valid UUID", nil)
			return
		}

		role := "member"
		if roleLookup != nil {
			resolvedRole, err := roleLookup.GetOrCreateRole(c.Request.Context(), sub)
			if err != nil {
				models.RespondError(c, http.StatusInternalServerError, "PROFILE_LOOKUP_FAILED", "Failed to verify user profile", nil)
				return
			}
			role = resolvedRole
		}

		c.Set(ContextUserIDKey, sub)
		c.Set(ContextUserRoleKey, role)
		c.Next()
	}
}

// GetUserID returns the authenticated caller UUID from Gin context.
func GetUserID(c *gin.Context) string {
	val, _ := c.Get(ContextUserIDKey)
	userID, _ := val.(string)
	return userID
}

// GetUserRole returns the authenticated caller role from Gin context.
func GetUserRole(c *gin.Context) string {
	val, _ := c.Get(ContextUserRoleKey)
	role, _ := val.(string)
	return role
}

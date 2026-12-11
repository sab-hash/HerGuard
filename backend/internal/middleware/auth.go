package middleware

import (
	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"sync"
	"time"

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

type jwkKey struct {
	Kid string `json:"kid"`
	Kty string `json:"kty"`
	Alg string `json:"alg"`
	Crv string `json:"crv"`
	X   string `json:"x"`
	Y   string `json:"y"`
	N   string `json:"n"`
	E   string `json:"e"`
}

type jwksCache struct {
	jwksURL     string
	httpClient  *http.Client
	mu          sync.RWMutex
	keys        map[string]any
	lastFetched time.Time
}

func newJWKSCache(supabaseOrJWKSURL string) *jwksCache {
	trimmed := strings.TrimSpace(strings.TrimRight(supabaseOrJWKSURL, "/"))
	if trimmed == "" {
		return nil
	}
	jwksURL := trimmed
	if !strings.HasSuffix(jwksURL, "jwks.json") {
		jwksURL += "/auth/v1/.well-known/jwks.json"
	}
	return &jwksCache{
		jwksURL:    jwksURL,
		httpClient: &http.Client{Timeout: 8 * time.Second},
		keys:       make(map[string]any),
	}
}

func (c *jwksCache) getKey(ctx context.Context, kid string) (any, error) {
	c.mu.RLock()
	key, ok := c.keys[kid]
	fresh := time.Since(c.lastFetched) < 10*time.Minute
	shouldThrottle := time.Since(c.lastFetched) < 10*time.Second
	c.mu.RUnlock()

	if ok && fresh {
		return key, nil
	}
	if !ok && shouldThrottle && len(c.keys) > 0 {
		return nil, fmt.Errorf("unknown key id %q", kid)
	}

	if err := c.refresh(ctx); err != nil {
		if ok {
			return key, nil
		}
		return nil, err
	}

	c.mu.RLock()
	defer c.mu.RUnlock()
	if kid == "" && len(c.keys) == 1 {
		for _, onlyKey := range c.keys {
			return onlyKey, nil
		}
	}
	refreshedKey, found := c.keys[kid]
	if !found {
		return nil, fmt.Errorf("key id %q not found in JWKS", kid)
	}
	return refreshedKey, nil
}

func (c *jwksCache) refresh(ctx context.Context) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.jwksURL, nil)
	if err != nil {
		return err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("fetch JWKS: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("JWKS endpoint returned status %d", resp.StatusCode)
	}

	var payload struct {
		Keys []jwkKey `json:"keys"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		return fmt.Errorf("decode JWKS: %w", err)
	}

	parsed := make(map[string]any, len(payload.Keys))
	for _, k := range payload.Keys {
		pub, err := parseJWK(k)
		if err == nil && k.Kid != "" {
			parsed[k.Kid] = pub
		}
	}

	c.mu.Lock()
	c.keys = parsed
	c.lastFetched = time.Now()
	c.mu.Unlock()
	return nil
}

func parseJWK(k jwkKey) (any, error) {
	switch k.Kty {
	case "EC":
		return parseECJWK(k)
	case "RSA":
		return parseRSAJWK(k)
	default:
		return nil, fmt.Errorf("unsupported JWK type: %s", k.Kty)
	}
}

func parseECJWK(k jwkKey) (*ecdsa.PublicKey, error) {
	if k.Crv != "P-256" {
		return nil, fmt.Errorf("unsupported EC curve: %s", k.Crv)
	}
	xb, err := base64.RawURLEncoding.DecodeString(k.X)
	if err != nil {
		return nil, err
	}
	yb, err := base64.RawURLEncoding.DecodeString(k.Y)
	if err != nil {
		return nil, err
	}
	return &ecdsa.PublicKey{
		Curve: elliptic.P256(),
		X:     new(big.Int).SetBytes(xb),
		Y:     new(big.Int).SetBytes(yb),
	}, nil
}

func parseRSAJWK(k jwkKey) (*rsa.PublicKey, error) {
	nb, err := base64.RawURLEncoding.DecodeString(k.N)
	if err != nil {
		return nil, err
	}
	eb, err := base64.RawURLEncoding.DecodeString(k.E)
	if err != nil {
		return nil, err
	}
	e := 0
	for _, b := range eb {
		e = e<<8 + int(b)
	}
	if e == 0 {
		return nil, fmt.Errorf("invalid RSA exponent")
	}
	return &rsa.PublicKey{
		N: new(big.Int).SetBytes(nb),
		E: e,
	}, nil
}

// RequireAuth validates a Supabase JWT access token (ES256/RS256 via JWKS or HS256 via jwtSecret)
// and attaches user_id and role to context.
func RequireAuth(jwtSecret string, roleLookup RoleLookup, supabaseURL ...string) gin.HandlerFunc {
	var jwks *jwksCache
	if len(supabaseURL) > 0 {
		jwks = newJWKSCache(supabaseURL[0])
	}

	validMethods := make([]string, 0, 3)
	if strings.TrimSpace(jwtSecret) != "" {
		validMethods = append(validMethods, "HS256")
	}
	if jwks != nil {
		validMethods = append(validMethods, "ES256", "RS256")
	}

	return func(c *gin.Context) {
		if len(validMethods) == 0 {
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
			switch t.Method.(type) {
			case *jwt.SigningMethodHMAC:
				if strings.TrimSpace(jwtSecret) == "" {
					return nil, fmt.Errorf("HS256 secret is not configured")
				}
				return []byte(jwtSecret), nil
			case *jwt.SigningMethodECDSA, *jwt.SigningMethodRSA:
				if jwks == nil {
					return nil, fmt.Errorf("JWKS is not configured for %v", t.Header["alg"])
				}
				kid, _ := t.Header["kid"].(string)
				return jwks.getKey(c.Request.Context(), kid)
			default:
				return nil, fmt.Errorf("unexpected signing method: %v", t.Header["alg"])
			}
		}, jwt.WithValidMethods(validMethods))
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

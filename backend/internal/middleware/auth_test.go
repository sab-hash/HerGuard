package middleware_test

import (
	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"herconnect/backend/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

type stubRoleLookup struct {
	role string
}

func (s stubRoleLookup) GetOrCreateRole(_ context.Context, _ string) (string, error) {
	return s.role, nil
}

func makeJWT(t *testing.T, secret, sub string) string {
	t.Helper()
	tok := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": sub,
		"exp": time.Now().Add(time.Hour).Unix(),
	})
	signed, err := tok.SignedString([]byte(secret))
	if err != nil {
		t.Fatalf("sign jwt: %v", err)
	}
	return signed
}

func TestAuthAndRBACMiddleware(t *testing.T) {
	gin.SetMode(gin.TestMode)
	const secret = "test-jwt-secret"
	const validUUID = "11111111-1111-1111-1111-111111111111"

	t.Run("rejects missing header", func(t *testing.T) {
		r := gin.New()
		r.GET("/protected", middleware.RequireAuth(secret, stubRoleLookup{role: "member"}), func(c *gin.Context) {
			c.Status(http.StatusOK)
		})
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/protected", nil))
		if rec.Code != http.StatusUnauthorized {
			t.Fatalf("expected 401, got %d", rec.Code)
		}
	})

	t.Run("member denied admin route", func(t *testing.T) {
		r := gin.New()
		r.GET("/admin",
			middleware.RequireAuth(secret, stubRoleLookup{role: "member"}),
			middleware.RequireRole("admin", "moderator"),
			func(c *gin.Context) { c.Status(http.StatusOK) },
		)
		req := httptest.NewRequest(http.MethodGet, "/admin", nil)
		req.Header.Set("Authorization", "Bearer "+makeJWT(t, secret, validUUID))
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, req)
		if rec.Code != http.StatusForbidden {
			t.Fatalf("expected 403, got %d", rec.Code)
		}
	})

	t.Run("admin allowed admin route", func(t *testing.T) {
		r := gin.New()
		r.GET("/admin",
			middleware.RequireAuth(secret, stubRoleLookup{role: "admin"}),
			middleware.RequireRole("admin", "moderator"),
			func(c *gin.Context) { c.Status(http.StatusOK) },
		)
		req := httptest.NewRequest(http.MethodGet, "/admin", nil)
		req.Header.Set("Authorization", "Bearer "+makeJWT(t, secret, validUUID))
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", rec.Code)
		}
	})

	t.Run("accepts ES256 token via JWKS", func(t *testing.T) {
		privKey, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
		if err != nil {
			t.Fatalf("generate ecdsa key: %v", err)
		}

		const kid = "test-ec-kid"
		jwksSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.URL.Path != "/auth/v1/.well-known/jwks.json" {
				http.NotFound(w, r)
				return
			}
			_ = json.NewEncoder(w).Encode(map[string]any{
				"keys": []map[string]any{
					{
						"kid": kid,
						"kty": "EC",
						"alg": "ES256",
						"crv": "P-256",
						"x":   base64.RawURLEncoding.EncodeToString(privKey.PublicKey.X.Bytes()),
						"y":   base64.RawURLEncoding.EncodeToString(privKey.PublicKey.Y.Bytes()),
					},
				},
			})
		}))
		defer jwksSrv.Close()

		tok := jwt.NewWithClaims(jwt.SigningMethodES256, jwt.MapClaims{
			"sub": validUUID,
			"exp": time.Now().Add(time.Hour).Unix(),
		})
		tok.Header["kid"] = kid
		signed, err := tok.SignedString(privKey)
		if err != nil {
			t.Fatalf("sign es256 jwt: %v", err)
		}

		r := gin.New()
		r.GET("/me", middleware.RequireAuth("", stubRoleLookup{role: "member"}, jwksSrv.URL), func(c *gin.Context) {
			c.Status(http.StatusOK)
		})
		req := httptest.NewRequest(http.MethodGet, "/me", nil)
		req.Header.Set("Authorization", "Bearer "+signed)
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("expected 200 for ES256 JWKS token, got %d (%s)", rec.Code, rec.Body.String())
		}
	})
}

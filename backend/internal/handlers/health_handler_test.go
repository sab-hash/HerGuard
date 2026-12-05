package handlers_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"herconnect/backend/internal/config"
	"herconnect/backend/internal/handlers"
	"herconnect/backend/internal/repositories"
	"herconnect/backend/internal/routes"
	"herconnect/backend/internal/services"

	"github.com/gin-gonic/gin"
)

func TestHealthEndpointWithoutDatabase(t *testing.T) {
	gin.SetMode(gin.TestMode)

	healthRepo := repositories.NewHealthRepository(nil)
	healthSvc := services.NewHealthService(healthRepo)

	engine := gin.New()
	routes.Register(engine, routes.Dependencies{
		Config:             config.Config{AllowedOrigins: []string{"http://localhost:3000"}},
		HealthHandler:      handlers.NewHealthHandler(healthSvc),
		ProfileHandler:     handlers.NewProfileHandler(services.NewProfileService(repositories.NewProfileRepository(nil))),
		SupportHandler:     handlers.NewSupportHandler(services.NewSupportService(repositories.NewSupportRepository(nil))),
		IncidentHandler:    handlers.NewIncidentHandler(services.NewIncidentService(repositories.NewIncidentRepository(nil), nil, 10*1024*1024)),
		CommunityHandler:   handlers.NewCommunityHandler(services.NewCommunityService(repositories.NewCommunityRepository(nil), repositories.NewProfileRepository(nil))),
		OpportunityHandler: handlers.NewOpportunityHandler(services.NewOpportunityService(repositories.NewOpportunityRepository(nil))),
		AdminHandler:       handlers.NewAdminHandler(nil, nil, nil),
	})

	req := httptest.NewRequest(http.MethodGet, "/api/v1/health", nil)
	rec := httptest.NewRecorder()
	engine.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}

	var body struct {
		Data services.HealthStatus `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("failed to parse health JSON: %v", err)
	}
	if body.Data.Service != "herconnect-api" || body.Data.Database != "not_configured" {
		t.Fatalf("unexpected health payload: %+v", body.Data)
	}
}

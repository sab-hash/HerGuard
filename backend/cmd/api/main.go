package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"herconnect/backend/internal/config"
	"herconnect/backend/internal/handlers"
	"herconnect/backend/internal/repositories"
	"herconnect/backend/internal/routes"
	"herconnect/backend/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

func main() {
	cfg := config.Load()

	if cfg.AppEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	var pool *pgxpool.Pool
	if cfg.DatabaseURL != "" {
		poolCfg, err := pgxpool.ParseConfig(cfg.DatabaseURL)
		if err != nil {
			log.Printf("warning: invalid DATABASE_URL: %v", err)
		} else {
			poolCfg.MinConns = 1
			poolCfg.HealthCheckPeriod = 30 * time.Second
			poolCfg.ConnConfig.ConnectTimeout = 10 * time.Second

			ctx, cancel := context.WithTimeout(context.Background(), 12*time.Second)
			p, err := pgxpool.NewWithConfig(ctx, poolCfg)
			if err != nil {
				cancel()
				log.Printf("warning: failed to initialize database pool: %v", err)
			} else {
				if pingErr := p.Ping(ctx); pingErr != nil {
					log.Printf("warning: initial database ping failed (will retry on requests): %v", pingErr)
				}
				cancel()
				pool = p
				defer pool.Close()
			}
		}
	} else {
		log.Println("info: DATABASE_URL not set; starting in health-only mode")
	}

	// Repositories
	healthRepo := repositories.NewHealthRepository(pool)
	profileRepo := repositories.NewProfileRepository(pool)
	supportRepo := repositories.NewSupportRepository(pool)
	incidentRepo := repositories.NewIncidentRepository(pool)
	communityRepo := repositories.NewCommunityRepository(pool)
	opportunityRepo := repositories.NewOpportunityRepository(pool)

	// Services
	storageClient := services.NewSupabaseStorageService(
		cfg.SupabaseURL,
		cfg.SupabaseServiceRoleKey,
		cfg.SupabaseStorageBucket,
	)
	healthService := services.NewHealthService(healthRepo)
	profileService := services.NewProfileService(profileRepo)
	supportService := services.NewSupportService(supportRepo)
	incidentService := services.NewIncidentService(incidentRepo, storageClient, cfg.MaxUploadBytes)
	communityService := services.NewCommunityService(communityRepo, profileRepo)
	opportunityService := services.NewOpportunityService(opportunityRepo)

	// Handlers
	deps := routes.Dependencies{
		Config:             cfg,
		RoleLookup:         profileRepo,
		HealthHandler:      handlers.NewHealthHandler(healthService),
		ProfileHandler:     handlers.NewProfileHandler(profileService),
		SupportHandler:     handlers.NewSupportHandler(supportService),
		IncidentHandler:    handlers.NewIncidentHandler(incidentService),
		CommunityHandler:   handlers.NewCommunityHandler(communityService),
		OpportunityHandler: handlers.NewOpportunityHandler(opportunityService),
		AdminHandler:       handlers.NewAdminHandler(supportService, communityService, opportunityService),
	}

	engine := gin.New()
	routes.Register(engine, deps)

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           engine,
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("HerConnect API listening on :%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("graceful shutdown error: %v", err)
	}
}

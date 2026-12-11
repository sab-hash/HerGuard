package routes

import (
	"herconnect/backend/internal/config"
	"herconnect/backend/internal/handlers"
	"herconnect/backend/internal/middleware"

	"github.com/gin-gonic/gin"
)

// Dependencies groups route handlers and auth lookups required to wire /api/v1.
type Dependencies struct {
	Config             config.Config
	RoleLookup         middleware.RoleLookup
	HealthHandler      *handlers.HealthHandler
	ProfileHandler     *handlers.ProfileHandler
	SupportHandler     *handlers.SupportHandler
	IncidentHandler    *handlers.IncidentHandler
	CommunityHandler   *handlers.CommunityHandler
	OpportunityHandler *handlers.OpportunityHandler
	AdminHandler       *handlers.AdminHandler
}

// Register mounts middleware and all /api/v1 endpoints on the Gin engine.
func Register(engine *gin.Engine, deps Dependencies) {
	engine.Use(gin.Recovery())
	engine.Use(middleware.SafeLogger())
	engine.Use(middleware.CORS(deps.Config.AllowedOrigins))

	v1 := engine.Group("/api/v1")
	{
		// Public endpoints
		v1.GET("/health", deps.HealthHandler.GetHealth)
		v1.GET("/support-services", deps.SupportHandler.List)
		v1.GET("/support-services/:id", deps.SupportHandler.GetByID)
		v1.GET("/community/posts", deps.CommunityHandler.ListPosts)
		v1.GET("/emotional-resources", deps.CommunityHandler.ListEmotionalResources)
		v1.GET("/opportunities", deps.OpportunityHandler.List)
		v1.GET("/opportunities/:id", deps.OpportunityHandler.GetByID)

		// Authenticated endpoints
		authed := v1.Group("")
		authed.Use(middleware.RequireAuth(deps.Config.SupabaseJWTSecret, deps.RoleLookup, deps.Config.SupabaseURL))
		{
			authed.GET("/me", deps.ProfileHandler.GetMe)
			authed.PATCH("/me", deps.ProfileHandler.UpdateMe)

			// Strictly owner-only Safe Documentation
			authed.GET("/incidents", deps.IncidentHandler.List)
			authed.POST("/incidents", deps.IncidentHandler.Create)
			authed.GET("/incidents/export", deps.IncidentHandler.Export)
			authed.GET("/incidents/:id", deps.IncidentHandler.GetByID)
			authed.PATCH("/incidents/:id", deps.IncidentHandler.Update)
			authed.DELETE("/incidents/:id", deps.IncidentHandler.Delete)
			authed.POST("/incidents/:id/attachments", deps.IncidentHandler.UploadAttachment)
			authed.GET("/incidents/:id/attachments/:attachmentId/download", deps.IncidentHandler.DownloadAttachment)
			authed.DELETE("/incidents/:id/attachments/:attachmentId", deps.IncidentHandler.DeleteAttachment)

			// Community actions
			authed.POST("/community/posts", deps.CommunityHandler.CreatePost)
			authed.DELETE("/community/posts/:id", deps.CommunityHandler.DeletePost)
			authed.POST("/community/posts/:id/report", deps.CommunityHandler.ReportPost)

			// Admin & Moderator routes (strictly no access to /incidents)
			admin := authed.Group("/admin")
			admin.Use(middleware.RequireRole("admin", "moderator"))
			{
				admin.POST("/support-services", deps.AdminHandler.CreateSupportOrg)
				admin.PATCH("/support-services/:id/verification", deps.AdminHandler.UpdateVerification)
				admin.GET("/reports", deps.AdminHandler.ListReports)
				admin.PATCH("/reports/:id", deps.AdminHandler.ResolveReport)
				admin.POST("/opportunities", deps.AdminHandler.CreateOpportunity)
				admin.PATCH("/opportunities/:id", deps.AdminHandler.UpdateOpportunity)
				admin.POST("/emotional-resources", deps.AdminHandler.CreateEmotionalResource)
			}
		}
	}
}

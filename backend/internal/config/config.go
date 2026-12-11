package config

import (
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

// Config holds runtime configuration loaded from environment variables.
// Secrets such as DatabaseURL and SupabaseServiceRoleKey must never be exposed to clients or logs.
type Config struct {
	Port                   string
	AppEnv                 string
	DatabaseURL            string
	SupabaseURL            string
	SupabaseJWTSecret      string
	SupabaseServiceRoleKey string
	SupabaseStorageBucket  string
	AllowedOrigins         []string
	MaxUploadBytes         int64
}

// Load reads .env if present (ignoring missing file in production) and populates Config defaults.
func Load() Config {
	for _, envPath := range []string{".env", filepath.Join("backend", ".env")} {
		if info, err := os.Stat(envPath); err == nil && !info.IsDir() {
			_ = godotenv.Load(envPath)
			break
		}
	}

	port := getEnv("PORT", "8080")
	appEnv := getEnv("APP_ENV", "development")
	originsRaw := getEnv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:3001")
	maxUpload := getEnvInt64("MAX_UPLOAD_BYTES", 10*1024*1024)

	var origins []string
	for _, o := range strings.Split(originsRaw, ",") {
		trimmed := strings.TrimSpace(o)
		if trimmed != "" {
			origins = append(origins, trimmed)
		}
	}

	return Config{
		Port:                   port,
		AppEnv:                 appEnv,
		DatabaseURL:            strings.TrimSpace(os.Getenv("DATABASE_URL")),
		SupabaseURL:            strings.TrimSpace(os.Getenv("SUPABASE_URL")),
		SupabaseJWTSecret:      strings.TrimSpace(os.Getenv("SUPABASE_JWT_SECRET")),
		SupabaseServiceRoleKey: strings.TrimSpace(os.Getenv("SUPABASE_SERVICE_ROLE_KEY")),
		SupabaseStorageBucket:  getEnv("SUPABASE_STORAGE_BUCKET", "incident-attachments"),
		AllowedOrigins:         origins,
		MaxUploadBytes:         maxUpload,
	}
}

func getEnv(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}

func getEnvInt64(key string, fallback int64) int64 {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		if parsed, err := strconv.ParseInt(v, 10, 64); err == nil && parsed > 0 {
			return parsed
		}
	}
	return fallback
}

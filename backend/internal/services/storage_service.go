package services

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

var ErrStorageNotConfigured = errors.New("private object storage is not configured")

var sanitizeNamePattern = regexp.MustCompile(`[^a-zA-Z0-9._-]+`)

// StorageClient abstracts private attachment upload, short-lived signed URL generation, and deletion.
type StorageClient interface {
	Upload(ctx context.Context, objectPath, mimeType string, data []byte) error
	CreateSignedDownloadURL(ctx context.Context, objectPath string, expiresInSeconds int) (string, error)
	Delete(ctx context.Context, objectPath string) error
}

// SupabaseStorageService communicates with Supabase's private Storage bucket from the backend only.
type SupabaseStorageService struct {
	supabaseURL    string
	serviceRoleKey string
	bucket         string
	httpClient     *http.Client
}

// NewSupabaseStorageService constructs a SupabaseStorageService.
func NewSupabaseStorageService(supabaseURL, serviceRoleKey, bucket string) *SupabaseStorageService {
	return &SupabaseStorageService{
		supabaseURL:    strings.TrimRight(supabaseURL, "/"),
		serviceRoleKey: serviceRoleKey,
		bucket:         bucket,
		httpClient:     &http.Client{Timeout: 15 * time.Second},
	}
}

func (s *SupabaseStorageService) configured() bool {
	return s.supabaseURL != "" && s.serviceRoleKey != "" && s.bucket != ""
}

// SanitizeFileName removes path separators and unsafe characters from user-supplied filenames.
func SanitizeFileName(name string) string {
	base := filepath.Base(strings.TrimSpace(name))
	cleaned := sanitizeNamePattern.ReplaceAllString(base, "_")
	if cleaned == "" || cleaned == "." || cleaned == ".." {
		return "attachment"
	}
	return cleaned
}

func (s *SupabaseStorageService) Upload(ctx context.Context, objectPath, mimeType string, data []byte) error {
	if !s.configured() {
		return ErrStorageNotConfigured
	}
	endpoint := fmt.Sprintf("%s/storage/v1/object/%s/%s", s.supabaseURL, s.bucket, objectPath)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, bytes.NewReader(data))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+s.serviceRoleKey)
	req.Header.Set("apikey", s.serviceRoleKey)
	req.Header.Set("Content-Type", mimeType)
	req.Header.Set("x-upsert", "false")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("storage upload request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(io.LimitReader(resp.Body, 512))
		return fmt.Errorf("storage upload failed (%d): %s", resp.StatusCode, string(body))
	}
	return nil
}

func (s *SupabaseStorageService) CreateSignedDownloadURL(ctx context.Context, objectPath string, expiresInSeconds int) (string, error) {
	if !s.configured() {
		return "", ErrStorageNotConfigured
	}
	endpoint := fmt.Sprintf("%s/storage/v1/object/sign/%s/%s", s.supabaseURL, s.bucket, objectPath)
	payload, _ := json.Marshal(map[string]int{"expiresIn": expiresInSeconds})

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, bytes.NewReader(payload))
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "Bearer "+s.serviceRoleKey)
	req.Header.Set("apikey", s.serviceRoleKey)
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("storage sign request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("storage sign failed with status %d", resp.StatusCode)
	}

	var out struct {
		SignedURL string `json:"signedURL"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return "", fmt.Errorf("decode signed URL response: %w", err)
	}
	if strings.HasPrefix(out.SignedURL, "http") {
		return out.SignedURL, nil
	}
	return s.supabaseURL + "/storage/v1" + out.SignedURL, nil
}

func (s *SupabaseStorageService) Delete(ctx context.Context, objectPath string) error {
	if !s.configured() {
		return nil
	}
	endpoint := fmt.Sprintf("%s/storage/v1/object/%s/%s", s.supabaseURL, s.bucket, objectPath)
	req, err := http.NewRequestWithContext(ctx, http.MethodDelete, endpoint, nil)
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+s.serviceRoleKey)
	req.Header.Set("apikey", s.serviceRoleKey)

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	return nil
}

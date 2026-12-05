package services

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"herconnect/backend/internal/models"

	"github.com/google/uuid"
)

var (
	ErrUnsupportedMediaType = errors.New("unsupported attachment file type")
	ErrFileTooLarge         = errors.New("attachment exceeds maximum allowed size")
)

var allowedAttachmentMIMEs = map[string]bool{
	"image/jpeg":      true,
	"image/png":       true,
	"image/webp":      true,
	"application/pdf": true,
}

// IncidentRepositoryInterface defines storage operations required by IncidentService.
type IncidentRepositoryInterface interface {
	Ready() bool
	ListByUser(ctx context.Context, userID string, asc bool) ([]models.IncidentRecord, error)
	GetByIDAndUser(ctx context.Context, incidentID, userID string) (models.IncidentRecord, error)
	Create(ctx context.Context, userID string, req models.CreateIncidentRequest) (models.IncidentRecord, error)
	UpdateByIDAndUser(ctx context.Context, incidentID, userID string, req models.UpdateIncidentRequest) (models.IncidentRecord, error)
	DeleteByIDAndUser(ctx context.Context, incidentID, userID string) ([]string, error)
	AddAttachment(ctx context.Context, att models.IncidentAttachment) (models.IncidentAttachment, error)
	GetAttachmentByIDAndUser(ctx context.Context, incidentID, attachmentID, userID string) (models.IncidentAttachment, error)
	DeleteAttachmentByIDAndUser(ctx context.Context, incidentID, attachmentID, userID string) (string, error)
}

// IncidentService enforces strict owner-only access to private incident records and attachments.
type IncidentService struct {
	repo           IncidentRepositoryInterface
	storage        StorageClient
	maxUploadBytes int64
}

// NewIncidentService constructs an IncidentService.
func NewIncidentService(repo IncidentRepositoryInterface, storage StorageClient, maxUploadBytes int64) *IncidentService {
	if maxUploadBytes <= 0 {
		maxUploadBytes = 10 * 1024 * 1024
	}
	return &IncidentService{
		repo:           repo,
		storage:        storage,
		maxUploadBytes: maxUploadBytes,
	}
}

func (s *IncidentService) Ready() bool {
	return s.repo.Ready()
}

func (s *IncidentService) MaxUploadBytes() int64 {
	return s.maxUploadBytes
}

func (s *IncidentService) List(ctx context.Context, userID string, asc bool) ([]models.IncidentRecord, error) {
	return s.repo.ListByUser(ctx, userID, asc)
}

func (s *IncidentService) Get(ctx context.Context, incidentID, userID string) (models.IncidentRecord, error) {
	return s.repo.GetByIDAndUser(ctx, incidentID, userID)
}

func (s *IncidentService) Create(ctx context.Context, userID string, req models.CreateIncidentRequest) (models.IncidentRecord, error) {
	return s.repo.Create(ctx, userID, req)
}

func (s *IncidentService) Update(ctx context.Context, incidentID, userID string, req models.UpdateIncidentRequest) (models.IncidentRecord, error) {
	return s.repo.UpdateByIDAndUser(ctx, incidentID, userID, req)
}

func (s *IncidentService) Delete(ctx context.Context, incidentID, userID string) error {
	paths, err := s.repo.DeleteByIDAndUser(ctx, incidentID, userID)
	if err != nil {
		return err
	}
	if s.storage != nil {
		for _, p := range paths {
			_ = s.storage.Delete(ctx, p)
		}
	}
	return nil
}

func (s *IncidentService) UploadAttachment(ctx context.Context, incidentID, userID, rawName string, data []byte) (models.IncidentAttachment, error) {
	if int64(len(data)) == 0 || int64(len(data)) > s.maxUploadBytes {
		return models.IncidentAttachment{}, ErrFileTooLarge
	}

	detectedMIME := http.DetectContentType(data)
	if !allowedAttachmentMIMEs[detectedMIME] {
		return models.IncidentAttachment{}, ErrUnsupportedMediaType
	}

	// Verify ownership before uploading to private bucket
	if _, err := s.repo.GetByIDAndUser(ctx, incidentID, userID); err != nil {
		return models.IncidentAttachment{}, err
	}

	safeName := SanitizeFileName(rawName)
	storagePath := fmt.Sprintf("%s/%s/%s-%s", userID, incidentID, uuid.NewString(), safeName)

	if err := s.storage.Upload(ctx, storagePath, detectedMIME, data); err != nil {
		return models.IncidentAttachment{}, err
	}

	saved, err := s.repo.AddAttachment(ctx, models.IncidentAttachment{
		IncidentID:    incidentID,
		UserID:        userID,
		FileName:      safeName,
		StoragePath:   storagePath,
		MimeType:      detectedMIME,
		FileSizeBytes: int64(len(data)),
	})
	if err != nil {
		_ = s.storage.Delete(ctx, storagePath)
		return models.IncidentAttachment{}, err
	}
	return saved, nil
}

func (s *IncidentService) GetSignedDownload(ctx context.Context, incidentID, attachmentID, userID string) (models.SignedDownloadResponse, error) {
	att, err := s.repo.GetAttachmentByIDAndUser(ctx, incidentID, attachmentID, userID)
	if err != nil {
		return models.SignedDownloadResponse{}, err
	}
	const ttlSeconds = 60
	signedURL, err := s.storage.CreateSignedDownloadURL(ctx, att.StoragePath, ttlSeconds)
	if err != nil {
		return models.SignedDownloadResponse{}, err
	}
	return models.SignedDownloadResponse{
		URL:       signedURL,
		ExpiresIn: ttlSeconds,
		FileName:  att.FileName,
	}, nil
}

func (s *IncidentService) DeleteAttachment(ctx context.Context, incidentID, attachmentID, userID string) error {
	path, err := s.repo.DeleteAttachmentByIDAndUser(ctx, incidentID, attachmentID, userID)
	if err != nil {
		return err
	}
	if s.storage != nil && path != "" {
		_ = s.storage.Delete(ctx, path)
	}
	return nil
}

// BuildExport generates a structured personal summary exclusively from the caller's own records.
func (s *IncidentService) BuildExport(ctx context.Context, userID string) (models.IncidentExport, error) {
	records, err := s.repo.ListByUser(ctx, userID, true)
	if err != nil {
		return models.IncidentExport{}, err
	}
	return models.IncidentExport{
		ExportedAt: time.Now().UTC().Format(time.RFC3339),
		Notice:     "Personal export generated from HerConnect Safe Documentation prototype. Store securely.",
		TotalCount: len(records),
		Records:    records,
	}, nil
}

// FormatExportText renders a readable plain-text chronological summary for printing or saving offline.
func FormatExportText(exp models.IncidentExport) string {
	var b strings.Builder
	b.WriteString("HERCONNECT — PERSONAL DOCUMENTATION SUMMARY\n")
	b.WriteString("Exported At: " + exp.ExportedAt + "\n")
	b.WriteString("Notice: " + exp.Notice + "\n")
	b.WriteString(fmt.Sprintf("Total Records: %d\n", exp.TotalCount))
	b.WriteString(strings.Repeat("=", 60) + "\n\n")

	for i, rec := range exp.Records {
		b.WriteString(fmt.Sprintf("%d. %s\n", i+1, rec.Title))
		b.WriteString(fmt.Sprintf("   Date: %s | Category: %s\n", rec.IncidentDate.UTC().Format(time.RFC3339), rec.Category))
		if rec.LocationText != nil && *rec.LocationText != "" {
			b.WriteString("   Location: " + *rec.LocationText + "\n")
		}
		b.WriteString("   Details: " + rec.Description + "\n")
		if rec.SafetyNotes != nil && *rec.SafetyNotes != "" {
			b.WriteString("   Safety Notes: " + *rec.SafetyNotes + "\n")
		}
		b.WriteString(fmt.Sprintf("   Attachments: %d\n\n", len(rec.Attachments)))
	}
	return b.String()
}

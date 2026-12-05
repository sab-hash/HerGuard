package services_test

import (
	"context"
	"errors"
	"strings"
	"testing"
	"time"

	"herconnect/backend/internal/models"
	"herconnect/backend/internal/repositories"
	"herconnect/backend/internal/services"
)

type memoryIncidentRepo struct {
	records     map[string]models.IncidentRecord
	attachments map[string]models.IncidentAttachment
}

func newMemoryIncidentRepo() *memoryIncidentRepo {
	return &memoryIncidentRepo{
		records:     make(map[string]models.IncidentRecord),
		attachments: make(map[string]models.IncidentAttachment),
	}
}

func (m *memoryIncidentRepo) Ready() bool { return true }

func (m *memoryIncidentRepo) ListByUser(_ context.Context, userID string, _ bool) ([]models.IncidentRecord, error) {
	var out []models.IncidentRecord
	for _, r := range m.records {
		if r.UserID == userID {
			out = append(out, r)
		}
	}
	return out, nil
}

func (m *memoryIncidentRepo) GetByIDAndUser(_ context.Context, incidentID, userID string) (models.IncidentRecord, error) {
	r, ok := m.records[incidentID]
	if !ok || r.UserID != userID {
		return models.IncidentRecord{}, repositories.ErrNotFound
	}
	return r, nil
}

func (m *memoryIncidentRepo) Create(_ context.Context, userID string, req models.CreateIncidentRequest) (models.IncidentRecord, error) {
	rec := models.IncidentRecord{
		ID:           "inc-1",
		UserID:       userID,
		Title:        req.Title,
		Description:  req.Description,
		IncidentDate: req.IncidentDate,
		Category:     req.Category,
		Attachments:  []models.IncidentAttachment{},
	}
	m.records[rec.ID] = rec
	return rec, nil
}

func (m *memoryIncidentRepo) UpdateByIDAndUser(_ context.Context, incidentID, userID string, req models.UpdateIncidentRequest) (models.IncidentRecord, error) {
	r, ok := m.records[incidentID]
	if !ok || r.UserID != userID {
		return models.IncidentRecord{}, repositories.ErrNotFound
	}
	if req.Title != nil {
		r.Title = *req.Title
	}
	m.records[incidentID] = r
	return r, nil
}

func (m *memoryIncidentRepo) DeleteByIDAndUser(_ context.Context, incidentID, userID string) ([]string, error) {
	r, ok := m.records[incidentID]
	if !ok || r.UserID != userID {
		return nil, repositories.ErrNotFound
	}
	delete(m.records, incidentID)
	return nil, nil
}

func (m *memoryIncidentRepo) AddAttachment(_ context.Context, att models.IncidentAttachment) (models.IncidentAttachment, error) {
	att.ID = "att-1"
	m.attachments[att.ID] = att
	return att, nil
}

func (m *memoryIncidentRepo) GetAttachmentByIDAndUser(_ context.Context, incidentID, attachmentID, userID string) (models.IncidentAttachment, error) {
	a, ok := m.attachments[attachmentID]
	if !ok || a.IncidentID != incidentID || a.UserID != userID {
		return models.IncidentAttachment{}, repositories.ErrNotFound
	}
	return a, nil
}

func (m *memoryIncidentRepo) DeleteAttachmentByIDAndUser(_ context.Context, incidentID, attachmentID, userID string) (string, error) {
	a, ok := m.attachments[attachmentID]
	if !ok || a.IncidentID != incidentID || a.UserID != userID {
		return "", repositories.ErrNotFound
	}
	delete(m.attachments, attachmentID)
	return a.StoragePath, nil
}

type stubStorage struct{}

func (s *stubStorage) Upload(_ context.Context, _, _ string, _ []byte) error { return nil }
func (s *stubStorage) CreateSignedDownloadURL(_ context.Context, path string, _ int) (string, error) {
	return "https://signed.example/" + path, nil
}
func (s *stubStorage) Delete(_ context.Context, _ string) error { return nil }

func TestIncidentOwnerIsolationAndValidation(t *testing.T) {
	repo := newMemoryIncidentRepo()
	svc := services.NewIncidentService(repo, &stubStorage{}, 1024)
	ctx := context.Background()

	created, err := svc.Create(ctx, "user-a", models.CreateIncidentRequest{
		Title:        "Private Note",
		Description:  "Owner A private entry",
		IncidentDate: time.Now(),
		Category:     "other",
	})
	if err != nil {
		t.Fatalf("create failed: %v", err)
	}

	// User B must never read or delete User A's record
	if _, err := svc.Get(ctx, created.ID, "user-b"); !errors.Is(err, repositories.ErrNotFound) {
		t.Fatalf("expected ErrNotFound for non-owner, got %v", err)
	}
	if err := svc.Delete(ctx, created.ID, "user-b"); !errors.Is(err, repositories.ErrNotFound) {
		t.Fatalf("expected ErrNotFound on non-owner delete, got %v", err)
	}

	// Reject unsupported executable/text mime upload
	_, err = svc.UploadAttachment(ctx, created.ID, "user-a", "script.txt", []byte("plain text file"))
	if !errors.Is(err, services.ErrUnsupportedMediaType) {
		t.Fatalf("expected ErrUnsupportedMediaType, got %v", err)
	}

	// Accept valid PNG header bytes and sanitize filename
	pngBytes := []byte{0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00}
	att, err := svc.UploadAttachment(ctx, created.ID, "user-a", "../../evidence photo.png", pngBytes)
	if err != nil {
		t.Fatalf("expected png upload to succeed, got %v", err)
	}
	if strings.Contains(att.FileName, "..") || strings.Contains(att.FileName, "/") {
		t.Fatalf("filename was not sanitized: %s", att.FileName)
	}

	// Export text formatting contains only User A's records
	exp, err := svc.BuildExport(ctx, "user-a")
	if err != nil || exp.TotalCount != 1 {
		t.Fatalf("unexpected export: count=%d err=%v", exp.TotalCount, err)
	}
	text := services.FormatExportText(exp)
	if !strings.Contains(text, "Private Note") {
		t.Fatalf("expected exported text to contain title")
	}
}

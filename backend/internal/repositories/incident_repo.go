package repositories

import (
	"context"
	"errors"
	"fmt"

	"herconnect/backend/internal/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// IncidentRepository manages strictly owner-scoped incident_records and incident_attachments.
type IncidentRepository struct {
	pool *pgxpool.Pool
}

// NewIncidentRepository constructs an IncidentRepository.
func NewIncidentRepository(pool *pgxpool.Pool) *IncidentRepository {
	return &IncidentRepository{pool: pool}
}

// Ready reports whether a database pool is available.
func (r *IncidentRepository) Ready() bool {
	return r.pool != nil
}

// ListByUser returns chronological incident records belonging exclusively to userID.
func (r *IncidentRepository) ListByUser(ctx context.Context, userID string, asc bool) ([]models.IncidentRecord, error) {
	orderDir := "DESC"
	if asc {
		orderDir = "ASC"
	}
	query := fmt.Sprintf(`
		SELECT id, user_id, title, description, incident_date, location_text, category, safety_notes, created_at, updated_at
		FROM incident_records
		WHERE user_id = $1
		ORDER BY incident_date %s, created_at %s
	`, orderDir, orderDir)

	rows, err := r.pool.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("list incidents: %w", err)
	}
	defer rows.Close()

	records := make([]models.IncidentRecord, 0)
	for rows.Next() {
		var rec models.IncidentRecord
		if err := rows.Scan(
			&rec.ID, &rec.UserID, &rec.Title, &rec.Description, &rec.IncidentDate,
			&rec.LocationText, &rec.Category, &rec.SafetyNotes, &rec.CreatedAt, &rec.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan incident: %w", err)
		}
		attachments, err := r.ListAttachmentsByIncidentAndUser(ctx, rec.ID, userID)
		if err != nil {
			return nil, err
		}
		rec.Attachments = attachments
		records = append(records, rec)
	}
	return records, nil
}

// GetByIDAndUser returns one incident record only if owned by userID.
func (r *IncidentRepository) GetByIDAndUser(ctx context.Context, incidentID, userID string) (models.IncidentRecord, error) {
	const query = `
		SELECT id, user_id, title, description, incident_date, location_text, category, safety_notes, created_at, updated_at
		FROM incident_records
		WHERE id = $1 AND user_id = $2
	`
	var rec models.IncidentRecord
	err := r.pool.QueryRow(ctx, query, incidentID, userID).Scan(
		&rec.ID, &rec.UserID, &rec.Title, &rec.Description, &rec.IncidentDate,
		&rec.LocationText, &rec.Category, &rec.SafetyNotes, &rec.CreatedAt, &rec.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.IncidentRecord{}, ErrNotFound
	}
	if err != nil {
		return models.IncidentRecord{}, fmt.Errorf("get incident: %w", err)
	}
	attachments, err := r.ListAttachmentsByIncidentAndUser(ctx, rec.ID, userID)
	if err != nil {
		return models.IncidentRecord{}, err
	}
	rec.Attachments = attachments
	return rec, nil
}

// Create inserts a new private incident record owned by userID.
func (r *IncidentRepository) Create(ctx context.Context, userID string, req models.CreateIncidentRequest) (models.IncidentRecord, error) {
	const query = `
		INSERT INTO incident_records (user_id, title, description, incident_date, location_text, category, safety_notes)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, user_id, title, description, incident_date, location_text, category, safety_notes, created_at, updated_at
	`
	var rec models.IncidentRecord
	err := r.pool.QueryRow(
		ctx, query, userID, req.Title, req.Description, req.IncidentDate, req.LocationText, req.Category, req.SafetyNotes,
	).Scan(
		&rec.ID, &rec.UserID, &rec.Title, &rec.Description, &rec.IncidentDate,
		&rec.LocationText, &rec.Category, &rec.SafetyNotes, &rec.CreatedAt, &rec.UpdatedAt,
	)
	if err != nil {
		return models.IncidentRecord{}, fmt.Errorf("create incident: %w", err)
	}
	rec.Attachments = []models.IncidentAttachment{}
	return rec, nil
}

// UpdateByIDAndUser updates an incident record only when owned by userID.
func (r *IncidentRepository) UpdateByIDAndUser(ctx context.Context, incidentID, userID string, req models.UpdateIncidentRequest) (models.IncidentRecord, error) {
	const query = `
		UPDATE incident_records
		SET
			title = COALESCE($3, title),
			description = COALESCE($4, description),
			incident_date = COALESCE($5, incident_date),
			location_text = COALESCE($6, location_text),
			category = COALESCE($7, category),
			safety_notes = COALESCE($8, safety_notes)
		WHERE id = $1 AND user_id = $2
		RETURNING id, user_id, title, description, incident_date, location_text, category, safety_notes, created_at, updated_at
	`
	var rec models.IncidentRecord
	err := r.pool.QueryRow(
		ctx, query, incidentID, userID, req.Title, req.Description, req.IncidentDate, req.LocationText, req.Category, req.SafetyNotes,
	).Scan(
		&rec.ID, &rec.UserID, &rec.Title, &rec.Description, &rec.IncidentDate,
		&rec.LocationText, &rec.Category, &rec.SafetyNotes, &rec.CreatedAt, &rec.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.IncidentRecord{}, ErrNotFound
	}
	if err != nil {
		return models.IncidentRecord{}, fmt.Errorf("update incident: %w", err)
	}
	attachments, err := r.ListAttachmentsByIncidentAndUser(ctx, rec.ID, userID)
	if err != nil {
		return models.IncidentRecord{}, err
	}
	rec.Attachments = attachments
	return rec, nil
}

// DeleteByIDAndUser deletes an owner's incident record and returns its attachment storage paths for cleanup.
func (r *IncidentRepository) DeleteByIDAndUser(ctx context.Context, incidentID, userID string) ([]string, error) {
	attachments, err := r.ListAttachmentsByIncidentAndUser(ctx, incidentID, userID)
	if err != nil {
		return nil, err
	}
	paths := make([]string, 0, len(attachments))
	for _, a := range attachments {
		paths = append(paths, a.StoragePath)
	}

	const query = `DELETE FROM incident_records WHERE id = $1 AND user_id = $2`
	tag, err := r.pool.Exec(ctx, query, incidentID, userID)
	if err != nil {
		return nil, fmt.Errorf("delete incident: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return nil, ErrNotFound
	}
	return paths, nil
}

// ListAttachmentsByIncidentAndUser returns attachment metadata scoped by incidentID and userID.
func (r *IncidentRepository) ListAttachmentsByIncidentAndUser(ctx context.Context, incidentID, userID string) ([]models.IncidentAttachment, error) {
	const query = `
		SELECT id, incident_id, user_id, file_name, storage_path, mime_type, file_size_bytes, created_at
		FROM incident_attachments
		WHERE incident_id = $1 AND user_id = $2
		ORDER BY created_at ASC
	`
	rows, err := r.pool.Query(ctx, query, incidentID, userID)
	if err != nil {
		return nil, fmt.Errorf("list attachments: %w", err)
	}
	defer rows.Close()

	list := make([]models.IncidentAttachment, 0)
	for rows.Next() {
		var a models.IncidentAttachment
		if err := rows.Scan(
			&a.ID, &a.IncidentID, &a.UserID, &a.FileName, &a.StoragePath, &a.MimeType, &a.FileSizeBytes, &a.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan attachment: %w", err)
		}
		list = append(list, a)
	}
	return list, nil
}

// AddAttachment inserts attachment metadata after verifying the parent incident belongs to userID.
func (r *IncidentRepository) AddAttachment(ctx context.Context, att models.IncidentAttachment) (models.IncidentAttachment, error) {
	const query = `
		INSERT INTO incident_attachments (incident_id, user_id, file_name, storage_path, mime_type, file_size_bytes)
		SELECT id, user_id, $3, $4, $5, $6
		FROM incident_records
		WHERE id = $1 AND user_id = $2
		RETURNING id, incident_id, user_id, file_name, storage_path, mime_type, file_size_bytes, created_at
	`
	var out models.IncidentAttachment
	err := r.pool.QueryRow(
		ctx, query, att.IncidentID, att.UserID, att.FileName, att.StoragePath, att.MimeType, att.FileSizeBytes,
	).Scan(
		&out.ID, &out.IncidentID, &out.UserID, &out.FileName, &out.StoragePath, &out.MimeType, &out.FileSizeBytes, &out.CreatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.IncidentAttachment{}, ErrNotFound
	}
	if err != nil {
		return models.IncidentAttachment{}, fmt.Errorf("add attachment: %w", err)
	}
	return out, nil
}

// GetAttachmentByIDAndUser fetches a single attachment owned by userID.
func (r *IncidentRepository) GetAttachmentByIDAndUser(ctx context.Context, incidentID, attachmentID, userID string) (models.IncidentAttachment, error) {
	const query = `
		SELECT id, incident_id, user_id, file_name, storage_path, mime_type, file_size_bytes, created_at
		FROM incident_attachments
		WHERE id = $1 AND incident_id = $2 AND user_id = $3
	`
	var out models.IncidentAttachment
	err := r.pool.QueryRow(ctx, query, attachmentID, incidentID, userID).Scan(
		&out.ID, &out.IncidentID, &out.UserID, &out.FileName, &out.StoragePath, &out.MimeType, &out.FileSizeBytes, &out.CreatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.IncidentAttachment{}, ErrNotFound
	}
	if err != nil {
		return models.IncidentAttachment{}, fmt.Errorf("get attachment: %w", err)
	}
	return out, nil
}

// DeleteAttachmentByIDAndUser deletes an attachment owned by userID and returns its storage path.
func (r *IncidentRepository) DeleteAttachmentByIDAndUser(ctx context.Context, incidentID, attachmentID, userID string) (string, error) {
	const query = `
		DELETE FROM incident_attachments
		WHERE id = $1 AND incident_id = $2 AND user_id = $3
		RETURNING storage_path
	`
	var path string
	err := r.pool.QueryRow(ctx, query, attachmentID, incidentID, userID).Scan(&path)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	}
	if err != nil {
		return "", fmt.Errorf("delete attachment: %w", err)
	}
	return path, nil
}

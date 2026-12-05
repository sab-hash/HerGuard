package models

import "time"

// IncidentAttachment represents metadata for an encrypted/private file attached to an incident.
type IncidentAttachment struct {
	ID            string    `json:"id"`
	IncidentID    string    `json:"incident_id"`
	FileName      string    `json:"file_name"`
	MimeType      string    `json:"mime_type"`
	FileSizeBytes int64     `json:"file_size_bytes"`
	CreatedAt     time.Time `json:"created_at"`
	StoragePath   string    `json:"-"`
	UserID        string    `json:"-"`
}

// IncidentRecord represents a strictly private, owner-only incident log entry.
type IncidentRecord struct {
	ID           string               `json:"id"`
	UserID       string               `json:"-"`
	Title        string               `json:"title"`
	Description  string               `json:"description"`
	IncidentDate time.Time            `json:"incident_date"`
	LocationText *string              `json:"location_text,omitempty"`
	Category     string               `json:"category"`
	SafetyNotes  *string              `json:"safety_notes,omitempty"`
	Attachments  []IncidentAttachment `json:"attachments"`
	CreatedAt    time.Time            `json:"created_at"`
	UpdatedAt    time.Time            `json:"updated_at"`
}

// CreateIncidentRequest validates payload for creating a private incident record.
type CreateIncidentRequest struct {
	Title        string    `json:"title" binding:"required,min=2,max=180"`
	Description  string    `json:"description" binding:"required,min=5"`
	IncidentDate time.Time `json:"incident_date" binding:"required"`
	LocationText *string   `json:"location_text" binding:"omitempty,max=200"`
	Category     string    `json:"category" binding:"required,oneof=physical emotional financial digital workplace other"`
	SafetyNotes  *string   `json:"safety_notes"`
}

// UpdateIncidentRequest validates partial updates to an owner's incident record.
type UpdateIncidentRequest struct {
	Title        *string    `json:"title" binding:"omitempty,min=2,max=180"`
	Description  *string    `json:"description" binding:"omitempty,min=5"`
	IncidentDate *time.Time `json:"incident_date"`
	LocationText *string    `json:"location_text" binding:"omitempty,max=200"`
	Category     *string    `json:"category" binding:"omitempty,oneof=physical emotional financial digital workplace other"`
	SafetyNotes  *string    `json:"safety_notes"`
}

// SignedDownloadResponse returns a short-lived signed download URL for an owner's attachment.
type SignedDownloadResponse struct {
	URL       string `json:"url"`
	ExpiresIn int    `json:"expires_in_seconds"`
	FileName  string `json:"file_name"`
}

// IncidentExport represents an owner's exportable personal documentation summary.
type IncidentExport struct {
	ExportedAt string           `json:"exported_at"`
	Notice     string           `json:"notice"`
	TotalCount int              `json:"total_count"`
	Records    []IncidentRecord `json:"records"`
}

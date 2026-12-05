package models

import "time"

// SupportOrganization represents a support service provider shown on the map and directory.
type SupportOrganization struct {
	ID                 string     `json:"id"`
	Name               string     `json:"name"`
	NameAm             *string    `json:"name_am,omitempty"`
	Category           string     `json:"category"`
	Description        string     `json:"description"`
	DescriptionAm      *string    `json:"description_am,omitempty"`
	Phone              *string    `json:"phone,omitempty"`
	Email              *string    `json:"email,omitempty"`
	Website            *string    `json:"website,omitempty"`
	Address            string     `json:"address"`
	City               string     `json:"city"`
	Region             string     `json:"region"`
	Latitude           float64    `json:"latitude"`
	Longitude          float64    `json:"longitude"`
	Languages          []string   `json:"languages"`
	Is247              bool       `json:"is_24_7"`
	VerificationStatus string     `json:"verification_status"`
	LastVerifiedAt     *time.Time `json:"last_verified_at,omitempty"`
	VerifiedBy         *string    `json:"verified_by,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// SupportFilter defines query filters for listing support organizations.
type SupportFilter struct {
	Category     string
	City         string
	Language     string
	VerifiedOnly bool
	Is247Only    bool
	Query        string
	Page         int
	Limit        int
	Offset       int
}

// CreateSupportOrgRequest defines the admin payload to add a support organization.
type CreateSupportOrgRequest struct {
	Name               string   `json:"name" binding:"required,min=2,max=160"`
	NameAm             *string  `json:"name_am" binding:"omitempty,max=160"`
	Category           string   `json:"category" binding:"required,oneof=shelter legal_aid medical counseling hotline economic other"`
	Description        string   `json:"description" binding:"required,min=5"`
	DescriptionAm      *string  `json:"description_am"`
	Phone              *string  `json:"phone" binding:"omitempty,max=40"`
	Email              *string  `json:"email" binding:"omitempty,email,max=120"`
	Website            *string  `json:"website" binding:"omitempty,url,max=255"`
	Address            string   `json:"address" binding:"required,min=3,max=255"`
	City               string   `json:"city" binding:"required,min=2,max=80"`
	Region             string   `json:"region" binding:"required,min=2,max=80"`
	Latitude           float64  `json:"latitude" binding:"required,gte=-90,lte=90"`
	Longitude          float64  `json:"longitude" binding:"required,gte=-180,lte=180"`
	Languages          []string `json:"languages"`
	Is247              bool     `json:"is_24_7"`
	VerificationStatus string   `json:"verification_status" binding:"omitempty,oneof=verified unverified pending_review"`
}

// UpdateVerificationRequest defines the admin payload to verify or unverify an organization.
type UpdateVerificationRequest struct {
	VerificationStatus string `json:"verification_status" binding:"required,oneof=verified unverified pending_review"`
}

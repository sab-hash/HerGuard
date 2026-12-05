package models

import "time"

// Opportunity represents a job, scholarship, training, grant, or entrepreneurship program.
type Opportunity struct {
	ID               string     `json:"id"`
	Title            string     `json:"title"`
	TitleAm          *string    `json:"title_am,omitempty"`
	OrganizationName string     `json:"organization_name"`
	OpportunityType  string     `json:"opportunity_type"`
	Description      string     `json:"description"`
	DescriptionAm    *string    `json:"description_am,omitempty"`
	Eligibility      *string    `json:"eligibility,omitempty"`
	EligibilityAm    *string    `json:"eligibility_am,omitempty"`
	Location         string     `json:"location"`
	IsRemote         bool       `json:"is_remote"`
	ApplicationURL   string     `json:"application_url"`
	Deadline         *time.Time `json:"deadline,omitempty"`
	IsActive         bool       `json:"is_active"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// OpportunityFilter defines query filters for listing opportunities.
type OpportunityFilter struct {
	Type       string
	RemoteOnly bool
	Query      string
	Page       int
	Limit      int
	Offset     int
}

// CreateOpportunityRequest validates admin creation of an opportunity.
type CreateOpportunityRequest struct {
	Title            string     `json:"title" binding:"required,min=3,max=180"`
	TitleAm          *string    `json:"title_am" binding:"omitempty,max=180"`
	OrganizationName string     `json:"organization_name" binding:"required,min=2,max=160"`
	OpportunityType  string     `json:"opportunity_type" binding:"required,oneof=job scholarship training grant entrepreneurship"`
	Description      string     `json:"description" binding:"required,min=10"`
	DescriptionAm    *string    `json:"description_am"`
	Eligibility      *string    `json:"eligibility"`
	EligibilityAm    *string    `json:"eligibility_am"`
	Location         string     `json:"location" binding:"required,min=2,max=120"`
	IsRemote         bool       `json:"is_remote"`
	ApplicationURL   string     `json:"application_url" binding:"required,url,max=500"`
	Deadline         *time.Time `json:"deadline"`
	IsActive         *bool      `json:"is_active"`
}

// UpdateOpportunityRequest validates partial admin updates to an opportunity.
type UpdateOpportunityRequest struct {
	Title            *string    `json:"title" binding:"omitempty,min=3,max=180"`
	TitleAm          *string    `json:"title_am" binding:"omitempty,max=180"`
	OrganizationName *string    `json:"organization_name" binding:"omitempty,min=2,max=160"`
	OpportunityType  *string    `json:"opportunity_type" binding:"omitempty,oneof=job scholarship training grant entrepreneurship"`
	Description      *string    `json:"description" binding:"omitempty,min=10"`
	DescriptionAm    *string    `json:"description_am"`
	Eligibility      *string    `json:"eligibility"`
	EligibilityAm    *string    `json:"eligibility_am"`
	Location         *string    `json:"location" binding:"omitempty,min=2,max=120"`
	IsRemote         *bool      `json:"is_remote"`
	ApplicationURL   *string    `json:"application_url" binding:"omitempty,url,max=500"`
	Deadline         *time.Time `json:"deadline"`
	IsActive         *bool      `json:"is_active"`
}

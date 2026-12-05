package models

import "time"

// CommunityPost represents a public pseudonymous post (AuthorID is never serialized).
type CommunityPost struct {
	ID               string    `json:"id"`
	AuthorID         string    `json:"-"`
	AuthorAlias      string    `json:"author_alias"`
	Title            string    `json:"title"`
	Content          string    `json:"content"`
	Category         string    `json:"category"`
	ModerationStatus string    `json:"moderation_status"`
	ReportCount      int       `json:"report_count"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

// CreatePostRequest validates new community post input.
type CreatePostRequest struct {
	Title    string `json:"title" binding:"required,min=3,max=180"`
	Content  string `json:"content" binding:"required,min=10,max=4000"`
	Category string `json:"category" binding:"required,oneof=support healing resources encouragement question"`
}

// CreateReportRequest validates a user report against a community post.
type CreateReportRequest struct {
	Reason  string  `json:"reason" binding:"required,oneof=harassment identifying_info spam harmful_advice other"`
	Details *string `json:"details" binding:"omitempty,max=1000"`
}

// PostReportAdminView exposes report metadata and post preview to moderators/admins.
type PostReportAdminView struct {
	ID          string     `json:"id"`
	PostID      string     `json:"post_id"`
	PostTitle   string     `json:"post_title"`
	PostContent string     `json:"post_content"`
	PostStatus  string     `json:"post_moderation_status"`
	Reason      string     `json:"reason"`
	Details     *string    `json:"details,omitempty"`
	Status      string     `json:"status"`
	CreatedAt   time.Time  `json:"created_at"`
	ReviewedAt  *time.Time `json:"reviewed_at,omitempty"`
}

// ResolveReportRequest defines the moderation decision for a reported post.
type ResolveReportRequest struct {
	Action string `json:"action" binding:"required,oneof=keep hide remove"`
}

// EmotionalResource represents curated bilingual emotional support content.
type EmotionalResource struct {
	ID           string    `json:"id"`
	Title        string    `json:"title"`
	TitleAm      *string   `json:"title_am,omitempty"`
	Summary      string    `json:"summary"`
	SummaryAm    *string   `json:"summary_am,omitempty"`
	Content      string    `json:"content"`
	ContentAm    *string   `json:"content_am,omitempty"`
	ResourceType string    `json:"resource_type"`
	IsPublished  bool      `json:"is_published"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// CreateEmotionalResourceRequest validates admin creation of an emotional resource.
type CreateEmotionalResourceRequest struct {
	Title        string  `json:"title" binding:"required,min=3,max=180"`
	TitleAm      *string `json:"title_am" binding:"omitempty,max=180"`
	Summary      string  `json:"summary" binding:"required,min=5"`
	SummaryAm    *string `json:"summary_am"`
	Content      string  `json:"content" binding:"required,min=10"`
	ContentAm    *string `json:"content_am"`
	ResourceType string  `json:"resource_type" binding:"required,oneof=grounding breathing article safety_planning"`
	IsPublished  *bool   `json:"is_published"`
}

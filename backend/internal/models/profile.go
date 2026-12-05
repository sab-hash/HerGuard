package models

import "time"

// Profile represents an application user's non-sensitive profile metadata.
type Profile struct {
	ID                   string    `json:"id"`
	AnonymousDisplayName string    `json:"anonymous_display_name"`
	Role                 string    `json:"role"`
	PreferredLanguage    string    `json:"preferred_language"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

// UpdateProfileRequest validates fields a user may update on their own profile.
type UpdateProfileRequest struct {
	AnonymousDisplayName *string `json:"anonymous_display_name" binding:"omitempty,min=2,max=40"`
	PreferredLanguage    *string `json:"preferred_language" binding:"omitempty,oneof=en am"`
}

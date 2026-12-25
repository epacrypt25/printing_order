package users_photo

import "time"

type UserPhoto struct {
	ID        string    `json:"id"`
	UsersID   string    `json:"users_id"`
	PhotoURL  string    `json:"photo_url"`
	IsActive  bool      `json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
}

type CreateRequest struct {
	PhotoURL string `json:"photo_url" binding:"required"`
	IsActive *bool  `json:"is_active"`
}

type UpdateRequest struct {
	PhotoURL string `json:"photo_url" binding:"required"`
	IsActive *bool  `json:"is_active" binding:"required"`
}

package profile_users

import "time"

type ProfileUser struct {
	ID        string    `json:"id"`
	UsersID   string    `json:"users_id"`
	Gender    string    `json:"gender"`
	Religion  string    `json:"religion"`
	Education string    `json:"education"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ProfileUserRequest struct {
	Gender    string `json:"gender" binding:"required,max=20"`
	Religion  string `json:"religion" binding:"required,max=50"`
	Education string `json:"education" binding:"required,max=100"`
}

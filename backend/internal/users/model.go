package users

const (
	RoleAdminID = "ddb8e1b1-f6c6-11f1-9d33-744ca147b89b"
	RoleUserID  = "ddb8e4c6-f6c6-11f1-9d33-744ca147b89b"
)

type RegisterRequest struct {
	Username string `json:"username" binding:"required"`
	Name     string `json:"name"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

type Users struct {
	ID       string `json:"id"`
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"-"`
	RoleID   string `json:"role_id"`
	Role     string `json:"role"`
	IsActive bool   `json:"is_active"`
}

type UpdateMeRequest struct {
	Username string `json:"username" binding:"required,max=100"`
	Email    string `json:"email" binding:"required,email,max=255"`
}

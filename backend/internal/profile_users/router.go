package profile_users

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	r.POST("/profile-users", handler.CreateMine)
	r.GET("/profile-users/me", handler.GetMine)
	r.PUT("/profile-users/me", handler.UpdateMine)
	r.DELETE("/profile-users/me", handler.DeleteMine)

	r.GET("/profile-users", middleware.RoleMiddleware("admin"), handler.List)
	r.POST("/profile-users/:users_id", middleware.RoleMiddleware("admin"), handler.CreateForUser)
	r.GET("/profile-users/:users_id", handler.GetByUserID)
	r.PUT("/profile-users/:users_id", handler.UpdateByUserID)
	r.DELETE("/profile-users/:users_id", handler.DeleteByUserID)
}

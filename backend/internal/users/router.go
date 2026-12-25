package users

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	r.POST("/users/register", handler.CreateUser)
	r.GET("/users/verify-email", handler.VerifyEmail)
}

func RegisterProtectedRoutes(r gin.IRouter, handler *Handler) {
	r.PUT("/users/me", handler.UpdateMe)
	r.GET("/users", middleware.RoleMiddleware("admin"), handler.List)
}

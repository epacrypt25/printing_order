package users_photo

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	r.POST("/user-photos", handler.CreateMine)
	r.POST("/user-photos/upload", handler.UploadMine)
	r.GET("/user-photos/me", handler.GetMine)
	r.GET("/user-photos", middleware.RoleMiddleware("admin"), handler.List)
	r.POST("/admin/users/:users_id/photos", middleware.RoleMiddleware("admin"), handler.CreateForUser)
	r.POST("/admin/users/:users_id/photos/upload", middleware.RoleMiddleware("admin"), handler.UploadForUser)
	r.GET("/admin/users/:users_id/photos", middleware.RoleMiddleware("admin"), handler.GetForUser)
	r.GET("/user-photos/:id", handler.GetByID)
	r.PUT("/user-photos/:id", handler.Update)
	r.PUT("/user-photos/:id/upload", handler.ReplaceUpload)
	r.DELETE("/user-photos/:id", handler.Delete)
}

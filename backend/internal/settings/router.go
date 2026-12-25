package settings

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	admin := r.Group("/admin/settings", middleware.RoleMiddleware("admin"))
	admin.GET("", handler.Get)
	admin.PUT("", handler.Update)
}

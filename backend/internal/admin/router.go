package admin

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	admin := r.Group("/admin", middleware.RoleMiddleware("admin"))
	admin.GET("/stats", handler.Stats)
}

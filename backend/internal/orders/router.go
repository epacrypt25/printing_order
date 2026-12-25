package orders

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	users := r.Group("/orders", middleware.RoleMiddleware("users"))
	users.POST("", handler.Create)
	users.GET("", handler.List)
	users.GET("/:id", handler.GetByID)

	admin := r.Group("/admin/orders", middleware.RoleMiddleware("admin"))
	admin.GET("", handler.AdminList)
	admin.GET("/:id", handler.AdminGetByID)
	admin.PATCH("/:id/status", handler.AdminUpdateStatus)
}

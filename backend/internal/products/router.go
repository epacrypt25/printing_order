package products

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	r.GET("/products", handler.List)
	r.GET("/products/:id", handler.GetByID)

	admin := r.Group("", middleware.RoleMiddleware("admin"))
	admin.POST("/products", handler.Create)
	admin.PUT("/products/:id", handler.Update)
	admin.DELETE("/products/:id", handler.Delete)
}

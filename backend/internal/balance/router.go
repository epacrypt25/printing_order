package balance

import (
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func RegisterRoutes(r gin.IRouter, handler *Handler) {
	users := r.Group("/balance", middleware.RoleMiddleware("users"))
	users.GET("/me", handler.GetMine)
	users.GET("/payment-methods", handler.PaymentMethods)
	users.POST("/topups", handler.CreateTopUp)
	users.GET("/topups", handler.ListTopUps)

	admin := r.Group("/admin/balance", middleware.RoleMiddleware("admin"))
	admin.GET("/topups", handler.AdminListTopUps)
	admin.PATCH("/topups/:id/approve", handler.AdminApproveTopUp)
	admin.PATCH("/topups/:id/reject", handler.AdminRejectTopUp)
}

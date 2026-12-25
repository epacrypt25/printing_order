package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

func RoleMiddleware(allowedRoles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userRole := c.GetString("role")
		if userRole == "" {
			c.JSON(http.StatusUnauthorized, gin.H{
				"status":  http.StatusUnauthorized,
				"message": "unauthorized: role not found",
			})
			c.Abort()
			return
		}

		for _, allowedRole := range allowedRoles {
			if strings.EqualFold(strings.TrimSpace(userRole), strings.TrimSpace(allowedRole)) {
				c.Next()
				return
			}
		}

		c.JSON(http.StatusForbidden, gin.H{
			"status":  http.StatusForbidden,
			"message": "forbidden: insufficient role",
		})
		c.Abort()
	}
}

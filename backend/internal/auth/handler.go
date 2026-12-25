package auth

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service      *AuthService
	cookieSecure bool
}

func NewHandler(service *AuthService, cookieSecure bool) *Handler {
	return &Handler{service: service, cookieSecure: cookieSecure}
}

func (h *Handler) Login(c *gin.Context) {
	var req LoginRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  http.StatusBadRequest,
			"message": "invalid request body",
		})
		return
	}

	tokens, err := h.service.Login(
		c.Request.Context(),
		req.Email,
		req.Password,
	)

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"status":  http.StatusUnauthorized,
			"message": err.Error(),
		})
		return
	}
	h.setAuthCookies(c, tokens)

	c.JSON(http.StatusOK, gin.H{
		"status":  http.StatusOK,
		"message": "login berhasil",
		"data": gin.H{
			"user":               tokens.User,
			"expires_in":         int(accessTokenTTL.Seconds()),
			"refresh_expires_in": int(refreshTokenTTL.Seconds()),
		},
	})
}

func (h *Handler) RefreshToken(c *gin.Context) {
	refreshToken, err := c.Cookie(refreshCookieName)
	if err != nil || refreshToken == "" {
		c.JSON(http.StatusUnauthorized, gin.H{
			"status":  http.StatusUnauthorized,
			"message": "refresh token tidak ditemukan",
		})
		return
	}

	tokens, err := h.service.Refresh(c.Request.Context(), refreshToken)
	if err != nil {
		h.clearAuthCookies(c)
		c.JSON(http.StatusUnauthorized, gin.H{
			"status":  http.StatusUnauthorized,
			"message": err.Error(),
		})
		return
	}
	h.setAuthCookies(c, tokens)
	c.JSON(http.StatusOK, gin.H{
		"status":  http.StatusOK,
		"message": "token berhasil diperbarui",
		"data": gin.H{
			"expires_in":         int(accessTokenTTL.Seconds()),
			"refresh_expires_in": int(refreshTokenTTL.Seconds()),
		},
	})
}

func (h *Handler) Me(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{
			"status":  http.StatusUnauthorized,
			"message": "unauthorized",
		})
		return
	}

	user, err := h.service.GetByID(
		c.Request.Context(),
		userID,
	)

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"status":  http.StatusNotFound,
			"message": "user not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  http.StatusOK,
		"message": "success",
		"data": gin.H{
			"id":       user.ID,
			"username": user.Username,
			"email":    user.Email,
			"role_id":  user.RoleID,
			"role":     user.Role,
		},
	})
}

func (h *Handler) Logout(c *gin.Context) {
	refreshToken, _ := c.Cookie(refreshCookieName)
	if err := h.service.Logout(c.Request.Context(), refreshToken); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  http.StatusInternalServerError,
			"message": "gagal mencabut refresh token",
		})
		return
	}
	h.clearAuthCookies(c)

	c.JSON(http.StatusOK, gin.H{
		"status":  http.StatusOK,
		"message": "logout berhasil",
	})
}

const (
	accessCookieName  = "access_token"
	refreshCookieName = "refresh_token"
)

func (h *Handler) setAuthCookies(c *gin.Context, tokens *TokenPair) {
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     accessCookieName,
		Value:    tokens.AccessToken,
		Path:     "/api/v1",
		MaxAge:   int(accessTokenTTL.Seconds()),
		HttpOnly: true,
		Secure:   h.cookieSecure,
		SameSite: http.SameSiteLaxMode,
	})
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     refreshCookieName,
		Value:    tokens.RefreshToken,
		Path:     "/api/v1/auth",
		MaxAge:   int(refreshTokenTTL.Seconds()),
		HttpOnly: true,
		Secure:   h.cookieSecure,
		SameSite: http.SameSiteLaxMode,
	})
}

func (h *Handler) clearAuthCookies(c *gin.Context) {
	for _, cookie := range []struct {
		name string
		path string
	}{{accessCookieName, "/api/v1"}, {refreshCookieName, "/api/v1/auth"}} {
		http.SetCookie(c.Writer, &http.Cookie{
			Name:     cookie.name,
			Value:    "",
			Path:     cookie.path,
			MaxAge:   -1,
			HttpOnly: true,
			Secure:   h.cookieSecure,
			SameSite: http.SameSiteLaxMode,
		})
	}
}

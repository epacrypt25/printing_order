package users

import (
	"log"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service *UserService
}

func NewHandler(service *UserService) *Handler {
	return &Handler{service: service}
}

func (h *Handler) CreateUser(c *gin.Context) {
	var body RegisterRequest

	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  http.StatusBadRequest,
			"message": "username, valid email, and password (minimum 8 characters) are required",
		})
		return
	}

	username := strings.TrimSpace(body.Username)

	req := Users{
		Username: username,
		Email:    strings.TrimSpace(body.Email),
		// Public registration must never be able to choose or escalate its role.
		RoleID:   RoleUserID,
		Password: body.Password,
		IsActive: true,
	}

	id, err := h.service.Create(c.Request.Context(), &req)
	if err != nil {
		log.Println("ERROR:", err)

		if strings.Contains(err.Error(), "already exists") {
			c.JSON(http.StatusBadRequest, gin.H{
				"status":  http.StatusBadRequest,
				"message": "email atau username sudah digunakan",
			})
			return
		}

		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  http.StatusInternalServerError,
			"message": "internal server error",
		})
		return
	}

	log.Println("SUCCESS:", id)

	c.JSON(http.StatusCreated, gin.H{
		"status":  http.StatusCreated,
		"message": "user registered successfully",
	})
}

func (h *Handler) VerifyEmail(c *gin.Context) {
	token := c.Query("token")
	if token == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  http.StatusBadRequest,
			"message": "token wajib diisi",
		})
		return
	}

	if err := h.service.VerifyEmail(c.Request.Context(), token); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  http.StatusBadRequest,
			"message": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  http.StatusOK,
		"message": "akun berhasil diaktifkan",
	})
}

func (h *Handler) UpdateMe(c *gin.Context) {
	var body UpdateMeRequest
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  http.StatusBadRequest,
			"message": "nama pengguna dan email yang valid wajib diisi",
		})
		return
	}

	username := strings.TrimSpace(body.Username)
	email := strings.TrimSpace(body.Email)
	if username == "" {
		c.JSON(http.StatusBadRequest, gin.H{"status": http.StatusBadRequest, "message": "nama pengguna wajib diisi"})
		return
	}

	user, err := h.service.UpdateMe(c.Request.Context(), c.GetString("user_id"), username, email)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": http.StatusBadRequest, "message": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  http.StatusOK,
		"message": "informasi akun berhasil diperbarui",
		"data": gin.H{
			"id": user.ID, "username": user.Username, "email": user.Email,
			"role_id": user.RoleID, "role": user.Role,
		},
	})
}

func (h *Handler) List(c *gin.Context) {
	users, err := h.service.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  http.StatusInternalServerError,
			"message": "gagal mengambil daftar pengguna",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  http.StatusOK,
		"message": "success",
		"data":    users,
	})
}

package profile_users

import (
	"database/sql"
	"errors"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) CreateMine(c *gin.Context) {
	h.create(c, c.GetString("user_id"))
}

func (h *Handler) CreateForUser(c *gin.Context) {
	h.create(c, strings.TrimSpace(c.Param("users_id")))
}

func (h *Handler) create(c *gin.Context, userID string) {
	var request ProfileUserRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		respond(c, http.StatusBadRequest, "gender, religion, dan education wajib diisi sesuai batas panjang", nil)
		return
	}
	request = cleanRequest(request)
	if !validRequest(request) {
		respond(c, http.StatusBadRequest, "gender, religion, dan education tidak boleh kosong", nil)
		return
	}
	profile, err := h.service.Create(c.Request.Context(), userID, &request)
	if err != nil {
		if errors.Is(err, ErrAlreadyExists) {
			respond(c, http.StatusConflict, "profile untuk user ini sudah ada", nil)
			return
		}
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "user tidak ditemukan", nil)
			return
		}
		if errors.Is(err, ErrUserNotFound) {
			respond(c, http.StatusNotFound, "user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal membuat profile user", nil)
		return
	}
	respond(c, http.StatusCreated, "profile user berhasil dibuat", profile)
}

func (h *Handler) GetMine(c *gin.Context) {
	h.get(c, c.GetString("user_id"))
}

func (h *Handler) GetByUserID(c *gin.Context) {
	userID, ok := h.authorizedUserID(c)
	if !ok {
		return
	}
	h.get(c, userID)
}

func (h *Handler) get(c *gin.Context, userID string) {
	profile, err := h.service.Get(c.Request.Context(), userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "profile user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal mengambil profile user", nil)
		return
	}
	respond(c, http.StatusOK, "success", profile)
}

func (h *Handler) List(c *gin.Context) {
	profiles, err := h.service.List(c.Request.Context())
	if err != nil {
		respond(c, http.StatusInternalServerError, "gagal mengambil daftar profile user", nil)
		return
	}
	respond(c, http.StatusOK, "success", profiles)
}

func (h *Handler) UpdateMine(c *gin.Context) {
	h.update(c, c.GetString("user_id"))
}

func (h *Handler) UpdateByUserID(c *gin.Context) {
	userID, ok := h.authorizedUserID(c)
	if !ok {
		return
	}
	h.update(c, userID)
}

func (h *Handler) update(c *gin.Context, userID string) {
	var request ProfileUserRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		respond(c, http.StatusBadRequest, "gender, religion, dan education wajib diisi sesuai batas panjang", nil)
		return
	}
	request = cleanRequest(request)
	if !validRequest(request) {
		respond(c, http.StatusBadRequest, "gender, religion, dan education tidak boleh kosong", nil)
		return
	}
	profile, err := h.service.Update(c.Request.Context(), userID, &request)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "profile user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal memperbarui profile user", nil)
		return
	}
	respond(c, http.StatusOK, "profile user berhasil diperbarui", profile)
}

func (h *Handler) DeleteMine(c *gin.Context) {
	h.delete(c, c.GetString("user_id"))
}

func (h *Handler) DeleteByUserID(c *gin.Context) {
	userID, ok := h.authorizedUserID(c)
	if !ok {
		return
	}
	h.delete(c, userID)
}

func (h *Handler) delete(c *gin.Context, userID string) {
	if err := h.service.Delete(c.Request.Context(), userID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "profile user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal menghapus profile user", nil)
		return
	}
	respond(c, http.StatusOK, "profile user berhasil dihapus", nil)
}

func (h *Handler) authorizedUserID(c *gin.Context) (string, bool) {
	requestedID := strings.TrimSpace(c.Param("users_id"))
	if requestedID == "" {
		respond(c, http.StatusBadRequest, "users_id wajib diisi", nil)
		return "", false
	}
	if !isAdmin(c.GetString("role")) && c.GetString("user_id") != requestedID {
		respond(c, http.StatusForbidden, "forbidden: profile hanya dapat diakses pemilik atau admin", nil)
		return "", false
	}
	return requestedID, true
}

func cleanRequest(request ProfileUserRequest) ProfileUserRequest {
	request.Gender = strings.TrimSpace(request.Gender)
	request.Religion = strings.TrimSpace(request.Religion)
	request.Education = strings.TrimSpace(request.Education)
	return request
}

func validRequest(request ProfileUserRequest) bool {
	return request.Gender != "" && request.Religion != "" && request.Education != ""
}

func isAdmin(role string) bool {
	return strings.EqualFold(strings.TrimSpace(role), "admin")
}

func respond(c *gin.Context, status int, message string, data any) {
	response := gin.H{"status": status, "message": message}
	if data != nil {
		response["data"] = data
	}
	c.JSON(status, response)
}

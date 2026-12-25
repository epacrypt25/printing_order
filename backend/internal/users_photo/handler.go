package users_photo

import (
	"database/sql"
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"strconv"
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

func (h *Handler) UploadMine(c *gin.Context) {
	h.upload(c, c.GetString("user_id"))
}

func (h *Handler) UploadForUser(c *gin.Context) {
	h.upload(c, strings.TrimSpace(c.Param("users_id")))
}

func (h *Handler) upload(c *gin.Context, userID string) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxPhotoUploadBytes+maxMultipartOverhead)
	fileHeader, err := c.FormFile("photo")
	if err != nil {
		respond(c, http.StatusBadRequest, "kirim file gambar melalui field multipart 'photo' (maksimal 5 MB)", nil)
		return
	}

	isActive := true
	if value := c.PostForm("is_active"); value != "" {
		isActive, err = strconv.ParseBool(value)
		if err != nil {
			respond(c, http.StatusBadRequest, "is_active harus bernilai true atau false", nil)
			return
		}
	}

	photoURL, savedPath, err := saveUploadedImage(fileHeader)
	if err != nil {
		respond(c, http.StatusBadRequest, err.Error(), nil)
		return
	}
	photo, err := h.service.Create(c.Request.Context(), userID, &CreateRequest{
		PhotoURL: photoURL,
		IsActive: &isActive,
	})
	if err != nil {
		_ = os.Remove(savedPath)
		if errors.Is(err, ErrUserNotFound) {
			respond(c, http.StatusNotFound, "user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal menyimpan foto user", nil)
		return
	}
	respond(c, http.StatusCreated, "foto berhasil diunggah", photo)
}

func (h *Handler) create(c *gin.Context, userID string) {
	var request CreateRequest
	if err := c.ShouldBindJSON(&request); err != nil || !validPhotoURL(request.PhotoURL) {
		respond(c, http.StatusBadRequest, "photo_url wajib diisi dan maksimal 65535 byte", nil)
		return
	}
	photo, err := h.service.Create(c.Request.Context(), userID, &request)
	if err != nil {
		if errors.Is(err, ErrUserNotFound) {
			respond(c, http.StatusNotFound, "user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal membuat foto user", nil)
		return
	}
	respond(c, http.StatusCreated, "foto user berhasil dibuat", photo)
}

func (h *Handler) GetMine(c *gin.Context) {
	h.list(c, c.GetString("user_id"), false)
}

func (h *Handler) GetForUser(c *gin.Context) {
	h.list(c, strings.TrimSpace(c.Param("users_id")), true)
}

func (h *Handler) List(c *gin.Context) {
	h.list(c, "", true)
}

func (h *Handler) list(c *gin.Context, ownerID string, isAdmin bool) {
	photos, err := h.service.List(c.Request.Context(), ownerID, isAdmin)
	if err != nil {
		respond(c, http.StatusInternalServerError, "gagal mengambil foto user", nil)
		return
	}
	respond(c, http.StatusOK, "success", photos)
}

func (h *Handler) GetByID(c *gin.Context) {
	photo, err := h.service.Get(c.Request.Context(), c.Param("id"), c.GetString("user_id"), isAdmin(c))
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "foto user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal mengambil foto user", nil)
		return
	}
	respond(c, http.StatusOK, "success", photo)
}

func (h *Handler) Update(c *gin.Context) {
	var request UpdateRequest
	if err := c.ShouldBindJSON(&request); err != nil || !validPhotoURL(request.PhotoURL) || request.IsActive == nil {
		respond(c, http.StatusBadRequest, "photo_url dan is_active wajib diisi; photo_url maksimal 65535 byte", nil)
		return
	}
	photo, err := h.service.Update(c.Request.Context(), c.Param("id"), c.GetString("user_id"), isAdmin(c), &request)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "foto user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal memperbarui foto user", nil)
		return
	}
	respond(c, http.StatusOK, "foto user berhasil diperbarui", photo)
}

func (h *Handler) ReplaceUpload(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxPhotoUploadBytes+maxMultipartOverhead)
	fileHeader, err := c.FormFile("photo")
	if err != nil {
		respond(c, http.StatusBadRequest, "kirim file gambar melalui field multipart 'photo' (maksimal 5 MB)", nil)
		return
	}

	photoID := c.Param("id")
	ownerID := c.GetString("user_id")
	admin := isAdmin(c)
	oldPhoto, err := h.service.Get(c.Request.Context(), photoID, ownerID, admin)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "foto user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal mengambil foto user", nil)
		return
	}

	photoURL, savedPath, err := saveUploadedImage(fileHeader)
	if err != nil {
		respond(c, http.StatusBadRequest, err.Error(), nil)
		return
	}
	request := &UpdateRequest{PhotoURL: photoURL, IsActive: &oldPhoto.IsActive}
	updated, err := h.service.Update(c.Request.Context(), photoID, ownerID, admin, request)
	if err != nil {
		_ = os.Remove(savedPath)
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "foto user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal mengganti foto user", nil)
		return
	}
	removeUploadedImage(oldPhoto.PhotoURL)
	respond(c, http.StatusOK, "foto user berhasil diganti", updated)
}

func (h *Handler) Delete(c *gin.Context) {
	photoID := c.Param("id")
	ownerID := c.GetString("user_id")
	admin := isAdmin(c)
	photo, err := h.service.Get(c.Request.Context(), photoID, ownerID, admin)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "foto user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal mengambil foto user", nil)
		return
	}
	if err := h.service.Delete(c.Request.Context(), photoID, ownerID, admin); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			respond(c, http.StatusNotFound, "foto user tidak ditemukan", nil)
			return
		}
		respond(c, http.StatusInternalServerError, "gagal menghapus foto user", nil)
		return
	}
	removeUploadedImage(photo.PhotoURL)
	respond(c, http.StatusOK, "foto user berhasil dihapus", nil)
}

const (
	UploadDir            = "uploads/user-photos"
	maxPhotoUploadBytes  = 5 << 20
	maxMultipartOverhead = 1 << 20
)

func saveUploadedImage(fileHeader *multipart.FileHeader) (string, string, error) {
	return saveUploadedImageTo(fileHeader, UploadDir)
}

func saveUploadedImageTo(fileHeader *multipart.FileHeader, uploadDir string) (string, string, error) {
	source, err := fileHeader.Open()
	if err != nil {
		return "", "", fmt.Errorf("gagal membaca file upload")
	}
	defer source.Close()

	data, err := io.ReadAll(io.LimitReader(source, maxPhotoUploadBytes+1))
	if err != nil {
		return "", "", fmt.Errorf("gagal membaca file upload")
	}
	if len(data) == 0 {
		return "", "", fmt.Errorf("file gambar tidak boleh kosong")
	}
	if len(data) > maxPhotoUploadBytes {
		return "", "", fmt.Errorf("ukuran foto maksimal 5 MB")
	}

	contentType := http.DetectContentType(data[:min(len(data), 512)])
	extension, ok := map[string]string{
		"image/jpeg": ".jpg",
		"image/png":  ".png",
		"image/gif":  ".gif",
		"image/webp": ".webp",
	}[contentType]
	if !ok {
		return "", "", fmt.Errorf("format foto harus JPEG, PNG, GIF, atau WebP")
	}

	id, err := generateUUID()
	if err != nil {
		return "", "", fmt.Errorf("gagal membuat nama file foto")
	}
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		return "", "", fmt.Errorf("gagal menyiapkan penyimpanan foto")
	}
	filename := id + extension
	savedPath := filepath.Join(uploadDir, filename)
	file, err := os.OpenFile(savedPath, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0644)
	if err != nil {
		return "", "", fmt.Errorf("gagal menyimpan foto")
	}
	if _, err := file.Write(data); err != nil {
		_ = file.Close()
		_ = os.Remove(savedPath)
		return "", "", fmt.Errorf("gagal menyimpan foto")
	}
	if err := file.Close(); err != nil {
		_ = os.Remove(savedPath)
		return "", "", fmt.Errorf("gagal menyimpan foto")
	}

	return "/uploads/user-photos/" + filename, savedPath, nil
}

func removeUploadedImage(photoURL string) {
	parsed, err := url.Parse(photoURL)
	if err != nil {
		return
	}
	cleanPath := path.Clean(parsed.Path)
	const publicPrefix = "/uploads/user-photos/"
	if !strings.HasPrefix(cleanPath, publicPrefix) {
		return
	}
	filename := strings.TrimPrefix(cleanPath, publicPrefix)
	if filename == "" || filepath.Base(filename) != filename {
		return
	}
	_ = os.Remove(filepath.Join(UploadDir, filename))
}

func isAdmin(c *gin.Context) bool {
	return strings.EqualFold(strings.TrimSpace(c.GetString("role")), "admin")
}

func respond(c *gin.Context, status int, message string, data any) {
	response := gin.H{"status": status, "message": message}
	if data != nil {
		response["data"] = data
	}
	c.JSON(status, response)
}

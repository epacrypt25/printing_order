package products

import (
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

func (h *Handler) List(c *gin.Context) {
	items, err := h.service.List(c.Request.Context())
	if err != nil {
		respondError(c, http.StatusInternalServerError, "gagal mengambil daftar produk")
		return
	}
	respond(c, http.StatusOK, "success", items)
}

func (h *Handler) GetByID(c *gin.Context) {
	product, err := h.service.GetByID(c.Request.Context(), productID(c))
	if err != nil {
		respondProductError(c, err, "gagal mengambil produk")
		return
	}
	respond(c, http.StatusOK, "success", product)
}

func (h *Handler) Create(c *gin.Context) {
	var request ProductRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		respondError(c, http.StatusBadRequest, "nama produk wajib diisi dan harga harus lebih dari 0")
		return
	}
	request.NameProduct = strings.TrimSpace(request.NameProduct)
	if request.NameProduct == "" {
		respondError(c, http.StatusBadRequest, "nama produk wajib diisi")
		return
	}

	product, err := h.service.Create(c.Request.Context(), &request)
	if err != nil {
		respondError(c, http.StatusInternalServerError, "gagal membuat produk")
		return
	}
	respond(c, http.StatusCreated, "produk berhasil dibuat", product)
}

func (h *Handler) Update(c *gin.Context) {
	var request ProductRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		respondError(c, http.StatusBadRequest, "nama produk wajib diisi dan harga harus lebih dari 0")
		return
	}
	request.NameProduct = strings.TrimSpace(request.NameProduct)
	if request.NameProduct == "" {
		respondError(c, http.StatusBadRequest, "nama produk wajib diisi")
		return
	}

	product, err := h.service.Update(c.Request.Context(), productID(c), &request)
	if err != nil {
		respondProductError(c, err, "gagal memperbarui produk")
		return
	}
	respond(c, http.StatusOK, "produk berhasil diperbarui", product)
}

func (h *Handler) Delete(c *gin.Context) {
	if err := h.service.Delete(c.Request.Context(), productID(c)); err != nil {
		respondProductError(c, err, "gagal menghapus produk")
		return
	}
	respond(c, http.StatusOK, "produk berhasil dihapus", nil)
}

func productID(c *gin.Context) string {
	return strings.TrimSpace(c.Param("id"))
}

func respondProductError(c *gin.Context, err error, fallback string) {
	if errors.Is(err, ErrNotFound) {
		respondError(c, http.StatusNotFound, "produk tidak ditemukan")
		return
	}
	respondError(c, http.StatusInternalServerError, fallback)
}

func respond(c *gin.Context, status int, message string, data any) {
	response := gin.H{"status": status, "message": message}
	if data != nil {
		response["data"] = data
	}
	c.JSON(status, response)
}

func respondError(c *gin.Context, status int, message string) {
	respond(c, status, message, nil)
}

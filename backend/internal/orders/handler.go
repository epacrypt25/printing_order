package orders

import (
	"errors"
	"fmt"
	"io"
	"log"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"printing-backend/internal/balance"
)

const (
	UploadDir            = "uploads/order-files"
	maxOrderFileBytes    = 20 << 20
	maxMultipartOverhead = 1 << 20
)

type Handler struct {
	service *Service
}

var validStatuses = map[string]bool{
	"pending": true, "paid": true, "confirmed": true, "processing": true,
	"printing": true, "shipping": true, "completed": true, "cancelled": true,
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Create(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxOrderFileBytes+maxMultipartOverhead)
	quantity, err := strconv.Atoi(strings.TrimSpace(c.PostForm("quantity")))
	if err != nil || quantity < 1 {
		respondError(c, http.StatusBadRequest, "quantity harus berupa angka minimal 1")
		return
	}

	input := &CreateInput{
		ProductID:       strings.TrimSpace(c.PostForm("product_id")),
		Quantity:        quantity,
		RecipientName:   strings.TrimSpace(c.PostForm("recipient_name")),
		RecipientPhone:  strings.TrimSpace(c.PostForm("recipient_phone")),
		ShippingAddress: strings.TrimSpace(c.PostForm("shipping_address")),
		Notes:           strings.TrimSpace(c.PostForm("notes")),
		Specifications:  c.PostForm("specifications"),
	}
	if input.ProductID == "" || input.RecipientName == "" || input.RecipientPhone == "" || input.ShippingAddress == "" {
		respondError(c, http.StatusBadRequest, "produk dan data penerima wajib diisi")
		return
	}

	fileHeader, err := c.FormFile("design_file")
	if err != nil {
		respondError(c, http.StatusBadRequest, "file desain wajib diunggah")
		return
	}
	fileURL, savedPath, contentType, err := saveOrderFile(fileHeader)
	if err != nil {
		respondError(c, http.StatusBadRequest, err.Error())
		return
	}
	input.File = &OrderFile{
		FileName: fileHeader.Filename,
		FileURL:  fileURL,
		FileType: contentType,
		FileSize: fileHeader.Size,
	}

	order, err := h.service.Create(c.Request.Context(), c.GetString("user_id"), input)
	if err != nil {
		log.Printf("create order failed: user_id=%s product_id=%s quantity=%d error=%v", c.GetString("user_id"), input.ProductID, input.Quantity, err)
		_ = os.Remove(savedPath)
		if errors.Is(err, ErrProductNotFound) {
			respondError(c, http.StatusNotFound, "produk tidak ditemukan")
			return
		}
		if errors.Is(err, balance.ErrInsufficientFunds) {
			respondError(c, http.StatusPaymentRequired, "saldo tidak mencukupi, silakan top up terlebih dahulu")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal membuat pesanan")
		return
	}
	respond(c, http.StatusCreated, "pesanan berhasil dibuat", order)
}

func (h *Handler) List(c *gin.Context) {
	orders, err := h.service.List(c.Request.Context(), c.GetString("user_id"))
	if err != nil {
		respondError(c, http.StatusInternalServerError, "gagal mengambil daftar pesanan")
		return
	}
	respond(c, http.StatusOK, "success", orders)
}

func (h *Handler) GetByID(c *gin.Context) {
	order, err := h.service.GetByID(c.Request.Context(), c.GetString("user_id"), strings.TrimSpace(c.Param("id")))
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			respondError(c, http.StatusNotFound, "pesanan tidak ditemukan")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal mengambil pesanan")
		return
	}
	respond(c, http.StatusOK, "success", order)
}

func (h *Handler) AdminList(c *gin.Context) {
	items, err := h.service.ListAll(c.Request.Context())
	if err != nil {
		respondError(c, http.StatusInternalServerError, "gagal mengambil semua pesanan")
		return
	}
	respond(c, http.StatusOK, "success", items)
}

func (h *Handler) AdminGetByID(c *gin.Context) {
	order, err := h.service.GetByIDAdmin(c.Request.Context(), strings.TrimSpace(c.Param("id")))
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			respondError(c, http.StatusNotFound, "pesanan tidak ditemukan")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal mengambil pesanan")
		return
	}
	respond(c, http.StatusOK, "success", order)
}

func (h *Handler) AdminUpdateStatus(c *gin.Context) {
	var body struct {
		Status string `json:"status" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil || !validStatuses[body.Status] {
		respondError(c, http.StatusBadRequest, "status pesanan tidak valid")
		return
	}
	order, err := h.service.UpdateStatus(c.Request.Context(), strings.TrimSpace(c.Param("id")), body.Status)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			respondError(c, http.StatusNotFound, "pesanan tidak ditemukan")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal memperbarui status pesanan")
		return
	}
	respond(c, http.StatusOK, "status pesanan berhasil diperbarui", order)
}

func saveOrderFile(fileHeader *multipart.FileHeader) (string, string, string, error) {
	source, err := fileHeader.Open()
	if err != nil {
		return "", "", "", fmt.Errorf("gagal membaca file desain")
	}
	defer source.Close()
	data, err := io.ReadAll(io.LimitReader(source, maxOrderFileBytes+1))
	if err != nil || len(data) == 0 {
		return "", "", "", fmt.Errorf("file desain tidak boleh kosong")
	}
	if len(data) > maxOrderFileBytes {
		return "", "", "", fmt.Errorf("ukuran file desain maksimal 20 MB")
	}
	contentType := http.DetectContentType(data[:min(len(data), 512)])
	extensions := map[string]string{
		"application/pdf": ".pdf",
		"image/jpeg":      ".jpg",
		"image/png":       ".png",
	}
	extension, ok := extensions[contentType]
	if !ok {
		return "", "", "", fmt.Errorf("format file harus PDF, PNG, atau JPG")
	}
	id, err := newUUID()
	if err != nil {
		return "", "", "", err
	}
	if err := os.MkdirAll(UploadDir, 0755); err != nil {
		return "", "", "", fmt.Errorf("gagal menyiapkan penyimpanan file")
	}
	filename := id + extension
	savedPath := filepath.Join(UploadDir, filename)
	if err := os.WriteFile(savedPath, data, 0644); err != nil {
		return "", "", "", fmt.Errorf("gagal menyimpan file desain")
	}
	return "/uploads/order-files/" + filename, savedPath, contentType, nil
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

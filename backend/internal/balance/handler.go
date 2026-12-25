package balance

import (
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service    *Service
	danaNumber string
}

func NewHandler(service *Service, danaNumber string) *Handler {
	return &Handler{service: service, danaNumber: danaNumber}
}

func (h *Handler) PaymentMethods(c *gin.Context) {
	respond(c, http.StatusOK, "success", gin.H{"dana_number": h.danaNumber})
}

func (h *Handler) GetMine(c *gin.Context) {
	item, err := h.service.Get(c.Request.Context(), c.GetString("user_id"))
	if err != nil {
		respondError(c, http.StatusInternalServerError, "gagal mengambil saldo")
		return
	}
	respond(c, http.StatusOK, "success", item)
}

func (h *Handler) CreateTopUp(c *gin.Context) {
	amount, err := strconv.ParseFloat(strings.TrimSpace(c.PostForm("amount")), 64)
	if err != nil || amount <= 0 {
		respondError(c, http.StatusBadRequest, "nominal top up harus lebih dari 0")
		return
	}
	fileHeader, err := c.FormFile("proof")
	if err != nil {
		respondError(c, http.StatusBadRequest, "foto bukti pembayaran wajib diunggah")
		return
	}
	proofURL, savedPath, err := saveProofImage(fileHeader)
	if err != nil {
		respondError(c, http.StatusBadRequest, err.Error())
		return
	}
	request := CreateTopUpRequest{Amount: amount, PaymentMethod: c.PostForm("payment_method"), ProofURL: proofURL}
	item, err := h.service.CreateTopUp(c.Request.Context(), c.GetString("user_id"), &request)
	if err != nil {
		_ = os.Remove(savedPath)
		if errors.Is(err, ErrInvalidMethod) {
			respondError(c, http.StatusBadRequest, "metode pembayaran harus qris atau dana")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal membuat permintaan top up")
		return
	}
	respond(c, http.StatusCreated, "permintaan top up berhasil dibuat", item)
}

func saveProofImage(fileHeader *multipart.FileHeader) (string, string, error) {
	const maxSize = 5 << 20
	source, err := fileHeader.Open()
	if err != nil {
		return "", "", fmt.Errorf("gagal membaca foto bukti pembayaran")
	}
	defer source.Close()
	data, err := io.ReadAll(io.LimitReader(source, maxSize+1))
	if err != nil || len(data) == 0 {
		return "", "", fmt.Errorf("foto bukti pembayaran tidak boleh kosong")
	}
	if len(data) > maxSize {
		return "", "", fmt.Errorf("ukuran foto maksimal 5 MB")
	}
	contentType := http.DetectContentType(data[:min(len(data), 512)])
	extensions := map[string]string{"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
	extension, ok := extensions[contentType]
	if !ok {
		return "", "", fmt.Errorf("format foto harus JPG, PNG, atau WebP")
	}
	id, err := newUUID()
	if err != nil {
		return "", "", err
	}
	const uploadDir = "uploads/topups"
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		return "", "", fmt.Errorf("gagal menyiapkan penyimpanan foto")
	}
	filename := id + extension
	savedPath := filepath.Join(uploadDir, filename)
	if err := os.WriteFile(savedPath, data, 0644); err != nil {
		return "", "", fmt.Errorf("gagal menyimpan foto bukti")
	}
	return "/uploads/topups/" + filename, savedPath, nil
}

func (h *Handler) ListTopUps(c *gin.Context) {
	items, err := h.service.ListTopUps(c.Request.Context(), c.GetString("user_id"))
	if err != nil {
		respondError(c, http.StatusInternalServerError, "gagal mengambil riwayat top up")
		return
	}
	respond(c, http.StatusOK, "success", items)
}

func (h *Handler) AdminListTopUps(c *gin.Context) {
	items, err := h.service.ListAllTopUps(c.Request.Context())
	if err != nil {
		respondError(c, http.StatusInternalServerError, "gagal mengambil daftar top up")
		return
	}
	respond(c, http.StatusOK, "success", items)
}

func (h *Handler) AdminApproveTopUp(c *gin.Context) {
	item, err := h.service.ApproveTopUp(c.Request.Context(), strings.TrimSpace(c.Param("id")), c.GetString("user_id"))
	if err != nil {
		if errors.Is(err, ErrTopUpNotFound) {
			respondError(c, http.StatusNotFound, "top up tidak ditemukan")
			return
		}
		if errors.Is(err, ErrInvalidTopUpState) {
			respondError(c, http.StatusConflict, "top up sudah diproses sebelumnya")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal menyetujui top up")
		return
	}
	respond(c, http.StatusOK, "top up disetujui dan saldo berhasil ditambahkan", item)
}

func (h *Handler) AdminRejectTopUp(c *gin.Context) {
	var request struct {
		Reason string `json:"reason"`
	}
	if err := c.ShouldBindJSON(&request); err != nil {
		respondError(c, http.StatusBadRequest, "reason tidak valid")
		return
	}
	item, err := h.service.RejectTopUp(c.Request.Context(), strings.TrimSpace(c.Param("id")), c.GetString("user_id"), request.Reason)
	if err != nil {
		if errors.Is(err, ErrInvalidTopUpState) {
			respondError(c, http.StatusConflict, "top up sudah diproses sebelumnya")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal menolak top up")
		return
	}
	respond(c, http.StatusOK, "top up ditolak", item)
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

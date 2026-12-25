package settings

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Handler struct{ service *Service }

func NewHandler(service *Service) *Handler { return &Handler{service: service} }

func (h *Handler) Get(c *gin.Context) {
	item, err := h.service.Get(c.Request.Context())
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			respondError(c, http.StatusNotFound, "pengaturan belum tersedia")
			return
		}
		respondError(c, http.StatusInternalServerError, "gagal mengambil pengaturan")
		return
	}
	respond(c, http.StatusOK, "success", item)
}

func (h *Handler) Update(c *gin.Context) {
	var request UpdateRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		respondError(c, http.StatusBadRequest, "format pengaturan tidak valid")
		return
	}
	item, err := h.service.Update(c.Request.Context(), &request)
	if err != nil {
		respondError(c, http.StatusBadRequest, err.Error())
		return
	}
	respond(c, http.StatusOK, "pengaturan berhasil diperbarui", item)
}

func respond(c *gin.Context, status int, message string, data any) {
	response := gin.H{"status": status, "message": message}
	if data != nil {
		response["data"] = data
	}
	c.JSON(status, response)
}

func respondError(c *gin.Context, status int, message string) { respond(c, status, message, nil) }

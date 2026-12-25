package users_photo

import (
	"bytes"
	"mime/multipart"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestRegisterRoutes(t *testing.T) {
	gin.SetMode(gin.TestMode)
	RegisterRoutes(gin.New(), NewHandler(NewService(nil)))
}

func TestGenerateUUID(t *testing.T) {
	id, err := generateUUID()
	if err != nil {
		t.Fatalf("generateUUID() error = %v", err)
	}
	if len(id) != 36 || id[8] != '-' || id[13] != '-' || id[18] != '-' || id[23] != '-' {
		t.Fatalf("generateUUID() returned malformed UUID %q", id)
	}
	if id[14] != '4' {
		t.Fatalf("generateUUID() version = %q, want 4", id[14])
	}
}

func TestSaveUploadedImageTo(t *testing.T) {
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)
	part, err := writer.CreateFormFile("photo", "avatar.png")
	if err != nil {
		t.Fatalf("CreateFormFile() error = %v", err)
	}
	if _, err := part.Write([]byte("\x89PNG\r\n\x1a\nimage data")); err != nil {
		t.Fatalf("write multipart file: %v", err)
	}
	if err := writer.Close(); err != nil {
		t.Fatalf("close multipart writer: %v", err)
	}

	req := httptest.NewRequest("POST", "/", &body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	if err := req.ParseMultipartForm(1 << 20); err != nil {
		t.Fatalf("ParseMultipartForm() error = %v", err)
	}
	fileHeader := req.MultipartForm.File["photo"][0]
	dir := t.TempDir()
	photoURL, savedPath, err := saveUploadedImageTo(fileHeader, dir)
	if err != nil {
		t.Fatalf("saveUploadedImageTo() error = %v", err)
	}
	if photoURL != "/uploads/user-photos/"+filepath.Base(savedPath) {
		t.Fatalf("photo URL = %q, does not point to uploaded file %q", photoURL, savedPath)
	}
	if _, err := os.Stat(savedPath); err != nil {
		t.Fatalf("uploaded file not stored: %v", err)
	}
}

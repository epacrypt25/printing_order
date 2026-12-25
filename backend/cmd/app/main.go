package main

import (
	"io"
	"log"
	"os"

	authservice "printing-backend/internal/auth"
	"printing-backend/internal/orders"
	"printing-backend/internal/products"
	"printing-backend/internal/settings"
	"printing-backend/pkg/config"
	"printing-backend/pkg/database"
	"printing-backend/pkg/router"

	"github.com/joho/godotenv"
)

func main() {
	_ = godotenv.Load()

	cfg := config.LoadConfig()
	if cfg.Port == "" {
		cfg.Port = "8080"
	}
	if len(cfg.JWTSecret) < 32 {
		log.Fatal("JWT_SECRET wajib dikonfigurasi dengan minimal 32 karakter")
	}

	dbConn, err := database.InitDB(cfg)
	if err != nil {
		log.Fatal(err)
	}
	defer dbConn.Close()
	if err := authservice.EnsureSessionSchema(dbConn); err != nil {
		log.Fatalf("gagal menyiapkan tabel refresh token: %v", err)
	}
	if err := products.EnsureSchema(dbConn); err != nil {
		log.Fatalf("gagal menyiapkan tabel product: %v", err)
	}
	if err := orders.EnsureSchema(dbConn); err != nil {
		log.Fatalf("gagal menyiapkan tabel orders: %v", err)
	}
	if err := settings.EnsureSchema(dbConn); err != nil {
		log.Fatalf("gagal menyiapkan tabel app_settings: %v", err)
	}
	if err := os.MkdirAll("logs", 0755); err == nil {
		file, err := os.OpenFile(
			"logs/app.log",
			os.O_CREATE|os.O_WRONLY|os.O_APPEND,
			0666,
		)
		if err == nil {
			defer file.Close()
			log.SetOutput(io.MultiWriter(os.Stdout, file))
		}
	}

	r := router.SetupRoutes(dbConn, cfg)

	log.Printf("Server berjalan di http://localhost:%s\n", cfg.Port)

	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatal(err)
	}
}

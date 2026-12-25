package router

import (
	"database/sql"
	"net/http"

	adminstats "printing-backend/internal/admin"
	authservice "printing-backend/internal/auth"
	"printing-backend/internal/balance"
	"printing-backend/internal/orders"
	"printing-backend/internal/products"
	"printing-backend/internal/profile_users"
	"printing-backend/internal/settings"
	"printing-backend/internal/users"
	"printing-backend/internal/users_photo"
	"printing-backend/pkg/config"
	"printing-backend/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(db *sql.DB, cfg config.Config) *gin.Engine {
	r := gin.Default()
	return SetupRoutesOn(r, db, &cfg)
}

func SetupRoutesOn(r *gin.Engine, db *sql.DB, cfg *config.Config) *gin.Engine {
	r.Static("/uploads/user-photos", users_photo.UploadDir)
	r.Static("/uploads/order-files", orders.UploadDir)
	r.Static("/uploads/topups", "uploads/topups")

	r.GET("/", func(c *gin.Context) {
		version := ""
		if cfg != nil {
			version = cfg.AppVersion
		}
		c.JSON(http.StatusOK, gin.H{
			"message": "server running",
			"version": version,
		})
	})

	r.GET("/health", func(c *gin.Context) {
		if db == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"status": "error",
				"db":     "nil",
			})
			return
		}

		if err := db.Ping(); err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"status": "error",
				"db":     "disconnected",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"status": "ok",
			"db":     "connected",
		})
	})

	if db != nil && cfg != nil {
		middleware.InitJWT(cfg.JWTSecret)
	}

	api := r.Group("/api/v1")
	{
		api.GET("/ping", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"message": "pong"})
		})

		if db != nil && cfg != nil {
			userRepo := users.NewRepository(db)
			userService := users.NewUserService(userRepo, cfg.VerifySecret)
			userHandler := users.NewHandler(userService)
			users.RegisterRoutes(api, userHandler)

			authRepo := authservice.NewAuthRepository(db)
			authService := authservice.NewAuthService(authRepo, userRepo)
			authHandler := authservice.NewHandler(authService, cfg.CookieSecure)
			authservice.AuthPublicRoutes(api, authHandler)
			protected := api.Group("", middleware.AuthMiddleware())
			authservice.AuthProtectedRoutes(protected, authHandler)
			users.RegisterProtectedRoutes(protected, userHandler)

			adminStatsRepo := adminstats.NewRepository(db)
			adminStatsService := adminstats.NewService(adminStatsRepo)
			adminStatsHandler := adminstats.NewHandler(adminStatsService)
			adminstats.RegisterRoutes(protected, adminStatsHandler)

			profileRepo := profile_users.NewRepository(db)
			profileService := profile_users.NewService(profileRepo)
			profileHandler := profile_users.NewHandler(profileService)
			profile_users.RegisterRoutes(protected, profileHandler)

			userPhotoRepo := users_photo.NewRepository(db)
			userPhotoService := users_photo.NewService(userPhotoRepo)
			userPhotoHandler := users_photo.NewHandler(userPhotoService)
			users_photo.RegisterRoutes(protected, userPhotoHandler)

			productRepo := products.NewRepository(db)
			productService := products.NewService(productRepo)
			productHandler := products.NewHandler(productService)
			products.RegisterRoutes(protected, productHandler)

			orderRepo := orders.NewRepository(db)
			orderService := orders.NewService(orderRepo)
			orderHandler := orders.NewHandler(orderService)
			orders.RegisterRoutes(protected, orderHandler)

			balanceRepo := balance.NewRepository(db)
			balanceService := balance.NewService(balanceRepo)
			balanceHandler := balance.NewHandler(balanceService, cfg.DanaNumber)
			balance.RegisterRoutes(protected, balanceHandler)

			settingsRepo := settings.NewRepository(db)
			settingsService := settings.NewService(settingsRepo)
			settingsHandler := settings.NewHandler(settingsService)
			settings.RegisterRoutes(protected, settingsHandler)
		}
	}

	return r
}

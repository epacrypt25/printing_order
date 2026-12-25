package config

import (
	"os"
	"strings"
)

const AppVersion = "1.0.0"

type Config struct {
	DBUser       string
	DBPassword   string
	DBHost       string
	DBPort       string
	DBName       string
	Port         string
	AppVersion   string
	AppBaseURL   string
	VerifySecret string
	SMTPHost     string
	SMTPPort     string
	SMTPUser     string
	SMTPPass     string
	SMTPFrom     string
	JWTSecret    string
	CookieSecure bool
	DanaNumber   string
}

func LoadConfig() Config {
	return Config{
		DBUser:       getEnv("DB_USER", "root"),
		DBPassword:   getEnv("DB_PASSWORD", ""),
		DBHost:       getEnv("DB_HOST", "127.0.0.1"),
		DBPort:       getEnv("DB_PORT", "3306"),
		DBName:       getEnv("DB_NAME", ""),
		Port:         getEnv("PORT", "8080"),
		AppVersion:   AppVersion,
		AppBaseURL:   getEnv("APP_BASE_URL", "http://localhost:8080"),
		VerifySecret: getEnv("VERIFY_SECRET", ""),
		SMTPHost:     getEnv("SMTP_HOST", ""),
		SMTPPort:     getEnv("SMTP_PORT", "587"),
		SMTPUser:     getEnv("SMTP_USER", ""),
		// Gmail app passwords are commonly copied with spaces between groups.
		SMTPPass:     strings.ReplaceAll(strings.TrimSpace(getEnv("SMTP_PASS", "")), " ", ""),
		SMTPFrom:     getEnv("SMTP_FROM", getEnv("SMTP_USER", "")),
		JWTSecret:    getEnv("JWT_SECRET", ""),
		CookieSecure: getEnv("COOKIE_SECURE", "false") == "true",
		DanaNumber:   getEnv("DANA_NUMBER", ""),
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists && value != "" {
		return value
	}
	return fallback
}

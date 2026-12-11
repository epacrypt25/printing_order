package config

import "os"

type Config struct {
	DBUser     string
	DBPassword string
	DBHost     string
	DBPort     string
	DBName     string
}

func Load() Config {
	return Config{
		DBUser:     getEnv("DB_USER", "uri6oZCEmC8BUone9"),
		DBPassword: getEnv("DB_PASSWORD", "fb626c605a7f419cd781a782"),
		DBHost:     getEnv("DB_HOST", "mysql-dbas-jkt-001.sumobase.my.id"),
		DBPort:     getEnv("DB_PORT", "63306"),
		DBName:     getEnv("DB_NAME", "db6a9a7c685f0e8a84"),
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists && value != "" {
		return value
	}
	return fallback
}

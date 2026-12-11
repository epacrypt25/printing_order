package main

import (
	"fmt"
	"log"

	"news-backend/pkg/config"
	"news-backend/pkg/database"
)

func main() {
	cfg := config.Load()

	db, err := database.NewMySQL(cfg)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	fmt.Println("Running Connection to MySQL Database")
}

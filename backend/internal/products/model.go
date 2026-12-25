package products

import "time"

type Product struct {
	ID          string    `json:"id"`
	NameProduct string    `json:"name_product"`
	Price       float64   `json:"price"`
	CreatedAt   time.Time `json:"created_at"`
}

type ProductRequest struct {
	NameProduct string  `json:"name_product" binding:"required,max=100"`
	Price       float64 `json:"price" binding:"required,gt=0"`
}

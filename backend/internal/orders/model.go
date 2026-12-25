package orders

import "time"

type Order struct {
	ID              string      `json:"id"`
	OrderCode       string      `json:"order_code"`
	UsersID         string      `json:"users_id"`
	CustomerName    string      `json:"customer_name,omitempty"`
	CustomerEmail   string      `json:"customer_email,omitempty"`
	Status          string      `json:"status"`
	PaymentStatus   string      `json:"payment_status"`
	PaymentMethod   string      `json:"payment_method,omitempty"`
	PaidAt          *time.Time  `json:"paid_at,omitempty"`
	Subtotal        float64     `json:"subtotal"`
	ShippingCost    float64     `json:"shipping_cost"`
	TotalAmount     float64     `json:"total_amount"`
	RecipientName   string      `json:"recipient_name"`
	RecipientPhone  string      `json:"recipient_phone"`
	ShippingAddress string      `json:"shipping_address"`
	Notes           string      `json:"notes,omitempty"`
	CreatedAt       time.Time   `json:"created_at"`
	UpdatedAt       time.Time   `json:"updated_at"`
	Items           []OrderItem `json:"items"`
	Files           []OrderFile `json:"files"`
}

type OrderItem struct {
	ID             string         `json:"id"`
	OrderID        string         `json:"order_id"`
	ProductID      *string        `json:"product_id,omitempty"`
	ProductName    string         `json:"product_name"`
	UnitPrice      float64        `json:"unit_price"`
	Quantity       int            `json:"quantity"`
	Subtotal       float64        `json:"subtotal"`
	Specifications map[string]any `json:"specifications,omitempty"`
}

type OrderFile struct {
	ID       string `json:"id"`
	OrderID  string `json:"order_id"`
	FileName string `json:"file_name"`
	FileURL  string `json:"file_url"`
	FileType string `json:"file_type,omitempty"`
	FileSize int64  `json:"file_size,omitempty"`
}

type CreateInput struct {
	ProductID       string
	Quantity        int
	RecipientName   string
	RecipientPhone  string
	ShippingAddress string
	Notes           string
	Specifications  string
	File            *OrderFile
}

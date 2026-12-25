package settings

import "time"

type AppSettings struct {
	ID                uint8     `json:"id"`
	AppName           string    `json:"app_name"`
	AppLogoURL        string    `json:"app_logo_url,omitempty"`
	DanaNumber        string    `json:"dana_number,omitempty"`
	OperationalStatus string    `json:"operational_status"`
	ShippingCost      float64   `json:"shipping_cost"`
	OrderStatuses     []string  `json:"order_statuses"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

type UpdateRequest struct {
	AppName           string   `json:"app_name"`
	AppLogoURL        string   `json:"app_logo_url"`
	DanaNumber        string   `json:"dana_number"`
	OperationalStatus string   `json:"operational_status"`
	ShippingCost      float64  `json:"shipping_cost"`
	OrderStatuses     []string `json:"order_statuses"`
}

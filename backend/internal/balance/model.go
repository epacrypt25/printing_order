package balance

import "time"

type Balance struct {
	IDSaldo   string    `json:"id_saldo"`
	UsersID   string    `json:"id_users"`
	Saldo     float64   `json:"saldo"`
	UpdatedAt time.Time `json:"updated_at"`
}

type TopUp struct {
	IDTopUp         string     `json:"id_topup"`
	UsersID         string     `json:"id_users"`
	Username        string     `json:"username,omitempty"`
	Email           string     `json:"email,omitempty"`
	Amount          float64    `json:"amount"`
	PaymentMethod   string     `json:"payment_method"`
	PaymentTarget   string     `json:"payment_target,omitempty"`
	QRISData        string     `json:"qris_data,omitempty"`
	ProofURL        string     `json:"proof_url,omitempty"`
	Status          string     `json:"status"`
	ReferenceCode   string     `json:"reference_code"`
	ReviewedBy      string     `json:"reviewed_by,omitempty"`
	ReviewedAt      *time.Time `json:"reviewed_at,omitempty"`
	RejectionReason string     `json:"rejection_reason,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
}

type CreateTopUpRequest struct {
	Amount        float64 `json:"amount" binding:"required,gt=0"`
	PaymentMethod string  `json:"payment_method" binding:"required"`
	ProofURL      string  `json:"proof_url"`
}

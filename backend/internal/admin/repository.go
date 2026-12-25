package admin

import (
	"context"
	"database/sql"
)

type Stats struct {
	Orders   int64   `json:"orders"`
	Users    int64   `json:"users"`
	Products int64   `json:"products"`
	Revenue  float64 `json:"revenue"`
}

type Repository interface {
	GetStats(ctx context.Context) (*Stats, error)
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (r *repository) GetStats(ctx context.Context) (*Stats, error) {
	var stats Stats

	queries := []struct {
		query string
		dest  any
	}{
		{`SELECT COUNT(*) FROM orders`, &stats.Orders},
		{`SELECT COUNT(*) FROM users`, &stats.Users},
		{`SELECT COUNT(*) FROM product`, &stats.Products},
		{`SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid'`, &stats.Revenue},
	}

	for _, item := range queries {
		if err := r.db.QueryRowContext(ctx, item.query).Scan(item.dest); err != nil {
			return nil, err
		}
	}

	return &stats, nil
}

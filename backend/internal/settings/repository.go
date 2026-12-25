package settings

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"strings"
)

var ErrNotFound = errors.New("settings not found")

type Repository interface {
	Get(ctx context.Context) (*AppSettings, error)
	Update(ctx context.Context, request *UpdateRequest) (*AppSettings, error)
}

type repository struct{ db *sql.DB }

func NewRepository(db *sql.DB) Repository { return &repository{db: db} }

func EnsureSchema(db *sql.DB) error {
	_, err := db.Exec(`
		CREATE TABLE IF NOT EXISTS app_settings (
			id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
			app_name VARCHAR(100) NOT NULL DEFAULT 'Order Print',
			app_logo_url VARCHAR(500) NULL,
			dana_number VARCHAR(30) NULL,
			operational_status ENUM('open', 'closed') NOT NULL DEFAULT 'open',
			shipping_cost DECIMAL(12, 2) NOT NULL DEFAULT 0,
			order_statuses JSON NOT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
			CONSTRAINT chk_app_settings_single_row CHECK (id = 1)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)
	if err != nil {
		return err
	}
	_, err = db.Exec(`
		INSERT INTO app_settings (id, order_statuses)
		VALUES (1, JSON_ARRAY('pending', 'paid', 'confirmed', 'processing', 'printing', 'shipping', 'completed', 'cancelled'))
		ON DUPLICATE KEY UPDATE id = id`)
	return err
}

func (r *repository) Get(ctx context.Context) (*AppSettings, error) {
	const query = `SELECT id, app_name, COALESCE(app_logo_url, ''), COALESCE(dana_number, ''), operational_status, shipping_cost, order_statuses, created_at, updated_at FROM app_settings WHERE id = 1 LIMIT 1`
	var item AppSettings
	var rawStatuses []byte
	if err := r.db.QueryRowContext(ctx, query).Scan(&item.ID, &item.AppName, &item.AppLogoURL, &item.DanaNumber, &item.OperationalStatus, &item.ShippingCost, &rawStatuses, &item.CreatedAt, &item.UpdatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	if err := json.Unmarshal(rawStatuses, &item.OrderStatuses); err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *repository) Update(ctx context.Context, request *UpdateRequest) (*AppSettings, error) {
	statuses, err := json.Marshal(request.OrderStatuses)
	if err != nil {
		return nil, err
	}
	const query = `UPDATE app_settings SET app_name = ?, app_logo_url = NULLIF(?, ''), dana_number = NULLIF(?, ''), operational_status = ?, shipping_cost = ?, order_statuses = ? WHERE id = 1`
	result, err := r.db.ExecContext(ctx, query, strings.TrimSpace(request.AppName), strings.TrimSpace(request.AppLogoURL), strings.TrimSpace(request.DanaNumber), request.OperationalStatus, request.ShippingCost, statuses)
	if err != nil {
		return nil, err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return nil, err
	}
	if rows == 0 {
		if _, err := r.Get(ctx); err != nil {
			return nil, err
		}
	}
	return r.Get(ctx)
}

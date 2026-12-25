package products

import (
	"context"
	"crypto/rand"
	"database/sql"
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("product not found")

type Repository interface {
	Create(ctx context.Context, product *Product) (*Product, error)
	GetByID(ctx context.Context, id string) (*Product, error)
	List(ctx context.Context) ([]Product, error)
	Update(ctx context.Context, id string, product *Product) (*Product, error)
	Delete(ctx context.Context, id string) error
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func EnsureSchema(db *sql.DB) error {
	const query = `
		CREATE TABLE IF NOT EXISTS product (
			id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
			name_product VARCHAR(100) NOT NULL,
			price DECIMAL(10, 2) NOT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
	`
	_, err := db.Exec(query)
	return err
}

func (r *repository) Create(ctx context.Context, product *Product) (*Product, error) {
	id, err := newUUID()
	if err != nil {
		return nil, err
	}
	product.ID = id
	const query = `
		INSERT INTO product (id, name_product, price)
		VALUES (?, ?, ?)
	`
	if _, err := r.db.ExecContext(ctx, query, product.ID, product.NameProduct, product.Price); err != nil {
		return nil, err
	}
	return r.GetByID(ctx, product.ID)
}

func (r *repository) GetByID(ctx context.Context, id string) (*Product, error) {
	const query = `
		SELECT id, name_product, price, created_at
		FROM product
		WHERE id = ?
		LIMIT 1
	`
	var product Product
	if err := r.db.QueryRowContext(ctx, query, id).Scan(
		&product.ID,
		&product.NameProduct,
		&product.Price,
		&product.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return &product, nil
}

func (r *repository) List(ctx context.Context) ([]Product, error) {
	const query = `
		SELECT id, name_product, price, created_at
		FROM product
		ORDER BY created_at DESC, name_product ASC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	products := make([]Product, 0)
	for rows.Next() {
		var product Product
		if err := rows.Scan(
			&product.ID,
			&product.NameProduct,
			&product.Price,
			&product.CreatedAt,
		); err != nil {
			return nil, err
		}
		products = append(products, product)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return products, nil
}

func (r *repository) Update(ctx context.Context, id string, product *Product) (*Product, error) {
	const query = `
		UPDATE product
		SET name_product = ?, price = ?
		WHERE id = ?
	`
	result, err := r.db.ExecContext(ctx, query, product.NameProduct, product.Price, id)
	if err != nil {
		return nil, err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return nil, err
	}
	if rows == 0 {
		return r.GetByID(ctx, id)
	}
	return r.GetByID(ctx, id)
}

func (r *repository) Delete(ctx context.Context, id string) error {
	const query = `DELETE FROM product WHERE id = ?`
	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return ErrNotFound
	}
	return nil
}

func newUUID() (string, error) {
	var value [16]byte
	if _, err := rand.Read(value[:]); err != nil {
		return "", fmt.Errorf("generate product id: %w", err)
	}
	value[6] = (value[6] & 0x0f) | 0x40
	value[8] = (value[8] & 0x3f) | 0x80
	return fmt.Sprintf("%08x-%04x-%04x-%04x-%012x",
		value[0:4], value[4:6], value[6:8], value[8:10], value[10:16],
	), nil
}

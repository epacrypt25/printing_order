package orders

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"github.com/go-sql-driver/mysql"
	"printing-backend/internal/balance"
)

var (
	ErrNotFound        = errors.New("order not found")
	ErrProductNotFound = errors.New("product not found")
)

type Repository interface {
	Create(ctx context.Context, userID string, input *CreateInput) (*Order, error)
	GetByID(ctx context.Context, userID, id string) (*Order, error)
	List(ctx context.Context, userID string) ([]Order, error)
	GetByIDAdmin(ctx context.Context, id string) (*Order, error)
	ListAll(ctx context.Context) ([]Order, error)
	UpdateStatus(ctx context.Context, id, status string) (*Order, error)
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func EnsureSchema(db *sql.DB) error {
	queries := []string{
		`CREATE TABLE IF NOT EXISTS orders (
			id CHAR(36) PRIMARY KEY,
			order_code VARCHAR(30) NOT NULL UNIQUE,
			users_id CHAR(36) NOT NULL,
			status VARCHAR(30) NOT NULL DEFAULT 'pending',
			subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0,
			shipping_cost DECIMAL(12, 2) NOT NULL DEFAULT 0,
			total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
			recipient_name VARCHAR(100) NOT NULL,
			recipient_phone VARCHAR(30) NOT NULL,
			shipping_address TEXT NOT NULL,
			notes TEXT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
			payment_status VARCHAR(20) NOT NULL DEFAULT 'unpaid',
			payment_method VARCHAR(20) NULL,
			paid_at TIMESTAMP NULL,
			payment_reference VARCHAR(100) NULL,
			CONSTRAINT fk_orders_users FOREIGN KEY (users_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE,
			INDEX idx_orders_users_id (users_id),
			INDEX idx_orders_status (status)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
		`CREATE TABLE IF NOT EXISTS order_items (
			id CHAR(36) PRIMARY KEY,
			order_id CHAR(36) NOT NULL,
			product_id CHAR(36) NULL,
			product_name VARCHAR(100) NOT NULL,
			unit_price DECIMAL(10, 2) NOT NULL,
			quantity INT UNSIGNED NOT NULL DEFAULT 1,
			subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0,
			specifications JSON NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE,
			CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES product(id) ON UPDATE CASCADE ON DELETE SET NULL,
			INDEX idx_order_items_order_id (order_id)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
		`CREATE TABLE IF NOT EXISTS order_files (
			id CHAR(36) PRIMARY KEY,
			order_id CHAR(36) NOT NULL,
			file_name VARCHAR(255) NOT NULL,
			file_url VARCHAR(500) NOT NULL,
			file_type VARCHAR(100) NULL,
			file_size INT UNSIGNED NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			CONSTRAINT fk_order_files_order FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE,
			INDEX idx_order_files_order_id (order_id)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
	}
	for _, query := range queries {
		if _, err := db.Exec(query); err != nil {
			return err
		}
	}
	// Existing databases may have been created before payment columns existed.
	// Add them idempotently so order creation keeps working after an upgrade.
	for _, query := range []string{
		`ALTER TABLE orders ADD COLUMN payment_status VARCHAR(20) NOT NULL DEFAULT 'unpaid'`,
		`ALTER TABLE orders ADD COLUMN payment_method VARCHAR(20) NULL`,
		`ALTER TABLE orders ADD COLUMN paid_at TIMESTAMP NULL`,
		`ALTER TABLE orders ADD COLUMN payment_reference VARCHAR(100) NULL`,
	} {
		if _, err := db.Exec(query); err != nil {
			var mysqlErr *mysql.MySQLError
			if errors.As(err, &mysqlErr) && mysqlErr.Number == 1060 {
				continue
			}
			return err
		}
	}
	return nil
}

func (r *repository) Create(ctx context.Context, userID string, input *CreateInput) (*Order, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	var productName string
	var unitPrice float64
	if err := tx.QueryRowContext(ctx, `SELECT name_product, price FROM product WHERE id = ? LIMIT 1`, input.ProductID).Scan(&productName, &unitPrice); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrProductNotFound
		}
		return nil, err
	}

	orderID, err := newUUID()
	if err != nil {
		return nil, err
	}
	itemID, err := newUUID()
	if err != nil {
		return nil, err
	}
	orderCode := "OP-" + strings.ToUpper(orderID[:8])
	subtotal := unitPrice * float64(input.Quantity)
	const createOrder = `
		INSERT INTO orders (id, order_code, users_id, status, payment_status, payment_method, paid_at, payment_reference, subtotal, shipping_cost, total_amount, recipient_name, recipient_phone, shipping_address, notes)
		VALUES (?, ?, ?, 'paid', 'paid', 'balance', CURRENT_TIMESTAMP, ?, ?, 0, ?, ?, ?, ?, ?)
	`
	if _, err := tx.ExecContext(ctx, createOrder, orderID, orderCode, userID, orderCode, subtotal, subtotal, input.RecipientName, input.RecipientPhone, input.ShippingAddress, input.Notes); err != nil {
		return nil, err
	}
	if err := balance.ChargeTx(ctx, tx, userID, subtotal, "order", orderID, "Pembayaran pesanan "+orderCode); err != nil {
		return nil, err
	}

	var specifications any
	if strings.TrimSpace(input.Specifications) != "" {
		var parsed map[string]any
		if err := json.Unmarshal([]byte(input.Specifications), &parsed); err != nil {
			return nil, fmt.Errorf("invalid specifications: %w", err)
		}
		specifications = input.Specifications
	}
	const createItem = `
		INSERT INTO order_items (id, order_id, product_id, product_name, unit_price, quantity, subtotal, specifications)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`
	if _, err := tx.ExecContext(ctx, createItem, itemID, orderID, input.ProductID, productName, unitPrice, input.Quantity, subtotal, specifications); err != nil {
		return nil, err
	}

	if input.File != nil {
		fileID, err := newUUID()
		if err != nil {
			return nil, err
		}
		input.File.ID = fileID
		input.File.OrderID = orderID
		const createFile = `
			INSERT INTO order_files (id, order_id, file_name, file_url, file_type, file_size)
			VALUES (?, ?, ?, ?, ?, ?)
		`
		if _, err := tx.ExecContext(ctx, createFile, fileID, orderID, input.File.FileName, input.File.FileURL, input.File.FileType, input.File.FileSize); err != nil {
			return nil, err
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return r.GetByID(ctx, userID, orderID)
}

func (r *repository) GetByID(ctx context.Context, userID, id string) (*Order, error) {
	const query = `SELECT id, order_code, users_id, status, payment_status, COALESCE(payment_method, ''), paid_at, subtotal, shipping_cost, total_amount, recipient_name, recipient_phone, shipping_address, COALESCE(notes, ''), created_at, updated_at FROM orders WHERE id = ? AND users_id = ? LIMIT 1`
	var order Order
	if err := r.db.QueryRowContext(ctx, query, id, userID).Scan(&order.ID, &order.OrderCode, &order.UsersID, &order.Status, &order.PaymentStatus, &order.PaymentMethod, &order.PaidAt, &order.Subtotal, &order.ShippingCost, &order.TotalAmount, &order.RecipientName, &order.RecipientPhone, &order.ShippingAddress, &order.Notes, &order.CreatedAt, &order.UpdatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	if err := r.loadRelations(ctx, &order); err != nil {
		return nil, err
	}
	return &order, nil
}

func (r *repository) List(ctx context.Context, userID string) ([]Order, error) {
	rows, err := r.db.QueryContext(ctx, `SELECT id FROM orders WHERE users_id = ? ORDER BY created_at DESC`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	ids := make([]string, 0)
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	orders := make([]Order, 0, len(ids))
	for _, id := range ids {
		order, err := r.GetByID(ctx, userID, id)
		if err != nil {
			return nil, err
		}
		orders = append(orders, *order)
	}
	return orders, nil
}

func (r *repository) GetByIDAdmin(ctx context.Context, id string) (*Order, error) {
	const query = `
		SELECT o.id, o.order_code, o.users_id, COALESCE(u.username, ''), COALESCE(u.email, ''),
			o.status, o.payment_status, COALESCE(o.payment_method, ''), o.paid_at, o.subtotal, o.shipping_cost, o.total_amount, o.recipient_name,
			o.recipient_phone, o.shipping_address, COALESCE(o.notes, ''), o.created_at, o.updated_at
		FROM orders o
		LEFT JOIN users u ON u.id = o.users_id
		WHERE o.id = ?
		LIMIT 1
	`
	var order Order
	if err := r.db.QueryRowContext(ctx, query, id).Scan(
		&order.ID, &order.OrderCode, &order.UsersID, &order.CustomerName, &order.CustomerEmail,
		&order.Status, &order.PaymentStatus, &order.PaymentMethod, &order.PaidAt, &order.Subtotal, &order.ShippingCost, &order.TotalAmount,
		&order.RecipientName, &order.RecipientPhone, &order.ShippingAddress,
		&order.Notes, &order.CreatedAt, &order.UpdatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	if err := r.loadRelations(ctx, &order); err != nil {
		return nil, err
	}
	return &order, nil
}

func (r *repository) ListAll(ctx context.Context) ([]Order, error) {
	rows, err := r.db.QueryContext(ctx, `SELECT id FROM orders ORDER BY created_at DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	ids := make([]string, 0)
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	orders := make([]Order, 0, len(ids))
	for _, id := range ids {
		order, err := r.GetByIDAdmin(ctx, id)
		if err != nil {
			return nil, err
		}
		orders = append(orders, *order)
	}
	return orders, nil
}

func (r *repository) UpdateStatus(ctx context.Context, id, status string) (*Order, error) {
	result, err := r.db.ExecContext(ctx, `UPDATE orders SET status = ? WHERE id = ?`, status, id)
	if err != nil {
		return nil, err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return nil, err
	}
	if rows == 0 {
		return r.GetByIDAdmin(ctx, id)
	}
	return r.GetByIDAdmin(ctx, id)
}

func (r *repository) loadRelations(ctx context.Context, order *Order) error {
	itemRows, err := r.db.QueryContext(ctx, `SELECT id, order_id, product_id, product_name, unit_price, quantity, subtotal, specifications FROM order_items WHERE order_id = ?`, order.ID)
	if err != nil {
		return err
	}
	defer itemRows.Close()
	order.Items = make([]OrderItem, 0)
	for itemRows.Next() {
		var item OrderItem
		var productID sql.NullString
		var rawSpecifications []byte
		if err := itemRows.Scan(&item.ID, &item.OrderID, &productID, &item.ProductName, &item.UnitPrice, &item.Quantity, &item.Subtotal, &rawSpecifications); err != nil {
			return err
		}
		if productID.Valid {
			item.ProductID = &productID.String
		}
		if len(rawSpecifications) > 0 {
			if err := json.Unmarshal(rawSpecifications, &item.Specifications); err != nil {
				return err
			}
		}
		order.Items = append(order.Items, item)
	}
	if err := itemRows.Err(); err != nil {
		return err
	}

	fileRows, err := r.db.QueryContext(ctx, `SELECT id, order_id, file_name, file_url, COALESCE(file_type, ''), COALESCE(file_size, 0) FROM order_files WHERE order_id = ?`, order.ID)
	if err != nil {
		return err
	}
	defer fileRows.Close()
	order.Files = make([]OrderFile, 0)
	for fileRows.Next() {
		var file OrderFile
		if err := fileRows.Scan(&file.ID, &file.OrderID, &file.FileName, &file.FileURL, &file.FileType, &file.FileSize); err != nil {
			return err
		}
		order.Files = append(order.Files, file)
	}
	return fileRows.Err()
}

func newUUID() (string, error) {
	var value [16]byte
	if _, err := rand.Read(value[:]); err != nil {
		return "", err
	}
	value[6] = (value[6] & 0x0f) | 0x40
	value[8] = (value[8] & 0x3f) | 0x80
	return fmt.Sprintf("%08x-%04x-%04x-%04x-%012x", value[0:4], value[4:6], value[6:8], value[8:10], value[10:16]), nil
}

package balance

import (
	"context"
	"crypto/rand"
	"database/sql"
	"errors"
	"fmt"
	"strings"
)

var (
	ErrNotFound          = errors.New("balance record not found")
	ErrTopUpNotFound     = errors.New("top up not found")
	ErrInvalidMethod     = errors.New("invalid payment method")
	ErrInvalidTopUpState = errors.New("top up status is not pending")
	ErrInsufficientFunds = errors.New("saldo tidak mencukupi")
)

type Repository interface {
	Get(ctx context.Context, userID string) (*Balance, error)
	CreateTopUp(ctx context.Context, userID string, request *CreateTopUpRequest) (*TopUp, error)
	ListTopUps(ctx context.Context, userID string) ([]TopUp, error)
	ListAllTopUps(ctx context.Context) ([]TopUp, error)
	ApproveTopUp(ctx context.Context, topUpID, reviewerID string) (*TopUp, error)
	RejectTopUp(ctx context.Context, topUpID, reviewerID, reason string) (*TopUp, error)
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Get(ctx context.Context, userID string) (*Balance, error) {
	const query = `SELECT id_saldo, id_users, saldo, updated_at FROM saldo WHERE id_users = ? LIMIT 1`
	var balance Balance
	if err := r.db.QueryRowContext(ctx, query, userID).Scan(&balance.IDSaldo, &balance.UsersID, &balance.Saldo, &balance.UpdatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &Balance{UsersID: userID, Saldo: 0}, nil
		}
		return nil, err
	}
	return &balance, nil
}

func (r *repository) CreateTopUp(ctx context.Context, userID string, request *CreateTopUpRequest) (*TopUp, error) {
	method := strings.ToLower(strings.TrimSpace(request.PaymentMethod))
	if method != "qris" && method != "dana" {
		return nil, ErrInvalidMethod
	}
	id, err := newUUID()
	if err != nil {
		return nil, err
	}
	reference := "TOP-" + strings.ToUpper(id[:8])
	const query = `
		INSERT INTO saldo_topups (id_topup, id_users, amount, payment_method, proof_url, status, reference_code)
		VALUES (?, ?, ?, ?, ?, 'pending', ?)
	`
	if _, err := r.db.ExecContext(ctx, query, id, userID, request.Amount, method, request.ProofURL, reference); err != nil {
		return nil, err
	}
	return r.getTopUp(ctx, id, "")
}

func (r *repository) ListTopUps(ctx context.Context, userID string) ([]TopUp, error) {
	return r.listTopUps(ctx, `WHERE id_users = ?`, userID)
}

func (r *repository) ListAllTopUps(ctx context.Context) ([]TopUp, error) {
	return r.listTopUps(ctx, "", nil)
}

func (r *repository) listTopUps(ctx context.Context, condition string, arg any) ([]TopUp, error) {
	query := `SELECT t.id_topup, t.id_users, COALESCE(u.username, ''), COALESCE(u.email, ''), t.amount, t.payment_method, COALESCE(t.payment_target, ''), COALESCE(t.qris_data, ''), COALESCE(t.proof_url, ''), t.status, t.reference_code, COALESCE(t.reviewed_by, ''), t.reviewed_at, COALESCE(t.rejection_reason, ''), t.created_at FROM saldo_topups t LEFT JOIN users u ON u.id = t.id_users ` + condition + ` ORDER BY t.created_at DESC`
	var rows *sql.Rows
	var err error
	if arg == nil {
		rows, err = r.db.QueryContext(ctx, query)
	} else {
		rows, err = r.db.QueryContext(ctx, query, arg)
	}
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := make([]TopUp, 0)
	for rows.Next() {
		var item TopUp
		if err := rows.Scan(&item.IDTopUp, &item.UsersID, &item.Username, &item.Email, &item.Amount, &item.PaymentMethod, &item.PaymentTarget, &item.QRISData, &item.ProofURL, &item.Status, &item.ReferenceCode, &item.ReviewedBy, &item.ReviewedAt, &item.RejectionReason, &item.CreatedAt); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (r *repository) ApproveTopUp(ctx context.Context, topUpID, reviewerID string) (*TopUp, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	var topUp TopUp
	if err := tx.QueryRowContext(ctx, `SELECT id_topup, id_users, amount, status, reference_code FROM saldo_topups WHERE id_topup = ? FOR UPDATE`, topUpID).Scan(&topUp.IDTopUp, &topUp.UsersID, &topUp.Amount, &topUp.Status, &topUp.ReferenceCode); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrTopUpNotFound
		}
		return nil, err
	}
	if topUp.Status != "pending" {
		return nil, ErrInvalidTopUpState
	}

	saldoID, current, err := lockOrCreateBalance(ctx, tx, topUp.UsersID)
	if err != nil {
		return nil, err
	}
	next := current + topUp.Amount
	if _, err := tx.ExecContext(ctx, `UPDATE saldo SET saldo = ? WHERE id_saldo = ?`, next, saldoID); err != nil {
		return nil, err
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO saldo_transactions (id_transaction, id_saldo, id_users, transaction_type, amount, balance_before, balance_after, reference_type, reference_id, note) VALUES (?, ?, ?, 'topup', ?, ?, ?, 'topup', ?, ?)`, mustUUID(), saldoID, topUp.UsersID, topUp.Amount, current, next, topUp.IDTopUp, "Top up disetujui "+topUp.ReferenceCode); err != nil {
		return nil, err
	}
	if _, err := tx.ExecContext(ctx, `UPDATE saldo_topups SET status = 'paid', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id_topup = ?`, reviewerID, topUpID); err != nil {
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return r.getTopUp(ctx, topUpID, "")
}

func (r *repository) RejectTopUp(ctx context.Context, topUpID, reviewerID, reason string) (*TopUp, error) {
	result, err := r.db.ExecContext(ctx, `UPDATE saldo_topups SET status = 'rejected', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP, rejection_reason = ? WHERE id_topup = ? AND status = 'pending'`, reviewerID, strings.TrimSpace(reason), topUpID)
	if err != nil {
		return nil, err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return nil, err
	}
	if rows == 0 {
		return nil, ErrInvalidTopUpState
	}
	return r.getTopUp(ctx, topUpID, "")
}

func (r *repository) getTopUp(ctx context.Context, id, owner string) (*TopUp, error) {
	query := `SELECT t.id_topup, t.id_users, COALESCE(u.username, ''), COALESCE(u.email, ''), t.amount, t.payment_method, COALESCE(t.payment_target, ''), COALESCE(t.qris_data, ''), COALESCE(t.proof_url, ''), t.status, t.reference_code, COALESCE(t.reviewed_by, ''), t.reviewed_at, COALESCE(t.rejection_reason, ''), t.created_at FROM saldo_topups t LEFT JOIN users u ON u.id = t.id_users WHERE t.id_topup = ?`
	args := []any{id}
	if owner != "" {
		query += " AND t.id_users = ?"
		args = append(args, owner)
	}
	var item TopUp
	if err := r.db.QueryRowContext(ctx, query, args...).Scan(&item.IDTopUp, &item.UsersID, &item.Username, &item.Email, &item.Amount, &item.PaymentMethod, &item.PaymentTarget, &item.QRISData, &item.ProofURL, &item.Status, &item.ReferenceCode, &item.ReviewedBy, &item.ReviewedAt, &item.RejectionReason, &item.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrTopUpNotFound
		}
		return nil, err
	}
	return &item, nil
}

func lockOrCreateBalance(ctx context.Context, tx *sql.Tx, userID string) (string, float64, error) {
	var id string
	var current float64
	err := tx.QueryRowContext(ctx, `SELECT id_saldo, saldo FROM saldo WHERE id_users = ? FOR UPDATE`, userID).Scan(&id, &current)
	if errors.Is(err, sql.ErrNoRows) {
		id, err = newUUID()
		if err != nil {
			return "", 0, err
		}
		if _, err := tx.ExecContext(ctx, `INSERT INTO saldo (id_saldo, id_users, saldo) VALUES (?, ?, 0)`, id, userID); err != nil {
			return "", 0, err
		}
		return id, 0, nil
	}
	return id, current, err
}

// ChargeTx deducts balance inside the same transaction as an order.
func ChargeTx(ctx context.Context, tx *sql.Tx, userID string, amount float64, referenceType, referenceID, note string) error {
	saldoID, current, err := lockOrCreateBalance(ctx, tx, userID)
	if err != nil {
		return err
	}
	if current < amount {
		return ErrInsufficientFunds
	}
	next := current - amount
	if _, err := tx.ExecContext(ctx, `UPDATE saldo SET saldo = ? WHERE id_saldo = ?`, next, saldoID); err != nil {
		return err
	}
	_, err = tx.ExecContext(ctx, `INSERT INTO saldo_transactions (id_transaction, id_saldo, id_users, transaction_type, amount, balance_before, balance_after, reference_type, reference_id, note) VALUES (?, ?, ?, 'payment', ?, ?, ?, ?, ?, ?)`, mustUUID(), saldoID, userID, amount, current, next, referenceType, referenceID, note)
	return err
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

func mustUUID() string {
	id, err := newUUID()
	if err != nil {
		panic(err)
	}
	return id
}

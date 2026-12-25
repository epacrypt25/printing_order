package users_photo

import (
	"context"
	"crypto/rand"
	"database/sql"
	"errors"
	"fmt"

	"github.com/go-sql-driver/mysql"
)

var ErrUserNotFound = errors.New("user does not exist")

type Repository interface {
	Create(ctx context.Context, userID, photoURL string, isActive bool) (*UserPhoto, error)
	GetByID(ctx context.Context, id, ownerID string, isAdmin bool) (*UserPhoto, error)
	List(ctx context.Context, ownerID string, isAdmin bool) ([]UserPhoto, error)
	Update(ctx context.Context, id, ownerID string, isAdmin bool, photoURL string, isActive bool) (*UserPhoto, error)
	Delete(ctx context.Context, id, ownerID string, isAdmin bool) error
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, userID, photoURL string, isActive bool) (*UserPhoto, error) {
	id, err := generateUUID()
	if err != nil {
		return nil, err
	}
	const query = `
		INSERT INTO user_photos (id, users_id, photo_url, is_active)
		VALUES (?, ?, ?, ?)
	`
	if _, err := r.db.ExecContext(ctx, query, id, userID, photoURL, isActive); err != nil {
		var mysqlErr *mysql.MySQLError
		if errors.As(err, &mysqlErr) && mysqlErr.Number == 1452 {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	return r.getByID(ctx, id, "", true)
}

func (r *repository) GetByID(ctx context.Context, id, ownerID string, isAdmin bool) (*UserPhoto, error) {
	return r.getByID(ctx, id, ownerID, isAdmin)
}

func (r *repository) getByID(ctx context.Context, id, ownerID string, isAdmin bool) (*UserPhoto, error) {
	query := `
		SELECT id, users_id, photo_url, is_active, created_at
		FROM user_photos
		WHERE id = ?
	`
	args := []any{id}
	if !isAdmin {
		query += ` AND users_id = ?`
		args = append(args, ownerID)
	}
	query += ` LIMIT 1`

	var photo UserPhoto
	if err := r.db.QueryRowContext(ctx, query, args...).Scan(
		&photo.ID, &photo.UsersID, &photo.PhotoURL, &photo.IsActive, &photo.CreatedAt,
	); err != nil {
		return nil, err
	}
	return &photo, nil
}

func (r *repository) List(ctx context.Context, ownerID string, isAdmin bool) ([]UserPhoto, error) {
	query := `
		SELECT id, users_id, photo_url, is_active, created_at
		FROM user_photos
	`
	args := make([]any, 0, 1)
	if !isAdmin {
		query += ` WHERE users_id = ?`
		args = append(args, ownerID)
	}
	query += ` ORDER BY created_at DESC`

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	photos := make([]UserPhoto, 0)
	for rows.Next() {
		var photo UserPhoto
		if err := rows.Scan(&photo.ID, &photo.UsersID, &photo.PhotoURL, &photo.IsActive, &photo.CreatedAt); err != nil {
			return nil, err
		}
		photos = append(photos, photo)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return photos, nil
}

func (r *repository) Update(ctx context.Context, id, ownerID string, isAdmin bool, photoURL string, isActive bool) (*UserPhoto, error) {
	query := `UPDATE user_photos SET photo_url = ?, is_active = ? WHERE id = ?`
	args := []any{photoURL, isActive, id}
	if !isAdmin {
		query += ` AND users_id = ?`
		args = append(args, ownerID)
	}
	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return nil, err
	}
	if rows == 0 {
		// MySQL can report zero when the values are unchanged; verify ownership/existence.
		return r.getByID(ctx, id, ownerID, isAdmin)
	}
	return r.getByID(ctx, id, ownerID, isAdmin)
}

func (r *repository) Delete(ctx context.Context, id, ownerID string, isAdmin bool) error {
	query := `DELETE FROM user_photos WHERE id = ?`
	args := []any{id}
	if !isAdmin {
		query += ` AND users_id = ?`
		args = append(args, ownerID)
	}
	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
		return err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func generateUUID() (string, error) {
	var value [16]byte
	if _, err := rand.Read(value[:]); err != nil {
		return "", err
	}
	value[6] = (value[6] & 0x0f) | 0x40
	value[8] = (value[8] & 0x3f) | 0x80
	return fmt.Sprintf("%08x-%04x-%04x-%04x-%012x",
		value[0:4], value[4:6], value[6:8], value[8:10], value[10:16],
	), nil
}

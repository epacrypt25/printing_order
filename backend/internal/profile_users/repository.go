package profile_users

import (
	"context"
	"database/sql"
	"errors"

	"github.com/go-sql-driver/mysql"
)

var ErrAlreadyExists = errors.New("profile user already exists")
var ErrUserNotFound = errors.New("user does not exist")

type Repository interface {
	Create(ctx context.Context, userID string, profile *ProfileUser) error
	GetByUserID(ctx context.Context, userID string) (*ProfileUser, error)
	List(ctx context.Context) ([]ProfileUser, error)
	Update(ctx context.Context, userID string, profile *ProfileUser) error
	Delete(ctx context.Context, userID string) error
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, userID string, profile *ProfileUser) error {
	const query = `
		INSERT INTO profile_users (users_id, gender, religion, education)
		VALUES (?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query, userID, profile.Gender, profile.Religion, profile.Education)
	if err != nil {
		var mysqlErr *mysql.MySQLError
		if errors.As(err, &mysqlErr) {
			switch mysqlErr.Number {
			case 1062:
				return ErrAlreadyExists
			case 1452:
				return ErrUserNotFound
			}
		}
		return err
	}
	return nil
}

func (r *repository) GetByUserID(ctx context.Context, userID string) (*ProfileUser, error) {
	const query = `
		SELECT id, users_id, gender, religion, education, created_at, updated_at
		FROM profile_users
		WHERE users_id = ?
		LIMIT 1
	`
	var profile ProfileUser
	if err := r.db.QueryRowContext(ctx, query, userID).Scan(
		&profile.ID, &profile.UsersID, &profile.Gender, &profile.Religion,
		&profile.Education, &profile.CreatedAt, &profile.UpdatedAt,
	); err != nil {
		return nil, err
	}
	return &profile, nil
}

func (r *repository) List(ctx context.Context) ([]ProfileUser, error) {
	const query = `
		SELECT id, users_id, gender, religion, education, created_at, updated_at
		FROM profile_users
		ORDER BY created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	profiles := make([]ProfileUser, 0)
	for rows.Next() {
		var profile ProfileUser
		if err := rows.Scan(
			&profile.ID, &profile.UsersID, &profile.Gender, &profile.Religion,
			&profile.Education, &profile.CreatedAt, &profile.UpdatedAt,
		); err != nil {
			return nil, err
		}
		profiles = append(profiles, profile)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return profiles, nil
}

func (r *repository) Update(ctx context.Context, userID string, profile *ProfileUser) error {
	const query = `
		UPDATE profile_users
		SET gender = ?, religion = ?, education = ?
		WHERE users_id = ?
	`
	result, err := r.db.ExecContext(ctx, query, profile.Gender, profile.Religion, profile.Education, userID)
	if err != nil {
		return err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		// MySQL reports zero for unchanged values as well, so confirm the row exists.
		_, err := r.GetByUserID(ctx, userID)
		return err
	}
	return nil
}

func (r *repository) Delete(ctx context.Context, userID string) error {
	const query = `DELETE FROM profile_users WHERE users_id = ?`
	result, err := r.db.ExecContext(ctx, query, userID)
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

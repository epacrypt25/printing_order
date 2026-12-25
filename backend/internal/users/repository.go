package users

import (
	"context"
	"database/sql"
	"errors"

	"github.com/go-sql-driver/mysql"
	"golang.org/x/crypto/bcrypt"
)

type UsersRepository interface {
	Create(ctx context.Context, user *Users) (int64, error)
	ActivateByEmail(ctx context.Context, email string) error
	GetByID(ctx context.Context, id string) (*Users, error)
	Update(ctx context.Context, id, username, email string) (*Users, error)
	List(ctx context.Context) ([]Users, error)
}

type usersRepository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) UsersRepository {
	return &usersRepository{db: db}
}

func (r *usersRepository) Create(ctx context.Context, user *Users) (int64, error) {
	var hashedPassword string
	if user.Password != "" {
		hashedBytes, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
		if err != nil {
			return 0, err
		}
		hashedPassword = string(hashedBytes)
	}

	query := `
		INSERT INTO users (username, email, role_id, is_active, password)
		VALUES (?, ?, ?, ?, ?)
	`

	res, err := r.db.ExecContext(
		ctx,
		query,
		user.Username,
		user.Email,
		user.RoleID,
		user.IsActive,
		hashedPassword,
	)
	if err != nil {
		var mysqlErr *mysql.MySQLError
		if errors.As(err, &mysqlErr) && mysqlErr.Number == 1062 {
			return 0, errors.New("email or username already exists")
		}
		return 0, err
	}

	id, err := res.LastInsertId()
	if err != nil {
		return 0, err
	}

	return id, nil
}

func (r *usersRepository) ActivateByEmail(ctx context.Context, email string) error {
	query := `
		UPDATE users
		SET is_active = TRUE
		WHERE email = ? AND is_active = FALSE
	`

	res, err := r.db.ExecContext(ctx, query, email)
	if err != nil {
		return err
	}

	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return errors.New("akun sudah aktif atau tidak ditemukan")
	}

	return nil
}

func (r *usersRepository) GetByID(ctx context.Context, id string) (*Users, error) {
	const query = `
		SELECT u.id, u.username, u.email, u.role_id, COALESCE(r.roles, ''), u.is_active
		FROM users u
		LEFT JOIN roles r ON r.id = u.role_id
		WHERE u.id = ?
		LIMIT 1
	`

	var user Users
	if err := r.db.QueryRowContext(ctx, query, id).Scan(
		&user.ID, &user.Username, &user.Email, &user.RoleID, &user.Role, &user.IsActive,
	); err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *usersRepository) Update(ctx context.Context, id, username, email string) (*Users, error) {
	const query = `UPDATE users SET username = ?, email = ? WHERE id = ?`
	result, err := r.db.ExecContext(ctx, query, username, email, id)
	if err != nil {
		var mysqlErr *mysql.MySQLError
		if errors.As(err, &mysqlErr) && mysqlErr.Number == 1062 {
			return nil, errors.New("email atau username sudah digunakan")
		}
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

func (r *usersRepository) List(ctx context.Context) ([]Users, error) {
	const query = `
		SELECT u.id, u.username, u.email, u.role_id, COALESCE(r.roles, ''), u.is_active
		FROM users u
		LEFT JOIN roles r ON r.id = u.role_id
		ORDER BY u.username ASC
	`

	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	users := make([]Users, 0)
	for rows.Next() {
		var user Users
		if err := rows.Scan(
			&user.ID,
			&user.Username,
			&user.Email,
			&user.RoleID,
			&user.Role,
			&user.IsActive,
		); err != nil {
			return nil, err
		}
		users = append(users, user)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return users, nil
}

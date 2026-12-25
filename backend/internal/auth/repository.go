package auth

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type AuthRepository interface {
	Login(ctx context.Context, email string, password string) (LoginResult, error)
	CreateRefreshSession(ctx context.Context, sessionID, userID, tokenHash string, expiresAt time.Time) error
	RotateRefreshSession(ctx context.Context, currentHash, nextHash string, expiresAt time.Time) (LoginResult, error)
	RevokeRefreshSession(ctx context.Context, tokenHash string) error
}

type authRepository struct {
	db *sql.DB
}

func NewAuthRepository(db *sql.DB) AuthRepository {
	return &authRepository{db: db}
}

func (r *authRepository) Login(ctx context.Context, email string, password string) (LoginResult, error) {
	var storedHashedPassword string
	var userID string
	var username string
	var userEmail string
	var roleID string
	var role string
	var isActive bool

	query := `
		SELECT u.id, u.username, u.email, u.password, u.role_id, COALESCE(r.roles, ''), u.is_active
		FROM users u
		LEFT JOIN roles r ON r.id = u.role_id
		WHERE u.email = ?
		LIMIT 1
	`

	err := r.db.QueryRowContext(ctx, query, email).
		Scan(&userID, &username, &userEmail, &storedHashedPassword, &roleID, &role, &isActive)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return LoginResult{}, errors.New("email atau password salah")
		}
		return LoginResult{}, err
	}

	if !isActive {
		return LoginResult{}, errors.New("akun belum aktif")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(storedHashedPassword), []byte(password)); err != nil {
		return LoginResult{}, errors.New("email atau password salah")
	}

	return LoginResult{
		UserID:   userID,
		Username: username,
		Email:    userEmail,
		RoleID:   roleID,
		Role:     role,
	}, nil
}

func EnsureSessionSchema(db *sql.DB) error {
	const query = `
		CREATE TABLE IF NOT EXISTS auth_sessions (
			session_id CHAR(32) NOT NULL PRIMARY KEY,
			user_id VARCHAR(191) NOT NULL,
			refresh_token_hash CHAR(64) NOT NULL UNIQUE,
			expires_at DATETIME NOT NULL,
			created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
			last_used_at DATETIME NULL,
			revoked_at DATETIME NULL,
			INDEX idx_auth_sessions_user_id (user_id),
			INDEX idx_auth_sessions_expires_at (expires_at)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
	`
	_, err := db.Exec(query)
	return err
}

func (r *authRepository) CreateRefreshSession(ctx context.Context, sessionID, userID, tokenHash string, expiresAt time.Time) error {
	const query = `
		INSERT INTO auth_sessions (session_id, user_id, refresh_token_hash, expires_at)
		VALUES (?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query, sessionID, userID, tokenHash, expiresAt.UTC())
	return err
}

func (r *authRepository) RotateRefreshSession(ctx context.Context, currentHash, nextHash string, expiresAt time.Time) (LoginResult, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return LoginResult{}, err
	}
	defer tx.Rollback()

	const selectQuery = `
		SELECT s.session_id, u.id, u.role_id, COALESCE(r.roles, ''), u.is_active
		FROM auth_sessions s
		JOIN users u ON u.id = s.user_id
		LEFT JOIN roles r ON r.id = u.role_id
		WHERE s.refresh_token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ?
		LIMIT 1
		FOR UPDATE
	`
	var sessionID string
	var user LoginResult
	var isActive bool
	if err := tx.QueryRowContext(ctx, selectQuery, currentHash, time.Now().UTC()).Scan(
		&sessionID, &user.UserID, &user.RoleID, &user.Role, &isActive,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return LoginResult{}, errors.New("refresh token tidak valid atau kedaluwarsa")
		}
		return LoginResult{}, err
	}
	if !isActive {
		return LoginResult{}, errors.New("akun belum aktif")
	}

	const updateQuery = `
		UPDATE auth_sessions
		SET refresh_token_hash = ?, expires_at = ?, last_used_at = ?
		WHERE session_id = ?
	`
	if _, err := tx.ExecContext(ctx, updateQuery, nextHash, expiresAt.UTC(), time.Now().UTC(), sessionID); err != nil {
		return LoginResult{}, err
	}
	if err := tx.Commit(); err != nil {
		return LoginResult{}, err
	}
	return user, nil
}

func (r *authRepository) RevokeRefreshSession(ctx context.Context, tokenHash string) error {
	const query = `
		UPDATE auth_sessions
		SET revoked_at = ?
		WHERE refresh_token_hash = ? AND revoked_at IS NULL
	`
	_, err := r.db.ExecContext(ctx, query, time.Now().UTC(), tokenHash)
	return err
}

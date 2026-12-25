package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"time"

	"printing-backend/internal/users"
	"printing-backend/pkg/middleware"
)

const (
	accessTokenTTL  = 15 * time.Minute
	refreshTokenTTL = 30 * 24 * time.Hour
)

type TokenPair struct {
	User         LoginResult
	AccessToken  string
	RefreshToken string
}

type AuthService struct {
	usersRepo users.UsersRepository
	repo      AuthRepository
}

func NewAuthService(repo AuthRepository, usersRepo users.UsersRepository) *AuthService {
	return &AuthService{
		repo:      repo,
		usersRepo: usersRepo,
	}
}

func (s *AuthService) Login(ctx context.Context, email, password string) (*TokenPair, error) {
	user, err := s.repo.Login(ctx, email, password)
	if err != nil {
		return nil, err
	}
	return s.issueTokens(ctx, user)
}

func (s *AuthService) Refresh(ctx context.Context, refreshToken string) (*TokenPair, error) {
	if refreshToken == "" {
		return nil, errors.New("refresh token wajib diisi")
	}
	claims, err := middleware.ParseRefreshToken(refreshToken)
	if err != nil {
		return nil, errors.New("refresh token tidak valid atau kedaluwarsa")
	}
	nextRefreshToken, err := middleware.GenerateRefreshToken(claims.UserID)
	if err != nil {
		return nil, err
	}
	user, err := s.repo.RotateRefreshSession(
		ctx,
		hashRefreshToken(refreshToken),
		hashRefreshToken(nextRefreshToken),
		time.Now().Add(refreshTokenTTL),
	)
	if err != nil {
		return nil, err
	}
	accessToken, err := middleware.GenerateAccessToken(user.UserID, user.Role)
	if err != nil {
		return nil, err
	}
	return &TokenPair{User: user, AccessToken: accessToken, RefreshToken: nextRefreshToken}, nil
}

func (s *AuthService) Logout(ctx context.Context, refreshToken string) error {
	if refreshToken == "" {
		return nil
	}
	return s.repo.RevokeRefreshSession(ctx, hashRefreshToken(refreshToken))
}

func (s *AuthService) GetByID(ctx context.Context, id string) (*users.Users, error) {
	return s.usersRepo.GetByID(ctx, id)
}

func (s *AuthService) issueTokens(ctx context.Context, user LoginResult) (*TokenPair, error) {
	accessToken, err := middleware.GenerateAccessToken(user.UserID, user.Role)
	if err != nil {
		return nil, err
	}
	refreshToken, err := middleware.GenerateRefreshToken(user.UserID)
	if err != nil {
		return nil, err
	}
	sessionID, err := generateSessionID()
	if err != nil {
		return nil, err
	}
	if err := s.repo.CreateRefreshSession(
		ctx,
		sessionID,
		user.UserID,
		hashRefreshToken(refreshToken),
		time.Now().Add(refreshTokenTTL),
	); err != nil {
		return nil, err
	}
	return &TokenPair{User: user, AccessToken: accessToken, RefreshToken: refreshToken}, nil
}

func generateSessionID() (string, error) {
	value := make([]byte, 16)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return hex.EncodeToString(value), nil
}

func hashRefreshToken(token string) string {
	hash := sha256.Sum256([]byte(token))
	return hex.EncodeToString(hash[:])
}

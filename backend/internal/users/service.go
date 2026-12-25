package users

import (
	"context"

	"printing-backend/pkg/smtp"
)

type UserService struct {
	repo         UsersRepository
	verifySecret string
}

func NewUserService(repo UsersRepository, verifySecret string) *UserService {
	return &UserService{repo: repo, verifySecret: verifySecret}
}

func (s *UserService) Create(ctx context.Context, user *Users) (int64, error) {
	user.IsActive = true
	return s.repo.Create(ctx, user)
}

func (s *UserService) VerifyEmail(ctx context.Context, token string) error {
	email, err := smtp.ParseVerifyToken(token, s.verifySecret)
	if err != nil {
		return err
	}
	return s.repo.ActivateByEmail(ctx, email)
}

func (s *UserService) UpdateMe(ctx context.Context, id, username, email string) (*Users, error) {
	return s.repo.Update(ctx, id, username, email)
}

func (s *UserService) List(ctx context.Context) ([]Users, error) {
	return s.repo.List(ctx)
}

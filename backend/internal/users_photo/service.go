package users_photo

import (
	"context"
	"strings"
)

const maxPhotoURLBytes = 65535 // MySQL TEXT maximum size.

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) Create(ctx context.Context, userID string, request *CreateRequest) (*UserPhoto, error) {
	photoURL := strings.TrimSpace(request.PhotoURL)
	if request.IsActive == nil {
		return s.repo.Create(ctx, userID, photoURL, true)
	}
	return s.repo.Create(ctx, userID, photoURL, *request.IsActive)
}

func (s *Service) Get(ctx context.Context, id, ownerID string, isAdmin bool) (*UserPhoto, error) {
	return s.repo.GetByID(ctx, id, ownerID, isAdmin)
}

func (s *Service) List(ctx context.Context, ownerID string, isAdmin bool) ([]UserPhoto, error) {
	return s.repo.List(ctx, ownerID, isAdmin)
}

func (s *Service) Update(ctx context.Context, id, ownerID string, isAdmin bool, request *UpdateRequest) (*UserPhoto, error) {
	return s.repo.Update(ctx, id, ownerID, isAdmin, strings.TrimSpace(request.PhotoURL), *request.IsActive)
}

func (s *Service) Delete(ctx context.Context, id, ownerID string, isAdmin bool) error {
	return s.repo.Delete(ctx, id, ownerID, isAdmin)
}

func validPhotoURL(photoURL string) bool {
	return strings.TrimSpace(photoURL) != "" && len(strings.TrimSpace(photoURL)) <= maxPhotoURLBytes
}

package products

import (
	"context"
	"strings"
)

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) Create(ctx context.Context, request *ProductRequest) (*Product, error) {
	return s.repo.Create(ctx, &Product{
		NameProduct: strings.TrimSpace(request.NameProduct),
		Price:       request.Price,
	})
}

func (s *Service) GetByID(ctx context.Context, id string) (*Product, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *Service) List(ctx context.Context) ([]Product, error) {
	return s.repo.List(ctx)
}

func (s *Service) Update(ctx context.Context, id string, request *ProductRequest) (*Product, error) {
	return s.repo.Update(ctx, id, &Product{
		NameProduct: strings.TrimSpace(request.NameProduct),
		Price:       request.Price,
	})
}

func (s *Service) Delete(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}

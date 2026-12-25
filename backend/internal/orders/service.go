package orders

import "context"

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) Create(ctx context.Context, userID string, input *CreateInput) (*Order, error) {
	return s.repo.Create(ctx, userID, input)
}

func (s *Service) GetByID(ctx context.Context, userID, id string) (*Order, error) {
	return s.repo.GetByID(ctx, userID, id)
}

func (s *Service) List(ctx context.Context, userID string) ([]Order, error) {
	return s.repo.List(ctx, userID)
}

func (s *Service) ListAll(ctx context.Context) ([]Order, error) {
	return s.repo.ListAll(ctx)
}

func (s *Service) GetByIDAdmin(ctx context.Context, id string) (*Order, error) {
	return s.repo.GetByIDAdmin(ctx, id)
}

func (s *Service) UpdateStatus(ctx context.Context, id, status string) (*Order, error) {
	return s.repo.UpdateStatus(ctx, id, status)
}

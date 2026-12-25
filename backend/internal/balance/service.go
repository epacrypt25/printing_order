package balance

import "context"

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) Get(ctx context.Context, userID string) (*Balance, error) {
	return s.repo.Get(ctx, userID)
}

func (s *Service) CreateTopUp(ctx context.Context, userID string, request *CreateTopUpRequest) (*TopUp, error) {
	return s.repo.CreateTopUp(ctx, userID, request)
}

func (s *Service) ListTopUps(ctx context.Context, userID string) ([]TopUp, error) {
	return s.repo.ListTopUps(ctx, userID)
}

func (s *Service) ListAllTopUps(ctx context.Context) ([]TopUp, error) {
	return s.repo.ListAllTopUps(ctx)
}

func (s *Service) ApproveTopUp(ctx context.Context, id, reviewerID string) (*TopUp, error) {
	return s.repo.ApproveTopUp(ctx, id, reviewerID)
}

func (s *Service) RejectTopUp(ctx context.Context, id, reviewerID, reason string) (*TopUp, error) {
	return s.repo.RejectTopUp(ctx, id, reviewerID, reason)
}

package profile_users

import "context"

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) Create(ctx context.Context, userID string, request *ProfileUserRequest) (*ProfileUser, error) {
	profile := &ProfileUser{
		UsersID:   userID,
		Gender:    request.Gender,
		Religion:  request.Religion,
		Education: request.Education,
	}
	if err := s.repo.Create(ctx, userID, profile); err != nil {
		return nil, err
	}
	return s.repo.GetByUserID(ctx, userID)
}

func (s *Service) Get(ctx context.Context, userID string) (*ProfileUser, error) {
	return s.repo.GetByUserID(ctx, userID)
}

func (s *Service) List(ctx context.Context) ([]ProfileUser, error) {
	return s.repo.List(ctx)
}

func (s *Service) Update(ctx context.Context, userID string, request *ProfileUserRequest) (*ProfileUser, error) {
	profile := &ProfileUser{
		Gender:    request.Gender,
		Religion:  request.Religion,
		Education: request.Education,
	}
	if err := s.repo.Update(ctx, userID, profile); err != nil {
		return nil, err
	}
	return s.repo.GetByUserID(ctx, userID)
}

func (s *Service) Delete(ctx context.Context, userID string) error {
	return s.repo.Delete(ctx, userID)
}

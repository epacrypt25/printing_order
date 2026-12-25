package settings

import (
	"context"
	"errors"
	"strings"
)

type Service struct{ repo Repository }

func NewService(repo Repository) *Service { return &Service{repo: repo} }

func (s *Service) Get(ctx context.Context) (*AppSettings, error) { return s.repo.Get(ctx) }

func (s *Service) Update(ctx context.Context, request *UpdateRequest) (*AppSettings, error) {
	request.AppName = strings.TrimSpace(request.AppName)
	request.AppLogoURL = strings.TrimSpace(request.AppLogoURL)
	request.DanaNumber = strings.TrimSpace(request.DanaNumber)
	request.OperationalStatus = strings.ToLower(strings.TrimSpace(request.OperationalStatus))
	if request.AppName == "" {
		return nil, errors.New("app name wajib diisi")
	}
	if request.OperationalStatus != "open" && request.OperationalStatus != "closed" {
		return nil, errors.New("status operasional tidak valid")
	}
	if request.ShippingCost < 0 {
		return nil, errors.New("biaya pengiriman tidak boleh negatif")
	}
	if len(request.OrderStatuses) == 0 {
		return nil, errors.New("status pesanan wajib diisi")
	}
	for index, status := range request.OrderStatuses {
		request.OrderStatuses[index] = strings.TrimSpace(strings.ToLower(status))
		if request.OrderStatuses[index] == "" {
			return nil, errors.New("status pesanan tidak boleh kosong")
		}
	}
	return s.repo.Update(ctx, request)
}

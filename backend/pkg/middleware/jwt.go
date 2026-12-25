package middleware

import (
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

var jwtSecret []byte

const (
	accessTokenTTL  = 15 * time.Minute
	refreshTokenTTL = 30 * 24 * time.Hour
)

func InitJWT(secret string) {
	jwtSecret = []byte(secret)
}

type Claims struct {
	UserID    string `json:"user_id"`
	Role      string `json:"role"`
	TokenType string `json:"token_type"`
	jwt.RegisteredClaims
}

func parseToken(tokenStr string) (*jwt.Token, *Claims, error) {
	claims := &Claims{}
	token, err := jwt.ParseWithClaims(tokenStr, claims, func(token *jwt.Token) (interface{}, error) {
		if token.Method != jwt.SigningMethodHS256 {
			return nil, jwt.ErrSignatureInvalid
		}
		if len(jwtSecret) == 0 {
			return nil, errors.New("JWT_SECRET belum dikonfigurasi")
		}
		return jwtSecret, nil
	})
	if err != nil {
		return nil, nil, err
	}
	if !token.Valid {
		return nil, nil, jwt.ErrTokenInvalidClaims
	}
	return token, claims, nil
}

func ParseToken(tokenStr string) (*Claims, error) {
	_, claims, err := parseToken(tokenStr)
	if err == nil && claims.TokenType != "access" {
		return nil, jwt.ErrTokenInvalidClaims
	}
	return claims, err
}

func ParseRefreshToken(tokenStr string) (*Claims, error) {
	_, claims, err := parseToken(tokenStr)
	if err == nil && claims.TokenType != "refresh" {
		return nil, jwt.ErrTokenInvalidClaims
	}
	return claims, err
}

func GenerateAccessToken(userID, role string) (string, error) {
	if len(jwtSecret) == 0 {
		return "", errors.New("JWT_SECRET belum dikonfigurasi")
	}
	claims := Claims{
		UserID:    userID,
		Role:      role,
		TokenType: "access",
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(accessTokenTTL)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "news-backend",
		},
	}

	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(jwtSecret)
}

func GenerateRefreshToken(userID string) (string, error) {
	if len(jwtSecret) == 0 {
		return "", errors.New("JWT_SECRET belum dikonfigurasi")
	}
	claims := Claims{
		UserID:    userID,
		TokenType: "refresh",
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(refreshTokenTTL)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "news-backend",
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(jwtSecret)
}

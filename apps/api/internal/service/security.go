package service

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type PasswordHasher struct {
	cost int
}

func NewPasswordHasher(cost int) *PasswordHasher {
	if cost == 0 {
		cost = bcrypt.DefaultCost
	}
	return &PasswordHasher{cost: cost}
}

func (h *PasswordHasher) Hash(password string) (string, error) {
	if password == "" {
		return "", errors.New("password is required")
	}
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), h.cost)
	if err != nil {
		return "", err
	}
	return string(bytes), nil
}

func (h *PasswordHasher) Compare(hash string, password string) error {
	if hash == "" || password == "" {
		return errors.New("password hash and password are required")
	}
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
}

type TokenConfig struct {
	Issuer    string
	Secret    string
	AccessTTL time.Duration
}

type TokenSubject struct {
	UserID      string
	Email       string
	Roles       []string
	Permissions []string
}

type AccessClaims struct {
	UserID      string   `json:"user_id"`
	Email       string   `json:"email"`
	Roles       []string `json:"roles"`
	Permissions []string `json:"permissions"`
	jwt.RegisteredClaims
}

func (c AccessClaims) HasPermission(permission string) bool {
	if containsRole(c.Roles, "super_admin") {
		return true
	}
	for _, candidate := range c.Permissions {
		if candidate == permission {
			return true
		}
	}
	return false
}

type TokenService struct {
	issuer    string
	secret    []byte
	accessTTL time.Duration
}

func NewTokenService(config TokenConfig) *TokenService {
	if config.AccessTTL == 0 {
		config.AccessTTL = 15 * time.Minute
	}
	return &TokenService{
		issuer:    config.Issuer,
		secret:    []byte(config.Secret),
		accessTTL: config.AccessTTL,
	}
}

func (s *TokenService) IssueAccessToken(subject TokenSubject) (string, error) {
	now := time.Now().UTC()
	permissions := subject.Permissions
	if containsRole(subject.Roles, "super_admin") {
		permissions = nil
	}
	claims := AccessClaims{
		UserID:      subject.UserID,
		Email:       subject.Email,
		Roles:       subject.Roles,
		Permissions: permissions,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   subject.UserID,
			Issuer:    s.issuer,
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(s.accessTTL)),
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(s.secret)
}

func (s *TokenService) AccessExpiresAt(now time.Time) time.Time {
	return now.UTC().Add(s.accessTTL)
}

func containsRole(roles []string, wanted string) bool {
	for _, role := range roles {
		if role == wanted {
			return true
		}
	}
	return false
}

func (s *TokenService) VerifyAccessToken(raw string) (*AccessClaims, error) {
	claims := &AccessClaims{}
	token, err := jwt.ParseWithClaims(raw, claims, func(token *jwt.Token) (interface{}, error) {
		if token.Method != jwt.SigningMethodHS256 {
			return nil, errors.New("unexpected token signing method")
		}
		return s.secret, nil
	}, jwt.WithIssuer(s.issuer))
	if err != nil {
		return nil, err
	}
	if !token.Valid {
		return nil, errors.New("invalid access token")
	}
	return claims, nil
}

type RefreshTokenFactory struct{}

func NewRefreshTokenFactory() *RefreshTokenFactory {
	return &RefreshTokenFactory{}
}

func (f *RefreshTokenFactory) New() (raw string, hash string, err error) {
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", "", err
	}
	raw = base64.RawURLEncoding.EncodeToString(bytes)
	return raw, f.Hash(raw), nil
}

func (f *RefreshTokenFactory) Hash(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func NewTemporaryPassword() (string, error) {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$"
	const length = 18

	bytes := make([]byte, length)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	for index := range bytes {
		bytes[index] = alphabet[int(bytes[index])%len(alphabet)]
	}
	return string(bytes), nil
}

package service

import (
	"context"
	"errors"
	"time"

	"admin-system/apps/api/internal/domain"
	"admin-system/apps/api/internal/repository"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrInactiveUser       = errors.New("user is inactive")
	ErrInvalidRefresh     = errors.New("invalid refresh token")
)

type AuthRepository interface {
	FindUserByEmail(ctx context.Context, email string) (domain.User, error)
	FindUserByID(ctx context.Context, id string) (domain.User, error)
	GetUserRolesPermissions(ctx context.Context, userID string) ([]string, []string, error)
	UpdateLastLogin(ctx context.Context, userID string) error
	StoreRefreshToken(ctx context.Context, token domain.RefreshToken) error
	FindRefreshToken(ctx context.Context, hash string) (domain.RefreshToken, error)
	RevokeRefreshToken(ctx context.Context, hash string) error
	RotateRefreshToken(ctx context.Context, currentHash string, token domain.RefreshToken) error
	UpdatePasswordAndRevokeSessions(ctx context.Context, userID string, passwordHash string) error
}

type AuthService struct {
	repo           AuthRepository
	hasher         *PasswordHasher
	tokens         *TokenService
	refreshFactory *RefreshTokenFactory
	refreshTTL     time.Duration
}

type LoginInput struct {
	Email     string
	Password  string
	IPAddress string
	UserAgent string
}

type RefreshInput struct {
	RefreshToken string
	IPAddress    string
	UserAgent    string
}

type AuthResult struct {
	AccessToken      string      `json:"access_token"`
	RefreshToken     string      `json:"refresh_token"`
	AccessExpiresAt  time.Time   `json:"access_expires_at"`
	RefreshExpiresAt time.Time   `json:"refresh_expires_at"`
	TokenType        string      `json:"token_type"`
	User             domain.User `json:"user"`
}

func NewAuthService(repo AuthRepository, hasher *PasswordHasher, tokens *TokenService, refreshFactory *RefreshTokenFactory) *AuthService {
	return &AuthService{
		repo:           repo,
		hasher:         hasher,
		tokens:         tokens,
		refreshFactory: refreshFactory,
		refreshTTL:     7 * 24 * time.Hour,
	}
}

func (s *AuthService) Login(ctx context.Context, input LoginInput) (AuthResult, error) {
	user, err := s.repo.FindUserByEmail(ctx, input.Email)
	if err != nil {
		if repository.IsNotFound(err) {
			return AuthResult{}, ErrInvalidCredentials
		}
		return AuthResult{}, err
	}
	if user.Status != "active" {
		return AuthResult{}, ErrInactiveUser
	}
	if err := s.hasher.Compare(user.PasswordHash, input.Password); err != nil {
		return AuthResult{}, ErrInvalidCredentials
	}
	return s.issueSession(ctx, user, input.IPAddress, input.UserAgent, true, "")
}

func (s *AuthService) Refresh(ctx context.Context, input RefreshInput) (AuthResult, error) {
	hash := s.refreshFactory.Hash(input.RefreshToken)
	stored, err := s.repo.FindRefreshToken(ctx, hash)
	if err != nil {
		return AuthResult{}, ErrInvalidRefresh
	}
	if stored.RevokedAt != nil || time.Now().UTC().After(stored.ExpiresAt) {
		return AuthResult{}, ErrInvalidRefresh
	}
	user, err := s.repo.FindUserByID(ctx, stored.UserID)
	if err != nil {
		return AuthResult{}, err
	}
	if user.Status != "active" {
		return AuthResult{}, ErrInactiveUser
	}
	result, err := s.issueSession(ctx, user, input.IPAddress, input.UserAgent, false, hash)
	if repository.IsNotFound(err) {
		return AuthResult{}, ErrInvalidRefresh
	}
	return result, err
}

func (s *AuthService) Logout(ctx context.Context, refreshToken string) error {
	if refreshToken == "" {
		return ErrInvalidRefresh
	}
	return s.repo.RevokeRefreshToken(ctx, s.refreshFactory.Hash(refreshToken))
}

func (s *AuthService) Me(ctx context.Context, userID string) (domain.User, error) {
	user, err := s.repo.FindUserByID(ctx, userID)
	if err != nil {
		return domain.User{}, err
	}
	roles, permissions, err := s.repo.GetUserRolesPermissions(ctx, user.ID)
	if err != nil {
		return domain.User{}, err
	}
	user.Roles = roles
	user.Permissions = permissions
	return user, nil
}

func (s *AuthService) ChangePassword(ctx context.Context, userID, currentPassword, newPassword string) error {
	user, err := s.repo.FindUserByID(ctx, userID)
	if err != nil {
		return err
	}
	if err := s.hasher.Compare(user.PasswordHash, currentPassword); err != nil {
		return ErrInvalidCredentials
	}
	hash, err := s.hasher.Hash(newPassword)
	if err != nil {
		return err
	}
	return s.repo.UpdatePasswordAndRevokeSessions(ctx, userID, hash)
}

func (s *AuthService) issueSession(
	ctx context.Context,
	user domain.User,
	ipAddress string,
	userAgent string,
	updateLogin bool,
	rotatedHash string,
) (AuthResult, error) {
	roles, permissions, err := s.repo.GetUserRolesPermissions(ctx, user.ID)
	if err != nil {
		return AuthResult{}, err
	}
	accessToken, err := s.tokens.IssueAccessToken(TokenSubject{
		UserID:      user.ID,
		Email:       user.Email,
		Roles:       roles,
		Permissions: permissions,
	})
	if err != nil {
		return AuthResult{}, err
	}
	rawRefresh, refreshHash, err := s.refreshFactory.New()
	if err != nil {
		return AuthResult{}, err
	}
	now := time.Now().UTC()
	refreshExpiresAt := now.Add(s.refreshTTL)
	refreshToken := domain.RefreshToken{
		UserID:    user.ID,
		TokenHash: refreshHash,
		ExpiresAt: refreshExpiresAt,
		IPAddress: ipAddress,
		UserAgent: userAgent,
	}
	if rotatedHash != "" {
		err = s.repo.RotateRefreshToken(ctx, rotatedHash, refreshToken)
	} else {
		err = s.repo.StoreRefreshToken(ctx, refreshToken)
	}
	if err != nil {
		return AuthResult{}, err
	}
	if updateLogin {
		_ = s.repo.UpdateLastLogin(ctx, user.ID)
	}
	user.PasswordHash = ""
	user.Roles = roles
	user.Permissions = permissions
	return AuthResult{
		AccessToken:      accessToken,
		RefreshToken:     rawRefresh,
		AccessExpiresAt:  s.tokens.AccessExpiresAt(now),
		RefreshExpiresAt: refreshExpiresAt,
		TokenType:        "Bearer",
		User:             user,
	}, nil
}

package service

import (
	"testing"
	"time"
)

func TestPasswordHasherHashesAndVerifiesPassword(t *testing.T) {
	hasher := NewPasswordHasher(10)

	hash, err := hasher.Hash("correct horse battery staple")
	if err != nil {
		t.Fatalf("hash password: %v", err)
	}
	if hash == "correct horse battery staple" {
		t.Fatal("password hash must not equal the raw password")
	}
	if err := hasher.Compare(hash, "correct horse battery staple"); err != nil {
		t.Fatalf("expected password to verify: %v", err)
	}
	if err := hasher.Compare(hash, "wrong password"); err == nil {
		t.Fatal("expected wrong password to be rejected")
	}
}

func TestTokenServiceIssuesAndVerifiesAccessToken(t *testing.T) {
	tokens := NewTokenService(TokenConfig{
		Issuer:    "admin-system-test",
		Secret:    "12345678901234567890123456789012",
		AccessTTL: time.Minute,
	})

	raw, err := tokens.IssueAccessToken(TokenSubject{
		UserID:      "1f1e8801-a585-49be-a05c-ae6ec2390a45",
		Email:       "admin@example.com",
		Roles:       []string{"super_admin"},
		Permissions: []string{"users.read", "roles.read"},
	})
	if err != nil {
		t.Fatalf("issue token: %v", err)
	}

	claims, err := tokens.VerifyAccessToken(raw)
	if err != nil {
		t.Fatalf("verify token: %v", err)
	}
	if claims.UserID != "1f1e8801-a585-49be-a05c-ae6ec2390a45" {
		t.Fatalf("unexpected user id: %s", claims.UserID)
	}
	if claims.Email != "admin@example.com" {
		t.Fatalf("unexpected email: %s", claims.Email)
	}
	if !claims.HasPermission("users.read") {
		t.Fatal("expected users.read permission in token claims")
	}
	if len(claims.Permissions) != 0 {
		t.Fatal("super admin token should omit expanded permission claims")
	}
}

func TestRefreshTokenFactoryHashesOpaqueTokens(t *testing.T) {
	factory := NewRefreshTokenFactory()

	raw, hash, err := factory.New()
	if err != nil {
		t.Fatalf("new refresh token: %v", err)
	}
	if raw == "" || hash == "" {
		t.Fatal("expected raw and hash values")
	}
	if raw == hash {
		t.Fatal("refresh token hash must not equal raw token")
	}
	if factory.Hash(raw) != hash {
		t.Fatal("expected hashing the raw token to reproduce the stored hash")
	}
}

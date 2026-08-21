package middleware

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"net/netip"
	"strconv"
	"strings"
	"testing"
	"time"
)

func TestBodyLimitRejectsOversizedRead(t *testing.T) {
	t.Parallel()
	handler := BodyLimit(4)(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, err := io.ReadAll(r.Body)
		if err != nil {
			http.Error(w, err.Error(), http.StatusRequestEntityTooLarge)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	req := httptest.NewRequest(http.MethodPost, "/", strings.NewReader("12345"))
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)
	if res.Code != http.StatusRequestEntityTooLarge {
		t.Fatalf("expected 413, got %d", res.Code)
	}
}

func TestClientIPOnlyTrustsForwardedIPFromConfiguredProxy(t *testing.T) {
	t.Parallel()
	trusted := []netip.Prefix{netip.MustParsePrefix("127.0.0.1/32")}
	handler := ClientIP(trusted)(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte(ClientIPFromContext(r.Context())))
	}))

	trustedReq := httptest.NewRequest(http.MethodGet, "/", nil)
	trustedReq.RemoteAddr = "127.0.0.1:5000"
	trustedReq.Header.Set("X-Real-IP", "203.0.113.7")
	trustedRes := httptest.NewRecorder()
	handler.ServeHTTP(trustedRes, trustedReq)
	if trustedRes.Body.String() != "203.0.113.7" {
		t.Fatalf("expected forwarded IP, got %q", trustedRes.Body.String())
	}

	forwardedReq := httptest.NewRequest(http.MethodGet, "/", nil)
	forwardedReq.RemoteAddr = "127.0.0.1:5000"
	forwardedReq.Header.Set("X-Forwarded-For", "203.0.113.9, 127.0.0.1")
	forwardedRes := httptest.NewRecorder()
	handler.ServeHTTP(forwardedRes, forwardedReq)
	if forwardedRes.Body.String() != "203.0.113.9" {
		t.Fatalf("expected first forwarded IP, got %q", forwardedRes.Body.String())
	}

	untrustedReq := httptest.NewRequest(http.MethodGet, "/", nil)
	untrustedReq.RemoteAddr = "198.51.100.4:5000"
	untrustedReq.Header.Set("X-Real-IP", "203.0.113.7")
	untrustedRes := httptest.NewRecorder()
	handler.ServeHTTP(untrustedRes, untrustedReq)
	if untrustedRes.Body.String() != "198.51.100.4" {
		t.Fatalf("expected remote IP, got %q", untrustedRes.Body.String())
	}
}

func TestRateLimiterBlocksAfterLimit(t *testing.T) {
	t.Parallel()
	limiter := NewRateLimiter(1, time.Minute)
	handler := limiter.Limit(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	}))

	first := httptest.NewRecorder()
	handler.ServeHTTP(first, httptest.NewRequest(http.MethodPost, "/", nil))
	second := httptest.NewRecorder()
	handler.ServeHTTP(second, httptest.NewRequest(http.MethodPost, "/", nil))
	if first.Code != http.StatusNoContent || second.Code != http.StatusTooManyRequests {
		t.Fatalf("expected 204 then 429, got %d then %d", first.Code, second.Code)
	}
	retryAfter := second.Header().Get("Retry-After")
	if retryAfter == "" {
		t.Fatal("expected Retry-After header")
	}
	var payload struct {
		Error struct {
			Details struct {
				Retryable         bool `json:"retryable"`
				RetryAfterSeconds int  `json:"retry_after_seconds"`
			} `json:"details"`
		} `json:"error"`
	}
	if err := json.Unmarshal(second.Body.Bytes(), &payload); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if !payload.Error.Details.Retryable || payload.Error.Details.RetryAfterSeconds < 1 {
		t.Fatalf("expected retry guidance, got %#v", payload.Error.Details)
	}
	if retryAfter != strconv.Itoa(payload.Error.Details.RetryAfterSeconds) {
		t.Fatalf("Retry-After %q does not match body value %d", retryAfter, payload.Error.Details.RetryAfterSeconds)
	}
}

package middleware

import (
	"net/http"
	"sync"
	"time"

	httpx "admin-system/apps/api/internal/http"
)

type RateLimiter struct {
	limit   int
	mu      sync.Mutex
	window  time.Duration
	clients map[string]rateLimitClient
}

type rateLimitClient struct {
	count    int
	resetAt  time.Time
	lastSeen time.Time
}

func NewRateLimiter(limit int, window time.Duration) *RateLimiter {
	return &RateLimiter{
		clients: map[string]rateLimitClient{},
		limit:   limit,
		window:  window,
	}
}

func (l *RateLimiter) Limit(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		key := ClientIPFromContext(r.Context())
		if key == "" {
			key = parseRemoteIP(r.RemoteAddr).String()
		}
		if !l.allow(key, time.Now()) {
			httpx.WriteError(
				w,
				r,
				http.StatusTooManyRequests,
				"rate_limited",
				"Too many requests. Try again later.",
				nil,
			)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (l *RateLimiter) allow(key string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	client := l.clients[key]
	if client.resetAt.IsZero() || now.After(client.resetAt) {
		client = rateLimitClient{resetAt: now.Add(l.window)}
	}
	client.count++
	client.lastSeen = now
	l.clients[key] = client

	for candidate, state := range l.clients {
		if now.Sub(state.lastSeen) > 2*l.window {
			delete(l.clients, candidate)
		}
	}

	return client.count <= l.limit
}

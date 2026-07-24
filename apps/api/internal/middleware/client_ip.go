package middleware

import (
	"context"
	"net"
	"net/http"
	"net/netip"
	"strings"
)

type clientIPContextKey struct{}

func ClientIP(trustedProxies []netip.Prefix) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			remoteIP := parseRemoteIP(r.RemoteAddr)
			clientIP := remoteIP
			if isTrustedProxy(remoteIP, trustedProxies) {
				forwardedValue := strings.TrimSpace(r.Header.Get("X-Real-IP"))
				if forwardedValue == "" {
					forwardedValue = strings.TrimSpace(
						strings.Split(r.Header.Get("X-Forwarded-For"), ",")[0],
					)
				}
				if forwarded, err := netip.ParseAddr(forwardedValue); err == nil {
					clientIP = forwarded.Unmap()
				}
			}
			ctx := context.WithValue(r.Context(), clientIPContextKey{}, clientIP.String())
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func ClientIPFromContext(ctx context.Context) string {
	value, _ := ctx.Value(clientIPContextKey{}).(string)
	return value
}

func parseRemoteIP(remoteAddr string) netip.Addr {
	host, _, err := net.SplitHostPort(remoteAddr)
	if err == nil {
		remoteAddr = host
	}
	parsed, err := netip.ParseAddr(strings.TrimSpace(remoteAddr))
	if err != nil {
		return netip.Addr{}
	}
	return parsed.Unmap()
}

func isTrustedProxy(address netip.Addr, trustedProxies []netip.Prefix) bool {
	if !address.IsValid() {
		return false
	}
	for _, prefix := range trustedProxies {
		if prefix.Contains(address) {
			return true
		}
	}
	return false
}

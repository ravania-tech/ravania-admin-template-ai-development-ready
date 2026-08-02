package server

import (
	"io"
	"log/slog"
	"net/http"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
	"github.com/go-chi/chi/v5"

	"admin-system/apps/api/internal/apidocs"
	"admin-system/apps/api/internal/config"
	"admin-system/apps/api/internal/handler"
	"admin-system/apps/api/internal/service"
)

func TestOpenAPICoversRegisteredAPIRoutes(t *testing.T) {
	document, err := openapi3.NewLoader().LoadFromData(apidocs.Spec)
	if err != nil {
		t.Fatalf("load OpenAPI: %v", err)
	}
	registered := map[string]bool{}
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	router := NewRouter(config.Config{}, logger, (*handler.Handler)(nil), (*service.TokenService)(nil))
	err = chi.Walk(router.(chi.Routes), func(method, route string, _ http.Handler, _ ...func(http.Handler) http.Handler) error {
		if !strings.HasPrefix(route, "/api/v1/") || strings.HasPrefix(route, "/api/v1/docs") || route == "/api/v1/openapi.yaml" {
			return nil
		}
		path := strings.TrimSuffix(strings.TrimPrefix(route, "/api/v1"), "/")
		registered[method+" "+path] = true
		return nil
	})
	if err != nil {
		t.Fatalf("walk routes: %v", err)
	}
	for operation := range registered {
		parts := strings.SplitN(operation, " ", 2)
		path := document.Paths.Find(parts[1])
		if path == nil || path.GetOperation(parts[0]) == nil {
			t.Errorf("registered route is missing from OpenAPI: %s", operation)
		}
	}
}

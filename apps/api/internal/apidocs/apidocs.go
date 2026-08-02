package apidocs

import (
	_ "embed"
	"net/http"

	"github.com/swaggest/swgui/v5emb"
)

// Spec is the versioned HTTP contract served by the development API.
//
//go:embed openapi.yaml
var Spec []byte

func OpenAPI(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/yaml; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(Spec)
}

func UI() http.Handler {
	return v5emb.New("Generic Admin API", "/api/v1/openapi.yaml", "/api/v1/docs/")
}

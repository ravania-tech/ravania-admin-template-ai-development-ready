package apidocs

import (
	_ "embed"
	"net/http"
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

func UI(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	_, _ = w.Write([]byte(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Admin API</title><script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script></head>
<body><div id="app"></div><script>Scalar.createApiReference("#app",{url:"/openapi.yaml"})</script></body></html>`))
}

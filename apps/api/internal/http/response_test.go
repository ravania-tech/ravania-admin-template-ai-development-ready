package httpx

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestWriteValidationErrorReturnsTypedIssuesAndRequestID(t *testing.T) {
	t.Parallel()
	req := httptest.NewRequest(http.MethodPost, "/users", nil)
	req = req.WithContext(WithRequestID(req.Context(), "request-123"))
	res := httptest.NewRecorder()

	WriteValidationError(res, req, []ValidationIssue{{
		Field: "email", Code: "invalid", Message: "Email must be valid.",
	}})

	if res.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d", res.Code)
	}
	var payload struct {
		Error struct {
			Code    string       `json:"code"`
			Message string       `json:"message"`
			Details ErrorDetails `json:"details"`
		} `json:"error"`
		Meta Meta `json:"meta"`
	}
	if err := json.Unmarshal(res.Body.Bytes(), &payload); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if payload.Error.Code != "validation_error" || payload.Error.Message == "" {
		t.Fatalf("unexpected error contract: %#v", payload.Error)
	}
	if len(payload.Error.Details.Issues) != 1 || payload.Error.Details.Issues[0].Field != "email" {
		t.Fatalf("unexpected validation issues: %#v", payload.Error.Details.Issues)
	}
	if payload.Meta["request_id"] != "request-123" {
		t.Fatalf("expected request ID, got %#v", payload.Meta)
	}
}

func TestWriteErrorMarksServerErrorsRetryableAndPreservesMapDetails(t *testing.T) {
	t.Parallel()
	req := httptest.NewRequest(http.MethodGet, "/health/ready", nil)
	res := httptest.NewRecorder()

	WriteError(res, req, http.StatusServiceUnavailable, "not_ready", "Service is not ready.", map[string]any{
		"dependency": "database",
	})

	var payload struct {
		Error struct {
			Details map[string]any `json:"details"`
		} `json:"error"`
	}
	if err := json.Unmarshal(res.Body.Bytes(), &payload); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if payload.Error.Details["retryable"] != true || payload.Error.Details["dependency"] != "database" {
		t.Fatalf("expected additive retry guidance, got %#v", payload.Error.Details)
	}
}

func TestWriteErrorPreservesLegacyDetailsForClientErrors(t *testing.T) {
	t.Parallel()
	req := httptest.NewRequest(http.MethodGet, "/resource", nil)
	res := httptest.NewRecorder()
	WriteError(res, req, http.StatusConflict, "conflict", "Conflict.", map[string]any{"state": "locked"})

	var payload struct {
		Error struct {
			Details map[string]any `json:"details"`
		} `json:"error"`
	}
	if err := json.Unmarshal(res.Body.Bytes(), &payload); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if payload.Error.Details["state"] != "locked" {
		t.Fatalf("expected legacy details to remain intact, got %#v", payload.Error.Details)
	}
	if _, exists := payload.Error.Details["retryable"]; exists {
		t.Fatalf("did not expect retry guidance for a conflict: %#v", payload.Error.Details)
	}
}

func TestBadRequestDoesNotExposeDecoderError(t *testing.T) {
	t.Parallel()
	req := httptest.NewRequest(http.MethodPost, "/users", strings.NewReader("{"))
	res := httptest.NewRecorder()
	BadRequest(res, req, errors.New("database password secret-value"))

	if strings.Contains(res.Body.String(), "secret-value") {
		t.Fatalf("response exposed the decoder error: %s", res.Body.String())
	}
	if !strings.Contains(res.Body.String(), `"code":"validation_error"`) {
		t.Fatalf("expected validation error contract, got %s", res.Body.String())
	}
}

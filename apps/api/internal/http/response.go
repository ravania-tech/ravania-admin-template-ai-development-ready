package httpx

import (
	"encoding/json"
	"net/http"
)

type Meta map[string]any

type SuccessResponse struct {
	Data any  `json:"data"`
	Meta Meta `json:"meta,omitempty"`
}

type ErrorResponse struct {
	Error APIError `json:"error"`
	Meta  Meta     `json:"meta,omitempty"`
}

type APIError struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Details any    `json:"details,omitempty"`
}

// ValidationIssue identifies one actionable problem with submitted input.
type ValidationIssue struct {
	Field   string `json:"field"`
	Code    string `json:"code"`
	Message string `json:"message"`
}

// ErrorDetails provides structured recovery guidance while allowing WriteError
// to remain backward-compatible with existing detail payloads.
type ErrorDetails struct {
	Issues            []ValidationIssue `json:"issues,omitempty"`
	Retryable         bool              `json:"retryable,omitempty"`
	RetryAfterSeconds int               `json:"retry_after_seconds,omitempty"`
}

func WriteJSON(w http.ResponseWriter, status int, data any, meta Meta) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(SuccessResponse{Data: data, Meta: meta})
}

func WriteNoContent(w http.ResponseWriter) {
	w.WriteHeader(http.StatusNoContent)
}

func WriteError(w http.ResponseWriter, r *http.Request, status int, code string, message string, details any) {
	if code == "validation_error" && details == nil {
		details = ErrorDetails{Issues: []ValidationIssue{{
			Field: "request", Code: "invalid", Message: message,
		}}}
	}
	if status >= http.StatusInternalServerError {
		details = retryableDetails(details)
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	meta := Meta{}
	if requestID := RequestIDFromContext(r.Context()); requestID != "" {
		meta["request_id"] = requestID
	}
	_ = json.NewEncoder(w).Encode(ErrorResponse{
		Error: APIError{Code: code, Message: message, Details: details},
		Meta:  meta,
	})
}

func WriteValidationError(w http.ResponseWriter, r *http.Request, issues []ValidationIssue) {
	WriteError(
		w,
		r,
		http.StatusBadRequest,
		"validation_error",
		"Request validation failed.",
		ErrorDetails{Issues: issues},
	)
}

func retryableDetails(details any) any {
	switch value := details.(type) {
	case ErrorDetails:
		value.Retryable = true
		return value
	case *ErrorDetails:
		if value == nil {
			return ErrorDetails{Retryable: true}
		}
		copy := *value
		copy.Retryable = true
		return copy
	case map[string]any:
		copy := make(map[string]any, len(value)+1)
		for key, item := range value {
			copy[key] = item
		}
		copy["retryable"] = true
		return copy
	default:
		return ErrorDetails{Retryable: true}
	}
}

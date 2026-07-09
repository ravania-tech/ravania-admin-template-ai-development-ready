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

func WriteJSON(w http.ResponseWriter, status int, data any, meta Meta) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(SuccessResponse{Data: data, Meta: meta})
}

func WriteNoContent(w http.ResponseWriter) {
	w.WriteHeader(http.StatusNoContent)
}

func WriteError(w http.ResponseWriter, r *http.Request, status int, code string, message string, details any) {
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

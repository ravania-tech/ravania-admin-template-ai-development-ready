package httpx

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"

	"admin-system/apps/api/internal/domain"
)

func DecodeJSON(r *http.Request, target any) error {
	defer r.Body.Close()
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		return err
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return errors.New("request body must contain a single JSON value")
	}
	return nil
}

func ListParams(r *http.Request) domain.ListParams {
	query := r.URL.Query()
	page, _ := strconv.Atoi(query.Get("page"))
	pageSize, _ := strconv.Atoi(query.Get("page_size"))
	return domain.ListParams{
		Page:     page,
		PageSize: pageSize,
		Search:   query.Get("search"),
		Sort:     query.Get("sort"),
	}
}

func BadRequest(w http.ResponseWriter, r *http.Request, err error) {
	if err == nil {
		err = errors.New("bad request")
	}
	var maxBytesError *http.MaxBytesError
	if errors.As(err, &maxBytesError) {
		WriteError(
			w,
			r,
			http.StatusRequestEntityTooLarge,
			"request_too_large",
			"Request body is too large.",
			nil,
		)
		return
	}
	WriteValidationError(w, r, []ValidationIssue{{
		Field: "request", Code: "invalid", Message: "Request body must contain valid JSON matching the expected fields.",
	}})
}

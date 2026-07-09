package httpx

import (
	"encoding/json"
	"errors"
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
	WriteError(w, r, http.StatusBadRequest, "bad_request", "Request body is invalid.", map[string]string{"reason": err.Error()})
}

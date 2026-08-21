package handler

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestUserListParamsAcceptsAllowlistedFilters(t *testing.T) {
	t.Parallel()
	req := httptest.NewRequest(
		http.MethodGet,
		"/users?status=active&role_id=6ba7b810-9dad-11d1-80b4-00c04fd430c8&page=2&page_size=50&sort=-name",
		nil,
	)
	params, issues := userListParams(req)
	if len(issues) != 0 {
		t.Fatalf("expected valid filters, got %#v", issues)
	}
	if params.Status != "active" || params.RoleID != "6ba7b810-9dad-11d1-80b4-00c04fd430c8" {
		t.Fatalf("unexpected filters: %#v", params)
	}
	if params.Page != 2 || params.PageSize != 50 || params.Sort != "-name" {
		t.Fatalf("existing list parameters changed: %#v", params)
	}
}

func TestUserListParamsRejectsMalformedFilters(t *testing.T) {
	t.Parallel()
	req := httptest.NewRequest(http.MethodGet, "/users?status=deleted&role_id=not-a-uuid", nil)
	_, issues := userListParams(req)
	if len(issues) != 2 {
		t.Fatalf("expected two issues, got %#v", issues)
	}
	if issues[0].Field != "status" || issues[1].Field != "role_id" {
		t.Fatalf("expected status and role_id issues, got %#v", issues)
	}
}

func TestUserListParamsAllowsEmptyFilters(t *testing.T) {
	t.Parallel()
	req := httptest.NewRequest(http.MethodGet, "/users", nil)
	params, issues := userListParams(req)
	if len(issues) != 0 || params.Status != "" || params.RoleID != "" {
		t.Fatalf("expected backward-compatible empty filters, got params=%#v issues=%#v", params, issues)
	}
}

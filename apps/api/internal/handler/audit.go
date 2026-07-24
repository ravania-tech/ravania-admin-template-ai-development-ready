package handler

import (
	"net/http"

	httpx "admin-system/apps/api/internal/http"
	"admin-system/apps/api/internal/middleware"
)

func (h *Handler) writeAudit(
	r *http.Request,
	action string,
	resourceType string,
	resourceID *string,
	objectLabel string,
	metadata any,
) {
	principal, _ := middleware.PrincipalFromContext(r.Context())
	var actorID *string
	if principal.UserID != "" {
		actorID = &principal.UserID
	}
	if err := h.repo.Audit(
		r.Context(),
		actorID,
		action,
		resourceType,
		resourceID,
		objectLabel,
		metadata,
		middleware.ClientIPFromContext(r.Context()),
		r.UserAgent(),
		httpx.RequestIDFromContext(r.Context()),
	); err != nil && h.logger != nil {
		h.logger.Error(
			"audit_write_failed",
			"action",
			action,
			"resource_type",
			resourceType,
			"request_id",
			httpx.RequestIDFromContext(r.Context()),
			"error",
			err,
		)
	}
}

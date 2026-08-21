# API Conventions

## Route Shape

- Liveness: `GET /health/live`
- Readiness: `GET /health/ready`
- API routes: `/api/v1/...`
- Canonical OpenAPI: `/api/v1/openapi.yaml`
- Embedded API reference: `/api/v1/docs/`
- Resource routes use plural nouns: `/users`, `/roles`, `/permissions`.

## Response Shape

Success:

```json
{
  "data": {},
  "meta": {}
}
```

Error:

```json
{
  "error": {
    "code": "machine_readable_code",
    "message": "Human readable message.",
    "details": {
      "issues": [
        {
          "field": "email",
          "code": "invalid",
          "message": "Email must be valid."
        }
      ]
    }
  },
  "meta": {
    "request_id": "..."
  }
}
```

## Pagination

List endpoints accept:

- `page`
- `page_size`
- `search`
- `sort`

Default page size is 20 and maximum page size is 100.
Sort fields are endpoint-specific allowlists. Prefix a supported field with `-`
for descending order.

`GET /users` additionally accepts allowlisted `status` values (`active`,
`inactive`, or `suspended`) and a UUID `role_id`. Empty filters preserve the
unfiltered behavior. Repositories bind filter values as SQL parameters.

## Auth

- Login returns access and refresh tokens with explicit expiry timestamps.
- Refresh tokens are one-time rotated; concurrent reuse is rejected.
- Protected routes require `Authorization: Bearer <token>`.
- Permission middleware enforces `resource.action` keys per route.
- Project modules may compose `RequireObjectAccess` after coarse permission
  checks for ownership, tenancy, or record policy decisions.
- Browser clients use the web BFF and never read these tokens directly.

## Validation And Limits

- Invalid fields return `validation_error` with `details.issues`.
- Each validation issue has stable `field`, `code`, and `message` properties.
- JSON requests reject trailing values.
- Oversized bodies return `413`.
- Auth endpoints are rate limited per trusted client IP.
- Rate-limit responses return `Retry-After`; its seconds match
  `details.retry_after_seconds`, and `details.retryable` is `true`.
- API documentation is opt-in through `API_DOCS_ENABLED`.
- OpenAPI changes must pass schema validation and registered-route parity tests.

## Errors

Use stable error codes such as:

- `bad_request`
- `unauthorized`
- `forbidden`
- `not_found`
- `invalid_credentials`
- `internal_error`

Error fields are additive and backward compatible: `code`, `message`, optional
`details`, and `meta.request_id` retain their existing locations. Server errors
use stable public messages, never raw internal error strings, and include
`details.retryable: true` so clients can offer an explicit retry action.

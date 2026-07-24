# API Conventions

## Route Shape

- Liveness: `GET /health/live`
- Readiness: `GET /health/ready`
- API routes: `/api/v1/...`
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
    "message": "Human readable message."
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

## Auth

- Login returns access and refresh tokens with explicit expiry timestamps.
- Refresh tokens are one-time rotated; concurrent reuse is rejected.
- Protected routes require `Authorization: Bearer <token>`.
- Permission middleware enforces `resource.action` keys per route.
- Browser clients use the web BFF and never read these tokens directly.

## Validation And Limits

- Invalid fields return `validation_error` with `details.issues`.
- JSON requests reject trailing values.
- Oversized bodies return `413`.
- Auth endpoints are rate limited per trusted client IP.
- API documentation is opt-in through `API_DOCS_ENABLED`.

## Errors

Use stable error codes such as:

- `bad_request`
- `unauthorized`
- `forbidden`
- `not_found`
- `invalid_credentials`
- `internal_error`

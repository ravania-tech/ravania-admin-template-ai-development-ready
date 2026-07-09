# API Conventions

## Route Shape

- Health: `GET /health`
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

## Auth

- Login returns an access token and refresh token.
- Protected routes require `Authorization: Bearer <token>`.
- Permission middleware enforces `resource.action` keys per route.

## Errors

Use stable error codes such as:

- `bad_request`
- `unauthorized`
- `forbidden`
- `not_found`
- `invalid_credentials`
- `internal_error`

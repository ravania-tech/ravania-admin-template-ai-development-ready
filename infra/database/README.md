# Database Infra Notes

The first planned database name is `admin_system`.

Do not create databases on shared servers without explicit approval. For the existing `apps-mbs` database service, confirm:

- host
- admin database name
- admin user
- target database owner
- backup policy
- maintenance window

Safe creation pattern after approval:

```bash
psql "$APPS_MBS_ADMIN_DATABASE_URL" -c "CREATE DATABASE admin_system;"
```

Run migrations only after `DATABASE_URL` points to the approved target:

```bash
cd apps/api
go run github.com/pressly/goose/v3/cmd/goose@latest -dir migrations postgres "$DATABASE_URL" up
```

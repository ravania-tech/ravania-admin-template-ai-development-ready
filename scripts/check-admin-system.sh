#!/usr/bin/env bash
set -euo pipefail

npm run lint --workspace apps/web
npm run typecheck --workspace apps/web
(cd apps/api && go test ./...)

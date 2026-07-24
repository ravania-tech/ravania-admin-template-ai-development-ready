#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

mode="${1:---write}"

case "$mode" in
  --write)
    npx prettier --write .
    find apps/api -type f -name '*.go' -not -path '*/vendor/*' -exec gofmt -w {} +
    ;;
  --check)
    npx prettier --check .
    unformatted_go="$(find apps/api -type f -name '*.go' -not -path '*/vendor/*' -exec gofmt -l {} +)"
    if [[ -n "$unformatted_go" ]]; then
      printf 'Go files require gofmt:\n%s\n' "$unformatted_go" >&2
      exit 1
    fi
    ;;
  *)
    printf 'usage: %s [--write|--check]\n' "$0" >&2
    exit 2
    ;;
esac

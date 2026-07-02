#!/usr/bin/env bash
set -euo pipefail

# Phase 1: Decap isolated branch
# Usage: bash scripts/phase1-decap-branch.sh

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BRANCH="feat/cms-prototype-decap"

cd "$ROOT_DIR"

if [ ! -d .git ]; then
  echo "[phase1] Error: git repo not initialized. Run phase0 first." >&2
  exit 1
fi

git checkout -B "$BRANCH"

git add public/cms content _cms-prototype _github-prep README.md .env.example || true
if ! git diff --cached --quiet; then
  git commit -m "feat: add isolated Decap CMS prototype and content model"
fi

git push -u origin "$BRANCH"

echo "[phase1] Done: branch $BRANCH pushed"

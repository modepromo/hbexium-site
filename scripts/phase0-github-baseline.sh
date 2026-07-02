#!/usr/bin/env bash
set -euo pipefail

# Phase 0: Preservation + GitHub baseline
# Usage: bash scripts/phase0-github-baseline.sh [repo_url]

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REPO_URL="${1:-https://github.com/modepromo/hbexium-site.git}"
MAIN_BRANCH="main"
BASELINE_TAG="baseline-2026-07-03"

cd "$ROOT_DIR"

echo "[phase0] Root: $ROOT_DIR"

if [ ! -d .git ]; then
  git init
fi

git checkout -B "$MAIN_BRANCH"

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

# Safety: never track .env
if git ls-files --error-unmatch .env >/dev/null 2>&1; then
  git rm --cached .env || true
fi

git add -A
if ! git diff --cached --quiet; then
  git commit -m "chore: baseline snapshot before cms integration"
fi

if ! git rev-parse -q --verify "refs/tags/$BASELINE_TAG" >/dev/null; then
  git tag -a "$BASELINE_TAG" -m "Baseline snapshot before Decap prototype"
fi

git push -u origin "$MAIN_BRANCH"
git push origin "$BASELINE_TAG"

echo "[phase0] Done: $MAIN_BRANCH pushed + tag $BASELINE_TAG"

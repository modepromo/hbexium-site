#!/usr/bin/env bash
#
# git-setup.sh — Initialise le depot et le connecte a GitHub.
# A lancer UNE SEULE FOIS depuis la racine du projet :
#   bash scripts/git-setup.sh
#
set -euo pipefail

REPO_URL="https://github.com/modepromo/hbexium-site.git"
BRANCH="main"

cd "$(dirname "$0")/.."

echo "==> Racine du projet : $(pwd)"

# 1. Init si necessaire
if [ ! -d .git ]; then
  echo "==> git init"
  git init
fi

# 2. Branche principale
git checkout -B "$BRANCH"

# 3. Remote origin
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi
echo "==> remote origin = $REPO_URL"

# 4. Garde-fou : ne jamais committer de secrets
if git ls-files --error-unmatch .env >/dev/null 2>&1; then
  echo "!! .env est suivi par git — retrait de l'index (le fichier reste sur le disque)"
  git rm --cached .env || true
fi

# 5. Premier commit
git add -A
if git diff --cached --quiet; then
  echo "==> Rien a committer."
else
  git commit -m "chore: initial commit (site + espace client + admin + spanel)"
fi

# 6. Push initial
echo "==> Push vers origin/$BRANCH"
git push -u origin "$BRANCH"

echo ""
echo "OK. Depot connecte a $REPO_URL"
echo "Pour l'auto-sync continu : bash scripts/git-autosync.sh"

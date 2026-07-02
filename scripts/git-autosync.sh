#!/usr/bin/env bash
#
# git-autosync.sh — Enregistre AUTOMATIQUEMENT chaque changement sur GitHub.
#
# Surveille les fichiers du projet et, a chaque modification, fait
# automatiquement : git add -A && git commit && git push.
#
# Lancer dans un terminal dedie (le laisser tourner) :
#   bash scripts/git-autosync.sh
#
# Dependance recommandee (macOS) : fswatch
#   brew install fswatch
# Sans fswatch, un mode "polling" toutes les 15s est utilise en repli.
#
set -uo pipefail

cd "$(dirname "$0")/.."
BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo main)"
DEBOUNCE=6   # secondes de regroupement des modifications

commit_and_push() {
  # Rien a faire si l'arbre est propre
  if git diff --quiet && git diff --cached --quiet && [ -z "$(git status --porcelain)" ]; then
    return 0
  fi
  git add -A
  local msg
  msg="auto: sync $(date '+%Y-%m-%d %H:%M:%S')"
  git commit -m "$msg" >/dev/null 2>&1 || return 0
  if git push origin "$BRANCH" >/dev/null 2>&1; then
    echo "[autosync] pousse -> origin/$BRANCH ($msg)"
  else
    echo "[autosync] commit local OK, push echoue (reseau/identifiants ?) — sera repousse au prochain changement"
  fi
}

echo "[autosync] surveillance active sur la branche '$BRANCH'. Ctrl+C pour arreter."
commit_and_push  # sync initial

if command -v fswatch >/dev/null 2>&1; then
  # Mode evenementiel (recommande)
  fswatch -o \
    --exclude '\.git/' \
    --exclude 'node_modules/' \
    --exclude '\.next/' \
    --exclude '\.tmp$' \
    . | while read -r _; do
      sleep "$DEBOUNCE"
      commit_and_push
    done
else
  echo "[autosync] fswatch introuvable — mode polling (15s). Installez-le : brew install fswatch"
  while true; do
    sleep 15
    commit_and_push
  done
fi

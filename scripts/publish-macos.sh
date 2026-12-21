#!/bin/sh
# Run only from the extracted repository, with the owner's authenticated GitHub CLI.
set -eu
cd "$(dirname "$0")/.."
owner=ng-ductai
repo="$owner/lingo-web"
test "$(git remote get-url origin)" = "https://github.com/$repo.git"
test "$(gh api user --jq .login)" = "$owner" || { echo "Sign in as $owner first"; exit 1; }
test -z "$(git status --porcelain)" || { echo "Review your working tree first."; exit 1; }
if ! gh repo view "$repo" --json name >/dev/null 2>&1; then
  gh repo create "$repo" --public
fi
test "$(gh repo view "$repo" --json visibility --jq .visibility)" = PUBLIC
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push --set-upstream origin HEAD:refs/heads/main
test "$(gh api "repos/$repo/commits/main" --jq .sha)" = "$(git rev-parse HEAD)"
echo "https://github.com/$repo/commit/$(git rev-parse HEAD)"

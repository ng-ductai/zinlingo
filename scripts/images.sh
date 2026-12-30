#!/bin/sh
set -eu
registry=${REGISTRY:-local}
tag=${TAG:-dev}
version=$(node -p "require('./packages/config/releases.json')[0].version")
node scripts/release.mjs check
for component in api worker web admin; do
  target=$component
  if [ "$component" = admin ]; then target=admin-cluster; fi
  docker build --label "org.opencontainers.image.version=$version" --label "org.opencontainers.image.revision=$tag" -f infrastructure/docker/Dockerfile --target "$target" -t "$registry/lingo-$component:$tag" .
done

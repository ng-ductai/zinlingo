#!/bin/sh
set -eu
registry=${REGISTRY:-local}
tag=${TAG:-dev}
for component in api worker web admin; do
  target=$component
  if [ "$component" = admin ]; then target=admin-cluster; fi
  docker build -f infrastructure/docker/Dockerfile --target "$target" -t "$registry/lingo-$component:$tag" .
done

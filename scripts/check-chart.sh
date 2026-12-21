#!/bin/sh
set -eu
chart=infrastructure/helm/lingo
mkdir -p dist/manifests
for profile in dev prod; do
  helm lint --strict "$chart" -f "$chart/values-$profile.yaml"
  helm template lingo --skip-tests "$chart" -f "$chart/values-$profile.yaml" > "dist/manifests/$profile.yaml"
  docker run --rm -i ghcr.io/yannh/kubeconform:v0.6.7 -strict -summary -kubernetes-version 1.31.0 < "dist/manifests/$profile.yaml"
done
docker run --rm -i ghcr.io/yannh/kubeconform:v0.6.7 -strict -summary -kubernetes-version 1.31.0 < infrastructure/kubernetes/bootstrap.yaml

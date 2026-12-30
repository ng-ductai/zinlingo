#!/bin/sh
set -eu
# Always preview. Apply only to an explicitly named cluster, namespace and revision.
[ "$#" -eq 3 ] || [ "$#" -eq 4 ] || exit 2
context=$1
namespace=$2
revision=$3
case "$revision" in ''|0*|*[!0-9]*) exit 2;; esac
case "$context" in ''|-*) exit 2;; esac
case "$namespace" in ''|-*|*[!a-z0-9-]*) exit 2;; esac
case "${4:-preview}" in preview|--apply) ;; *) exit 2;; esac
helm history lingo --kube-context "$context" -n "$namespace" -o json | node -e '
const rows=JSON.parse(require("node:fs").readFileSync(0,"utf8"))
const target=rows.find(x=>Number(x.revision)===Number(process.argv[1]))
if(!target || target.status!=="superseded" || !rows.some(x=>x.status==="deployed" && Number(x.revision)>Number(target.revision))) throw Error("Expected a prior successful revision")
console.log(target.chart,target.app_version)
' "$revision"
helm rollback lingo "$revision" --kube-context "$context" -n "$namespace" --dry-run
if [ "${4:-preview}" = "--apply" ];then
  helm rollback lingo "$revision" --kube-context "$context" -n "$namespace" --wait --timeout 5m
fi

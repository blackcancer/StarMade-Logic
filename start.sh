#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ "$#" -gt 0 ]; then exec node scripts/start.mjs --game "$1"; fi
exec node scripts/start.mjs

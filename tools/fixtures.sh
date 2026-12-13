#!/usr/bin/env bash
# Fetch test inputs directly from their publishers. Never ship them with Logic.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p test/fixtures/starmadedock
cd test/fixtures/starmadedock
fetch_fixture() {
  local name=$1 slug=$2 sha=$3
  if [[ ! -f "$name" ]]; then
    curl -fsSL --proto '=https' --retry 3 --max-time 60 --max-filesize 1048576 \
      "https://starmadedock.net/content/$slug/download" --output "$name.part"
    echo "$sha  $name.part" | sha256sum --check
    mv "$name.part" "$name"
  fi
  echo "$sha  $name" | sha256sum --check
}
fetch_fixture airlock-controller.smtpl airlock-controller.8223 5239508a89b51d07c16a6fffe13a1dffcaef3a27c2479388c4f4da9258ecaf0d
fetch_fixture 7-segment-decoder.smtpl 7-segment-decoder-3-wide-green-display.8061 f2e1bda055d20bae891360e353250c142c32ea0c69c4903b34793ac88c6c65b4
fetch_fixture 1-bit-memory.smtpl 1-bit-memory-module-8-bit-addressed.7999 0a8fb71de6034dc03ec837ccc1554e759f97a1f18fbb0eb8fafe4e6fc290bbee

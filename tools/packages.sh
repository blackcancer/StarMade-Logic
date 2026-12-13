#!/usr/bin/env bash
# Build the registry archives from one allowlisted file tree and test each install.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(node -p "require('./package.json').version")
out="$PWD/release/v$version"
mkdir -p "$out"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
npm pack --silent --ignore-scripts --pack-destination "$out"
tar -xzf "$out/starmade-logic-$version.tgz" -C "$tmp"
(
  cd "$tmp/package"
  node --input-type=module <<'JS'
import fs from 'node:fs';
const pkg=JSON.parse(fs.readFileSync('package.json'));
pkg.name='@blackcancer/starmade-logic';
pkg.publishConfig.registry='https://npm.pkg.github.com';
fs.writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
JS
  npm pack --silent --ignore-scripts --pack-destination "$out"
)
cp offline/StarMade-Logic.html "$out/StarMade-Logic-$version.html"
for prefix in '' blackcancer-; do
  file="$out/${prefix}starmade-logic-$version.tgz"
  tar -tzf "$file" > "$tmp/files"
  if grep -E '(^|/)(test|evidence|node_modules|\.npmrc|\.env|PUBLIC_PREVIEW.md|\.git)(/|$)|\.smtpl$' "$tmp/files"; then exit 1; fi
  mkdir "$tmp/${prefix}consumer"
  (
    cd "$tmp/${prefix}consumer"
    npm install --ignore-scripts --offline --no-fund --no-audit "$file"
    spec=starmade-logic
    if [[ -n "$prefix" ]]; then spec="@blackcancer/$spec"; fi
    node --input-type=module - "$spec" "$version" <<'JS'
import assert from 'node:assert/strict';
const [name,version]=process.argv.slice(2);
const {defaultRailClock}=await import(name);
const {default:pkg}=await import(name+'/package.json',{with:{type:'json'}});
assert.equal(pkg.name,name);
assert.equal(pkg.version,version);
assert.equal(pkg.license,'MIT');
assert.equal(defaultRailClock().blockCount,22);
JS
    root=node_modules/$spec
    test -x node_modules/.bin/starmade-logic
    test -s "$root/LICENSE"
    test -s "$root/web/index.html"
    cmp "$root/offline/StarMade-Logic.html" "$out/StarMade-Logic-$version.html"
    node "$root/scripts/install-sdks.mjs"
    node_modules/.bin/starmade-simulate --project "$root/examples/display-simulation.smlogic.json" --scenario "$root/examples/display-simulation.smscenario.json" --output result.json
    node -e "require('node:assert/strict').equal(require('./result.json').status,'pass')"
  )
done
diff -qr --exclude=package.json "$tmp/consumer/node_modules/starmade-logic" "$tmp/blackcancer-consumer/node_modules/@blackcancer/starmade-logic"
cd "$out"
sha256sum "StarMade-Logic-$version.html" "blackcancer-starmade-logic-$version.tgz" "starmade-logic-$version.tgz" > SHA256SUMS
sha256sum --check SHA256SUMS

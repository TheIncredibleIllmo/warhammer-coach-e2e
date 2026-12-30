#!/bin/bash
# For the build agent: start the app with an empty database, run the tests, and stop it again.
# It expects the API and the UI beside this folder. On your own computer use tools/stack.sh e2e.
set -euo pipefail
cd "$(dirname "$0")"
log="${LOGS:-/tmp}/apphost.log"

before=$(docker ps -aq | sort)
stop() {
  kill "$app" 2>/dev/null || true
  wait "$app" 2>/dev/null || true
  # The agent is not thrown away after a job: remove the containers this run started, and no others.
  comm -13 <(echo "$before") <(docker ps -aq | sort) | xargs -r docker rm -fv >/dev/null
}

COACH_EPHEMERAL=true ASPIRE_ALLOW_UNSECURED_TRANSPORT=true \
  dotnet run --project ../API/src/AppHost --no-build >"$log" 2>&1 &
app=$!
trap stop EXIT

for _ in $(seq 1 90); do
  curl -sf -m 2 -o /dev/null http://localhost:5173/api/formats && ready=yes && break
  sleep 2
done
if [ -z "${ready:-}" ]; then
  echo "The app did not start:" >&2
  tail -n 100 "$log" >&2
  exit 1
fi

npm test

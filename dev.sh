#!/usr/bin/env sh
# Everything in confetti runs through this script, inside Docker.
#
#   ./dev.sh         serve the page on http://localhost:5174
#   ./dev.sh verify  formatting, types, tests and build: run before every PR
#   ./dev.sh format  format every file
#   ./dev.sh npm ... any npm command
#
# Behind a proxy that re-signs TLS, set NODE_EXTRA_CA_CERTS to its CA file.
set -eu
cd "$(dirname "$0")"

ca=${NODE_EXTRA_CA_CERTS:-/dev/null}
docker build --quiet --tag confetti-dev --secret id=ca,src="$ca" \
  --build-arg UID="$(id -u)" --build-arg GID="$(id -g)" . >/dev/null

# The repo is mounted over /app, and the image's node_modules stays in the
# container.
run() {
  docker run --rm --init --volume "$PWD:/app" --volume /app/node_modules \
    --volume "$ca:/tmp/ca:ro" --env NODE_EXTRA_CA_CERTS=/tmp/ca "$@"
}

case "${1:-serve}" in
  serve)
    echo "http://localhost:5174"
    run --publish 127.0.0.1:5174:5173 confetti-dev npm run dev
    ;;
  verify | format) run confetti-dev npm run "$1" ;;
  npm) run confetti-dev "$@" ;;
  *) sed -n '4,7s/^# *//p' "$0" ;;
esac

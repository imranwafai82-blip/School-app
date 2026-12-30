#!/bin/bash
# Double-click to run Aspire transport at http://localhost:8090. Close the window to stop it.
cd "$(dirname "$0")" || exit 1
PORT=8090
while lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT+1)); done
(sleep 1; open "http://localhost:$PORT") &
if command -v python3 >/dev/null; then exec python3 -m http.server $PORT --bind 127.0.0.1; else exec npx --yes http-server -a 127.0.0.1 -p $PORT; fi

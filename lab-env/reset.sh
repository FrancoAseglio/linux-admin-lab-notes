#!/usr/bin/env bash
# Throw both servers and their disks away and start fresh ones.
# Use it at the start of every lab. The prepared base server is kept, so it is quick.
set -euo pipefail
cd "$(dirname "$0")"
./console-closed.sh
for s in server1 server2; do
  (
    limactl delete -f "$s" >/dev/null 2>&1 || true
    for d in b c; do limactl disk delete -f "lab-$s-$d" >/dev/null 2>&1 || true; done
  ) &
done
wait
./setup.sh

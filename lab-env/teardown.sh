#!/usr/bin/env bash
# Remove everything the labs created on your Mac: the two servers, their disks
# and the base server. Other Lima machines are not touched.
# Lima's download cache is kept (`limactl prune` empties it).
set -euo pipefail
cd "$(dirname "$0")"
./console-closed.sh
for vm in server1 server2 lab-base; do limactl delete -f "$vm" >/dev/null 2>&1 || true; done
for s in server1 server2; do for d in b c; do
  limactl disk delete -f "lab-$s-$d" >/dev/null 2>&1 || true
done; done
rm -f .base-incomplete
left=$( { limactl list -q; limactl disk ls | awk 'NR>1{print $1}'; } 2>/dev/null |
  grep -xE 'server[12]|lab-base|lab-server[12]-[bc]' || true)
if [ -n "$left" ]; then echo "Something is still there:" >&2; echo "$left" >&2; exit 1; fi
echo "No lab servers or disks left."

#!/usr/bin/env bash
# Grade a mock exam: restart server1, then check what survived.   ./grade.sh a|b|c
set -euo pipefail
exam=${1:-}
cd "$(dirname "$0")"
[ -n "$exam" ] && [ -f "$exam/check.sh" ] || { echo "Usage: $0 a|b|c" >&2; exit 1; }
boot_id() { limactl shell --workdir / server1 cat /proc/sys/kernel/random/boot_id 2>/dev/null || true; }

echo "Restarting server1: only what survives counts"
before=$(boot_id)
limactl shell --workdir / server1 sudo systemctl reboot >/dev/null 2>&1 || true
for _ in $(seq 90); do
  sleep 1
  now=$(boot_id)
  if [ -n "$now" ] && [ "$now" != "$before" ]; then break; fi
done
if [ -z "$now" ] || [ "$now" = "$before" ]; then
  echo "server1 did not come back, so nothing can be graded." >&2
  echo "Look for a mistake in /etc/fstab first." >&2
  exit 1
fi
sleep 3
cat lib.sh "$exam/check.sh" lib-end.sh | limactl shell --workdir / server1 sudo bash -s

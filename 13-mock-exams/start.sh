#!/usr/bin/env bash
# Start a mock exam: fresh servers, prepared for its tasks.   ./start.sh a|b|c
set -euo pipefail
exam=${1:-}
cd "$(dirname "$0")"
[ -n "$exam" ] && [ -f "$exam/prepare.sh" ] || { echo "Usage: $0 a|b|c" >&2; exit 1; }
as_root() { limactl shell --workdir / "$1" sudo bash -s; }

../lab-env/reset.sh
echo "Preparing exam $exam"
as_root server2 < prepare-server2.sh >/dev/null 2>&1
as_root server1 < "$exam/prepare.sh" >/dev/null 2>&1
echo "Ready. Tasks: 13-mock-exams/$exam/README.md    Started at $(date +%H:%M)"
[ "$exam" != c ] || ../lab-env/console.sh   # task 1 starts at the boot menu

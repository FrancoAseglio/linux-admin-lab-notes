#!/usr/bin/env bash
# Stop here while server1 is open in a console: its disks can be used only once at a time.
if pgrep -f 'qemu-system-aarch64 -name lab-console' >/dev/null; then
  echo "server1 is open in a console. Close it first: type poweroff there." >&2
  exit 1
fi

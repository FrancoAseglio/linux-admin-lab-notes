#!/usr/bin/env bash
# Start the two lab servers. Safe to run again: what already exists is kept.
#
#   lab-base   prepared once, then only used as the original to copy
#   server1    where you do most of the work     + blank disks vdb, vdc
#   server2    the "other machine" on the network + blank disks vdb, vdc
set -euo pipefail
cd "$(dirname "$0")"
./console-closed.sh

command -v limactl >/dev/null || { echo "Lima is missing: brew install lima" >&2; exit 1; }

quiet() {   # run a command, show its output only when it fails
  local log; log=$(mktemp)
  if ! "$@" >"$log" 2>&1; then cat "$log" >&2; rm -f "$log"; return 1; fi
  rm -f "$log"
}
exists() { limactl list -q 2>/dev/null | grep -qx "$1"; }
status() { limactl list --format '{{.Status}}' "$1" 2>/dev/null; }

if [ -e .base-incomplete ] || ! exists lab-base; then
  echo "Preparing the base server (only the first time, a few minutes)"
  ! exists lab-base || quiet limactl delete -f lab-base
  touch .base-incomplete
  quiet limactl create --tty=false --name=lab-base server.yaml
  quiet limactl start --tty=false lab-base
  limactl shell --workdir / lab-base sudo bash -s < prepare-base.sh
  quiet limactl stop lab-base
  rm -f .base-incomplete
fi

# The first server to start also starts the network they share. When both do it at the
# same moment they can end up on two separate networks, so server2 waits for server1.
wait_for_network() {
  local dir=${LIMA_HOME:-$HOME/.lima}/_networks/user-v2 i
  for i in {1..120}; do
    if kill -0 "$(cat "$dir/usernet_user-v2.pid" 2>/dev/null)" 2>/dev/null &&
       [ -S "$dir/user-v2_fd.sock" ]; then sleep 1; return; fi
    kill -0 "$1" 2>/dev/null || return 0   # server1 is done or has failed
    sleep 0.5
  done
}

make_server() {
  local name=$1 d
  if ! exists "$name"; then
    for d in b c; do
      limactl disk ls 2>/dev/null | awk '{print $1}' | grep -qx "lab-$name-$d" ||
        quiet limactl disk create "lab-$name-$d" --size 5GiB --format raw
    done
    quiet limactl clone --tty=false lab-base "$name" --set \
      ".additionalDisks=[{\"name\":\"lab-$name-b\",\"format\":false},{\"name\":\"lab-$name-c\",\"format\":false}]"
    # The clone creates its own SSH host key, so forget the one of the base server.
    rm -f "${LIMA_HOME:-$HOME/.lima}/$name/ssh.known_hosts"
    [ -z "${2:-}" ] || wait_for_network "$2"
    quiet limactl start --tty=false --timeout 3m "$name"
    limactl shell --workdir / "$name" sudo hostnamectl set-hostname "$name"
  elif [ "$(status "$name")" != Running ]; then
    [ -z "${2:-}" ] || wait_for_network "$2"
    quiet limactl start --tty=false --timeout 3m "$name"
  fi
  echo "$name is ready"
}

make_server server1 & p1=$!
make_server server2 $p1 & p2=$!
wait $p1; wait $p2

# Each server knows the other by name.
address() { limactl shell --workdir / "$1" ip -4 -o addr show eth0 | awk '{sub("/.*","",$4); print $4}'; }
ip1=$(address server1); ip2=$(address server2)
for s in server1 server2; do
  limactl shell --workdir / "$s" sudo sh -c \
    "sed -i '/# lab\$/d' /etc/hosts; echo '$ip1 server1 # lab' >> /etc/hosts; echo '$ip2 server2 # lab' >> /etc/hosts"
done
echo "Log in with: make shell"

#!/usr/bin/env bash
# Show server1's own screen in this terminal, as if you had a monitor and a keyboard on it.
# Needed when SSH cannot help: boot menu, root password, a server that does not boot.
#
# Lima's own window for this is unusable on many screens, so QEMU runs the same disks here.
# When the server powers off, it goes back to Lima and "make shell" works again.
set -euo pipefail
cd "$(dirname "$0")"
./console-closed.sh

command -v qemu-system-aarch64 >/dev/null || { echo "QEMU is missing: brew install qemu" >&2; exit 1; }
[ "$(uname -m)" = arm64 ] || { echo "The console needs an Apple Silicon Mac." >&2; exit 1; }
[ -t 0 ] && [ -t 1 ] || { echo "Run this in a terminal window." >&2; exit 1; }

lima=${LIMA_HOME:-$HOME/.lima}
status() { limactl list --format '{{.Status}}' server1 2>/dev/null; }
within() { perl -e 'alarm shift; exec @ARGV or exit 1' "$@"; }   # within SECONDS COMMAND
[ -f "$lima/server1/disk" ] || { echo "There is no server1 yet: make setup" >&2; exit 1; }

echo "Moving server1 to this terminal (about 20 seconds)"
if [ "$(status)" = Running ]; then
  # 20 seconds to stop at the boot menu, and a root shell that opens here.
  # A server that does not boot cannot be reached: then its settings stay as they are.
  within 30 limactl shell --workdir / server1 sudo bash -s >/dev/null 2>&1 <<'EOF' || true
sed -i 's/^GRUB_TIMEOUT=[0-9]$/GRUB_TIMEOUT=20/' /etc/default/grub
grub2-mkconfig -o /boot/grub2/grub.cfg
grubby --update-kernel=ALL --args='console=tty0 console=ttyAMA0'
sync
EOF
  within 60 limactl stop server1 >/dev/null 2>&1 || limactl stop -f server1 >/dev/null 2>&1 || true
fi
# Two systems on one disk would destroy it
[ "$(status)" = Stopped ] || { echo "server1 did not stop, so its console cannot open." >&2; exit 1; }

firmware=$(dirname "$(command -v qemu-system-aarch64)")/../share/qemu
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
vars=$firmware/edk2-aarch64-vars.fd
[ -f "$vars" ] || vars=$firmware/edk2-arm-vars.fd   # its name in other QEMU versions
cat "$vars" > "$temp/vars.fd"

disks=()
add_disk() { disks+=(-drive "if=none,id=$1,format=raw,file=$2${3:-}" -device "virtio-blk-pci,drive=$1"); }
add_disk vda "$lima/server1/disk"
add_disk vdb "$lima/_disks/lab-server1-b/datadisk"
add_disk vdc "$lima/_disks/lab-server1-c/datadisk"
add_disk vdd "$lima/server1/cidata.iso" ,readonly=on

cat <<'EOF'

  To stop at the boot menu:  press an arrow key within 20 seconds
  To leave:                  poweroff, as root in the server
  If nothing else works:     Ctrl+], then x  (like pulling the plug)

EOF
# The small graphics card is never shown: it keeps the boot menu 80 columns wide.
qemu-system-aarch64 -name lab-console -machine virt -accel hvf -cpu host -smp 2 -m 2048 \
  -drive "if=pflash,format=raw,readonly=on,file=$firmware/edk2-aarch64-code.fd" \
  -drive "if=pflash,format=raw,file=$temp/vars.fd" \
  "${disks[@]}" -device virtio-gpu-pci,xres=640,yres=480 -nic user,model=virtio-net-pci \
  -display none -echr 0x1d -serial mon:stdio || true

stty sane
printf '\033[0m\033[?7h\n'
echo "Console closed. Starting server1 again"
if limactl start --tty=false --timeout 2m server1 >/dev/null 2>&1; then
  echo "server1 is ready. Log in with: make shell"
else
  echo "server1 does not start normally yet. Open the console again and repair it: make console"
fi

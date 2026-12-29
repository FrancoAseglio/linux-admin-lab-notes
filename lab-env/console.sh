#!/usr/bin/env bash
# Open the screen of server1 in a window, as if you had a monitor plugged in.
# Needed when SSH cannot help: boot menu, root password, a server that does not boot.
set -euo pipefail
in_server() { limactl shell --workdir / server1 sudo "$@"; }
# 20 seconds to click on the window and reach the boot menu
in_server sed -i 's/^GRUB_TIMEOUT=.*/GRUB_TIMEOUT=20/' /etc/default/grub
in_server grub2-mkconfig -o /boot/grub2/grub.cfg >/dev/null 2>&1
limactl stop server1 >/dev/null 2>&1
limactl edit --tty=false server1 --video >/dev/null 2>&1
limactl start --tty=false --timeout 3m server1 >/dev/null 2>&1
echo "The window opens in a few seconds. Reboot from inside the server to see the boot menu."

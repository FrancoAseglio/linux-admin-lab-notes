#!/usr/bin/env bash
# Runs once, as root, INSIDE the base server. setup.sh sends it there.
# It turns a cloud image into something close to a plain AlmaLinux 10 server.
set -euo pipefail

echo "-- packages"
# A normal server installation has these; the small cloud image does not.
# autofs, httpd, at, flatpak... are missing on purpose: the labs install them.
dnf -q -y install firewalld lvm2 bash-completion vim-enhanced bzip2 \
  policycoreutils-python-utils man-pages >/dev/null
systemctl enable firewalld >/dev/null 2>&1

echo "-- passwords (lab only)"
echo 'root:root' | chpasswd
echo 'student:student' | chpasswd

echo "-- ssh"
# Like a default installation: passwords are accepted for normal users.
rm -f /etc/ssh/sshd_config.d/50-cloud-init.conf

echo "-- network"
rm -f /etc/NetworkManager/system-connections/cloud-init-*
cat > /etc/NetworkManager/system-connections/eth0.nmconnection <<'NM'
[connection]
id=eth0
type=ethernet
interface-name=eth0

[ipv4]
method=auto

[ipv6]
method=auto
NM
chmod 600 /etc/NetworkManager/system-connections/eth0.nmconnection
# eth1 stays without a profile until lab 10
printf '[main]\nno-auto-default=*\n' > /etc/NetworkManager/conf.d/10-lab.conf

echo "-- boot"
# cloud-init would undo your changes (hostname, users, ssh) at every boot.
touch /etc/cloud/cloud-init.disabled
# Lima waits for these two files, normally written by cloud-init.
cat > /usr/local/sbin/lab-ready <<'SH'
#!/bin/bash
mkdir -p /run/lab-cidata
mount -o ro /dev/disk/by-label/cidata /run/lab-cidata || exit 1
iid=$(sed -n 's/^LIMA_CIDATA_IID=//p' /run/lab-cidata/lima.env)
umount /run/lab-cidata
echo "$iid" > /run/lima-ssh-ready
echo "$iid" > /run/lima-boot-done
SH
chmod 755 /usr/local/sbin/lab-ready
cat > /etc/systemd/system/lab-ready.service <<'UNIT'
[Unit]
Description=Tell Lima that this lab server has booted
After=sshd.service

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/lab-ready
RemainAfterExit=yes

[Install]
WantedBy=multi-user.target
UNIT
systemctl enable lab-ready.service >/dev/null 2>&1
# Show the boot menu, so lab 12 can interrupt it.
sed -i 's/^GRUB_TIMEOUT=.*/GRUB_TIMEOUT=5/' /etc/default/grub
grub2-mkconfig -o /boot/grub2/grub.cfg >/dev/null 2>&1

echo "-- clean up"
# Every clone creates its own identity at first boot.
rm -f /etc/ssh/ssh_host_*
truncate -s 0 /etc/machine-id
dnf -q clean all
restorecon -RF /etc /usr/local/sbin >/dev/null 2>&1

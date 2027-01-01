# One possible solution of mock exam B. Run as root on server1 (sudo -i).
# 1
nmcli con add con-name exam type ethernet ifname eth1 ipv4.method manual ipv4.addresses 10.10.10.20/24 ipv6.method manual ipv6.addresses fd00:10::20/64
nmcli con up exam
echo '10.10.10.2 storage' >> /etc/hosts
# 2
groupadd -g 7000 web
useradd -u 7001 -G web -e 2030-12-31 dora
# 3
sed -i 's/^PASS_MAX_DAYS.*/PASS_MAX_DAYS   45/' /etc/login.defs
chage -d 0 oldstaff
# 4
echo '%web ALL=(root) NOPASSWD: /usr/bin/systemctl' > /etc/sudoers.d/web
chmod 440 /etc/sudoers.d/web; visudo -c
# 5
mkdir /srv/drop; chmod 1777 /srv/drop
# 6
echo 'umask 027' >> /home/dora/.bash_profile
# 7
semanage fcontext -a -t httpd_sys_content_t '/data/www(/.*)?'
restorecon -Rv /data/www
chmod 755 /data/www
firewall-cmd --permanent --add-service=http; firewall-cmd --reload
# 8
setsebool -P httpd_can_network_connect on
# 9: as student
#   ssh-keygen
#   ssh-copy-id student@server2
# 10
mkdir -p /var/log/journal
systemctl restart systemd-journald; journalctl --flush
# 11
printf '[Service]\nType=oneshot\nExecStart=/usr/bin/touch /var/tmp/cleanup\n' > /etc/systemd/system/cleanup.service
printf '[Timer]\nOnCalendar=*-*-* 03:30:00\n\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/cleanup.timer
systemctl daemon-reload; systemctl enable --now cleanup.timer
# 12
systemctl enable --now chronyd
# 13
dnf -y install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
# 14, 15 and 16
mkdir -p /mnt/shared /transfer
parted -s /dev/vdc mklabel gpt mkpart transfer 1MiB 301MiB mkpart lvm 301MiB 2301MiB set 2 lvm on
udevadm settle
mkfs.vfat -n TRANSFER /dev/vdc1
echo 'server2:/exports/shared /mnt/shared nfs defaults,_netdev 0 0' >> /etc/fstab
echo 'LABEL=TRANSFER /transfer vfat defaults 0 0' >> /etc/fstab
systemctl daemon-reload; findmnt --verify; mount -a
pvcreate /dev/vdc2
vgextend vg_app /dev/vdc2
lvextend -r -L 2G /dev/vg_app/lv_app
# 17
systemctl set-default multi-user.target
grubby --update-kernel=ALL --args='audit_backlog_limit=8192'
# 18
cat > /usr/local/bin/usertype <<'EOF'
#!/bin/bash
uid=$(id -u "$1" 2> /dev/null)
if [ -z "$uid" ]; then
  echo unknown
  exit 3
elif [ "$uid" -lt 1000 ]; then
  echo system
else
  echo regular
fi
EOF
chmod 755 /usr/local/bin/usertype

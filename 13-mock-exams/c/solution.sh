# One possible solution of mock exam C. Run as root on server1 (sudo -i).
# 1: at the boot menu (make console): e, add init=/bin/bash to the linux line, Ctrl+X, then
#   mount -o remount,rw /
#   passwd root
#   touch /.autorelabel
#   exec /sbin/init
# 2
setenforce 1
sed -i 's/^SELINUX=.*/SELINUX=enforcing/' /etc/selinux/config
# 3
sed -i 's#bin/reports#bin/report#' /etc/systemd/system/report.service
chmod 755 /usr/local/bin/report
systemctl daemon-reload; systemctl enable --now report
# 4: top shows sha256sum; "systemctl status PID" says which service started it
systemctl disable --now miner
# 5
nmcli con add con-name exam type ethernet ifname eth1 ipv4.method manual ipv4.addresses 10.10.10.30/24
nmcli con up exam
hostnamectl set-hostname exam-c.lab.example
# 6
dnf -y install createrepo_c
mkdir /srv/packages
dnf download --destdir /srv/packages zsh
createrepo_c /srv/packages
printf '[local]\nname=local\nbaseurl=file:///srv/packages\nenabled=1\ngpgcheck=0\n' > /etc/yum.repos.d/local.repo
dnf -y install zsh
# 7
printf 'rosa:8001:sales\nivan:8002:sales\nmei:8003:support\n' > /root/staff.txt
cat > /usr/local/bin/addstaff <<'EOF'
#!/bin/bash
while IFS=: read -r name uid group; do
  if ! getent group "$group" > /dev/null; then
    groupadd "$group"
  fi
  useradd -u "$uid" -G "$group" "$name"
done < "$1"
EOF
chmod 755 /usr/local/bin/addstaff
/usr/local/bin/addstaff /root/staff.txt
# 8
chage -M 60 -W 10 rosa
# 9
find /srv/audit -type f -perm -4000 > /root/setuid.txt
chmod 600 /srv/audit/b.txt
# 10
ln /srv/audit/a.txt /srv/audit/hard.txt
ln -s /srv/audit /root/audit
# 11
dnf -y install autofs
echo '/shares /etc/auto.shares' > /etc/auto.master.d/shares.autofs
echo 'shared -rw server2:/exports/shared' > /etc/auto.shares
systemctl enable --now autofs
# 12 and 13
parted -s /dev/vdb mklabel gpt mkpart lvm 1MiB 2GiB set 1 lvm on
udevadm settle
vgcreate vg_c /dev/vdb1
lvcreate -y -n lv_c -L 800M vg_c
lvcreate -y -n lv_swap -L 256M vg_c
mkfs.xfs -q /dev/vg_c/lv_c
mkswap /dev/vg_c/lv_swap
mkdir /data
echo "UUID=$(blkid -s UUID -o value /dev/vg_c/lv_c) /data xfs defaults 0 0" >> /etc/fstab
echo '/dev/vg_c/lv_swap none swap defaults 0 0' >> /etc/fstab
systemctl daemon-reload; findmnt --verify; mount -a; swapon -a
# 14
firewall-cmd --permanent --zone=internal --add-source=10.10.10.0/24
firewall-cmd --permanent --zone=internal --add-port=8080/tcp
firewall-cmd --reload
# 15
dnf -y install at
systemctl enable --now atd
echo '/usr/bin/touch /root/at-done' | at 04:00 tomorrow
# 16
journalctl -b -p err > /root/errors.txt
# 17
echo '0 * * * * nice -n 10 /usr/bin/sleep 600' | crontab -u mei -

# One possible solution of mock exam A. Run as root on server1 (sudo -i).
# 1
nmcli con add con-name exam type ethernet ifname eth1 ipv4.method manual ipv4.addresses 10.10.10.40/24 ipv4.dns-search lantern.example
nmcli con up exam
hostnamectl set-hostname till.lantern.example
# 2: the address has a typing mistake, and the second repository is switched off
sed -i 's/BaseSO/BaseOS/; s/enabled=0/enabled=1/' /etc/yum.repos.d/lantern.repo
dnf repolist
# 3
groupadd -g 6100 buyers
useradd -u 6101 -g buyers ines
# 4: locking the password alone would still allow SSH keys
usermod -L -e 1 tomas
# 5: X gives "enter" to directories only
chgrp -R buyers /srv/catalogue
chmod -R u=rwX,g=rwX,o=rX /srv/catalogue
find /srv/catalogue -type d -exec chmod g+s {} +
# 6
echo '*/20 8-17 * * 1-5 /usr/local/bin/stock-sync' | crontab -u ines -
# 7
timedatectl set-timezone Europe/Lisbon
systemctl enable --now chronyd
# 8
chmod 644 /var/www/html/index.html
restorecon -v /var/www/html/index.html
firewall-cmd --permanent --add-service=http; firewall-cmd --reload
# 9
mkdir -p /srv/supplier
echo 'server2:/exports/shared /srv/supplier nfs ro,nofail,_netdev 0 0' >> /etc/fstab
# 10
find /var/spool/lantern -type f -size +5M -mtime +30 > /root/cleanup.txt
# 11
grep -E '^[^ ]+ [^ ]+ REFUND ' /var/log/lantern/till.log | cut -d' ' -f2 | sort -u > /root/refunds.txt
# 12
mkdir -p /srv/restore
tar -xjf /root/backup.tar.bz2 -C /srv/restore shop/prices.csv
# 13 and 14
parted -s /dev/vdb mklabel gpt mkpart swap linux-swap 1MiB 385MiB mkpart lvm 385MiB 1585MiB set 2 lvm on
udevadm settle
mkswap /dev/vdb1
echo "UUID=$(blkid -s UUID -o value /dev/vdb1) none swap defaults 0 0" >> /etc/fstab
vgcreate books /dev/vdb2
lvcreate -y -n covers -l 100%FREE books
mkfs.xfs -q -L COVERS /dev/books/covers
mkdir -p /srv/covers
echo 'LABEL=COVERS /srv/covers xfs defaults 0 0' >> /etc/fstab
systemctl daemon-reload; findmnt --verify; mount -a; swapon -a
# 15: ext4 can only shrink while it is not mounted
umount /srv/orders
e2fsck -f -p /dev/vg_shop/lv_orders
lvreduce -y -r -L 500M /dev/vg_shop/lv_orders
mount /srv/orders
# 16: the same as "systemctl edit stock-web"
mkdir -p /etc/systemd/system/stock-web.service.d
printf '[Service]\nUser=ines\n' > /etc/systemd/system/stock-web.service.d/override.conf
systemctl daemon-reload
systemctl enable stock-web; systemctl restart stock-web
# 17
cat > /usr/local/bin/lowstock <<'EOF'
#!/bin/bash
if [ ! -f "$1" ]; then
  echo "No such list: $1"
  exit 2
fi
while IFS=';' read -r title count; do
  if [ "$count" -lt 3 ]; then
    echo "$title"
  fi
done < "$1"
EOF
chmod 755 /usr/local/bin/lowstock

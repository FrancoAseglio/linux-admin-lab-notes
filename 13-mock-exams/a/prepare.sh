dnf -y -q install httpd nfs-utils parted
# one repository with a wrong address, one switched off
rm -f /etc/yum.repos.d/*.repo
cat > /etc/yum.repos.d/lantern.repo <<'X'
[lantern-base]
name=Lantern base
baseurl=https://repo.almalinux.org/almalinux/10/BaseSO/$basearch/os/
enabled=1
gpgcheck=0

[lantern-apps]
name=Lantern apps
baseurl=https://repo.almalinux.org/almalinux/10/AppStream/$basearch/os/
enabled=0
gpgcheck=0
X
dnf -q clean all
# the colleague who left
useradd tomas; echo 'tomas:lantern' | chpasswd; echo 'supplier list' > /home/tomas/notes.txt; chown tomas: /home/tomas/notes.txt
# the catalogue, with permissions that do not fit
mkdir -p /srv/catalogue/novels; echo 'Moby Dick' > /srv/catalogue/novels/m.txt; echo 'Atlas' > /srv/catalogue/maps.txt
chmod 700 /srv/catalogue/novels; chmod 600 /srv/catalogue/maps.txt /srv/catalogue/novels/m.txt
printf '#!/bin/bash\nlogger "stock updated"\n' > /usr/local/bin/stock-sync; chmod 755 /usr/local/bin/stock-sync
timedatectl set-timezone Asia/Tokyo; systemctl disable --now chronyd
# a page with the wrong label and the wrong permissions
echo 'Welcome to Lantern Books' > /root/index.html; chmod 600 /root/index.html; mv /root/index.html /var/www/html/index.html
systemctl enable --now httpd
# files to find: only two are both big and old
mkdir -p /var/spool/lantern/scans; cd /var/spool/lantern
truncate -s 8M old-big.img scans/older-big.img new-big.img; truncate -s 20K old-small.img
touch -d '40 days ago' old-big.img old-small.img; touch -d '90 days ago' scans/older-big.img
# the till's log: the word REFUND also appears where it does not count
mkdir -p /var/log/lantern
cat > /var/log/lantern/till.log <<'X'
2026-11-02 R1042 REFUND 12.50
2026-11-02 R1043 SALE 8.00
2026-11-03 R1017 REFUND 21.00
2026-11-03 R1050 SALE 5.00 after REFUND
2026-11-04 R1042 REFUND 3.00
2026-11-05 R1061 REFUND 9.90
X
# a backup
d=$(mktemp -d); mkdir $d/shop; echo 'Moby Dick;14.90' > $d/shop/prices.csv; echo 'old' > $d/shop/readme.txt
tar -cjf /root/backup.tar.bz2 -C $d shop
# a volume that is too big
parted -s /dev/vdc mklabel gpt mkpart lvm 1MiB 2GiB set 1 lvm on; udevadm settle
pvcreate /dev/vdc1; vgcreate vg_shop /dev/vdc1; lvcreate -y -n lv_orders -L 1500M vg_shop
mkfs.ext4 -q /dev/vg_shop/lv_orders; mkdir -p /srv/orders
echo '/dev/vg_shop/lv_orders /srv/orders ext4 defaults 0 0' >> /etc/fstab
systemctl daemon-reload; mount -a; echo 'order 7781' > /srv/orders/open.txt
# a service that runs as root
mkdir -p /srv/stock; echo 'stock list' > /srv/stock/index.html
cat > /usr/lib/systemd/system/stock-web.service <<'X'
[Unit]
Description=Stock list on port 8090

[Service]
ExecStart=/usr/bin/python3 -m http.server 8090 --directory /srv/stock

[Install]
WantedBy=multi-user.target
X
sha256sum /usr/lib/systemd/system/stock-web.service > /usr/lib/systemd/system/.stock-web.sum
systemctl daemon-reload; systemctl start stock-web

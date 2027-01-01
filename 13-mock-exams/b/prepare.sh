dnf -y -q install httpd parted
# a web root in an unusual place, with wrong labels
mkdir -p /data/www; echo 'exam b' > /data/www/index.html; chmod 700 /data/www
sed -i 's#/var/www/html#/data/www#; s#^<Directory "/var/www">#<Directory "/data/www">#' /etc/httpd/conf/httpd.conf
systemctl enable --now httpd
# a volume group with almost no space left
parted -s /dev/vdb mklabel gpt mkpart lvm 1MiB 801MiB set 1 lvm on; udevadm settle
pvcreate /dev/vdb1; vgcreate vg_app /dev/vdb1; lvcreate -y -n lv_app -L 700M vg_app
mkfs.xfs -q /dev/vg_app/lv_app; mkdir -p /app
echo '/dev/vg_app/lv_app /app xfs defaults 0 0' >> /etc/fstab
systemctl daemon-reload; mount -a; echo 'precious' > /app/data
useradd oldstaff
systemctl disable --now chronyd
systemctl set-default graphical.target

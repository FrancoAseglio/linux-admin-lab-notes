dnf -y -q install httpd parted nfs-utils
# nobody knows root's password
echo "root:$(openssl rand -base64 24)" | chpasswd
# a service with two mistakes
cat > /usr/local/bin/report <<'X'
#!/bin/bash
while true; do date > /run/report; sleep 30; done
X
chmod 644 /usr/local/bin/report
cat > /etc/systemd/system/report.service <<'X'
[Unit]
Description=Status report

[Service]
ExecStart=/usr/local/bin/reports

[Install]
WantedBy=multi-user.target
X
systemctl daemon-reload
# SELinux switched off at boot, a boolean needed for home pages
sed -i 's/^SELINUX=.*/SELINUX=permissive/' /etc/selinux/config
# files with odd permissions
mkdir -p /srv/audit; touch /srv/audit/{a,b,c}.txt /srv/audit/run.sh; chmod 777 /srv/audit/b.txt; chmod 4755 /srv/audit/run.sh
# a process that eats the CPU after every boot
cat > /etc/systemd/system/miner.service <<'X'
[Service]
ExecStart=/usr/bin/sha256sum /dev/zero
[Install]
WantedBy=multi-user.target
X
systemctl daemon-reload; systemctl enable --now miner

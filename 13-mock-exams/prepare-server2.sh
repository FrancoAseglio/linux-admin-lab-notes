# The "other machine" of every exam: NFS shares and an SSH login
mkdir -p /exports/homes/nfsuser1 /exports/homes/nfsuser2 /exports/shared
echo "shared data" > /exports/shared/info.txt
for n in 1 2; do
  useradd -u 500$n -M -d /netdir/nfsuser$n nfsuser$n
  chown nfsuser$n: /exports/homes/nfsuser$n; chmod 700 /exports/homes/nfsuser$n
done
printf '/exports/homes *(rw,sync)\n/exports/shared *(rw,sync)\n' > /etc/exports
systemctl enable --now nfs-server
firewall-cmd --permanent --add-service=nfs --add-service=mountd --add-service=rpc-bind
firewall-cmd --reload

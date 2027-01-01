# Mock exam B

**Time:** 2 h 30 min. **Server:** server1. Everything must survive a reboot, with SELinux enforcing.

```console
make exam-b
```

```console
make shell
```

Leave `eth0` alone.

1. **Network.** Give `eth1` the addresses `10.10.10.20/24` and `fd00:10::20/64`.  
   The name `storage` leads to `10.10.10.2`.
2. **Users.** Create the group `web` with id 7000.  
   Create `dora` with id 7001 and `web` as supplementary group.  
   Her account expires on 31 December 2030.
3. **Password rules.** Users created from now on must change their password every 45 days.  
   `oldstaff` must change the password at the next login.
4. **sudo.** Members of `web` may run `/usr/bin/systemctl` as root without a password,  
   and nothing else.
5. **Shared folder.** Everybody can create files in `/srv/drop`, but only delete their own.
6. **Umask.** New files that `dora` creates in a login shell have the permissions 640,  
   new folders 750.
7. **Web server.** httpd uses the folder `/data/www`, but the page does not appear.  
   Repair it, and let other machines see it on port 80.  
   The labels must survive a full relabel.
8. **Boolean.** httpd may connect to other servers on the network.
9. **SSH.** `student` on server1 can log in to `student@server2` with a key, without a password.  
   (The password is `student`.)
10. **Journal.** The system log survives reboots.
11. **Timer.** A systemd timer `cleanup.timer` runs `/usr/bin/touch /var/tmp/cleanup`  
    every day at 03:30.
12. **Time.** The time service runs, also after a reboot.
13. **Flatpak.** Install Flatpak and add the system-wide remote `flathub`,  
    `https://dl.flathub.org/repo/flathub.flatpakrepo`.
14. **NFS.** Mount `server2:/exports/shared` at `/mnt/shared` at every boot.
15. **VFAT.** Create a 300 MiB partition on `vdc`, VFAT, label `TRANSFER`,  
    mounted at `/transfer` at boot, by label.
16. **Grow.** Grow `/app` to 2 GiB.  
    The volume group is full: use more space from `vdc`. Do not lose data.
17. **Boot.** The server starts in `multi-user.target`,  
    and the kernel gets the argument `audit_backlog_limit=8192`.
18. **Script.** `/usr/local/bin/usertype NAME` prints `system` for users with an id below 1000  
    and `regular` for the others.  
    If the user does not exist, it prints `unknown` and exits with 3.

Grade it, from your Mac:

```console
make grade-b
```

[One possible solution](solution.sh): only afterwards.

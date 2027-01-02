# Mock exam C: repairs

**Time:** 2 h 30 min. **Server:** server1. Everything must survive a reboot.

```console
make exam-c
```

This opens server1's own screen in your terminal, at the boot menu: do task 1 there.  
Then type `poweroff`, and log in with `make shell` for the other tasks. Leave `eth0` alone.

1. **Root.** Nobody knows root's password.  
   Set it to `Phoenix-88` **through the boot menu**.  
   Using `sudo passwd` would work here, but somebody who is locked out has no sudo.
2. **SELinux.** Someone set it to permissive. It must be enforcing, now and at every boot.
3. **Broken service.** `report.service` does not start. Repair it, and start it at boot.
4. **Busy CPU.** A process uses a whole CPU after every boot.  
   Find it, stop it, and make sure it never starts again.
5. **Network.** `eth1` has the address `10.10.10.30/24`. The hostname is `exam-c.lab.example`.
6. **Local repository.** Create `/srv/packages` with the package `zsh` inside,  
   make it a repository, configure it with the id `local`, and install `zsh`.
7. **Users from a list.** Write `/usr/local/bin/addstaff FILE`: each line is `name:id:group`.  
   The script creates the group if it is missing,  
   then the user with that id and that supplementary group.  
   Run it with this list, saved as `/root/staff.txt`:

   ```text
   rosa:8001:sales
   ivan:8002:sales
   mei:8003:support
   ```

8. **Passwords.** `rosa` changes her password at least every 60 days,  
   with a warning 10 days before.
9. **Permissions.** Put the path of every file in `/srv/audit` that has the setuid bit  
   in `/root/setuid.txt`.  
   Then make `b.txt` readable and writable only for its owner.
10. **Links.** `/srv/audit/hard.txt` is a hard link to `a.txt`,  
    and `/root/audit` a soft link to `/srv/audit`.
11. **autofs.** `/shares/shared` shows `server2:/exports/shared` only when somebody opens it.
12. **Storage.** On `vdb`: volume group `vg_c`, volume `lv_c` of 800 MiB, XFS,  
    mounted at `/data` at boot **by UUID**.
13. **Swap.** Another volume `lv_swap` of 256 MiB in the same group, active at boot.
14. **Firewall.** Only the network `10.10.10.0/24` may reach port 8080/tcp.
15. **at.** `root` runs `/usr/bin/touch /root/at-done` once, tomorrow at 04:00.
16. **Errors.** Save the messages of priority `err` or worse of the current boot  
    in `/root/errors.txt`.
17. **Priority.** `mei` runs `/usr/bin/sleep 600` at every hour, on the hour,  
    with nice value 10, from cron.

Grade it, from your Mac:

```console
make grade-c
```

[One possible solution](solution.sh): only afterwards.

# Mock exam A: the bookshop

**Time:** 2 h 30 min. **Server:** server1. Everything must survive a reboot, with SELinux enforcing.

```console
make exam-a
```

```console
make shell
```

Lantern Books, a small bookshop, has one server.  
The person who looked after it has left,  
and some things were never finished. Leave `eth0` alone.

1. **Network.** `eth1` gets the fixed address `10.10.10.40/24`  
   and the search domain `lantern.example`.  
   The hostname is `till.lantern.example`.
2. **Repositories.** `dnf` cannot install anything.  
   Repair `/etc/yum.repos.d/lantern.repo`, so that both repositories in it work.  
   Do not add other repository files.
3. **A new colleague.** Create the group `buyers` with id 6100, and `ines` with id 6101.  
   `buyers` is her **primary** group.
4. **A colleague who left.** `tomas` can no longer log in,  
   neither with his password nor with an SSH key.  
   His account and his files stay.
5. **The catalogue.** `/srv/catalogue` and everything in it belong to the group `buyers`.  
   The group can change all files, everybody else can only read them.  
   New files belong to `buyers` too.
6. **Stock updates.** `ines` runs `/usr/local/bin/stock-sync` every 20 minutes  
   from 8:00 to 17:40, Monday to Friday, with cron.
7. **Clock.** The shop is in Lisbon: the server uses that time zone, and its time service runs.
8. **Web page.** `http://localhost` answers "Forbidden" instead of showing the shop's page.  
   Repair it without changing the text of the page, and let other machines see it.
9. **Supplier files.** `server2:/exports/shared` is mounted at `/srv/supplier` at boot, **read-only**.  
   If server2 is off, server1 must still start.
10. **Clean-up list.** Write the full path of every file under `/var/spool/lantern`  
    that is larger than 5 MiB **and** was last changed more than 30 days ago  
    to `/root/cleanup.txt`.  
    Delete nothing.
11. **Refunds.** In `/var/log/lantern/till.log` the third column says what happened.  
    Write the receipt numbers of all `REFUND` lines to `/root/refunds.txt`:  
    sorted, each number once, nothing else on the line.
12. **Backup.** `/root/backup.tar.bz2` contains `shop/prices.csv`.  
    Put that file, and no other from the archive, at `/srv/restore/shop/prices.csv`.
13. **Swap.** Add 384 MiB of swap on a new partition of `vdb`, active at boot, by UUID.
14. **Covers.** On a second partition of `vdb`, 1200 MiB in size,  
    create the volume group `books` with the volume `covers`,  
    which takes **all** the space of the group.  
    Format it as XFS with the label `COVERS`, and mount it at `/srv/covers` at boot, by label.
15. **Too much space.** `/srv/orders` is far too big.  
    Shrink its volume and its filesystem to 500 MiB, without losing data.  
    The labs only grow volumes: see `man lvreduce`.
16. **Stock service.** `stock-web.service` runs as root.  
    Make it run as `ines` and start at boot,  
    without changing the file in `/usr/lib/systemd/system`.  
    New here: see `edit` in `man systemctl`.
17. **Script.** `/usr/local/bin/lowstock FILE` reads lines like `Moby Dick;2`  
    and prints the title of every book with fewer than 3 copies.  
    If the file does not exist, it prints `No such list: FILE`, with the name it was given,  
    and exits with 2.

Grade it, from your Mac:

```console
make grade-a
```

[One possible solution](solution.sh): only afterwards.

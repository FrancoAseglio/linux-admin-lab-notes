# Lab 9: Network storage: NFS and autofs

**Goal:** use a folder that lives on another server, always mounted or only when needed.

**Starting state:** fresh servers. **server2** shares, **server1** uses.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

| Word | Plain meaning |
|---|---|
| **NFS** | shares a folder over the network; it looks like a local one |
| **Export** | a folder that a server offers |
| **autofs** | mounts a share when somebody opens it, and unmounts it when nobody does |
| **Map** | autofs's list: which name leads to which share |

In this lab you are mostly the **client**. You also prepare the server, once.

### Bootstrap

On your **Mac**, in the root folder of this repository: create two fresh servers.  
This deletes whatever was on them.

```console
make reset
```

This lab uses both servers, so open **two terminal windows** on your Mac.  
In the first, log in to server1:

```console
make shell
```

In the second, log in to server2:

```console
limactl shell --workdir /home/student server2
```

Each step says which window to use.

---

## Step 1: Prepare the server

This is only preparation: you need a server that shares something.  
You create two shared areas: documents, and the home folders of two users.

On **server2** (`limactl shell --workdir /home/student server2`):

Create the folders to share.

```bash server2
sudo mkdir -p /exports/docs /exports/homes/remote1 /exports/homes/remote2
```

Put a file in the first one, so that there is something to read.

```bash server2
echo 'hello from server2' | sudo tee /exports/docs/readme.txt
```

Create the first user with a fixed id.  
`-d` sets the home folder's path, and `-M` means "do not create it":  
it will come from the network.

```bash server2
sudo useradd -u 4001 -d /rhome/remote1 -M remote1
```

Create the second user.

```bash server2
sudo useradd -u 4002 -d /rhome/remote2 -M remote2
```

Give each user their own folder, and close it to everybody else (`700`).

```bash server2
for u in remote1 remote2; do sudo chown $u:$u /exports/homes/$u; sudo chmod 700 /exports/homes/$u; done
```

Write the list of shared folders.  
`rw` allows writing, and `sync` saves to disk before answering.

```bash server2
sudo tee /etc/exports <<'EOF'
/exports/docs   *(rw,sync)
/exports/homes  *(rw,sync)
EOF
```

Start the NFS server now and at every boot.

```bash server2
sudo systemctl enable --now nfs-server
```

Read the list again and show what is shared. You should see both folders.

```bash server2
sudo exportfs -rav
```

Open the firewall for NFS and its two helper services.

```bash server2
sudo firewall-cmd --permanent --add-service=nfs --add-service=mountd --add-service=rpc-bind
```

Apply the firewall change.

```bash server2
sudo firewall-cmd --reload
```

`*` lets everybody in: fine here, too open for real life.

## Step 2: Mount by hand

Go back to your **server1** window. You look at what server2 offers, then mount it for a moment.

Everything from here on runs on **server1**.

Install the NFS client tools.

```bash
sudo dnf -y -q install nfs-utils
```

Ask server2 what it shares. You should see the two folders.

```bash
showmount -e server2
```

Create a mount point.

```bash
sudo mkdir -p /mnt/docs
```

Mount the share. The source is written `server:/folder`.

```bash
sudo mount -t nfs server2:/exports/docs /mnt/docs
```

Read the file that is on server2. You should see `hello from server2`.

```bash
cat /mnt/docs/readme.txt
```

Try to write there.

```bash
sudo touch /mnt/docs/test
```

Show the mount: its source is on the other server.

```bash
findmnt /mnt/docs
```

Unmount it.

```bash
sudo umount /mnt/docs
```

**Expect:** you can read, but `touch` says `Permission denied`, even with sudo.

NFS turns root into the harmless user `nobody` (**root squash**),  
so root on a client is not root on the server.

## Step 3: Mount at boot

As with a disk, a line in `/etc/fstab` makes the mount permanent.

Add the line. The type is `nfs`.

```bash
echo 'server2:/exports/docs /mnt/docs nfs defaults,_netdev 0 0' | sudo tee -a /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Mount what is in fstab, to test the line.

```bash
sudo mount -a
```

Check that it is mounted.

```bash
findmnt /mnt/docs
```

`_netdev` says "wait for the network".

## Step 4: autofs, a direct map

With fstab a share is always mounted.  
autofs mounts it at the moment somebody opens the folder.  
It needs two files: the **master** file says which map to use, and the **map** says what to mount.

A **direct** map uses full paths.

Install autofs.

```bash
sudo dnf -y -q install autofs
```

Write the master file. `/-` means "a direct map: the full paths are in the map itself".

```bash
echo '/- /etc/auto.direct' | sudo tee /etc/auto.master.d/direct.autofs
```

Write the map: the local path, the options, and the share.

```bash
echo '/auto/docs -rw server2:/exports/docs' | sudo tee /etc/auto.direct
```

Start autofs now and at every boot.

```bash
sudo systemctl enable --now autofs
```

Look for the mount. You should see `not mounted yet`.

```bash
mount | grep 'server2.*/auto' || echo 'not mounted yet'
```

Open a file in the folder. autofs mounts the share while you wait.

```bash
cat /auto/docs/readme.txt
```

Look again. Now it should be there.

```bash
mount | grep 'server2.*/auto'
```

Nothing is mounted until somebody opens the folder.

## Step 5: autofs, an indirect map with a wildcard

An **indirect** map covers everything below one parent folder.  
With a wildcard, a single line serves any number of users.

The classic use of autofs: home folders that live on another server.

Create the same user as on server2, with the **same id** and no local home folder.

```bash
sudo useradd -u 4001 -d /rhome/remote1 -M remote1
```

The same for the second user.

```bash
sudo useradd -u 4002 -d /rhome/remote2 -M remote2
```

Write the master file: autofs looks after `/rhome`, using the map `/etc/auto.rhome`.

```bash
echo '/rhome /etc/auto.rhome' | sudo tee /etc/auto.master.d/rhome.autofs
```

Write the map. When somebody opens `/rhome/remote1`, both `*` and `&` stand for `remote1`.

```bash
echo '* -rw server2:/exports/homes/&' | sudo tee /etc/auto.rhome
```

Restart autofs, so it reads the new files.

```bash
sudo systemctl restart autofs
```

Tell SELinux that home folders may be on NFS. `-P` makes it permanent.

```bash
sudo setsebool -P use_nfs_home_dirs on
```

Log in as `remote1` and create a file.  
You should see the folder `/rhome/remote1`, then the file `mine`.

```bash
sudo -iu remote1 sh -c 'pwd; touch mine; ls -l'
```

The same line of the map also works for `remote2`. You should see `/rhome/remote2`.

```bash
sudo -iu remote2 pwd
```

```text
/rhome      in the master file: the parent folder
*           any name somebody opens below it
&           "that same name" on the server
```

The user ids must be the same on both servers: NFS compares numbers, not names.

## Step 6: Prove it

Restart server1 and check that both ways still work.

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

Check the fstab mount.

```bash
findmnt /mnt/docs
```

Check autofs. You should see the file `mine`.

```bash
sudo -iu remote1 ls -l
```

---

## Break it, fix it

Change the map so that it points to the wrong place.

Remove one letter from the path in the map.

```bash
sudo sed -i 's#exports/homes#export/homes#' /etc/auto.rhome
```

Restart autofs, so it reads the map.

```bash
sudo systemctl restart autofs
```

Open the folder. You should see an error.

```bash
sudo ls /rhome/remote2
```

`No such file or directory`, although the folder exists on server2.

<details>
<summary>Solution</summary>

Try the same mount by hand: a clear error appears. Then compare with `showmount -e server2`.

Read the map. `grep .` prints every line that is not empty.

```bash
grep . /etc/auto.rhome
```

Try the same mount by hand. It should fail too, with a more useful message.

```bash
sudo mount -t nfs server2:/export/homes/remote2 /mnt
```

Compare the path with what server2 really shares.

```bash
showmount -e server2
```

Correct the path.

```bash
sudo sed -i 's#export/homes#exports/homes#' /etc/auto.rhome
```

Restart autofs.

```bash
sudo systemctl restart autofs
```

Check. You should see `/rhome/remote2`.

```bash
sudo -iu remote2 pwd
```

</details>

## Exam drill

1. Remove the fstab mount of `/mnt/docs`.
2. With autofs, make `server2:/exports/docs` appear as `/shares/docs`,  
   read-only, with an **indirect** map.

<details>
<summary>Solution</summary>

**Task 1.** Unmount the share.

```bash
sudo umount /mnt/docs
```

Delete its line from fstab.

```bash
sudo sed -i '/server2/d' /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

**Task 2.** Write the master file: `/shares` is the parent folder.

```bash
echo '/shares /etc/auto.shares' | sudo tee /etc/auto.master.d/shares.autofs
```

Write the map. Its first word, `docs`, is the name below `/shares`, and `-ro` means read-only.

```bash
echo 'docs -ro server2:/exports/docs' | sudo tee /etc/auto.shares
```

Restart autofs.

```bash
sudo systemctl restart autofs
```

Open the file. This makes autofs mount the share.

```bash
cat /shares/docs/readme.txt
```

Check the mount. The options should include `ro`.

```bash
findmnt -t nfs4 | grep shares
```

</details>

## Checkpoint

- [ ] list and mount another server's shares
- [ ] mount NFS at boot
- [ ] write a direct and an indirect map from memory
- [ ] explain `*` and `&`

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 10](../10-networking-ssh/) starts from fresh servers.

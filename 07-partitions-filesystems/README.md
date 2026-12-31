# Lab 7: Partitions and filesystems

**Goal:** split a disk, format it, and mount it at every boot.

**Starting state:** fresh servers. All commands run on **server1**.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

```text
disk (vdb)  →  partition (vdb1)  →  filesystem (xfs)  →  mount point (/data)  →  /etc/fstab
   raw           a slice of it        a way to store       where you see it       again at boot
                                      files
```

| Word | Plain meaning |
|---|---|
| **GPT** | the modern partition table |
| **UUID** | the filesystem's unique id. It never changes; `vdb` might |
| **fstab** | the list of what to mount at boot |

> A wrong line in `/etc/fstab` can stop the server from booting.  
> Always run `sudo findmnt --verify` and `sudo mount -a` before you reboot.

### Bootstrap

On your **Mac**, in the root folder of this repository: create two fresh servers.  
This deletes whatever was on them.

```console
make reset
```

Still on your Mac: log in to server1. Type every command from here on **inside this session**.

```console
make shell
```

---

## Step 1: Look first

Before you change a disk, find out which one is which. These commands only look.

Show the disks and their partitions as a tree.

```bash
lsblk
```

It looks like this:

```text
NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
vda    252:0    0   20G  0 disk
├─vda1 252:1    0  200M  0 part /boot/efi
├─vda2 252:2    0    1G  0 part /boot
└─vda3 252:3    0 18.8G  0 part /
vdb    252:16   0    5G  0 disk
vdc    252:32   0    5G  0 disk
vdd    252:48   0 20.2M  1 disk
```

The same, with the filesystem, label and UUID of each one. The blank disks have none.

```bash
lsblk -f
```

Show the mounted filesystems: type (`-T`) and free space in readable units (`-h`).

```bash
df -hT
```

`vda` is the system: never touch it. `vdb` and `vdc` are blank, 5 GB each.  
`vdd` is a small read-only disk that Lima needs: ignore it.

## Step 2: Create partitions

You divide `vdb` into three parts.  
`parted -s` does it without asking questions, so check the disk's name before you press Enter.

Create an empty GPT partition table. **This erases the disk.**

```bash
sudo parted -s /dev/vdb mklabel gpt
```

Create the first partition, called `data`, from 1 MiB to 1 GiB.  
The two numbers are its start and its end, not its size.

```bash
sudo parted -s /dev/vdb mkpart data 1MiB 1GiB
```

Create the second one, right after it.

```bash
sudo parted -s /dev/vdb mkpart logs 1GiB 2GiB
```

Create the third one, 512 MiB in size.

```bash
sudo parted -s /dev/vdb mkpart share 2GiB 2560MiB
```

Wait until the system has created the device names `vdb1`, `vdb2` and `vdb3`.

```bash
sudo udevadm settle
```

Show the partition table, to check it.

```bash
sudo parted /dev/vdb print
```

Check that the three partitions appear under `vdb`.

```bash
lsblk /dev/vdb
```

`fdisk` does the same with questions, and is easy to remember:

```text
sudo fdisk /dev/vdb
g   new GPT table (erases everything!)     n   new partition: Enter, Enter, +1G
t   change the type (swap, lvm)            p   print
d   delete                                 w   write and quit      q   quit, change nothing
```

## Step 3: Format

A new partition cannot hold files until it has a filesystem.  
You put a different type on each one, and give each a label.

Format the first as XFS. `-L` sets the label, `-q` hides the details.

```bash
sudo mkfs.xfs -q -L data /dev/vdb1
```

Format the second as ext4.

```bash
sudo mkfs.ext4 -q -L logs /dev/vdb2
```

Format the third as VFAT. Here the label option is `-n`.

```bash
sudo mkfs.vfat -n SHARE /dev/vdb3
```

Check. You should see the three types, with their labels and UUIDs.

```bash
lsblk -f /dev/vdb
```

| Filesystem | Grow | Shrink | Used for |
|---|---|---|---|
| XFS | yes | no | the default on AlmaLinux |
| ext4 | yes | yes, unmounted | a common alternative |
| VFAT | no | no | USB sticks, `/boot/efi` |

## Step 4: Mount by hand, then for good

Mounting makes a filesystem appear in a folder.  
With `mount` it lasts until the reboot; a line in `/etc/fstab` makes it permanent.

Create three empty folders to use as mount points.

```bash
sudo mkdir -p /data /logs /share
```

Mount the first partition by hand.

```bash
sudo mount /dev/vdb1 /data
```

Check. You should see `/dev/vdb1` on `/data`.

```bash
findmnt /data
```

Unmount it. Notice the spelling: `umount`, without an `n`.

```bash
sudo umount /data
```

Read the partition's UUID and save it in a variable.

```bash
uuid=$(sudo blkid -s UUID -o value /dev/vdb1)
```

Add the permanent line for `/data`, by UUID.  
`tee -a` **adds** to the file: without `-a` it would replace your fstab.

```bash
echo "UUID=$uuid /data xfs defaults 0 0" | sudo tee -a /etc/fstab
```

Add the line for `/logs`, this time by label.

```bash
echo "LABEL=logs /logs ext4 defaults 0 0" | sudo tee -a /etc/fstab
```

Add the line for `/share`.

```bash
echo "LABEL=SHARE /share vfat defaults,uid=1000 0 0" | sudo tee -a /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Check fstab for mistakes. Correct any error before you go on.

```bash
sudo findmnt --verify
```

Mount everything in fstab that is not mounted yet. This tests your lines without a reboot.

```bash
sudo mount -a
```

Check that all three are mounted.

```bash
df -hT /data /logs /share
```

```text
UUID=...      /data          xfs     defaults   0      0
what          where          type    options    dump   check order
```

In vim, `:r !blkid /dev/vdb1` pastes the UUID, so you never type it.

VFAT stores no Linux owners or permissions: `uid=1000` says who owns everything.

Create a file on the VFAT partition, without sudo.

```bash
touch /share/mine
```

Check. The owner should be `student`, because of `uid=1000`.

```bash
ls -l /share/mine
```

## Step 5: Prove it

The real test of fstab is a restart.

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

List the mounted filesystems of these three types.

```bash
findmnt -t xfs,ext4,vfat
```

**Expect:** `/data`, `/logs` and `/share` are there.

## Step 6: Delete a partition

You remove the third partition. Everything on it is lost.

Unmount it.

```bash
sudo umount /share
```

Delete its line from fstab. `/SHARE/d` means "delete the lines that contain SHARE".

```bash
sudo sed -i '/SHARE/d' /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Delete partition number 3.

```bash
sudo parted -s /dev/vdb rm 3
```

Check. Only `vdb1` and `vdb2` should be left.

```bash
lsblk /dev/vdb
```

The order matters: unmount, remove from fstab, then delete.

## Step 7: Repair and labels

Filesystems are checked while they are **unmounted**.  
Each type has its own tools: `e2fsck` and `tune2fs` for ext4, `xfs_repair` and `xfs_admin` for XFS.

Unmount the ext4 partition.

```bash
sudo umount /logs
```

Check it. `-f` checks even if it looks healthy, and `-p` repairs simple problems without asking.

```bash
sudo e2fsck -f -p /dev/vdb2
```

Change its label to `applogs`.

```bash
sudo tune2fs -L applogs /dev/vdb2
```

Change the label in fstab as well, or the next boot would look for the old one.

```bash
sudo sed -i 's/LABEL=logs/LABEL=applogs/' /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Mount it again, using the new line.

```bash
sudo mount -a
```

Check that `/logs` is mounted.

```bash
findmnt /logs
```

Now the XFS partition: unmount it.

```bash
sudo umount /data
```

Check it. `-n` only looks and changes nothing.

```bash
sudo xfs_repair -n /dev/vdb1 2>&1 | tail -1
```

Change its label.

```bash
sudo xfs_admin -L newdata /dev/vdb1
```

Mount it again.  
With only the folder's name, `mount` finds the rest in fstab.  
That line uses the UUID, so the new label does not matter.

```bash
sudo mount /data
```

---

## Break it, fix it

Create a situation where a filesystem refuses to be unmounted.

Go into the mounted folder.

```bash
cd /data
```

Start a background process there. It keeps using the folder.

```bash
(sleep 300 &)
```

Go back to your home folder, so your own shell is not the reason.

```bash
cd ~
```

Try to unmount it. You should see an error.

```bash
sudo umount /data
```

`target is busy`. Who is using it?

<details>
<summary>Solution</summary>

Install the package that contains `fuser`.

```bash
sudo dnf -y -q install psmisc
```

List the processes that use this filesystem. You should see `sleep`.

```bash
sudo fuser -vm /data
```

Stop those processes (`-k` for kill), and wait a second.

```bash
sudo fuser -k -m /data; sleep 1
```

Try again. You should see `unmounted`.

```bash
sudo umount /data && echo unmounted
```

Mount it again.

```bash
sudo mount /data
```

Often it is your own shell, standing in the folder: `cd ~`.

</details>

## Exam drill

On `vdc`:

1. Create a 700 MiB partition, format it as ext4  
   and mount it at `/mnt/backup` at every boot, by UUID, read-only.
2. Create a 500 MiB partition, format it as VFAT,  
   and mount it at `/mnt/usb` at every boot, by label `USB`.

<details>
<summary>Solution</summary>

**Both tasks.** Create the table and the two partitions in one command.  
1 to 701 is 700 MiB, and 701 to 1201 is 500 MiB.

```bash
sudo parted -s /dev/vdc mklabel gpt mkpart backup 1MiB 701MiB mkpart usb 701MiB 1201MiB
```

Wait for the device names.

```bash
sudo udevadm settle
```

**Task 1.** Format the first partition.

```bash
sudo mkfs.ext4 -q /dev/vdc1
```

**Task 2.** Format the second, with the label.

```bash
sudo mkfs.vfat -n USB /dev/vdc2
```

Create both mount points.

```bash
sudo mkdir -p /mnt/backup /mnt/usb
```

Add the first line to fstab. `$( )` inserts the UUID, and `ro` means read-only.

```bash
echo "UUID=$(sudo blkid -s UUID -o value /dev/vdc1) /mnt/backup ext4 ro 0 0" | sudo tee -a /etc/fstab
```

Add the second line, by label.

```bash
echo "LABEL=USB /mnt/usb vfat defaults 0 0" | sudo tee -a /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Check fstab.

```bash
sudo findmnt --verify
```

Mount both.

```bash
sudo mount -a
```

Check the first. The options should include `ro`.

```bash
findmnt /mnt/backup
```

Check the second.

```bash
findmnt /mnt/usb
```

</details>

## Checkpoint

- [ ] create and delete GPT partitions
- [ ] format XFS, ext4 and VFAT
- [ ] mount at boot by UUID and by label
- [ ] check fstab before a reboot
- [ ] free a busy mount point

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 8](../08-lvm-swap/) starts from fresh servers.

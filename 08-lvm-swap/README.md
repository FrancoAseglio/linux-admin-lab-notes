# Lab 8: LVM and swap

**Goal:** build storage that can grow while it is in use.

**Starting state:** fresh servers. All commands run on **server1**.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

A partition has a fixed size. **LVM** puts a flexible layer in between:

```text
  /dev/vdb1     /dev/vdc1          physical volumes (PV)   the bricks
      └──────┬──────┘
         vg_data                   volume group (VG)       one big pool
      ┌──────┴──────┐
   lv_web        lv_db             logical volumes (LV)    slices of any size
```

| Word | Plain meaning |
|---|---|
| **Extent (PE)** | the small block LVM counts in, 4 MiB by default |
| **Swap** | disk space used as slow extra memory |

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

## Step 1: Build it from the bottom up

You build the three layers in the diagram:  
a physical volume, a group on top of it, and a logical volume inside the group.

Create a partition table on `vdb` with one 2 GiB partition,  
and mark it as meant for LVM (`set 1 lvm on`).

```bash
sudo parted -s /dev/vdb mklabel gpt mkpart lvm1 1MiB 2GiB set 1 lvm on
```

Wait until the system has created the name `vdb1`.

```bash
sudo udevadm settle
```

Turn the partition into a **physical volume**.

```bash
sudo pvcreate /dev/vdb1
```

Create the **volume group** `vg_data` from it.

```bash
sudo vgcreate vg_data /dev/vdb1
```

Cut a **logical volume** of 500 MB out of the group. `-n` is its name, `-L` its size.

```bash
sudo lvcreate -n lv_web -L 500M vg_data
```

Check the physical volumes.

```bash
sudo pvs
```

Check the groups. `VFree` is the space still available.

```bash
sudo vgs
```

One physical volume, one logical volume, and about 1.5 GB left:

```text
  VG      #PV #LV #SN Attr    VSize  VFree
  vg_data   1   1   0 wz--n-- <2.00g <1.51g
```

Check the logical volumes.

```bash
sudo lvs
```

## Step 2: Use it like any disk

A logical volume behaves like a partition: format it, then mount it.  
Its path is `/dev/GROUP/VOLUME`.

Format it as XFS.

```bash
sudo mkfs.xfs -q /dev/vg_data/lv_web
```

Create the mount point.

```bash
sudo mkdir -p /web
```

Add the line that mounts it at every boot.

```bash
echo '/dev/vg_data/lv_web /web xfs defaults 0 0' | sudo tee -a /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Mount it. No error means that the line is right.

```bash
sudo mount -a
```

Save a file on it. You will check later that it is still there.

```bash
echo 'do not lose me' | sudo tee /web/file
```

Check the size: about 440 MB.  
The volume has 500, and the filesystem keeps a part for itself.

```bash
df -h /web
```

LVM names never change, so here the path is as safe as a UUID.

## Step 3: Grow it while it is in use

Now the reason for using LVM: you make the volume bigger while `/web` stays mounted.

**Add** 300 MB. `-r` grows the filesystem at the same time.

```bash
sudo lvextend -r -L +300M /dev/vg_data/lv_web
```

Check. The size should be about 740 MB, 300 more than before.

```bash
df -h /web
```

Check that your file is still there.

```bash
cat /web/file
```

Grow it **to** 1 GB in total. Notice that there is no `+`.

```bash
sudo lvextend -r -L 1G /dev/vg_data/lv_web
```

Check the new size.

```bash
df -h /web
```

| Size | Meaning |
|---|---|
| `-L +300M` | 300 MB **more** |
| `-L 1G` | 1 GB **in total** |
| `-l +100%FREE` | everything that is left |

`-r` also grows the filesystem. Without it the volume is bigger, but `df` shows no change.

## Step 4: The pool is full, add a brick

A volume can only grow while its group has free space.  
When that runs out, you add another disk to the group.

Ask for more than the group has.

```bash
sudo lvextend -r -L +3G /dev/vg_data/lv_web
```

**Expect:** `insufficient free space`.

Prepare the second disk: one 4 GiB partition on `vdc`, marked for LVM.

```bash
sudo parted -s /dev/vdc mklabel gpt mkpart lvm2 1MiB 4GiB set 1 lvm on
```

Wait for the name `vdc1`.

```bash
sudo udevadm settle
```

Turn it into a physical volume.

```bash
sudo pvcreate /dev/vdc1
```

Add it to the group that you already have.

```bash
sudo vgextend vg_data /dev/vdc1
```

Check. The group should now have two physical volumes and more free space.

```bash
sudo vgs
```

Try again. This time it should work.

```bash
sudo lvextend -r -L +3G /dev/vg_data/lv_web
```

Check. The size should be about 4 GB.

```bash
df -h /web
```

Check that your file is still there.

```bash
cat /web/file
```

The filesystem is now larger than either partition, and it was never unmounted.

## Step 5: Extents

Some tasks ask for "an extent size of 8 MiB and a volume of 50 extents":

Create a second partition on `vdb`, right after the first.

```bash
sudo parted -s /dev/vdb mkpart lvm3 2GiB 3GiB set 2 lvm on
```

Wait for the name `vdb2`.

```bash
sudo udevadm settle
```

Create a group with 8 MiB extents (`-s`). `vgcreate` makes the physical volume by itself.

```bash
sudo vgcreate -s 8M vg_small /dev/vdb2
```

Create a volume of 50 extents. Notice the small `-l`.

```bash
sudo lvcreate -n lv_fifty -l 50 vg_small
```

Check the extent size.

```bash
sudo vgdisplay vg_small | grep 'PE Size'
```

Look at the volume, after you have answered the question below.

```bash
sudo lvs vg_small
```

**Predict first:** how big is `lv_fifty`?

<details>
<summary>Check your answer</summary>

50 × 8 MiB = 400 MiB. Small `-l` counts extents, capital `-L` is a size.

</details>

## Step 6: Swap

Swap is prepared with `mkswap` instead of `mkfs`, and switched on with `swapon` instead of `mount`.

Create a volume of 256 MB for it.

```bash
sudo lvcreate -n lv_swap -L 256M vg_small
```

Prepare it as swap.

```bash
sudo mkswap /dev/vg_small/lv_swap
```

Add the line for every boot.  
The mount point is `none`, because swap does not appear in a folder.

```bash
echo '/dev/vg_small/lv_swap none swap defaults 0 0' | sudo tee -a /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Switch on all the swap listed in fstab.

```bash
sudo swapon -a
```

Check. Your swap should be listed.

```bash
swapon --show
```

Check the total, on the `Swap` line.

```bash
free -m
```

On a partition it is the same, with type `swap` and the UUID in fstab.

## Step 7: Take it apart

Removing works in the opposite order from building.  
Stop using a volume before you delete it.

Remove the volume that nobody uses. `-y` answers "yes" for you.

```bash
sudo lvremove -y vg_small/lv_fifty
```

Switch the swap off.

```bash
sudo swapoff /dev/vg_small/lv_swap
```

Delete its line from fstab.

```bash
sudo sed -i '/lv_swap/d' /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Remove the swap volume.

```bash
sudo lvremove -y vg_small/lv_swap
```

Remove the group, which is now empty.

```bash
sudo vgremove vg_small
```

Remove the LVM mark from the partition.

```bash
sudo pvremove /dev/vdb2
```

Check. `vdb2` should not be in the list.

```bash
sudo pvs
```

Top down: volume, group, physical volume.

---

## Break it, fix it

Somebody grew a volume and the users see no difference:

Create a small volume of 100 MB.

```bash
sudo lvcreate -y -n lv_db -L 100M vg_data
```

Format it as ext4.

```bash
sudo mkfs.ext4 -q /dev/vg_data/lv_db
```

Create the mount point.

```bash
sudo mkdir -p /db
```

Mount it by hand.

```bash
sudo mount /dev/vg_data/lv_db /db
```

Grow the volume to 200 MB.

```bash
sudo lvextend -L 200M /dev/vg_data/lv_db
```

Look at the size. It should still be about 100 MB. What is missing in the command before?

```bash
df -h /db
```

<details>
<summary>Solution</summary>

`-r` was forgotten. Grow the filesystem on its own:

Grow the ext4 filesystem until it fills the volume.

```bash
sudo resize2fs /dev/vg_data/lv_db
```

Check. It should now be about 200 MB.

```bash
df -h /db
```

ext4 uses `resize2fs` and the **device**; XFS uses `xfs_growfs` and the **mount point**.

</details>

## Exam drill

1. Clean up: remove `/db`, `/web`, their volumes and `vg_data`.
2. Create `vg_exam` on `vdc1`, with 16 MiB extents.
3. Create `lv_exam` with 40 extents, ext4, mounted at `/exam` at boot.
4. Add 512 MiB of swap on a new partition of `vdb`, active at boot, by UUID.
5. Grow `lv_exam` to 1 GiB without losing data.

<details>
<summary>Solution</summary>

**Task 1.** Unmount both.

```bash
sudo umount /db /web
```

Delete the line of `/web` from fstab. `/db` was never in it.

```bash
sudo sed -i '/lv_web/d' /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Remove the group. With `-y` its volumes go with it.

```bash
sudo vgremove -y vg_data
```

Remove the LVM mark from both partitions.

```bash
sudo pvremove /dev/vdb1 /dev/vdc1
```

**Task 2.** Create the group with 16 MiB extents.

```bash
sudo vgcreate -s 16M vg_exam /dev/vdc1
```

**Task 3.** Create the volume: 40 extents of 16 MiB are 640 MiB.

```bash
sudo lvcreate -y -n lv_exam -l 40 vg_exam
```

Format it as ext4.

```bash
sudo mkfs.ext4 -q /dev/vg_exam/lv_exam
```

Create the mount point.

```bash
sudo mkdir -p /exam
```

Add its line to fstab.

```bash
echo '/dev/vg_exam/lv_exam /exam ext4 defaults 0 0' | sudo tee -a /etc/fstab
```

**Task 4.** Create a 512 MiB partition for swap, from 3 GiB to 3584 MiB. It becomes `vdb3`.

```bash
sudo parted -s /dev/vdb mkpart swap linux-swap 3GiB 3584MiB
```

Wait for the device name.

```bash
sudo udevadm settle
```

Prepare it as swap.

```bash
sudo mkswap /dev/vdb3
```

Add it to fstab by UUID. `$( )` inserts the number for you.

```bash
echo "UUID=$(sudo blkid -s UUID -o value /dev/vdb3) none swap defaults 0 0" | sudo tee -a /etc/fstab
```

Tell systemd that fstab has changed.

```bash
sudo systemctl daemon-reload
```

Mount `/exam`.

```bash
sudo mount -a
```

Switch the swap on.

```bash
sudo swapon -a
```

**Task 5.** Grow the volume to 1 GiB, filesystem included.

```bash
sudo lvextend -r -L 1G /dev/vg_exam/lv_exam
```

</details>

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

Check that `/exam` is mounted, with about 1 GB.

```bash
df -h /exam
```

Check that the swap is active, with 512 MB.

```bash
swapon --show
```

## Checkpoint

- [ ] draw PV, VG and LV from memory
- [ ] grow a volume and its filesystem in one command
- [ ] create a volume by number of extents
- [ ] add swap that survives a reboot

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 9](../09-network-storage/) starts from fresh servers.

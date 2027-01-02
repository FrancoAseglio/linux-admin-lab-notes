# Lab 12: Boot and recovery

**Goal:** get back into a server that you cannot log in to, or that does not boot.

**Starting state:** fresh servers. Everything runs on **server1**.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

```text
firmware  →  GRUB (boot menu)  →  kernel + initramfs  →  systemd  →  target  →  login
             you can stop here,    finds the disk        starts the services
             and change one boot
```

| Word | Plain meaning |
|---|---|
| **Kernel arguments** | options given to the kernel, on the `linux` line in GRUB |
| **initramfs** | a mini system in memory that finds the real one |
| **rescue / emergency** | systemd targets for repairs: few services / almost none |

### Bootstrap

On your **Mac**, in the root folder of this repository: create two fresh servers.  
This deletes whatever was on them.

```console
make reset
```

Still on your Mac: install QEMU, which shows the server's own screen from step 2 on.  
You need it only once.

```console
brew install qemu
```

Log in to server1.

```console
make shell
```

---

## Step 1: Change the boot options

Kernel arguments change how the system starts.  
`grubby` edits them for you, and the change stays after a reboot.

Show the arguments used for the current boot.

```bash
cat /proc/cmdline
```

Show which kernel starts by default.

```bash
sudo grubby --default-kernel
```

List the installed kernels with their arguments.

```bash
sudo grubby --info=ALL | grep -E '^(index|kernel|args)'
```

Add an argument to all of them.  
This one is harmless: it makes room for more waiting audit messages.

```bash
sudo grubby --update-kernel=ALL --args='audit_backlog_limit=8192'
```

Check. The new argument should be there, but it is not in use yet.

```bash
sudo grubby --info=DEFAULT | grep args
```

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

Check the running system. You should see `audit_backlog_limit=8192`.

```bash
grep -o 'audit_backlog_limit=[0-9]*' /proc/cmdline
```

Remove the argument again.

```bash
sudo grubby --update-kernel=ALL --remove-args='audit_backlog_limit'
```

`grubby` changes the installed kernels. For the menu itself, edit the defaults and rebuild:

Make the boot menu wait 30 seconds.

```bash
sudo sed -i 's/^GRUB_TIMEOUT=.*/GRUB_TIMEOUT=30/' /etc/default/grub
```

Rebuild the menu's configuration from the defaults.

```bash
sudo grub2-mkconfig -o /boot/grub2/grub.cfg
```

Check. The value should be `30`.

```bash
sudo grep -m 1 'set timeout=' /boot/grub2/grub.cfg
```

To boot an older kernel by default: `sudo grubby --set-default /boot/vmlinuz-VERSION`.

## Step 2: Switch target

A target is a state of the system.  
For repairs you go down to `rescue.target`, where almost nothing runs.

`make shell` needs the network, which stops in `rescue.target`.  
So from here on you use the **console**: the server's own screen and keyboard, in your terminal.

Log out of server1.

```bash
exit
```

On your Mac: open the console. server1 restarts in this terminal, and you see it boot.

```console
make console
```

The boot menu waits 20 seconds, then the server starts.  
Log in as `root`, password `root`.

| In the console | |
|---|---|
| stop at the boot menu | press an arrow key |
| see the boot menu again | `reboot` |
| leave, and go back to `make shell` | `poweroff` |
| the server hangs | `Ctrl+]`, then `x`: like pulling the plug |

Go down to `rescue.target`. It asks for root's password.

```bash
systemctl isolate rescue.target
```

List what still runs: only a few services.

```bash
systemctl list-units --type=service --no-pager
```

Go back to normal. After up to half a minute you see the login prompt again.

```bash
systemctl isolate multi-user.target
```

You can also choose it for one boot only:  
in GRUB, press `e` and add `systemd.unit=rescue.target` at the end of the `linux` line.

## Step 3: You lost root's password

The most famous repair. Do it in the **console** until you need no notes.

Lose the password first:

Set a random password that nobody has seen.

```bash
echo "root:$(openssl rand -base64 18)" | sudo chpasswd
```

1. Reboot, and stop at the boot menu with an arrow key.
2. Press `e` to edit the first entry.
3. Go to the line that starts with `linux`, press `Ctrl+E` for its end, and add a space and:

   ```text
   init=/bin/bash
   ```

4. Press `Ctrl+X` to boot. You get a root shell, without a password.
5. Type:

   ```text
   mount -o remount,rw /
   passwd root
   touch /.autorelabel
   exec /sbin/init
   ```

6. Wait: SELinux relabels every file, and the server restarts once more.
7. Log in as root with the new password.

| Command | Why |
|---|---|
| `mount -o remount,rw /` | the disk is read-only at this point |
| `touch /.autorelabel` | `passwd` ran without SELinux, so `/etc/shadow` has a wrong label. Without this, **nobody** can log in |
| `exec /sbin/init` | continue the normal boot |

You may also see `rd.break` in books.  
It stops earlier, so the system is in `/sysroot`: `mount -o remount,rw /sysroot`,  
then `chroot /sysroot`, then the same `passwd` and `touch`, then `exit` twice.

## Step 4: A wrong line in fstab

One wrong line in `/etc/fstab` is enough to stop a server from booting.  
You cause it, then repair it.

Add a line for a disk that does not exist.

```bash
echo '/dev/vdz1 /missing xfs defaults 0 0' | sudo tee -a /etc/fstab
```

Type `reboot` in the console. After about 90 seconds you see **emergency mode**.

1. Enter root's password.
2. Read the reason: `journalctl -b -p err`, or `systemctl --failed`.
3. Remove the line: `vim /etc/fstab`.
4. `systemctl daemon-reload`, then `mount -a` to check, then `reboot`.
5. When it starts normally again, log in and type `poweroff` to leave the console.

If `/` is read-only: `mount -o remount,rw /`.

**Prevention:** `sudo findmnt --verify` before every reboot.  
For disks that may be missing, add the option `nofail`.

---

## Exam drill

In the console, against the clock:

| Task | Target time |
|---|---|
| Reset root's password | 5 minutes |
| Repair a wrong fstab | 5 minutes |
| Boot once in `rescue.target` | 2 minutes |
| Add the kernel argument `quiet` permanently | 1 minute |

Do each three times. If the server is beyond repair: `make reset`.

## Checkpoint

- [ ] reset root's password without notes
- [ ] explain what `/.autorelabel` is for
- [ ] repair a server stuck in emergency mode
- [ ] change kernel arguments for one boot, and for all of them

Then test yourself: the [quiz](../quiz/) has questions on this lab.

You are ready for the [mock exams](../13-mock-exams/).

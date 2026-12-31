# Lab 6: Processes, logs and tuning

**Goal:** find what is using the server, decide who goes first, and read what happened.

**Starting state:** servers running.  
All commands run on **server1**: log in with `make shell` on your Mac.  
If the servers are not running, start them first with `make setup`.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

| Word | Plain meaning |
|---|---|
| **PID** | a process's number |
| **Signal** | a message to a process: 15 "please stop", 9 "stop now", 1 "reload" |
| **Nice value** | politeness, from -20 (goes first) to 19 (lets others pass). Default 0 |
| **Journal** | the system log kept by systemd |
| **tuned** | applies a ready-made set of performance settings |

---

## Step 1: Find the hungry process

A server is slow: which process is to blame?  
You start a busy process on purpose, then find it in three ways.  
It stops by itself after 5 minutes, so if it is gone before step 3, start it again.

Start the busy process in the background (`&`) and give it 2 seconds to get going.

```bash
(timeout 300 sha256sum /dev/zero &); sleep 2
```

List the processes that use the most CPU.  
`-e` means all processes, `-o` chooses the columns,  
and the `-` in `--sort=-%cpu` puts the highest first.  
`sha256sum` should be at the top.

```bash
ps -eo pid,ni,%cpu,%mem,user,comm --sort=-%cpu | head -4
```

It looks like this. 100% is one full CPU, so the number can be a bit higher:

```text
    PID  NI %CPU %MEM USER     COMMAND
   1353   0  108  0.1 student  sha256sum
      1   0  5.2  1.7 root     systemd
    613   0  2.3  2.0 root     firewalld
```

The same, sorted by memory.

```bash
ps -eo pid,%mem,comm --sort=-%mem | head -3
```

`top` shows this live. Here `-b -n 1` prints it just once.

```bash
top -b -n 1 | head -10
```

Find a process by name. You should see its PID and its full command.

```bash
pgrep -a sha256sum
```

In an interactive `top`:  
`P` sorts by CPU, `M` by memory, `k` kills, `r` changes the nice value, `q` quits.

## Step 2: Priority

When processes compete for the CPU, the nice value decides who gets more of it.  
A higher number means a **lower** priority.

Save the PID in a variable, so you do not have to type it. It lasts until you log out.

```bash
pid=$(pgrep -x sha256sum)
```

Make the process more polite: change its nice value from 0 to 10.

```bash
renice -n 10 -p $pid
```

Check. The `NI` column should be `10`.

```bash
ps -o pid,ni,comm -p $pid
```

Try to lower the value again, as a normal user.

```bash
renice -n 5 -p $pid
```

Now with sudo. Negative values give a higher priority than normal.

```bash
sudo renice -n -5 -p $pid
```

Use `nice` to start a **new** process with a chosen value.  
`renice` is for processes that already run.

```bash
nice -n 15 sleep 200 &
```

Check it. `-C` selects processes by name; `NI` should be `15`.

```bash
ps -o pid,ni,comm -C sleep
```

**Expect:** `renice -n 5` without sudo says `Permission denied`.

Going from 10 to 5 means being less polite, and only root may do that.

## Step 3: Stop it

To end a process you send it a signal, by number with `kill` or by name with `pkill`.

Ask the busy process to stop. The part in `$( )` finds its PID.

```bash
kill $(pgrep -x sha256sum)
```

Wait a second and look for it. `|| echo gone` prints `gone` if nothing is found.

```bash
sleep 1; pgrep sha256sum || echo gone
```

Stop every process called `sleep` that belongs to you.

```bash
pkill sleep
```

List the signals and their numbers.

```bash
kill -l | head -3
```

`kill` sends 15, which lets the program clean up. Use `kill -9` only when 15 does not work.

## Step 4: Read the journal

systemd collects the messages of all services in the journal.  
The skill is in filtering it.  
`--no-pager` prints straight to the screen; without it, press `q` to leave.

Show the last 5 messages.

```bash
sudo journalctl -n 5 --no-pager
```

Show the last 3 messages of one service.

```bash
sudo journalctl -u sshd -n 3 --no-pager
```

Show only errors and worse, since the last boot.

```bash
sudo journalctl -p err -b --no-pager | tail -3
```

Choose a time range, and count the messages in it.

```bash
sudo journalctl --since '10 minutes ago' --no-pager | wc -l
```

Write a message of your own, with priority `warning`.

```bash
logger -p user.warning 'hello from lab 6'
```

Find it. Your message should be among the last ones shown.

```bash
sudo journalctl -p warning -n 2 --no-pager
```

Show only the kernel's messages, the same ones as `dmesg`.

```bash
sudo journalctl -k --no-pager | head -2
```

| Option | Shows |
|---|---|
| `-u sshd` | one service |
| `-p err` | errors and worse |
| `-b`, `-b -1` | this boot, the previous one |
| `-f` | follow live |

## Step 5: Text logs

Besides the journal, many servers keep traditional text files in `/var/log`.  
You can read them with `tail` and `grep`.

Is the program that writes them installed?

```bash
rpm -q rsyslog
```

See which logs there are. Each service may have its own file or folder.

```bash
sudo ls /var/log
```

Read the end of the general log.

```bash
sudo tail -3 /var/log/messages
```

Read the end of the log for logins and sudo. Your own `sudo` commands should be there.

```bash
sudo tail -3 /var/log/secure
```

`rsyslog` writes these files: `messages` is general, `secure` is logins and sudo.  
If they are missing,  
`sudo dnf install rsyslog && sudo systemctl enable --now rsyslog` creates them.

## Step 6: Keep the journal after a reboot

If a server crashes, the messages from before the crash are the ones you need.  
First see where the journal is kept now, then make it permanent.

See which of the two folders exists: `/run` is memory, `/var` is disk.  
An error for one of them is normal.

```bash
ls -d /run/log/journal /var/log/journal
```

List the boots that the journal remembers.

```bash
sudo journalctl --list-boots --no-pager
```

By default the journal lives in `/run`, which is in memory: a reboot erases it.

Create a folder for your own settings, so you leave the original file alone.

```bash
sudo mkdir -p /etc/systemd/journald.conf.d
```

Write the setting `Storage=persistent`, which means "keep the journal on disk".

```bash
printf '[Journal]\nStorage=persistent\n' | sudo tee /etc/systemd/journald.conf.d/persistent.conf
```

Restart the journal service, so it reads the setting.

```bash
sudo systemctl restart systemd-journald
```

Move what is in memory to the disk.

```bash
sudo journalctl --flush
```

Check. You should see a folder with a long name, the server's id.

```bash
ls -d /var/log/journal/*
```

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

List the boots again.

```bash
sudo journalctl --list-boots --no-pager
```

Read the last messages of the **previous** boot (`-1`).

```bash
sudo journalctl -b -1 -n 2 --no-pager
```

**Expect:** two boots.

Creating `/var/log/journal` is also enough: the default `Storage=auto` uses it if it exists.

## Step 7: Tuning profiles

`tuned` adjusts many system settings at once for a purpose,  
such as saving power or running as a virtual machine.

Is the service running?

```bash
systemctl is-active tuned
```

Make sure that it runs now and at every boot.

```bash
sudo systemctl enable --now tuned
```

Show the profile in use.

```bash
tuned-adm active
```

Show the profile that suits this machine.

```bash
tuned-adm recommend
```

List some of the available profiles.

```bash
tuned-adm list | head -8
```

Switch to another profile.

```bash
sudo tuned-adm profile powersave
```

Check. You should see `powersave`.

```bash
tuned-adm active
```

Go back to the recommended one. `$( )` inserts its name.

```bash
sudo tuned-adm profile $(tuned-adm recommend)
```

Check again.

```bash
tuned-adm active
```

---

## Break it, fix it

This process ignores a normal `kill`:

Start a process called `stubborn` in the background.

```bash
(bash -c 'trap "" TERM; while :; do sleep 1; done' stubborn &)
```

Ask it to stop. `-f` searches the whole command line, not only the program's name.

```bash
sleep 1; pkill -f stubborn
```

Look for it. It should still be there. Why?

```bash
sleep 1; pgrep -fa stubborn
```

<details>
<summary>Solution</summary>

It catches signal 15. Signal 9 cannot be caught:

Send signal 9, which ends it at once.

```bash
pkill -9 -f stubborn
```

Check. You should see `gone`.

```bash
sleep 1; pgrep -fa stubborn || echo gone
```

</details>

## Exam drill

1. Start `sleep 500` with nice value 7, then change it to 12.
2. Save all of today's messages of priority `err` or worse in `/root/errors.txt`.
3. Set the tuned profile `balanced`.

<details>
<summary>Solution</summary>

**Task 1.** Start it with nice value 7, in the background.

```bash
nice -n 7 sleep 500 &
```

Change the value to 12, finding the PID by name.

```bash
renice -n 12 -p $(pgrep -x sleep)
```

**Task 2.** Save the messages. `sudo sh -c '...'` runs the whole line as root, including the `>`.

```bash
sudo sh -c 'journalctl -p err --since today > /root/errors.txt'
```

**Task 3.** Set the profile.

```bash
sudo tuned-adm profile balanced
```

Check the nice value. You should see `12`.

```bash
ps -o ni,comm -C sleep
```

Check the profile. You should see `balanced`.

```bash
tuned-adm active
```

Clean up: stop the `sleep` process.

```bash
pkill sleep
```

</details>

## Checkpoint

- [ ] find and stop the process that uses the most CPU
- [ ] start a process with a priority, and change it later
- [ ] filter the journal by service, priority and time
- [ ] make the journal survive a reboot
- [ ] set the recommended tuned profile

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 7](../07-partitions-filesystems/) starts from fresh servers.

# Lab 5: Services, scheduling and time

**Goal:** control services, run jobs at a chosen time, and keep the clock right.

**Starting state:** fresh servers. All commands run on **server1**.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

**systemd** starts everything. Each thing it manages is a **unit**.

| Unit | What it is |
|---|---|
| `.service` | a program that runs |
| `.timer` | starts a service at a chosen time |
| `.target` | a group of units: the state the server boots into |

The two questions are always separate:  
is it running **now** (`start`), and will it start **at boot** (`enable`)?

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

## Step 1: Start and enable

You install a web server and watch the two settings,  
*running now* and *starts at boot*, change.

Install the web server, whose package and service are both called `httpd`.

```bash
sudo dnf -y -q install httpd
```

Is it running now? You should see `inactive`: installing does not start it.

```bash
systemctl is-active httpd
```

Will it start at boot? You should see `disabled`.

```bash
systemctl is-enabled httpd
```

Do both: `enable` sets it to start at boot, `--now` also starts it immediately.

```bash
sudo systemctl enable --now httpd
```

Check. You should see `active`.

```bash
systemctl is-active httpd
```

Check. You should see `enabled`.

```bash
systemctl is-enabled httpd
```

Show the full state.  
This is the first command to use when a service misbehaves.  
`--no-pager` prints straight to the screen.

```bash
systemctl status httpd --no-pager | head -5
```

`Active` is about now, and the first `enabled` on the `Loaded` line is about the next boot:

```text
● httpd.service - The Apache HTTP Server
     Loaded: loaded (/usr/lib/systemd/system/httpd.service; enabled; preset: disabled)
     Active: active (running) since Tue 2026-12-29 19:40:22 CET; 20ms ago
```

Ask the web server for its page, and show only the first line of the answer.

```bash
curl -sI localhost | head -1
```

The reverse: stop it now, and do not start it at boot.

```bash
sudo systemctl disable --now httpd
```

**Expect:** `403 Forbidden` from curl. That is the default test page: the server answers.

> Sooner or later every server is rebooted. `enable --now` does both halves in one go.

## Step 2: Mask

Disabling a service does not stop somebody, or another service, from starting it.  
Masking does.

Mask the service.

```bash
sudo systemctl mask httpd
```

Try to start it. You should see an error saying that the unit is masked.

```bash
sudo systemctl start httpd
```

Remove the mask, so it can be started again.

```bash
sudo systemctl unmask httpd
```

A masked unit cannot start at all, not even by hand.

## Step 3: Write your own service

A service is described by a text file in `/etc/systemd/system/`.  
You write a tiny one that runs a single command.

Create the file. Paste the whole block.  
`Type=oneshot` means "run once and finish"; `ExecStart` is the command, with its full path.

```bash
sudo tee /etc/systemd/system/hello.service <<'EOF'
[Unit]
Description=Write the date to a file

[Service]
Type=oneshot
ExecStart=/bin/sh -c 'date >> /var/log/hello.log'
EOF
```

Tell systemd to read its files again, so it notices the new one.

```bash
sudo systemctl daemon-reload
```

Run your service.

```bash
sudo systemctl start hello
```

Check its work. You should see the current date.

```bash
cat /var/log/hello.log
```

After every change to a unit file: `daemon-reload`.

## Step 4: A systemd timer

A timer starts a service at a chosen time.  
You now make the service from step 3 run by itself.

Create the timer. `OnCalendar` is when; `WantedBy=timers.target` is what makes `enable` work.

```bash
sudo tee /etc/systemd/system/hello.timer <<'EOF'
[Unit]
Description=Run hello every weekday at 7:30

[Timer]
OnCalendar=Mon..Fri 07:30
Persistent=true

[Install]
WantedBy=timers.target
EOF
```

Check that systemd understands the time as you meant it.  
`Next elapse` shows when it would run next.

```bash
systemd-analyze calendar 'Mon..Fri 07:30'
```

Make systemd read the new file.

```bash
sudo systemctl daemon-reload
```

Start the timer now and at every boot.

```bash
sudo systemctl enable --now hello.timer
```

Check. The `NEXT` column shows the next run.

```bash
systemctl list-timers hello.timer --no-pager
```

A timer starts the service with the **same name**. You enable the timer, not the service.  
`Persistent=true` runs a missed job at the next boot. Examples: `man systemd.time`.

## Step 5: cron

cron is the older and shorter way to repeat a job.  
Every user has a table, the **crontab**, with one job per line:  
five time fields, then the command.  
The diagram below shows the fields.

Give yourself a job that runs every 5 minutes (`*/5`).  
`crontab -` reads the table from the pipe and **replaces** the one you had.

```bash
echo '*/5 * * * * echo tick >> /tmp/tick' | crontab -
```

List your jobs, to check.

```bash
crontab -l
```

Create a user for the next example.

```bash
sudo useradd -m carla
```

As root, give carla a job. `-u` chooses whose table to change.

```bash
echo '30 2 * * 1 /usr/bin/true' | sudo crontab -u carla -
```

List carla's jobs.

```bash
sudo crontab -l -u carla
```

Create a **system** job, as a file in `/etc/cron.d`.  
Notice the extra word `root`: the user who runs it.

```bash
echo '15 4 * * * root /usr/bin/true' | sudo tee /etc/cron.d/nightly
```

Delete your own table, with all its jobs.

```bash
crontab -r
```

```text
┌ minute  ┌ hour  ┌ day of month  ┌ month  ┌ day of week (0 or 7 = Sunday)
30        2       *               *        1          Monday at 2:30
```

`crontab -e` opens an editor. Files in `/etc/cron.d` have one extra field, the **user**.

## Step 6: at

Use `at` for something that must happen once, later.

Install it.

```bash
sudo dnf -y -q install at
```

Start the service that runs the jobs.

```bash
sudo systemctl enable --now atd
```

Schedule a command for one minute from now. `at` reads the command from the pipe.

```bash
echo 'date > /tmp/at-ran' | at now + 1 minute
```

List the waiting jobs. The first column is the job number.

```bash
atq
```

Schedule another one, for tonight.

```bash
echo 'true' | at 23:55
```

Remove the job with the highest number, the one you just added.  
The part in `$( )` finds its number; by hand you would type `atrm 2`, for example.

```bash
atrm $(atq | sort -n | awk 'END{print $1}')
```

Check that it is gone. The first job may also be missing, if its minute has passed.

```bash
atq
```

`at` runs a job **once**; cron repeats it.

## Step 7: Time

Logs and logins depend on a correct clock.  
`chronyd` keeps it right by asking time servers on the internet.

Show the time, the time zone and whether the clock is synchronized.

```bash
timedatectl
```

Change the time zone. `timedatectl list-timezones` lists all the names.

```bash
sudo timedatectl set-timezone Europe/Rome
```

Choose other time servers, by replacing the `pool` line in chrony's configuration.

```bash
sudo sed -i 's/^pool .*/pool it.pool.ntp.org iburst/' /etc/chrony.conf
```

Restart the service, so it reads the new configuration.

```bash
sudo systemctl restart chronyd
```

Check the line you changed.

```bash
grep -E '^(pool|server)' /etc/chrony.conf
```

Wait 5 seconds, then list the time servers in use.

```bash
sleep 5; chronyc sources
```

Check the zone, and that the time service is active.

```bash
timedatectl | grep -E 'zone|NTP'
```

`pool` is a name that stands for many servers; for a single one, write `server NAME iburst`.  
In `chronyc sources`, `^*` marks the server in use.  
Right after a restart you see `^?`: wait a minute.

## Step 8: Boot targets

The default target decides what the server boots into:  
`multi-user.target` is text only, `graphical.target` adds a desktop.

Show the current default.

```bash
systemctl get-default
```

List the targets that are active now.

```bash
systemctl list-units --type=target --no-pager | head
```

Change the default. Nothing changes now: it only counts at the next boot.

```bash
sudo systemctl set-default graphical.target
```

Set the default to text mode, the right one for this server.

```bash
sudo systemctl set-default multi-user.target
```

`isolate` switches right now, without a reboot.  
You will do it in [Lab 12](../12-boot-recovery/), where you have the server's screen.

---

## Break it, fix it

Introduce a typing mistake in your service, then find it as if somebody else had made it.

Change the program's path to one that does not exist.

```bash
sudo sed -i 's#ExecStart=/bin/sh#ExecStart=/bin/shh#' /etc/systemd/system/hello.service
```

Make systemd read the changed file.

```bash
sudo systemctl daemon-reload
```

Start it. You should see that the job failed. Which commands would tell you why?

```bash
sudo systemctl start hello
```

<details>
<summary>Solution</summary>

Ask the service what happened, then ask its log:

Look at the state of the service. It should say `failed`.

```bash
systemctl status hello --no-pager
```

Read its last 5 log lines. They should name the program that could not be found.

```bash
sudo journalctl -u hello -n 5 --no-pager
```

Correct the path.

```bash
sudo sed -i 's#/bin/shh#/bin/sh#' /etc/systemd/system/hello.service
```

Make systemd read the file again.

```bash
sudo systemctl daemon-reload
```

Start the service. There should be no error.

```bash
sudo systemctl start hello
```

Check. The last line of its file should be the current time.

```bash
tail -1 /var/log/hello.log
```

</details>

## Exam drill

1. httpd runs now and after every reboot.
2. carla runs `/usr/bin/logger cron-carla` every day at 14:23.
3. A timer `stamp.timer` runs `/usr/bin/touch /var/tmp/stamp` every 10 minutes.
4. The server uses `time.cloudflare.com` as its only time server.

<details>
<summary>Solution</summary>

**Task 1.** Start httpd now and at every boot.

```bash
sudo systemctl enable --now httpd
```

**Task 2.** Give carla the job: minute 23, hour 14, every day. It replaces the old table.

```bash
echo '23 14 * * * /usr/bin/logger cron-carla' | sudo crontab -u carla -
```

**Task 3.** Create the service that does the work.

```bash
printf '[Service]\nType=oneshot\nExecStart=/usr/bin/touch /var/tmp/stamp\n' | sudo tee /etc/systemd/system/stamp.service
```

Create a timer with the same name.  
`*:0/10` means "every hour, from minute 0, every 10 minutes".

```bash
printf '[Timer]\nOnCalendar=*:0/10\n\n[Install]\nWantedBy=timers.target\n' | sudo tee /etc/systemd/system/stamp.timer
```

Make systemd read both files.

```bash
sudo systemctl daemon-reload
```

Start the timer now and at every boot.

```bash
sudo systemctl enable --now stamp.timer
```

**Task 4.** Replace the `pool` line with a single `server`.

```bash
sudo sed -i 's/^pool .*/server time.cloudflare.com iburst/' /etc/chrony.conf
```

Restart chrony, so it uses the new server.

```bash
sudo systemctl restart chronyd
```

Check when the timer runs next.

```bash
systemctl list-timers stamp.timer --no-pager
```

Check that the new time server is listed.

```bash
sleep 4; chronyc sources
```

</details>

Now prove it survives:

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

You should see `active` three times:  
once each for the web server, the timer and the time service.

```bash
systemctl is-active httpd stamp.timer chronyd
```

## Checkpoint

- [ ] explain `start` against `enable`
- [ ] write a service and a timer from memory
- [ ] write a cron line for any time, for any user
- [ ] change the time server and check that it is used

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 6](../06-processes-logs/) can use the same servers.

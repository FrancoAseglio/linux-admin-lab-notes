# 🐧 Linux Administration Lab Notes

Hands-on Linux administration labs that follow the objectives of the **RHCSA exam (EX200, RHEL 10)**.  
They run **on your Mac**, on two real virtual machines: disks, boot menu, SELinux and firewall behave like on a physical server.

The servers run AlmaLinux 10, a free rebuild of RHEL 10.

Notes from my own learning path. Not perfect, but hopefully useful. Issues and PRs welcome!

## The labs

| # | Lab | What you learn |
|---|-----|----------------|
| 1 | [`01-essential-tools`](01-essential-tools/) | Redirection, `grep`, `find`, links, `tar`, permissions, help without internet |
| 2 | [`02-shell-scripts`](02-shell-scripts/) | Arguments, conditions, loops, exit codes |
| 3 | [`03-users-permissions`](03-users-permissions/) | Users, groups, password aging, sudo, umask, setgid |
| 4 | [`04-software`](04-software/) | `dnf`, writing repository files, a local repository, Flatpak |
| 5 | [`05-services-scheduling`](05-services-scheduling/) | systemd services and timers, cron, at, time servers, targets |
| 6 | [`06-processes-logs`](06-processes-logs/) | Processes, priorities, the journal and keeping it, tuned |
| 7 | [`07-partitions-filesystems`](07-partitions-filesystems/) | GPT, XFS, ext4, VFAT, fstab by UUID and label |
| 8 | [`08-lvm-swap`](08-lvm-swap/) | Volumes that grow while in use, extents, swap |
| 9 | [`09-network-storage`](09-network-storage/) | NFS, autofs with direct, indirect and wildcard maps |
| 10 | [`10-networking-ssh`](10-networking-ssh/) | `nmcli`, IPv4 and IPv6, names, SSH keys, file transfer |
| 11 | [`11-firewall-selinux`](11-firewall-selinux/) | firewalld, SELinux labels, ports and booleans |
| 12 | [`12-boot-recovery`](12-boot-recovery/) | Kernel arguments, lost root password, a server that does not boot |
| 13 | [`13-mock-exams`](13-mock-exams/) | Three timed exams, graded automatically after a reboot |

Every lab has the same shape: the idea in one minute, numbered steps, a **break it, fix it**, an **exam drill** with a hidden solution, and a checkpoint.

Test yourself afterwards with the [interactive quiz](quiz/): run `make quiz`, or open `quiz/index.html` in a browser.

## The lab servers

```text
                    your Mac
        limactl shell  │  (Lima)
          ┌────────────┴────────────┐
     ┌────┴─────┐             ┌─────┴────┐
     │ server1  │═══ eth1 ════│ server2  │     AlmaLinux 10, SELinux enforcing
     │ your work│             │ the other│     2 CPUs, 2 GB of memory each
     │ vdb  vdc │             │ vdb  vdc │     blank disks, 5 GB each
     └──────────┘             └──────────┘
```

Start the servers. The first time it prepares a base server, which takes a few minutes:

```console
make setup
```

Fresh servers, in about 20 seconds. It deletes what is on both:

```console
make reset
```

Open server1's screen in a window, for lab 12:

```console
make console
```

Remove everything:

```console
make teardown
```

Start mock exam a, b or c. It deletes what is on both servers:

```console
make exam-a
```

Restart server1 and grade exam a, b or c:

```console
make grade-a
```

Open the interactive quiz in your browser. The servers can be off:

```console
make quiz
```

Run them from the root of the repository. `make` alone lists them all.  
They only call the scripts in [`lab-env`](lab-env/) and [`13-mock-exams`](13-mock-exams/): `make reset` and `./lab-env/reset.sh` are the same.

Log in:

```console
make shell
```

or:

```console
limactl shell --workdir /home/student server1
```

| Account | Password | |
|---|---|---|
| `student` | `student` | may use `sudo` without a password |
| `root` | `redhat` | for `su` and for the console |

These passwords are public: the servers are for learning on your own machine.

## Prerequisites

- A Mac with [Lima](https://lima-vm.io) 2.0 or later: `brew install lima`
- `make`, part of Apple's command line tools: `xcode-select --install`
- About 4 GB of free memory while the servers run, and 10 GB of disk

Tested on an Apple Silicon Mac. `sudo` commands belong **inside** the servers, never on your Mac.

## The exam objectives, and where they are

Red Hat may change the list: compare it with the [official page](https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam) before you book.

| Objective group | Labs |
|---|---|
| Essential tools | 1, 10 (SSH) |
| Manage software | 4 |
| Simple shell scripts | 2 |
| Operate running systems | 5, 6, 10 (file transfer), 12 |
| Local storage | 7, 8 |
| File systems | 3 (permission problems), 7, 8, 9 |
| Deploy, configure and maintain | 4, 5, 12 |
| Basic networking | 10, 11 |
| Users and groups | 3 |
| Security | 1, 3, 10, 11 |

**What this repository cannot give you:** registering a system with Red Hat and using its package network. Practise that once on real RHEL 10.

## A study plan

1. Labs 1 to 12, in order: the steps first, the exam drill the day after, without looking. Then the questions on that lab in the quiz.
2. Mock exam A. Repeat the labs of the tasks you missed.
3. Mock exams B and C, then all three again from memory.
4. Book when each one gives 90% or more, inside the time.

## Good to know

- `/dev/vdd` is a small read-only disk that Lima needs: ignore it.
- The virtual network between the servers does not carry IPv6. You can configure and check it, but not ping across.
- `eth0` carries your login. The labs use `eth1`.
- A server does not come back? `make reset`.

## License

[MIT](LICENSE)

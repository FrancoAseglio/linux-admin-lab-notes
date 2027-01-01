# Lab 13: Mock exams

**Goal:** find out what you can do alone: against the clock, and without notes.

| Exam | Focus | Tasks |
|---|---|---|
| [A](a/README.md) | a bookshop's server: users, scheduled jobs, a web page, storage | 17 |
| [B](b/README.md) | services, SSH, IPv6, Flatpak, boot | 18 |
| [C](c/README.md) | repairs: lost password, broken services | 17 |

## How it works

From the root of the repository, on your Mac:

Fresh servers, prepared for exam A:

```console
make exam-a
```

Restart server1, then check every task:

```console
make grade-a
```

You can grade as often as you like, and continue working.  
`make exam-a` deletes everything on both servers.

## Rules

1. Set a timer: **2 h 30 min**.
2. No internet, no notes, no AI. Only `man`, `--help` and `/usr/share/doc`.
3. Read **all** tasks first. Begin with network and repositories: other tasks need them.
4. Stuck for more than 10 minutes? Go on, and come back later.
5. Keep the last 15 minutes for a reboot and a check of everything.

## When you are done

When each of the three exams gives you **90% or more**, inside the time,  
without notes, on a fresh start.  
Leave a few days between two attempts at the same exam,  
so you test your skill and not your memory.

The checks test the result, not the method, but they cannot know every valid solution:  
if one fails and you are sure you are right, read the check in `check.sh`.

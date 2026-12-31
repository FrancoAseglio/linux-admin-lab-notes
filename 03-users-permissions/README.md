# Lab 3: Users, groups and permissions

**Goal:** manage accounts, password rules, sudo rights and shared folders.

**Starting state:** fresh servers. All commands run on **server1**.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

| File | Holds |
|---|---|
| `/etc/passwd` | users: name, id, home, shell |
| `/etc/shadow` | password hashes and expiry dates |
| `/etc/group` | groups and their extra members |
| `/etc/login.defs` | defaults for **new** users |
| `/etc/sudoers.d/` | who may use `sudo` |

Every user has one **primary** group (owns the files they create)  
and any number of **supplementary** groups.

### Bootstrap

On your **Mac**, in the root folder of this repository: create two fresh servers.      
This deletes whatever was on them.

```console
make reset
```

Still on your Mac: log in to server1.      
Type every command from here on **inside this session**.

```console
make shell
```

---

## Step 1: Create groups and users

You create a group first, then users that belong to it.      
You also set passwords in two ways that need no typing at a prompt.

Create the group `developers`. `-g` chooses its id number.

```bash
sudo groupadd -g 5000 developers
```

Create `anna` with a chosen user id (`-u`),  
a supplementary group (`-G`) and a comment, here the full name (`-c`).

```bash
sudo useradd -u 3001 -G developers -c 'Anna Rossi' anna
```

Create `luca` in the same group.

```bash
sudo useradd -u 3002 -G developers luca
```

Create an account for a program, not a person.      
The shell `/sbin/nologin` means nobody can log in with it.

```bash
sudo useradd -s /sbin/nologin backupsvc
```

Set anna's password.      
`chpasswd` reads `name:password` lines, so it can also handle many users at once.

```bash
echo 'anna:Secret-1234' | sudo chpasswd
```

Set luca's password.      
`--stdin` makes `passwd` read it from the pipe instead of asking.

```bash
echo 'Secret-1234' | sudo passwd --stdin luca
```

Check anna. You should see id 3001 and the group `developers`.

```bash
id anna
```

Check luca: id 3002, same group.

```bash
id luca
```

Show the account line of `backupsvc`.      
The last field should be `/sbin/nologin`.

```bash
getent passwd backupsvc
```

`passwd anna` asks for the password interactively.      
The two forms above are quicker for several users.

## Step 2: Change and remove

Existing accounts are changed with `usermod`.      
Here you add a group, lock and unlock an account, and clean up.

Create a second group to practise with.

```bash
sudo groupadd testers
```

Add anna to it. `-a` means "append" and only works together with `-G`.

```bash
sudo usermod -aG testers anna
```

Check. She should now be in both `developers` and `testers`.

```bash
id anna
```

Lock luca's password, so it cannot be used to log in.

```bash
sudo usermod -L luca
```

Show the state of the password.      
The second field should start with `L`, for locked.

```bash
sudo passwd -S luca
```

Unlock it.

```bash
sudo usermod -U luca
```

Check again. The second field should start with `P`: a usable password.

```bash
sudo passwd -S luca
```

Take anna out of the group `testers` only.

```bash
sudo gpasswd -d anna testers
```

Delete the group.

```bash
sudo groupdel testers
```

Delete the user. `-r` also removes the home folder.

```bash
sudo userdel -r backupsvc
```

**Predict first:** what would `usermod -G testers anna`, without `-a`, do?

<details>
<summary>Check your answer</summary>

It **replaces** her supplementary groups, so she would lose `developers`.        
`-aG` adds. Forgetting `-a` is a classic mistake.

</details>

## Step 3: Password aging

Password aging forces people to change their password.       
`chage` sets it for one existing user;  
`/etc/login.defs` sets the default for users you create later.        
The table below explains the options.

Set three rules for anna: maximum age, minimum age and warning time.

```bash
sudo chage -M 90 -m 2 -W 14 anna
```

List her rules, to check them.

```bash
sudo chage -l anna
```

Force luca to choose a new password at the next login.

```bash
sudo chage -d 0 luca
```

Check. The line should say that the password must be changed.

```bash
sudo chage -l luca | head -1
```

Change the default maximum to 60 days.       
This `sed` replaces the line that starts with `PASS_MAX_DAYS`.

```bash
sudo sed -i 's/^PASS_MAX_DAYS.*/PASS_MAX_DAYS   60/' /etc/login.defs
```

Create a new user, to see the default at work.

```bash
sudo useradd nina
```

Check. The maximum should be `60`.

```bash
sudo chage -l nina | grep Maximum
```

| Option | Meaning |
|---|---|
| `-M 90` | must change it every 90 days |
| `-m 2` | must keep it for at least 2 days |
| `-W 14` | warned 14 days before |
| `-d 0` | must change it at the next login |
| `-E 2030-01-31` | the **account** expires that day |

`login.defs` changes only users created **afterwards**.

## Step 4: sudo

Instead of giving everybody root's password, you allow certain commands.       
Each rule goes in its own file in `/etc/sudoers.d/`.

Allow members of `developers` to run `systemctl` as any user, without typing a password.        
Read the rule as: *who*, *on which hosts* = (*as whom*) *which commands*.

```bash
echo '%developers ALL=(ALL) NOPASSWD: /usr/bin/systemctl' | sudo tee /etc/sudoers.d/developers
```

Make the file read-only for owner and group, the permissions sudo expects.

```bash
sudo chmod 440 /etc/sudoers.d/developers
```

Check the syntax of all sudo files.      
Always do this: a mistake can stop `sudo` from working.

```bash
sudo visudo -c
```

List what anna may do with sudo.

```bash
sudo -l -U anna
```

Act as anna and use the allowed command.       
The first `sudo -u anna` makes you anna; the second is hers.  
`-n` means "fail instead of asking for a password".

```bash
sudo -u anna sudo -n systemctl is-active sshd
```

As anna again, try a command that is not allowed.

```bash
sudo -u anna sudo -n cat /etc/shadow
```

**Expect:** the first works, the second is refused.

`%` means group.       
Members of `wheel` get full sudo by default:  
`usermod -aG wheel anna` is enough for "give anna administrator rights".          
Files in `sudoers.d` with a **dot** in their name are ignored.

## Step 5: Default permissions

Nobody sets permissions by hand on every new file.       
The **umask** decides what new files and folders start with.

Show your current umask.

```bash
umask
```

Change it, for this session only.

```bash
umask 027
```

Create a file with the new umask.

```bash
touch u1
```

Create a folder with it.

```bash
mkdir d1
```

Compare them.      
You should see `-rw-r-----` for the file and `drwxr-x---` for the folder.        
`-d` shows the folder itself, not its content.

```bash
ls -ld u1 d1
```

Put the usual value back.

```bash
umask 022
```

Make 027 permanent for anna, by adding it to the file her shell reads when it starts.

```bash
echo 'umask 027' | sudo tee -a /home/anna/.bashrc
```

Create a file as anna in a new shell, to test it. You should see `-rw-r-----`.

```bash
sudo -iu anna bash -ic 'touch new; ls -l new' 2>/dev/null
```

The umask is what gets **removed**: files start from 666, directories from 777.         
With 027, files become 640 and directories 750.

## Step 6: A folder for a team

A common task: a folder where every member of a team can work on every file,  
and nobody else can enter.

Create the folder.

```bash
sudo mkdir -p /srv/project
```

Give it to the group `developers`. A name after the colon changes only the group.

```bash
sudo chown :developers /srv/project
```

Set the permissions: 
- everything for owner and group (`77`), 
- nothing for others (`0`), 
- and a special `2` in front, explained below.

```bash
sudo chmod 2770 /srv/project
```

Check. You should see `drwxrws---`: the `s` is that special bit.

```bash
ls -ld /srv/project
```

Create a file in it as anna.

```bash
sudo -u anna touch /srv/project/from-anna
```

Look at the group of the new file. It should be `developers`, not `anna`.

```bash
sudo ls -l /srv/project
```

The `2` is **setgid**: new files get the folder's group instead of the creator's.  
A `1` in the same place (`1777`, like `/tmp`) is the **sticky bit**: only the owner may delete a file.

---

## Break it, fix it

luca wrote a report and anna cannot change it:

Create the report as luca.

```bash
echo report | sudo -u luca tee /srv/project/report.txt > /dev/null
```

Try to add a line as anna. You should see `Permission denied`.

```bash
sudo -u anna sh -c 'echo more >> /srv/project/report.txt'
```

Look at the owner, the group and the permissions, and work out why.

```bash
sudo ls -l /srv/project/report.txt
```

<details>
<summary>Solution</summary>

The group is right, thanks to setgid, but it can only read: luca's umask is 022.

Let the group write to the file.

```bash
sudo chmod g+w /srv/project/report.txt
```

Try again as anna. This time there should be no error.

```bash
sudo -u anna sh -c 'echo more >> /srv/project/report.txt'
```

Check. You should see both `report` and `more`.

```bash
sudo cat /srv/project/report.txt
```

To fix it for good, both users need `umask 002`.

</details>

## Exam drill

1. Create the group `ops` with id 6000.
2. Create `marco` (id 3100, member of `ops`) and `sara` (no login shell, not a member).
3. marco's password expires every 30 days.
4. Members of `ops` may run any command with sudo, without a password.
5. `/srv/ops` belongs to group `ops`;  
   members can read and write; others see nothing; new files belong to `ops`.

<details>
<summary>Solution</summary>

**Task 1.** Create the group with its id.

```bash
sudo groupadd -g 6000 ops
```

**Task 2.** Create marco, as a member of `ops`.

```bash
sudo useradd -u 3100 -G ops marco
```

Create sara, without a login shell.

```bash
sudo useradd -s /sbin/nologin sara
```

**Task 3.** Set the maximum age of marco's password.

```bash
sudo chage -M 30 marco
```

**Task 4.** Allow the group to run every command.

```bash
echo '%ops ALL=(ALL) NOPASSWD: ALL' | sudo tee /etc/sudoers.d/ops
```

Give the file the permissions sudo expects.

```bash
sudo chmod 440 /etc/sudoers.d/ops
```

Check the syntax.

```bash
sudo visudo -c
```

**Task 5.** Create the folder.

```bash
sudo mkdir /srv/ops
```

Give it to the group. `chgrp ops` does the same as `chown :ops`.

```bash
sudo chgrp ops /srv/ops
```

Full access for owner and group, none for others, and new files get the folder's group.

```bash
sudo chmod 2770 /srv/ops
```

Check marco's id and groups.

```bash
id marco
```

Check marco's sudo rights. You should see `root`.

```bash
sudo -u marco sudo -n whoami
```

Check the folder. You should see `drwxrws---` and the group `ops`.

```bash
ls -ld /srv/ops
```

</details>

## Checkpoint

- [ ] create users with a chosen id, group and shell
- [ ] add a group without losing the others
- [ ] set password aging for one user, and for all future ones
- [ ] give sudo rights to a group and validate the file
- [ ] build a shared folder with setgid

Then test yourself: the [quiz](../quiz/) has questions on this lab.

## Going further

**ACLs** (`setfacl -m u:sara:r file`, `getfacl file`) give rights to one extra user.  
You will meet them at work.

[Lab 4](../04-software/) can use the same servers.

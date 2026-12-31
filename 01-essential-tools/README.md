# Lab 1: Essential tools

**Goal:** find, filter, move and pack files quickly, and look things up without the internet.

**Starting state:** fresh servers. All commands run on **server1**, except the two in Bootstrap.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

On a server every task goes through the shell,  
and often the only help is what is installed on it.        
Two habits save the most time:  
**combine small commands**, and **know where the manual keeps its examples**.

| Word | Plain meaning |
|---|---|
| **stdout / stderr** | a command's normal output (1) and its error messages (2) |
| **Pipe** | the output of one command becomes the input of the next |
| **Regular expression** | a pattern that describes text |
| **Inode** | the file itself on disk; a name is only a label that points to it |

### Bootstrap

On your **Mac**, in the root folder of this repository: create two fresh servers.      
This deletes whatever was on them.

```console
make reset
```

First time here? `make reset` also does the setup, so the first run takes a few minutes.  
After that it takes about 20 seconds.

Still on your Mac: log in to server1.      
From here on, type every command **inside this session**, not on your Mac.

```console
make shell
```

---

## Step 1: Redirect output and errors

A command writes its results and its error messages to two separate channels.      
Both normally land on your screen.      
Here you send them to files instead,  
which is how you save a result or keep errors out of it.

Ask `ls` for one file that exists and one that does not,  
so it produces both a result and an error.       
`>` sends the result to `out.txt`, and `2>` sends the error to `err.txt`. Nothing appears on screen.

```bash
ls /etc/hosts /nope > out.txt 2> err.txt
```

Look at the normal output. You should see `/etc/hosts`.

```bash
cat out.txt
```

Look at the error. You should see that `/nope` does not exist (`No such file or directory`).

```bash
cat err.txt
```

Now send both to the **same** file.      
`2>&1` means "send errors (2) to wherever normal output (1) is going".

```bash
ls /etc/hosts /nope > both.txt 2>&1
```

Run it again with `>>`, which adds to the end of the file instead of replacing it.

```bash
ls /etc/hosts /nope >> both.txt 2>&1
```

Count the lines.       
You should see `4`: two from each run. With `>` the second time, there would be only 2.

```bash
wc -l both.txt
```

Write to a file that only root may write.      
`tee` saves what it receives to the file and also shows it on screen,  
so you should see `from tee`.

```bash
echo "from tee" | sudo tee /root/tee.txt
```

| Write | Effect |
|---|---|
| `> file` | normal output to the file, replacing its content |
| `>> file` | normal output added to the end of the file |
| `2> file` | errors to the file |
| `> file 2>&1` | both to the same file |

**Why `sudo tee`?** `sudo echo x > /root/file` fails,  
because your own shell opens the file, not sudo.        
With `sudo tee`, the program that opens the file runs as root.

## Step 2: Search inside files

`grep` prints the lines of a file that match a pattern.      
You use it to find one setting in a long file.     
The table after the commands explains the symbols.

Find the SSH setting for root logins, whether it is active or commented out with `#`.      
`-i` ignores upper and lower case, and `\|` means "or".       
Only root can read this file, so `<(sudo cat ...)` hands its content to `grep`.

```bash
grep -i '^permitroot\|^#permitroot' <(sudo cat /etc/ssh/sshd_config)
```

Show the account lines of two users. `-E` lets you write "or" as a plain `|`.      
You should see one line for `root` and one for `student`.

```bash
grep -E '^(root|student):' /etc/passwd
```

Show only the real settings of a file:      
the first `grep` drops the comments, the second drops the empty lines,  
and `head -5` keeps the first five.

```bash
grep -v '^#' /etc/login.defs | grep -v '^$' | head -5
```

Count the accounts that cannot log in.  
`-c` prints the number of matching lines instead of the lines.

```bash
grep -c 'nologin$' /etc/passwd
```

List the files under `/etc` that mention `student`.       
`-r` searches every subfolder, `-l` prints only file names,  
and `2>/dev/null` throws the errors away.

```bash
sudo grep -rl 'student' /etc 2>/dev/null
```

| Pattern | Matches |
|---|---|
| `^root` | lines that start with root |
| `nologin$` | lines that end with nologin |
| `-v` | lines that do **not** match |
| `-E 'a\|b'` | a or b |

## Step 3: Find files

`grep` looks **inside** files; `find` looks for the files themselves.      
You give it a starting folder and one or more conditions.

Find by **name and size**: files ending in `.conf` that are larger than 20 KB.      
The quotes stop the shell from expanding `*` itself.

```bash
sudo find /etc -name '*.conf' -size +20k
```

Find by **permission**: programs with the setuid bit (`4000`),  
which run with their owner's rights.      
`-type f` means files only. `sudo` and `passwd` should be in the list.

```bash
sudo find /usr/bin -perm -4000 -type f
```

Find by **owner**: folders (`-type d`) that belong to the user `chrony`.

```bash
sudo find /var -user chrony -type d
```

Create a folder for the next command. `-p` avoids an error if it already exists.

```bash
sudo mkdir -p /root/found
```

Find files and **act on them**: copy each file whose name starts with `host` into that folder.      
`{}` stands for the file that was found, and `\;` ends the command.

```bash
sudo find /etc -name 'host*' -type f -exec cp -a {} /root/found/ \;
```

Check the copies. `hosts` and `hostname` should be there.

```bash
sudo ls -l /root/found
```

`-exec ... {} \;` runs a command on every result. `cp -a` keeps owner, permissions and dates.

## Step 4: Hard and soft links

A link gives a file another name.       
There are two kinds, and the difference shows when the original name is deleted.

Create a folder to practise in.

```bash
mkdir -p links
```

Go into it.

```bash
cd links
```

Create a file that contains `hello`.

```bash
echo hello > original
```

Create a **hard link**: a second name for the same file.

```bash
ln original hard
```

Create a **soft link** (`-s`): a small pointer to the name `original`.

```bash
ln -s original soft
```

Compare them.      
The first column is the inode: `hard` and `original` have the same number,      
while `soft` has its own and shows `-> original`.

```bash
ls -li
```

It looks like this, with other numbers:

```text
16990733 -rw-r--r--. 2 student student 6 Dec 29 19:38 hard
16990733 -rw-r--r--. 2 student student 6 Dec 29 19:38 original
16990742 lrwxrwxrwx. 1 student student 8 Dec 29 19:38 soft -> original
```

Delete the first name. 

```bash
rm original
```

**Predict first:** one of the next two commands fails. Which one?

Read the file through the hard link.

```bash
cat hard
```

Read the file through the soft link.

```bash
cat soft
```

Go back to your home folder.

```bash
cd ..
```

<details>
<summary>Check your answer</summary>

`cat soft`. A soft link stores a **name**, and that name is gone.      
A hard link is a second name for the same inode, so the content is still there.      
Hard links cannot cross filesystems or point to directories.      

</details>

## Step 5: Pack and unpack

`tar` puts many files into one archive, and gzip or bzip2 makes it smaller.      
The option you choose decides which compression is used.

Pack a folder and a file into one gzip archive.      
`-c` creates, `-z` compresses with gzip, and `-f` names the archive.      
`-C /` starts from `/`, so the paths are stored as `etc/...`.

```bash
sudo tar -czf /root/etc.tar.gz -C / etc/ssh etc/hosts
```

Make the same archive with bzip2: only `-z` changes, to `-j`.

```bash
sudo tar -cjf /root/etc.tar.bz2 -C / etc/ssh etc/hosts
```

List what is inside without unpacking it (`-t`). `head -3` shows the first three entries.

```bash
sudo tar -tf /root/etc.tar.gz | head -3
```

Create a folder to unpack into.

```bash
sudo mkdir -p /root/unpacked
```

Unpack (`-x`) the archive. Here `-C` chooses the destination folder.

```bash
sudo tar -xf /root/etc.tar.bz2 -C /root/unpacked
```

Check the result. You should see `hosts` and `ssh`.

```bash
sudo ls /root/unpacked/etc
```

`gzip` and `bzip2` also work on a single file. Make a copy to try them on.

```bash
cp out.txt sample
```

Compress it. `sample` is **replaced** by `sample.gz`.

```bash
gzip sample
```

Uncompress it. You have `sample` again.

```bash
gunzip sample.gz
```

Compress it with bzip2. It becomes `sample.bz2`.

```bash
bzip2 sample
```

Check: only `sample.bz2` should be left.

```bash
ls sample*
```

`-z` is gzip, `-j` is bzip2.      
When extracting, tar detects the format by itself.

## Step 6: Permissions

Every file has three sets of permissions: for its owner, its group and everybody else.       
Each set can allow read (`r`), write (`w`) and execute (`x`).

Create an empty file.

```bash
touch perm
```

Set permissions with **numbers**, one digit each for owner, group and others:       
_the owner reads and writes (6), the group reads (4), others get nothing (0)._

```bash
chmod 640 perm
```

Check. The line should start with `-rw-r-----`.

```bash
ls -l perm
```

Change permissions with **letters**:      
add execute for the owner (`u+x`), remove read from the group (`g-r`),  
and set others to read only (`o=r`).

```bash
chmod u+x,g-r,o=r perm
```

Check again. It should now start with `-rwx---r--`.

```bash
ls -l perm
```

Show the same permissions as a number, with the owner, the group and the file name.     
The number should be `704`.

```bash
stat -c '%a %U:%G %n' perm
```

| Digit | r | w | x |
|---|---|---|---|
| value | 4 | 2 | 1 |

Add the values to get a digit: `rw-` is 4 + 2 = 6.

On a **directory**, `x` means "may enter" and `w` means "may create and delete files in it".

## Step 7: Switch user

Admin tasks need root's rights. There are two ways to get them.

Become root with `su` and run two commands.       
`<<< root` types root's password for you, which is acceptable only in a lab.      
You should see `root` and `/root`.

```bash
su - root -c 'whoami; pwd' <<< root
```

Do the same with `sudo`: `-i` gives a root login shell, and no root password is needed.     
You should see `root`.

```bash
sudo -i whoami
```

`su -` asks for **root's** password and gives a full login shell;  
without the dash you keep your old environment.  
`sudo` uses your own rights.

## Step 8: Help without the internet

A server often has no internet, but the manual is installed.      
These commands help you find the right page.     
If a page opens full screen, press `q` to leave it.

Build the index that manual searches use.      
On a fresh server a search may find nothing without it.

```bash
sudo mandb -q
```

Search manual page names and descriptions for a word.     
The number in brackets is the section: 1 user commands, 5 file formats, 8 admin commands.

```bash
man -k fstab
```

Show every page called exactly `passwd`: the command and the file each have their own.

```bash
man -f passwd
```

Open the page from section 5 (the file format, not the command) and jump to its examples.      
`-n` shows line numbers and `-A 3` adds the three lines after each match.

```bash
man 5 crontab | grep -n -A 3 'EXAMPLE' | head
```

Count the documentation folders that installed packages left on the server.

```bash
ls /usr/share/doc | wc -l
```

List the documentation files of one package.

```bash
rpm -qd chrony
```

| I need... | Look in |
|---|---|
| the name of a command | `man -k <word>` |
| the format of a file | section 5: `man 5 crontab`, `man 5 fstab` |
| a ready-made example | type `/EXAMPLES` inside `man`: `nmcli-examples`, `lvextend`, `firewall-cmd` |
| a package's documentation | `rpm -qd <package>`, `/usr/share/doc/` |

From now on, try `man` before you search the web: it is often faster, and it works offline.

---

## Break it, fix it

Cause a problem on purpose, then work out why it happens.

Create a folder.

```bash
mkdir -p locked
```

Put a file in it.

```bash
echo secret > locked/file
```

Change the permissions of the **folder**.

```bash
chmod 600 locked
```

Now try to read the file.

```bash
cat locked/file
```

The file's own permissions are fine, and it still says `Permission denied`.    
Why?

<details>
<summary>Solution</summary>

The **directory** has no `x`, so nobody but root can enter it.

Give yourself `x` on the folder, so you can enter it.

```bash
chmod 700 locked
```

Read the file again. You should see `secret`.

```bash
cat locked/file
```

</details>

## Exam drill

Without looking above:

1. Copy every file under `/etc` that is larger than 100 KB into `/root/big`,  
   keeping owner and permissions.
2. Save all lines of `/etc/services` that start with `http` in `/root/http.txt`.
3. Pack `/etc/ssh` into `/root/ssh.tar.bz2`.
4. Create a soft link `/root/logs` to `/var/log`.

<details>
<summary>Solution</summary>

**Task 1.** Create the destination folder.

```bash
sudo mkdir -p /root/big
```

Copy every file larger than 100 KB into it. `cp -a` keeps owner and permissions.

```bash
sudo find /etc -type f -size +100k -exec cp -a {} /root/big/ \;
```

**Task 2.** Save the lines that start with `http`.  
`tee` writes as root, and `> /dev/null` hides its copy on screen.

```bash
grep '^http' /etc/services | sudo tee /root/http.txt > /dev/null
```

**Task 3.** Pack the folder with bzip2 (`-j`). The message about removing the leading `/` is normal.

```bash
sudo tar -cjf /root/ssh.tar.bz2 /etc/ssh
```

**Task 4.** Create the soft link: first the target, then the name of the link.

```bash
sudo ln -s /var/log /root/logs
```

Check all four results.

```bash
sudo ls -l /root /root/big
```

</details>

## Checkpoint

- [ ] send stdout and stderr to different files, or to the same one
- [ ] explain the difference between a hard and a soft link
- [ ] find files by name, size, owner and permission, and act on them
- [ ] find an example in a man page in under a minute

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 2](../02-shell-scripts/) can use the same servers.

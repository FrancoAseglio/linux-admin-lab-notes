# Lab 4: Software: dnf, repositories, Flatpak

**Goal:** install software from the internet, from a repository you configure, and from Flatpak.

**Starting state:** servers running.  
All commands run on **server1**: log in with `make shell` on your Mac.       
If the servers are not running, start them first with `make setup`.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

| Word | Plain meaning |
|---|---|
| **RPM** | one package file, with the software and a list of what it needs |
| **Repository** | a collection of RPMs with an index |
| **dnf** | finds packages in the repositories and resolves what they need |
| **GPG key** | proves who made the package |
| **Flatpak** | an application packed with its own libraries, from its own kind of repository (a *remote*) |

---

## Step 1: Everyday dnf

`dnf` works with repositories: it searches, installs and removes.       
`rpm` answers questions about what is already installed.       
In these commands `-y` answers "yes" for you and `-q` hides progress messages.

Search for a package by word, when you do not know its exact name.

```bash
sudo dnf -q search tree | head -5
```

Install the package `tree`.

```bash
sudo dnf -y -q install tree
```

Check that it is installed. You should see its name and version.

```bash
rpm -q tree
```

Find which package contains the command `semanage`, even if it is not installed.

```bash
sudo dnf -q provides '*/semanage'
```

Ask which **installed** package a file came from. You should see `tree`.

```bash
rpm -qf /usr/bin/tree
```

The opposite question: list the files that a package installed.

```bash
rpm -ql tree | head -3
```

Remove the package.

```bash
sudo dnf -y -q remove tree
```

Show what dnf did recently. Your install and remove should be at the top.

```bash
sudo dnf history | head -5
```

List groups: sets of packages that you install together.

```bash
sudo dnf -q group list | head -8
```

`dnf provides` answers "which package gives me this command?".       
Remember it: the package name is often the missing piece.  
The `*/` in front matters: you rarely know the full path.

## Step 2: Update

Updating brings installed packages to the newest version in the repositories.

List the packages that have an update, without installing anything.      
No output means everything is up to date.

```bash
sudo dnf -q check-update | head -5
```

Update a single package, the time zone data.

```bash
sudo dnf -y -q update tzdata
```

`sudo dnf update` with no name updates everything.        
A new kernel is installed **next to** the old one, so you can go back.

## Step 3: Build a local repository

Packages can come from a repository address, or from installation media.  
Here you create your own, in a folder.

Install the tool that builds a repository's index.

```bash
sudo dnf -y -q install createrepo_c
```

Create the folder that will hold the packages.

```bash
sudo mkdir -p /srv/repo
```

Download the RPM file of `tree` into it, without installing it.

```bash
sudo dnf -q download --destdir /srv/repo tree
```

Build the index. dnf needs it to know what the folder contains.

```bash
sudo createrepo_c -q /srv/repo
```

Check.       
You should see the `.rpm` file and a folder called `repodata`: that is the index.

```bash
ls /srv/repo
```

## Step 4: Configure a repository

A repository is configured by a small text file  
in `/etc/yum.repos.d/` whose name ends in `.repo`.        
Writing one by hand is a typical admin task.

Create the file for your local repository.      
Paste the whole block.        
The key that `gpgkey` points to is already on the server;  
dnf uses it to check who made the packages.

```bash
sudo tee /etc/yum.repos.d/lab.repo <<'EOF'
[lab]
name=Lab repository
baseurl=file:///srv/repo
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-AlmaLinux-10
enabled=1
gpgcheck=1
EOF
```

List the active repositories. `lab` should be there.

```bash
sudo dnf repolist
```

Install `tree` using **only** your repository: switch all of them off, then `lab` on.       
This proves that yours works.

```bash
sudo dnf -y -q --disablerepo='*' --enablerepo=lab install tree
```

Check. The last column shows which repository the package came from.

```bash
dnf -q list --installed tree
```

| Line | Meaning |
|---|---|
| `[lab]` | the repository's id, unique |
| `baseurl` | `https://`, `http://`, `ftp://` or `file:///` (three slashes) |
| `gpgcheck=0` | skip the signature check: only if the task says so |

A mounted ISO works the same way, with two repositories:       
`file:///mnt/BaseOS` and `file:///mnt/AppStream`.

`dnf config-manager --add-repo URL` writes a basic file for you,      
and `--set-disabled lab` switches one off:

Switch the repository off without deleting its file.

```bash
sudo dnf config-manager --set-disabled lab
```

Check. `--all` includes the ones that are off, so `lab` should be marked `disabled`.

```bash
dnf repolist --all | grep '^lab'
```

Switch it on again.

```bash
sudo dnf config-manager --set-enabled lab
```

## Step 5: Flatpak

Flatpak is a second way to install applications, separate from dnf.       
You add a remote first, then install from it.

Install the `flatpak` command itself.

```bash
sudo dnf -y -q install flatpak
```

Add Flathub, the best-known remote.        
`--if-not-exists` avoids an error if you already have it.

```bash
sudo flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
```

List the remotes. You should see `flathub`.

```bash
flatpak remotes
```

Install something from it. `-y --noninteractive` answers the questions for you.

```bash
sudo flatpak install -y --noninteractive flathub runtime/org.gtk.Gtk3theme.Adwaita-dark
```

List what is installed. The theme should be there.

```bash
flatpak list
```

Show its details, such as version and origin.

```bash
flatpak info org.gtk.Gtk3theme.Adwaita-dark | head -5
```

Remove it.

```bash
sudo flatpak uninstall -y --noninteractive org.gtk.Gtk3theme.Adwaita-dark
```

Check. The theme should be gone.

```bash
flatpak list
```

We install a tiny theme, because real applications download hundreds of megabytes.  
The commands are the same: `flatpak search`, `install`, `list`, `update`, `uninstall`.

| Scope | Option | Visible to |
|---|---|---|
| system | `--system` (default) | everybody |
| user | `--user` | only you |

To remove a remote: `flatpak remote-delete flathub`.

---

## Break it, fix it

Damage the repository's configuration, then read what dnf tells you.

Change the address in the repository file.

```bash
sudo sed -i 's#file:///srv/repo#file:/srv/rep#' /etc/yum.repos.d/lab.repo
```

Make dnf forget what it remembers about the repositories, so it has to read them again.

```bash
sudo dnf clean metadata -q
```

Ask what the repository offers. You should see an error: which address does it mention?

```bash
sudo dnf --disablerepo='*' --enablerepo=lab list --available
```

<details>
<summary>Solution</summary>

Read the address in the error: it does not exist.

Put the correct address back.

```bash
sudo sed -i 's#file:/srv/rep$#file:///srv/repo#' /etc/yum.repos.d/lab.repo
```

Ask again. `tree` should be listed. `--showduplicates` lists it even though it is installed.

```bash
sudo dnf --disablerepo='*' --enablerepo=lab list --showduplicates tree
```

</details>

## Exam drill

1. Remove `tree` and the repository `lab`.
2. Configure a repository `extra`, for the folder `/srv/repo`, without signature checks.
3. Install `tree` from it.
4. Add the Flatpak remote `flathub` only for your own user.

<details>
<summary>Solution</summary>

**Task 1.** Remove the package.

```bash
sudo dnf -y -q remove tree
```

Remove the repository by deleting its file.

```bash
sudo rm /etc/yum.repos.d/lab.repo
```

**Task 2.** Write the new repository file.  
Each `\n` starts a new line, so this creates the same kind of file as in step 4.

```bash
printf '[extra]\nname=extra\nbaseurl=file:///srv/repo\nenabled=1\ngpgcheck=0\n' | sudo tee /etc/yum.repos.d/extra.repo
```

**Task 3.** Install `tree` using only the new repository.

```bash
sudo dnf -y -q --disablerepo='*' --enablerepo=extra install tree
```

**Task 4.** Add the remote with `--user`, and without sudo, so it belongs only to you.

```bash
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
```

Check that the package is installed.

```bash
rpm -q tree
```

Check your own remotes. You should see `flathub`.

```bash
flatpak remotes --user
```

</details>

## Checkpoint

- [ ] find which package provides a command
- [ ] write a `.repo` file from memory
- [ ] add a Flatpak remote, install and remove from it

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 5](../05-services-scheduling/) starts from fresh servers.

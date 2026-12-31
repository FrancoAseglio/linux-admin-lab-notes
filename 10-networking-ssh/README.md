# Lab 10: Networking and SSH

**Goal:** give a server a fixed address and a name, and log in with keys.

**Starting state:** fresh servers.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

**NetworkManager** keeps **connections** (settings, saved on disk)  
and applies them to **devices** (network cards).  
You change the connection, then bring it up.

| Word | Plain meaning |
|---|---|
| **Prefix** (`/24`) | how much of the address is the network |
| **Gateway** | the way out to other networks |
| **DNS** | turns names into addresses |

> `eth0` carries your own login.  
> Leave it alone and work on **`eth1`**, which connects the two servers.  
> If you ever have to configure the main card, use the server's console, not SSH.

### Bootstrap

On your **Mac**, in the root folder of this repository: create two fresh servers.  
This deletes whatever was on them.

```console
make reset
```

This lab uses both servers, so open **two terminal windows** on your Mac.  
In the first, log in to server1:

```console
make shell
```

In the second, log in to server2:

```console
limactl shell --workdir /home/student server2
```

Each step says which window to use.

---

## Step 1: Look around (server1)

Look at the current state before you change anything.  
`nmcli` shows what NetworkManager knows, and `ip` shows what is really active.

List the network cards and their state.

```bash
nmcli device
```

List the saved connections.

```bash
nmcli connection show
```

Show the addresses of each card. `-br` means brief.

```bash
ip -br address
```

Show the routes. The line with `default` is the gateway.

```bash
ip route
```

Show the DNS server in use.

```bash
cat /etc/resolv.conf
```

`eth1` is disconnected: no connection uses it.

## Step 2: A fixed address (server1)

You create a connection for `eth1` on each server,  
so they can talk to each other on their own network.

Create a connection called `lab` with a fixed IPv4 and a fixed IPv6 address.  
The `\` at the end of a line means that the command continues, so copy all three lines.

```bash
sudo nmcli con add con-name lab type ethernet ifname eth1 \
  ipv4.method manual ipv4.addresses 10.10.10.1/24 \
  ipv6.method manual ipv6.addresses fd00:10::1/64
```

Apply it.

```bash
sudo nmcli con up lab
```

Check. `eth1` should have `10.10.10.1/24`.

```bash
ip -br address show eth1
```

The address that starts with `fe80` is one that Linux adds by itself:

```text
eth1    UP    10.10.10.1/24 fd00:10::1/64 fe80::5055:55ff:fe65:d0a3/64
```

And on **server2**:

In the **server2** window: the same, with the address that ends in 2.

```bash server2
sudo nmcli con add con-name lab type ethernet ifname eth1 \
  ipv4.method manual ipv4.addresses 10.10.10.2/24 \
  ipv6.method manual ipv6.addresses fd00:10::2/64
```

Apply it.

```bash server2
sudo nmcli con up lab
```

Check. You should see `10.10.10.2/24`.

```bash server2
ip -br address show eth1
```

Test the connection to server1. You should get two answers.

```bash server2
ping -c 2 10.10.10.1
```

Forgot the options? `man nmcli-examples`, or press Tab twice.  
`sudo nmtui` does the same with menus.

The virtual network between these two servers does not carry IPv6 traffic,  
so check IPv6 on each server itself:

Back on **server1**: test its own IPv6 address.

```bash
ping -c 1 fd00:10::1
```

Show the IPv6 routes of this card.

```bash
ip -6 route show dev eth1
```

## Step 3: Change it (server1)

`nmcli con mod` changes a saved connection. You add a second address and set the DNS.

Add a second address. The `+` keeps the first one.

```bash
sudo nmcli con mod lab +ipv4.addresses 10.10.10.11/24
```

Set the DNS server, and the domain to add to short names.

```bash
sudo nmcli con mod lab ipv4.dns 1.1.1.1 ipv4.dns-search lab.example
```

Make sure that the connection starts at boot.

```bash
sudo nmcli con mod lab connection.autoconnect yes
```

Apply the changes.

```bash
sudo nmcli con up lab
```

Check. Both addresses should be there.

```bash
ip -br address show eth1
```

Check. You should see `1.1.1.1` and `lab.example`.

```bash
cat /etc/resolv.conf
```

Look at the file where NetworkManager saved it all.

```bash
sudo cat /etc/NetworkManager/system-connections/lab.nmconnection
```

| Setting | Meaning |
|---|---|
| `ipv4.method manual` | fixed address; without it, DHCP stays active |
| `+ipv4.addresses` | add one; without `+` it replaces |
| `ipv4.gateway` | set it on **one** card only |

Changes apply only after `nmcli con up`.

## Step 4: Names (server1)

You give the server a permanent name, and teach it the name of the other one.

Set the hostname. It lasts after a reboot.

```bash
sudo hostnamectl set-hostname server1.lab.example
```

Check it.

```bash
hostname
```

Add a line to `/etc/hosts`: the address first, then the names that lead to it.

```bash
echo '10.10.10.2 server2.lab.example backup' | sudo tee -a /etc/hosts
```

Look the name up the way programs do. You should see `10.10.10.2`.

```bash
getent hosts backup
```

Use the name.

```bash
ping -c 1 backup
```

See in which order the system looks for names.

```bash
grep ^hosts /etc/nsswitch.conf
```

`/etc/hosts` is asked before DNS: that is the `files` in the last line.  
`dig` asks only DNS, so test names with `getent hosts`.

## Step 5: SSH keys (server1)

A key replaces the password:  
the private half stays with you, and the public half goes to the server you want to enter.

Create the pair of keys.  
`-t` is the type, `-f` the file, and `-N ''` means no passphrase,  
which is acceptable only in a lab.

```bash
ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519
```

Check. You should see the private key `id_ed25519` and the public one, `id_ed25519.pub`.

```bash
ls -l ~/.ssh
```

Copy the public half to server2. It asks for the password, which is `student`:

If it asks whether you want to continue connecting, type `yes`:  
it is the first time you visit this server.

```console
ssh-copy-id student@10.10.10.2
```

Run a command on server2 with the key.  
`BatchMode=yes` means "never ask for a password", so it works only if the key does.

```bash
ssh -o BatchMode=yes student@10.10.10.2 hostname
```

**Expect:** `server2`, without a password.

| Where | What | Permissions |
|---|---|---|
| client `~/.ssh/id_ed25519` | private key | 600 |
| server `~/.ssh/authorized_keys` | public keys that may enter | 600, in a 700 folder |

## Step 6: Move files (server1)

Three tools copy files over SSH:  
`scp` for a quick copy, `rsync` for whole folders, and `sftp` for browsing and transferring.

Create a file to send.

```bash
echo data > report
```

Copy it to `/tmp` on server2. The destination is written `user@server:folder`.

```bash
scp -q report student@10.10.10.2:/tmp/
```

Copy a whole folder.  
`-a` keeps permissions and dates, and a second run would send only what changed.

```bash
rsync -a /etc/ssh/ssh_config.d student@10.10.10.2:/tmp/
```

Check on server2 that both arrived.

```bash
ssh student@10.10.10.2 'ls /tmp/report /tmp/ssh_config.d'
```

Bring the file back under the name `copy`.  
`-b -` makes `sftp` read its commands from the pipe; without it you type them yourself.

```bash
echo 'get /tmp/report copy' | sftp -q -b - student@10.10.10.2
```

Check. You should see `data`.

```bash
cat copy
```

## Step 7: Stricter SSH (server2)

Now that the key works, you can close the door to passwords.  
Keep the server2 window open until you have tested the change.

In the **server2** window: write two rules in a file of their own.  
No passwords, and no direct login as root.

```bash server2
printf 'PasswordAuthentication no\nPermitRootLogin no\n' | sudo tee /etc/ssh/sshd_config.d/01-lab.conf
```

Check the configuration with `sshd -t`, and reload the service **only if** it is valid.  
That is what `&&` does.

```bash server2
sudo sshd -t && sudo systemctl reload sshd
```

Show the values that sshd really uses. Both should be `no`.

```bash server2
sudo sshd -T | grep -iE '^(passwordauthentication|permitrootlogin)'
```

Back on **server1**: log in with the key.

```bash
ssh -o BatchMode=yes student@10.10.10.2 echo key works
```

Try again without using the key.

```bash
ssh -o BatchMode=yes -o PubkeyAuthentication=no student@10.10.10.2 echo no
```

**Expect:** the key works, the second is refused.

The **first** value found wins, and files are read in name order: that is why it starts with `01`.

## Step 8: Prove it

Restart **server1** and check that the address and the names are still there.

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

Check the hostname.

```bash
hostname
```

Check both addresses of `eth1`.

```bash
ip -br address show eth1
```

Check the name `backup`.

```bash
getent hosts backup
```

---

## Break it, fix it

On server2, somebody "opened up" the permissions:

In the **server2** window: let everybody write to the folder that holds the keys.  
Keep this window open, because you may not be able to open a new one until you repair it.

```bash server2
chmod 777 ~/.ssh
```

On **server1**: try to log in with the key. You should be refused.

```bash
ssh -o BatchMode=yes student@10.10.10.2 echo hi
```

<details>
<summary>Solution</summary>

sshd refuses keys that other people could change. The reason is in the server's log:

On **server2**: search the SSH log for the reason (`-g` searches the text).

```bash server2
sudo journalctl -u sshd -g 'bad ownership' -n 2 --no-pager
```

Put the right permissions back: only the owner may enter.

```bash server2
chmod 700 ~/.ssh
```

On **server1**: try again. You should see `hi`.

```bash
ssh -o BatchMode=yes student@10.10.10.2 echo hi
```

</details>

## Exam drill

On server1:

1. Remove the connection `lab`.  
   Create `static` for `eth1`: `10.10.10.50/24`, DNS `9.9.9.9`, active at boot.
2. The hostname is `node50.lab.example`.
3. The name `files` leads to `10.10.10.2`.

<details>
<summary>Solution</summary>

**Task 1.** Delete the old connection.

```bash
sudo nmcli con del lab
```

Create the new one with all its settings in one command. Copy both lines.

```bash
sudo nmcli con add con-name static type ethernet ifname eth1 ipv4.method manual \
  ipv4.addresses 10.10.10.50/24 ipv4.dns 9.9.9.9 connection.autoconnect yes
```

Apply it.

```bash
sudo nmcli con up static
```

**Task 2.** Set the hostname.

```bash
sudo hostnamectl set-hostname node50.lab.example
```

**Task 3.** Add the name to `/etc/hosts`.

```bash
echo '10.10.10.2 files' | sudo tee -a /etc/hosts
```

Check the name and the network together.

```bash
ping -c 1 files
```

Check the hostname.

```bash
hostname
```

Check the saved settings. `-g` prints only the values you ask for.

```bash
nmcli -g ipv4.addresses,ipv4.dns con show static
```

</details>

## Checkpoint

- [ ] create a connection with a fixed IPv4 and IPv6 address
- [ ] change one setting and apply it
- [ ] set the hostname and a local name
- [ ] log in with a key, and find out why a key is refused
- [ ] copy files with `scp`, `rsync` and `sftp`

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 11](../11-firewall-selinux/) starts from fresh servers.

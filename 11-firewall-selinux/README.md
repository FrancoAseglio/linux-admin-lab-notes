# Lab 11: Firewall and SELinux

**Goal:** open only what is needed, and fix SELinux problems instead of switching it off.

**Starting state:** fresh servers. **server1** is the web server, **server2** the visitor.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

A web page has to pass three guards:

```text
visitor  →  firewalld            →  SELinux                    →  file permissions
            is this port open?      may THIS PROGRAM touch        may this USER read it?
                                    this file or port?
```

| Word | Plain meaning |
|---|---|
| **Zone** | a set of firewall rules for a network card |
| **Runtime / permanent** | works now / still works after a reload or reboot |
| **Context** | the SELinux label on a file, process or port. The part that matters ends in `_t` |
| **Boolean** | a switch for an SELinux rule that already exists |
| **Enforcing / permissive** | block and log / only log |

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

## Step 1: The firewall (server1)

You start a web server and find that nobody can reach it from outside  
until the firewall allows it.

Install the web server.

```bash
sudo dnf -y -q install httpd
```

Create a page.

```bash
echo 'it works' | sudo tee /var/www/html/index.html
```

Start the server now and at every boot.

```bash
sudo systemctl enable --now httpd
```

Ask for the page from server1 itself. You should see `it works`.

```bash
curl -s localhost
```

Show what the firewall allows. `http` should not be in the list of services.

```bash
sudo firewall-cmd --list-all
```

In the **server2** window: ask for the same page.  
`-m 3` gives up after 3 seconds. You should see `blocked`.

```bash server2
curl -s -m 3 http://server1 || echo blocked
```

Open it:

On **server1**: allow the service `http`.

```bash
sudo firewall-cmd --permanent --add-service=http
```

Is it allowed now? `http` should still be missing.

```bash
sudo firewall-cmd --list-services
```

Load the saved rules.

```bash
sudo firewall-cmd --reload
```

Look again. Now `http` should be there.

```bash
sudo firewall-cmd --list-services
```

On **server2**: try again. You should see `it works`.

```bash server2
curl -s -m 3 http://server1 || echo blocked
```

`--permanent` alone changes only the file: `--reload` applies it.  
Without `--permanent` it works at once, and is gone after a reboot.

## Step 2: Ports, zones and sources (server1)

Not every program has a service name, so you can also open a port by number.  
Zones let you treat networks differently.

Open a port by number and protocol.

```bash
sudo firewall-cmd --permanent --add-port=8443/tcp
```

Close it again: the same option with `remove`.

```bash
sudo firewall-cmd --permanent --remove-port=8443/tcp
```

Show which zones are in use, and for which cards.

```bash
sudo firewall-cmd --get-active-zones
```

Show the zone used when you do not name one.

```bash
sudo firewall-cmd --get-default-zone
```

Everything that comes from the network `10.10.10.0/24` now belongs to the zone `internal`.

```bash
sudo firewall-cmd --permanent --zone=internal --add-source=10.10.10.0/24
```

Allow NFS in that zone only.

```bash
sudo firewall-cmd --permanent --zone=internal --add-service=nfs
```

Apply the changes.

```bash
sudo firewall-cmd --reload
```

Check the zone. You should see the source and `nfs`.

```bash
sudo firewall-cmd --zone=internal --list-all | head -8
```

Check the exact names of a few services.  
`tr` puts each name on its own line, so `grep` can choose.

```bash
sudo firewall-cmd --get-services | tr ' ' '\n' | grep -E '^(http|https|ssh|nfs)$'
```

To allow one network only, give it its own zone with `--add-source`.

## Step 3: SELinux modes (server1)

SELinux can block, only report, or be off. You switch between the first two.

Show the current mode. You should see `Enforcing`.

```bash
getenforce
```

Switch to permissive: problems are written in the log, but nothing is blocked.

```bash
sudo setenforce 0
```

Check. You should see `Permissive`.

```bash
getenforce
```

Switch back to enforcing.

```bash
sudo setenforce 1
```

Check. You should see `Enforcing`.

```bash
getenforce
```

Show the mode used at the next boot.

```bash
grep ^SELINUX= /etc/selinux/config
```

`setenforce` lasts until the reboot; the file decides what happens at boot.  
Permissive is good for a quick test: if it works now, SELinux was the reason.

## Step 4: See the labels (server1)

SELinux decides by comparing labels. In most commands, `-Z` shows them.

Show the label of the web page. It contains `httpd_sys_content_t`.

```bash
ls -Z /var/www/html
```

Show the label of the web server's processes. It contains `httpd_t`.

```bash
ps -eZ | grep httpd | head -2
```

List the ports that a web server may use.

```bash
sudo semanage port -l | grep '^http_port_t'
```

Show your own label.

```bash
id -Z
```

httpd runs as `httpd_t`, and may read files labelled `httpd_sys_content_t`.

## Step 5: A wrong label on a file (server1)

Labels follow rules of their own when you move files around.  
This is where most people first run into SELinux.

**Predict first:** you create a page in your home and move it to the web folder.  
Will it be served?

Create the page in your home folder.

```bash
echo 'new page' > page.html
```

**Move** it to the web folder.

```bash
sudo mv page.html /var/www/html/
```

Ask for it. If you see `403 Forbidden`, the server refused to show it.

```bash
curl -s localhost/page.html | grep -o '403 Forbidden' | head -1
```

Compare the labels of the two files.

```bash
ls -Z /var/www/html
```

The third part is the one that counts.  
The moved page still has the label of your home folder:

```text
unconfined_u:object_r:httpd_sys_content_t:s0 index.html
        unconfined_u:object_r:user_home_t:s0 page.html
```

Correct the labels in this folder. `-R` includes everything inside, and `-v` shows each change.

```bash
sudo restorecon -Rv /var/www/html
```

Ask again. You should see `new page`.

```bash
curl -s localhost/page.html
```

`mv` keeps the old label, `cp` creates a new one.  
`restorecon` puts back the label that belongs to that folder.

## Step 6: A web folder in another place (server1)

When the web files are in a folder that SELinux does not know,  
there is no right label to restore.  
You have to write the rule first.

Create the new folder.

```bash
sudo mkdir /web
```

Put a page in it.

```bash
echo 'from /web' | sudo tee /web/index.html
```

Tell httpd to use `/web`, by changing the path in its configuration.

```bash
sudo sed -i 's#/var/www/html#/web#; s#^<Directory "/var/www">#<Directory "/web">#' /etc/httpd/conf/httpd.conf
```

Restart httpd, so it reads the change.

```bash
sudo systemctl restart httpd
```

Ask for the page, and count the lines that contain `from /web`.  
You should see `0`: SELinux blocks it.

```bash
curl -s localhost | grep -c 'from /web'
```

Write the rule: `/web` and everything in it, `(/.*)?`, gets the label for web content.

```bash
sudo semanage fcontext -a -t httpd_sys_content_t '/web(/.*)?'
```

Apply the rule to the files.

```bash
sudo restorecon -Rv /web
```

Ask again. You should see `from /web`.

```bash
curl -s localhost
```

```text
semanage fcontext   writes the rule: "this folder should have this label"
restorecon          applies the rules to the files
```

You always need both. `chcon` changes the label without a rule, so the next relabel undoes it.  
The pattern is in `man semanage-fcontext`, under EXAMPLE.

## Step 7: A different port (server1)

SELinux also limits which ports a program may use.  
You move httpd to port 82, which is not in its list.

Change the port in the configuration.

```bash
sudo sed -i 's/^Listen 80$/Listen 82/' /etc/httpd/conf/httpd.conf
```

Restart httpd. It should **fail**.

```bash
sudo systemctl restart httpd
```

Search the log for recent SELinux refusals.  
Look for `name_bind` (using a port) and the number 82.

```bash
sudo ausearch -m avc -ts recent 2>/dev/null | tail -2
```

Add port 82 to the ports that web servers may use.

```bash
sudo semanage port -a -t http_port_t -p tcp 82
```

Restart httpd. Now it should work.

```bash
sudo systemctl restart httpd
```

Test it on the new port. You should see `from /web`.

```bash
curl -s localhost:82
```

Open the port in the firewall too.

```bash
sudo firewall-cmd --permanent --add-port=82/tcp
```

Apply it.

```bash
sudo firewall-cmd --reload
```

On **server2**: test it from outside. You should see `from /web`.

```bash server2
curl -s -m 3 http://server1:82
```

A new port needs **both**: the SELinux label and the firewall.

## Step 8: Booleans (server1)

Some permissions are already prepared in SELinux as on/off switches,  
so you do not have to write a rule.

On **server1**: list some of the switches for httpd.

```bash
getsebool -a | grep httpd | head -5
```

Look at one: may httpd open connections to other servers? You should see `off`.

```bash
getsebool httpd_can_network_connect
```

Switch it on.

```bash
sudo setsebool -P httpd_can_network_connect on
```

Check. You should see `on`.

```bash
getsebool httpd_can_network_connect
```

Read the description of a switch, to find out what it is for.

```bash
sudo semanage boolean -l | grep '^httpd_enable_homedirs'
```

`-P` makes it permanent. Forget it, and it is gone after the reboot.

## Step 9: Find the reason (server1)

When something is refused, the log says what was blocked,  
and `audit2why` explains it in words.

Explain today's refusals.

```bash
sudo ausearch -m avc -ts today 2>/dev/null | audit2why | head -12
```

| The log shows | Usual fix |
|---|---|
| a file with `default_t`, `user_home_t` | `semanage fcontext` + `restorecon` |
| `name_bind` and a port number | `semanage port` |
| `name_connect`, home folders, NFS | a boolean |

`audit2why` often suggests a boolean even when the real problem is a wrong label:  
check the label first.  
Install `setroubleshoot-server` and the journal even suggests the command.

## Step 10: Prove it

Restart **server1**, then visit it from server2.

Restart server1. Your session closes.  
Wait about half a minute, then log in again with `make shell`.

```bash reboot
sudo reboot
```

On **server2**: you should still see `from /web`.

```bash server2
curl -s -m 3 http://server1:82
```

---

## Break it, fix it

On **server1**, create a page that cannot be read, for more than one reason.

Create a folder below the web folder.

```bash
sudo mkdir /web/new
```

Put a page in it.

```bash
echo 'news' | sudo tee /web/new/index.html
```

Give the folder a wrong label.

```bash
sudo chcon -R -t admin_home_t /web/new
```

Change its permissions.

```bash
sudo chmod 700 /web/new
```

Ask for the page. You should see `403 Forbidden`.

```bash
curl -s localhost:82/new/ | grep -o '403 Forbidden' | head -1
```

There are **two** problems.

<details>
<summary>Solution</summary>

Look at the permissions and the label in one command.

```bash
ls -ldZ /web/new
```

**First problem:** put the right label back. The rule from step 6 still applies.

```bash
sudo restorecon -Rv /web/new
```

**Second problem:** let other users enter the folder. httpd does not run as root.

```bash
sudo chmod 755 /web/new
```

Check. You should see `news`.

```bash
curl -s localhost:82/new/
```

Always check the normal permissions too.

</details>

## Exam drill

On server1: httpd listens on port **8888** as well, serves `/srv/site` instead of `/web`,  
is reachable from server2, and everything survives a reboot with SELinux enforcing.

<details>
<summary>Solution</summary>

Create the new folder.

```bash
sudo mkdir -p /srv/site
```

Put a page in it.

```bash
echo 'exam site' | sudo tee /srv/site/index.html
```

Change the folder in httpd's configuration, and add a second `Listen` line after the first.

```bash
sudo sed -i 's#"/web"#"/srv/site"#; /^Listen 82$/a Listen 8888' /etc/httpd/conf/httpd.conf
```

Write the SELinux rule for the folder.

```bash
sudo semanage fcontext -a -t httpd_sys_content_t '/srv/site(/.*)?'
```

Apply it.

```bash
sudo restorecon -R /srv/site
```

Allow the new port in SELinux.

```bash
sudo semanage port -a -t http_port_t -p tcp 8888
```

Allow it in the firewall.

```bash
sudo firewall-cmd --permanent --add-port=8888/tcp
```

Apply the firewall change.

```bash
sudo firewall-cmd --reload
```

Restart httpd, now that everything is ready for it.

```bash
sudo systemctl restart httpd
```

Check that SELinux is still `Enforcing`.

```bash
getenforce
```

On **server2**: you should see `exam site`.

```bash server2
curl -s -m 3 http://server1:8888
```

</details>

## Checkpoint

- [ ] open a service and a port permanently
- [ ] allow a service only for one network
- [ ] read the labels of files, processes and ports
- [ ] fix a label for good, with `semanage fcontext` and `restorecon`
- [ ] allow a new port, and set a boolean permanently

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 12](../12-boot-recovery/) starts from fresh servers.

# Lab 2: Simple shell scripts

**Goal:** write short scripts with arguments, conditions and loops.

**Starting state:** servers running.  
All commands run on **server1**: log in with `make shell` on your Mac.      
If the servers are not running, start them first with `make setup`.

**How to work:** read the line above each command, run the command,  
then compare what you see before you go on.

## The idea in one minute

A script is a list of commands in a file.  
Most admin scripts are small: take an argument, check something, repeat something.

| Word | Plain meaning |
|---|---|
| **Shebang** | `#!/bin/bash`, the first line: which program reads the script |
| **Exit code** | the number a command leaves behind: 0 is success, anything else is a failure |
| **`$1`, `$2`, `$@`, `$#`** | first argument, second argument, all of them, how many |
| **`$( )`** | replace this with the command's output |

---

## Step 1: Arguments and a condition

A script usually starts by checking what it was given.      
This one takes a user name, tells you whether that user exists,  
and leaves an exit code that other programs can check.

Create the script.      
`cat > file <<'EOF'` writes everything up to the line `EOF` into the file,  
so paste the whole block at once.      
Inside: the first `if` stops when there is not exactly one argument (`$#`);      
the second runs `id`, hides its output with `&> /dev/null`,  
and looks only at whether it succeeded.

```bash
cat > check-user.sh <<'EOF'
#!/bin/bash
# Usage: check-user.sh NAME
if [ $# -ne 1 ]; then
  echo "Usage: $0 NAME" >&2
  exit 2
fi

if id "$1" &> /dev/null; then
  echo "$1 exists"
else
  echo "$1 does not exist"
  exit 1
fi
EOF
```

Make the file executable, so you can run it by name.

```bash
chmod +x check-user.sh
```

Run it **without** an argument.      
`$?` holds the exit code of the last command.      
You should see the usage message and code `2`.

```bash
./check-user.sh; echo "exit code: $?"
```

Run it with a user that exists. You should see code `0`, success.

```bash
./check-user.sh root; echo "exit code: $?"
```

Run it with a user that does not exist. You should see code `1`.

```bash
./check-user.sh nobody2; echo "exit code: $?"
```

**Expect:** exit codes 2, 0 and 1.

`if` looks only at the exit code.  
`[ ... ]` is itself a command, so it needs spaces around the brackets.

| Test | True when |
|---|---|
| `[ -f F ]`, `[ -d D ]` | F is a file, D is a directory |
| `[ -z "$A" ]` | A is empty |
| `[ "$A" = "$B" ]` | the texts are equal |
| `[ "$A" -gt 5 ]` | the number is greater (`-lt`, `-ge`, `-le`, `-eq`, `-ne`) |

More in `man test`.

## Step 2: Several choices

When there are more than two outcomes, add `elif` ("else if") between `if` and `else`.

Create a script that reacts to `yes`, to `no`, and to anything else.      
`>&2` sends the usage message to the error channel.

```bash
cat > answer.sh <<'EOF'
#!/bin/bash
if [ "$1" = "yes" ]; then
  echo "ok"
elif [ "$1" = "no" ]; then
  echo "cancelled"
else
  echo "Usage: $0 yes|no" >&2
  exit 1
fi
EOF
```

Make it executable.

```bash
chmod +x answer.sh
```

Try the first branch. You should see `ok`.

```bash
./answer.sh yes
```

Try the second. You should see `cancelled`.

```bash
./answer.sh no
```

Try something unexpected. You should see the usage message.

```bash
./answer.sh maybe
```

## Step 3: Loops

A `for` loop repeats the same commands for every item in a list.        
The list can be words you type, files, or the script's arguments.

Loop over **words**. Each time round, `name` holds the next one. You should see three lines.

```bash
for name in web db cache; do echo "host: $name"; done
```

Loop over **files**.      
The shell replaces `/etc/ho*` with the matching names,  
and `$(wc -l < "$file")` inserts each file's number of lines.

```bash
for file in /etc/ho*; do echo "$file has $(wc -l < "$file") lines"; done
```

Create a script that loops over its own **arguments**: `"$@"` means all of them.

```bash
cat > args.sh <<'EOF'
#!/bin/bash
for item in "$@"; do
  echo "argument: $item"
done
EOF
```

Run it with three arguments, one of which contains a space.       
You should see three lines. `bash file` runs a script without making it executable.

```bash
bash args.sh one "two words" three
```

**Predict first:** what changes if you write `$@` without the quotes?

<details>
<summary>Check your answer</summary>

`two words` becomes two arguments. Quote your variables, always.

</details>

## Step 4: Read a file line by line

To handle a file one line at a time, use `while read`.        
It is the usual way to create many users from a list.

Create a small file with a name and a number on each line. `\n` starts a new line.

```bash
printf 'anna:3001\nluca:3002\n' > people.txt
```

Read it. On each round, `read` puts the part before the colon in `name` and the rest in `uid`.       
`done < people.txt` says which file to read. You should see one sentence per person.

```bash
while IFS=: read -r name uid; do
  echo "user $name gets id $uid"
done < people.txt
```

`IFS=:` splits each line at the colon.

## Step 5: Use the output of a command

`$( )` runs a command and gives you its output as a value,  
which you can store in a variable and compare.

Create the script. `${1:-80}` means "the first argument, or 80 if there is none".       
`used` takes the last line of `df` and keeps only its digits.

```bash
cat > disk-check.sh <<'EOF'
#!/bin/bash
# Warn when the root filesystem is fuller than the limit (default 80).
limit=${1:-80}
used=$(df --output=pcent / | tail -1 | tr -dc '0-9')
if [ "$used" -gt "$limit" ]; then
  echo "WARNING: / is ${used}% full"
else
  echo "OK: / is ${used}% full"
fi
EOF
```

Run it with the default limit of 80. A fresh server should say `OK`.

```bash
bash disk-check.sh
```

Run it with a limit of 1%, to see the other branch. You should see `WARNING`.

```bash
bash disk-check.sh 1
```

---

## Break it, fix it

This script has mistakes on purpose. Read the error messages before you open the solution.

Create the faulty script.

```bash
cat > broken.sh <<'EOF'
#!/bin/bash
name = "anna"
if [$name = "anna"]; then
  echo "hello anna"
fi
EOF
```

Run it. You should see errors, and no `hello anna`.

```bash
bash broken.sh
```

Two errors. Find both. `bash -x broken.sh` shows every line as it runs.

<details>
<summary>Solution</summary>

No spaces around `=` when you assign, and spaces inside `[ ]`.

Correct both mistakes.  
`sed -i 's/old/new/'` replaces text inside the file; you can also do it in `vim`.

```bash
sed -i 's/^name = /name=/; s/\[\$name = "anna"\]/[ "$name" = "anna" ]/' broken.sh
```

Run it again. You should see `hello anna`.

```bash
bash broken.sh
```

</details>

## Exam drill

Write `/usr/local/bin/mkusers`:

- it takes one argument, a file with one user name per line
- without exactly one argument it prints `Usage: mkusers FILE` and exits with 1
- if the file does not exist it prints `File not found` and exits with 2
- it creates every user that does not exist yet, with `/sbin/nologin` as shell

<details>
<summary>Solution</summary>

Create the script. `sudo tee` is needed because only root may write in `/usr/local/bin`.      
It checks the number of arguments, then the file (`! -f` means "is not a file"),  
then reads the names and creates only the missing users.

```bash
sudo tee /usr/local/bin/mkusers > /dev/null <<'EOF'
#!/bin/bash
if [ $# -ne 1 ]; then
  echo "Usage: mkusers FILE"
  exit 1
fi
if [ ! -f "$1" ]; then
  echo "File not found"
  exit 2
fi
while read -r name; do
  if ! id "$name" &> /dev/null; then
    useradd -s /sbin/nologin "$name"
  fi
done < "$1"
EOF
```

Make it executable.

```bash
sudo chmod +x /usr/local/bin/mkusers
```

Create a list with two names.

```bash
printf 'mario\nlucia\n' > names.txt
```

Test it without an argument. You should see the usage message and `1`.

```bash
sudo /usr/local/bin/mkusers; echo $?
```

Test it with a file that does not exist. You should see `File not found` and `2`.

```bash
sudo /usr/local/bin/mkusers nofile; echo $?
```

Test it with the real list. You should see `0`.

```bash
sudo /usr/local/bin/mkusers names.txt; echo $?
```

Run it again: the users exist already,  
so nothing should happen and there should be no error.

```bash
sudo /usr/local/bin/mkusers names.txt; echo $?
```

Check that both users exist and have `/sbin/nologin` as shell.

```bash
grep -E '^(mario|lucia):' /etc/passwd
```

</details>

## Checkpoint

- [ ] check the number of arguments and exit with a chosen code
- [ ] loop over a list, over arguments and over the lines of a file
- [ ] use a command's output in a variable
- [ ] find a script error with `bash -x`

Then test yourself: the [quiz](../quiz/) has questions on this lab.

[Lab 3](../03-users-permissions/) starts from fresh servers.

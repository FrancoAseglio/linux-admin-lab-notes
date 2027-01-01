window.Quiz.questionData.push({
  "id": "essential-tools",
  "title": "Essential tools",
  "short": "Essential tools",
  "description": "Lab 1: redirection, grep, find, links, archives, permissions and manual pages.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Redirection",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "Run `ls /etc/hosts /nope` and save normal output **and** errors in `all.txt`, replacing its content.",
      "placeholder": "ls /etc/hosts /nope ...",
      "acceptedAnswers": [
        "ls /etc/hosts /nope > all.txt 2>&1",
        "ls /etc/hosts /nope &> all.txt",
        "ls /etc/hosts /nope >all.txt 2>&1",
        "ls /etc/hosts /nope &>all.txt"
      ],
      "canonicalAnswer": "ls /etc/hosts /nope > all.txt 2>&1",
      "hint": "2>&1 comes last",
      "explanation": "The order matters: first send the output to the file, then send errors to \"where the output goes\"."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Redirection",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "Match each operator with its effect:",
      "pairs": [
        {
          "left": "`>`",
          "right": "Output replaces the file"
        },
        {
          "left": "`>>`",
          "right": "Output is added to the end"
        },
        {
          "left": "`2>`",
          "right": "Errors go to the file"
        },
        {
          "left": "`|`",
          "right": "Output becomes the next command's input"
        }
      ],
      "explanation": "1 is normal output and 2 is errors. `>` is short for `1>`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "grep",
      "assessmentArea": "artifact-application",
      "source": "01-essential-tools/README.md",
      "prompt": "What does this command show?",
      "code": "grep -v '^#' /etc/login.defs | grep -v '^$'",
      "options": [
        "The lines that contain both `#` and `$`",
        "The lines that are neither comments nor empty",
        "Only the comments and the empty lines",
        "The number of settings in the file"
      ],
      "correct": 1,
      "explanation": "`-v` shows the lines that do **not** match. `^#` is a comment and `^$` is an empty line."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "find",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "Copy every file under `/etc` larger than 100 KB into `/root/big`, keeping owner and permissions. The folder exists.",
      "placeholder": "find /etc ...",
      "acceptedAnswers": [
        "sudo find /etc -type f -size +100k -exec cp -a {} /root/big/ \\;",
        "find /etc -type f -size +100k -exec cp -a {} /root/big/ \\;",
        "sudo find /etc -type f -size +100k -exec cp -a {} /root/big \\;",
        "find /etc -type f -size +100k -exec cp -a {} /root/big \\;",
        "sudo find /etc -size +100k -type f -exec cp -a {} /root/big \\;",
        "find /etc -size +100k -type f -exec cp -a {} /root/big \\;",
        "sudo find /etc -size +100k -type f -exec cp -a {} /root/big/ \\;",
        "find /etc -size +100k -type f -exec cp -a {} /root/big/ \\;",
        "sudo find /etc -type f -size +100k -exec cp -p {} /root/big/ \\;",
        "find /etc -type f -size +100k -exec cp -p {} /root/big/ \\;",
        "sudo find /etc -type f -size +100k -exec cp -p {} /root/big \\;",
        "find /etc -type f -size +100k -exec cp -p {} /root/big \\;"
      ],
      "canonicalAnswer": "sudo find /etc -type f -size +100k -exec cp -a {} /root/big/ \\;",
      "hint": "-type, -size, -exec",
      "explanation": "`{}` is the file that was found, and `\\;` ends the command. `cp -a` keeps owner, permissions and dates."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Links",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "You delete the file `original`. What happens to its hard link and its soft link?",
      "options": [
        "Both still work",
        "Both are broken",
        "The hard link still works, the soft link is broken",
        "The soft link still works, the hard link is broken"
      ],
      "correct": 2,
      "explanation": "A hard link is a second name for the same inode. A soft link stores only a name, and that name is gone."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Links",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "Create a soft link `/root/logs` that points to `/var/log`.",
      "placeholder": "ln ...",
      "acceptedAnswers": [
        "sudo ln -s /var/log /root/logs",
        "ln -s /var/log /root/logs"
      ],
      "canonicalAnswer": "sudo ln -s /var/log /root/logs",
      "explanation": "First the target, then the name of the link. A hard link cannot point to a folder."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Archives",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "Pack `/etc/ssh` into `/root/ssh.tar.bz2`, compressed with bzip2.",
      "placeholder": "tar ...",
      "acceptedAnswers": [
        "sudo tar -cjf /root/ssh.tar.bz2 /etc/ssh",
        "tar -cjf /root/ssh.tar.bz2 /etc/ssh",
        "sudo tar cjf /root/ssh.tar.bz2 /etc/ssh",
        "tar cjf /root/ssh.tar.bz2 /etc/ssh",
        "sudo tar -cvjf /root/ssh.tar.bz2 /etc/ssh",
        "tar -cvjf /root/ssh.tar.bz2 /etc/ssh",
        "sudo tar -jcf /root/ssh.tar.bz2 /etc/ssh",
        "tar -jcf /root/ssh.tar.bz2 /etc/ssh",
        "sudo tar -cjvf /root/ssh.tar.bz2 /etc/ssh",
        "tar -cjvf /root/ssh.tar.bz2 /etc/ssh"
      ],
      "canonicalAnswer": "sudo tar -cjf /root/ssh.tar.bz2 /etc/ssh",
      "explanation": "`-c` creates, `-j` is bzip2 (`-z` is gzip), and the archive's name comes right after `-f`."
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Archives",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "To unpack a `.tar.bz2` file you must add `-j`, or `tar -xf` fails.",
      "correct": false,
      "explanation": "When extracting, tar detects the compression by itself. You need `-j` or `-z` only to create."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Permissions",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "Which permissions does `chmod 640 report` set?",
      "options": [
        "`rw-rw----`",
        "`rw-r--r--`",
        "`rwxr-----`",
        "`rw-r-----`"
      ],
      "correct": 3,
      "explanation": "Read is 4, write 2, execute 1. 6 is read and write, 4 is read only, 0 is nothing."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Permissions",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "A file has mode 644, but `cat locked/file` says `Permission denied`. What is the likely reason?",
      "options": [
        "The file is a hard link",
        "You have no `x` permission on the folder",
        "The file is empty",
        "The file has no `x` permission"
      ],
      "correct": 1,
      "explanation": "On a folder, `x` means \"may enter\". Without it, the permissions of the files inside do not matter."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Manual",
      "assessmentArea": "fundamentals",
      "source": "01-essential-tools/README.md",
      "prompt": "Search the manual for pages about the word `fstab`.",
      "acceptedAnswers": [
        "man -k fstab",
        "apropos fstab"
      ],
      "canonicalAnswer": "man -k fstab",
      "explanation": "If a fresh server finds nothing, build the index first with `sudo mandb`."
    }
  ]
});

window.Quiz.questionData.push({
  "id": "users-permissions",
  "title": "Users, groups and permissions",
  "short": "Users & permissions",
  "description": "Lab 3: accounts, password aging, sudo rules, umask and shared folders.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Groups",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "Add `anna` to the group `testers`, without removing her other groups.",
      "acceptedAnswers": [
        "sudo usermod -aG testers anna",
        "usermod -aG testers anna",
        "sudo usermod -a -G testers anna",
        "usermod -a -G testers anna",
        "sudo gpasswd -a anna testers",
        "gpasswd -a anna testers"
      ],
      "canonicalAnswer": "sudo usermod -aG testers anna",
      "explanation": "Without `-a`, `usermod -G` **replaces** all her supplementary groups. It is a classic mistake."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Users",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "Create the user `marco` with id 3100, as a member of the existing group `ops`.",
      "acceptedAnswers": [
        "sudo useradd -u 3100 -G ops marco",
        "useradd -u 3100 -G ops marco",
        "sudo useradd -G ops -u 3100 marco",
        "useradd -G ops -u 3100 marco"
      ],
      "canonicalAnswer": "sudo useradd -u 3100 -G ops marco",
      "explanation": "Capital `-G` is for supplementary groups. Small `-g` would change the primary group."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Users",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "Create the user `sara`, who must not be able to log in to a shell.",
      "acceptedAnswers": [
        "sudo useradd -s /sbin/nologin sara",
        "useradd -s /sbin/nologin sara",
        "sudo useradd -s /usr/sbin/nologin sara",
        "useradd -s /usr/sbin/nologin sara"
      ],
      "canonicalAnswer": "sudo useradd -s /sbin/nologin sara",
      "explanation": "For a user that already exists: `usermod -s /sbin/nologin sara`."
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Password aging",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "Match each `chage` option with its meaning:",
      "pairs": [
        {
          "left": "`-M 90`",
          "right": "Must change it every 90 days"
        },
        {
          "left": "`-m 2`",
          "right": "Must keep it for at least 2 days"
        },
        {
          "left": "`-W 14`",
          "right": "Is warned 14 days before"
        },
        {
          "left": "`-d 0`",
          "right": "Must change it at the next login"
        },
        {
          "left": "`-E 2030-01-31`",
          "right": "The account expires that day"
        }
      ],
      "explanation": "Capital `-M` is the maximum and small `-m` the minimum. Check the result with `chage -l`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Password aging",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "You set `PASS_MAX_DAYS 60` in `/etc/login.defs`. Whom does it affect?",
      "options": [
        "All users, at once",
        "Only root",
        "Only users created from now on",
        "All users, after a reboot"
      ],
      "correct": 2,
      "explanation": "The file holds defaults for `useradd`. For users that exist already, use `chage`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "sudo",
      "assessmentArea": "artifact-application",
      "source": "03-users-permissions/README.md",
      "prompt": "What does this line in `/etc/sudoers.d/developers` allow?",
      "code": "%developers ALL=(ALL) NOPASSWD: /usr/bin/systemctl",
      "options": [
        "The user `developers` may run any command with sudo",
        "Members of `developers` may run `systemctl` after typing root's password",
        "Everybody except `developers` may run `systemctl`",
        "Members of the group `developers` may run `systemctl` with sudo, without a password"
      ],
      "correct": 3,
      "explanation": "`%` means group. The last part lists the commands: here only one."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "sudo",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "A file called `/etc/sudoers.d/ops.conf` is ignored by sudo.",
      "correct": true,
      "explanation": "Files with a dot in their name are skipped. Call it `ops`, and check the syntax with `visudo -c`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "umask",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "Which umask makes new files 640 and new folders 750?",
      "options": [
        "`027`",
        "`750`",
        "`022`",
        "`137`"
      ],
      "correct": 0,
      "explanation": "The umask is what gets removed: from 666 for files and from 777 for folders."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Shared folders",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "`/srv/ops` belongs to the group `ops`. Give owner and group full access, others none, and make new files belong to `ops`.",
      "placeholder": "chmod ...",
      "acceptedAnswers": [
        "sudo chmod 2770 /srv/ops",
        "chmod 2770 /srv/ops"
      ],
      "canonicalAnswer": "sudo chmod 2770 /srv/ops",
      "hint": "Four digits",
      "explanation": "The 2 is setgid: new files get the folder's group instead of their creator's."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Shared folders",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "`/tmp` has the mode 1777. What does the `1` do?",
      "options": [
        "Only the owner of a file may delete it",
        "Only root may create files",
        "New files get the folder's group",
        "Files are deleted at every reboot"
      ],
      "correct": 0,
      "explanation": "It is the sticky bit: everybody may write, but nobody can delete other people's files."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Shared folders",
      "assessmentArea": "fundamentals",
      "source": "03-users-permissions/README.md",
      "prompt": "In a setgid folder, anna still cannot change a file that luca created. Why?",
      "options": [
        "The file belongs to luca's primary group",
        "luca's umask 022 removed the group's write permission",
        "setgid works only for root",
        "anna is not the owner, so she can never write"
      ],
      "correct": 1,
      "explanation": "The group is right, but it can only read. Both users need `umask 002`."
    },
    {
      "type": "artifact",
      "difficulty": "Intermediate",
      "category": "sudo",
      "assessmentArea": "artifact-application",
      "source": "03-users-permissions/README.md",
      "prompt": "Write the line for a file in `/etc/sudoers.d/` that lets members of the group `ops` run any command as any user, without a password.",
      "placeholder": "%...",
      "checks": [
        {
          "label": "Names a group, with %",
          "pattern": "^\\s*%ops\\b"
        },
        {
          "label": "Applies to every host and user",
          "pattern": "ALL\\s*=\\s*\\(\\s*ALL(\\s*:\\s*ALL)?\\s*\\)"
        },
        {
          "label": "Needs no password",
          "pattern": "NOPASSWD:"
        },
        {
          "label": "Allows all commands",
          "pattern": "NOPASSWD:\\s*ALL\\s*$"
        }
      ],
      "canonicalAnswer": "%ops ALL=(ALL) NOPASSWD: ALL",
      "explanation": "Read it as: who, on which hosts = (as whom) which commands. Check it with `visudo -c`."
    }
  ]
});

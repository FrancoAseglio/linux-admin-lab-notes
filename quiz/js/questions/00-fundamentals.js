window.Quiz.questionData.push({
  "id": "fundamentals",
  "title": "Linux administration fundamentals",
  "short": "Fundamentals",
  "description": "Now and after a reboot, root and sudo, exit codes, configuration files and finding help.",
  "questions": [
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Persistence",
      "assessmentArea": "fundamentals",
      "prompt": "A change that works now is always still there after a reboot.",
      "correct": false,
      "explanation": "Many commands change only the running system: `systemctl start`, `mount`, `setenforce`. Sooner or later every server is rebooted, so always do the permanent half too."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Persistence",
      "assessmentArea": "fundamentals",
      "prompt": "Match each change with what makes it survive a reboot:",
      "pairs": [
        {
          "left": "A running service",
          "right": "`systemctl enable`"
        },
        {
          "left": "A mounted filesystem",
          "right": "A line in `/etc/fstab`"
        },
        {
          "left": "A firewall rule",
          "right": "`--permanent`"
        },
        {
          "left": "An SELinux boolean",
          "right": "`setsebool -P`"
        }
      ],
      "explanation": "The same question comes back in every lab: does it work now, and will it work after the reboot?"
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Help",
      "assessmentArea": "fundamentals",
      "prompt": "The server has no internet. Where do you look up the format of the file `/etc/crontab`?",
      "options": [
        "`which crontab`",
        "`man 1 crontab`",
        "`man 5 crontab`",
        "`crontab --format`"
      ],
      "correct": 2,
      "explanation": "Section 5 of the manual describes file formats. Section 1 describes the command with the same name."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "sudo",
      "assessmentArea": "fundamentals",
      "prompt": "Why does `sudo echo hello > /root/note` fail for a normal user?",
      "options": [
        "`echo` cannot be used with `sudo`",
        "The folder `/root` is read-only, even for root",
        "The text needs quotes around it",
        "Your own shell opens the file, before `sudo` runs"
      ],
      "correct": 3,
      "explanation": "Redirection is done by your shell, with your rights. `echo hello | sudo tee /root/note` works, because `tee` opens the file as root."
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Exit codes",
      "assessmentArea": "fundamentals",
      "prompt": "An exit code of 0 means that the command failed.",
      "correct": false,
      "explanation": "0 is success, and anything else is a failure. `$?` holds the exit code of the last command."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Files",
      "assessmentArea": "fundamentals",
      "prompt": "Match each file with what it holds:",
      "pairs": [
        {
          "left": "`/etc/passwd`",
          "right": "Users: name, id, home, shell"
        },
        {
          "left": "`/etc/shadow`",
          "right": "Password hashes and expiry dates"
        },
        {
          "left": "`/etc/fstab`",
          "right": "What to mount at boot"
        },
        {
          "left": "`/etc/hosts`",
          "right": "Local names and their addresses"
        },
        {
          "left": "`/etc/login.defs`",
          "right": "Defaults for new users"
        }
      ],
      "explanation": "Most administration ends in a text file. Knowing which one saves time."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Order of work",
      "assessmentArea": "fundamentals",
      "prompt": "You changed `/etc/fstab`. What do you do before you reboot?",
      "options": [
        "Run `fsck` on every mounted disk",
        "Run `findmnt --verify` and `mount -a`",
        "Run `systemctl enable fstab`",
        "Nothing: the reboot is the test"
      ],
      "correct": 1,
      "explanation": "A wrong line can stop the server in emergency mode. Test it while you can still correct it easily."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Troubleshooting",
      "assessmentArea": "fundamentals",
      "prompt": "A service does not start. Which two commands tell you why?",
      "options": [
        "`rpm -qf NAME` and `dnf history`",
        "`systemctl enable NAME` and `reboot`",
        "`systemctl status NAME` and `journalctl -u NAME`",
        "`ps -u NAME` and `kill -l`"
      ],
      "correct": 2,
      "explanation": "First the state of the service, then its log. Nearly every problem in these labs starts there."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Packages",
      "assessmentArea": "fundamentals",
      "prompt": "`dnf provides` can find the package for a command that is not installed yet.",
      "correct": true,
      "explanation": "It searches the repositories. `rpm -qf` answers the same question, but only for files that are already on the server."
    }
  ]
});

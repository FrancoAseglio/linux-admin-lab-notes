window.Quiz.questionData.push({
  "id": "software",
  "title": "Software: dnf, repositories, Flatpak",
  "short": "Software",
  "description": "Lab 4: finding and installing packages, configuring a repository, Flatpak remotes.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "dnf",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "Ask dnf which package provides the command `semanage`.",
      "acceptedAnswers": [
        "dnf provides '*/semanage'",
        "dnf provides \"*/semanage\"",
        "sudo dnf provides '*/semanage'",
        "sudo dnf provides \"*/semanage\"",
        "dnf provides */semanage",
        "dnf provides \\*/semanage",
        "sudo dnf provides */semanage",
        "dnf provides '*bin/semanage'",
        "dnf provides \"*bin/semanage\""
      ],
      "canonicalAnswer": "dnf provides '*/semanage'",
      "explanation": "The `*/` matters, because you rarely know the full path."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "rpm",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "Match each command with the question it answers:",
      "pairs": [
        {
          "left": "`rpm -q tree`",
          "right": "Is it installed, and which version?"
        },
        {
          "left": "`rpm -ql tree`",
          "right": "Which files did it install?"
        },
        {
          "left": "`rpm -qf /usr/bin/tree`",
          "right": "Which package does this file come from?"
        },
        {
          "left": "`rpm -qd tree`",
          "right": "Where is its documentation?"
        }
      ],
      "explanation": "`rpm -q` looks only at installed packages. For the repositories, use `dnf`."
    },
    {
      "type": "artifact",
      "difficulty": "Intermediate",
      "category": "Repositories",
      "assessmentArea": "artifact-application",
      "source": "04-software/README.md",
      "prompt": "Write a `.repo` file for a repository with id `extra` and name `extra`, in the folder `/srv/repo`. It is active, and signatures are not checked.",
      "placeholder": "[extra]\n...",
      "checks": [
        {
          "label": "Has the id in brackets",
          "pattern": "^\\[extra\\]\\s*$"
        },
        {
          "label": "Has a name",
          "pattern": "^name\\s*=\\s*\\S+"
        },
        {
          "label": "Address with three slashes",
          "pattern": "^baseurl\\s*=\\s*file:///srv/repo/?\\s*$"
        },
        {
          "label": "Is active",
          "pattern": "^enabled\\s*=\\s*(1|true|yes)\\s*$"
        },
        {
          "label": "No signature check",
          "pattern": "^gpgcheck\\s*=\\s*(0|false|no)\\s*$"
        }
      ],
      "canonicalAnswer": "[extra]\nname=extra\nbaseurl=file:///srv/repo\nenabled=1\ngpgcheck=0",
      "explanation": "`file://` plus the path `/srv/repo` gives three slashes. The file goes in `/etc/yum.repos.d/` and its name ends in `.repo`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Repositories",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "A folder is full of RPM files. What is missing before dnf can use it?",
      "options": [
        "The command `rpm -i` on every file",
        "The index, created with `createrepo_c`",
        "A line in `/etc/fstab`",
        "A GPG key inside each RPM"
      ],
      "correct": 1,
      "explanation": "`createrepo_c` builds the `repodata` folder, which tells dnf what is there."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Repositories",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "Install `tree` using only the repository `lab`, with the options that switch repositories off and on.",
      "placeholder": "dnf --disablerepo=...",
      "acceptedAnswers": [
        "sudo dnf --disablerepo='*' --enablerepo=lab install tree",
        "dnf --disablerepo='*' --enablerepo=lab install tree",
        "sudo dnf --disablerepo=\"*\" --enablerepo=lab install tree",
        "dnf --disablerepo=\"*\" --enablerepo=lab install tree",
        "sudo dnf -y --disablerepo='*' --enablerepo=lab install tree",
        "dnf -y --disablerepo='*' --enablerepo=lab install tree",
        "sudo dnf -y --disablerepo=\"*\" --enablerepo=lab install tree",
        "dnf -y --disablerepo=\"*\" --enablerepo=lab install tree",
        "sudo dnf install --disablerepo='*' --enablerepo=lab tree",
        "dnf install --disablerepo='*' --enablerepo=lab tree",
        "sudo dnf install --disablerepo=\"*\" --enablerepo=lab tree",
        "dnf install --disablerepo=\"*\" --enablerepo=lab tree",
        "sudo dnf --disablerepo=* --enablerepo=lab install tree",
        "dnf --disablerepo=* --enablerepo=lab install tree",
        "sudo dnf --repo=lab install tree",
        "dnf --repo=lab install tree",
        "sudo dnf --repo lab install tree",
        "dnf --repo lab install tree"
      ],
      "canonicalAnswer": "sudo dnf --disablerepo='*' --enablerepo=lab install tree",
      "explanation": "This proves that the repository you configured really works."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Repositories",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "List all repositories, including the ones that are switched off.",
      "acceptedAnswers": [
        "dnf repolist --all",
        "sudo dnf repolist --all",
        "dnf repolist all",
        "sudo dnf repolist all"
      ],
      "canonicalAnswer": "dnf repolist --all",
      "explanation": "Without `--all` you see only the active ones."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Updates",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "When you update the kernel, dnf removes the one that is running.",
      "correct": false,
      "explanation": "The new kernel is installed next to the old one, so you can still boot the old one if there is a problem."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Flatpak",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "What is a Flatpak *remote*?",
      "options": [
        "A package that dnf downloads",
        "A server on which the application runs",
        "A copy of the application for another user",
        "A repository of Flatpak applications, such as Flathub"
      ],
      "correct": 3,
      "explanation": "You add a remote first, then install from it: `flatpak remote-add`, `flatpak install`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Flatpak",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "A task says: add the remote only for your own user. What do you do?",
      "options": [
        "Use `flatpak remote-add --user`, without sudo",
        "Use `flatpak remote-add --system`",
        "Use `sudo flatpak remote-add --user`",
        "Copy the remote to your home folder"
      ],
      "correct": 0,
      "explanation": "With sudo, `--user` would mean root's own remotes."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Flatpak",
      "assessmentArea": "fundamentals",
      "source": "04-software/README.md",
      "prompt": "List the Flatpak applications that are installed.",
      "acceptedAnswers": [
        "flatpak list"
      ],
      "canonicalAnswer": "flatpak list",
      "explanation": "`flatpak remotes` shows where they can come from."
    }
  ]
});

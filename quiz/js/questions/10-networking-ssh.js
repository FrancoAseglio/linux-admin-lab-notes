window.Quiz.questionData.push({
  "id": "networking-ssh",
  "title": "Networking and SSH",
  "short": "Networking & SSH",
  "description": "Lab 10: nmcli connections, hostnames, SSH keys, copying files and stricter SSH.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "nmcli",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "You changed the connection `lab`. Apply it.",
      "acceptedAnswers": [
        "sudo nmcli con up lab",
        "nmcli con up lab",
        "sudo nmcli connection up lab",
        "nmcli connection up lab",
        "sudo nmcli c up lab",
        "nmcli c up lab"
      ],
      "canonicalAnswer": "sudo nmcli con up lab",
      "explanation": "`nmcli con mod` changes only what is saved."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "nmcli",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "Add a second address, `10.10.10.11/24`, to the connection `lab`, keeping the first one.",
      "acceptedAnswers": [
        "sudo nmcli con mod lab +ipv4.addresses 10.10.10.11/24",
        "nmcli con mod lab +ipv4.addresses 10.10.10.11/24",
        "sudo nmcli connection modify lab +ipv4.addresses 10.10.10.11/24",
        "nmcli connection modify lab +ipv4.addresses 10.10.10.11/24",
        "sudo nmcli con modify lab +ipv4.addresses 10.10.10.11/24",
        "nmcli con modify lab +ipv4.addresses 10.10.10.11/24",
        "sudo nmcli connection mod lab +ipv4.addresses 10.10.10.11/24",
        "nmcli connection mod lab +ipv4.addresses 10.10.10.11/24"
      ],
      "canonicalAnswer": "sudo nmcli con mod lab +ipv4.addresses 10.10.10.11/24",
      "hint": "One character makes the difference",
      "explanation": "Without the `+` it replaces the address."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "nmcli",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "You set `ipv4.addresses` but forget `ipv4.method manual` on a connection that uses DHCP. What happens?",
      "options": [
        "The server restarts",
        "The connection is deleted",
        "DHCP stays active, next to your address",
        "The card gets no address"
      ],
      "correct": 2,
      "explanation": "`manual` is what switches DHCP off."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Words",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "Match each word with its meaning:",
      "pairs": [
        {
          "left": "Connection",
          "right": "Saved settings of NetworkManager"
        },
        {
          "left": "Device",
          "right": "The network card"
        },
        {
          "left": "Prefix, such as `/24`",
          "right": "How much of the address is the network"
        },
        {
          "left": "Gateway",
          "right": "The way out to other networks"
        },
        {
          "left": "DNS",
          "right": "Turns names into addresses"
        }
      ],
      "explanation": "You change the connection, then bring it up on a device."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Names",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "Set the hostname to `node50.lab.example`, for good.",
      "acceptedAnswers": [
        "sudo hostnamectl set-hostname node50.lab.example",
        "hostnamectl set-hostname node50.lab.example",
        "sudo hostnamectl hostname node50.lab.example",
        "hostnamectl hostname node50.lab.example"
      ],
      "canonicalAnswer": "sudo hostnamectl set-hostname node50.lab.example",
      "explanation": "The command `hostname NAME` lasts only until the reboot."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Names",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "You added a name to `/etc/hosts`. Which command tests it?",
      "options": [
        "`nmcli con show NAME`",
        "`hostnamectl NAME`",
        "`getent hosts NAME`",
        "`dig NAME`"
      ],
      "correct": 2,
      "explanation": "`dig` asks only DNS and ignores `/etc/hosts`. `getent` looks names up the way programs do."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "SSH keys",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "Put your public key on `10.10.10.2`, for the user `student`.",
      "acceptedAnswers": [
        "ssh-copy-id student@10.10.10.2"
      ],
      "canonicalAnswer": "ssh-copy-id student@10.10.10.2",
      "explanation": "It adds the key to `authorized_keys` and sets the right permissions."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "SSH keys",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "A key that worked is refused after somebody ran `chmod 777 ~/.ssh` on the server. Why?",
      "options": [
        "sshd does not trust keys that other people could change",
        "777 deletes `authorized_keys`",
        "The key needs a passphrase now",
        "The key has expired"
      ],
      "correct": 0,
      "explanation": "The folder must be 700 and `authorized_keys` 600. The reason is in the server's log: `journalctl -u sshd`."
    },
    {
      "type": "artifact",
      "difficulty": "Intermediate",
      "category": "sshd",
      "assessmentArea": "artifact-application",
      "source": "10-networking-ssh/README.md",
      "prompt": "Write the two lines for `/etc/ssh/sshd_config.d/01-hardening.conf` that forbid logging in with a password and logging in directly as root.",
      "placeholder": "...",
      "checks": [
        {
          "label": "No passwords",
          "pattern": "^\\s*PasswordAuthentication\\s+no\\s*$"
        },
        {
          "label": "No root login",
          "pattern": "^\\s*PermitRootLogin\\s+no\\s*$"
        },
        {
          "label": "Nothing is switched on by mistake",
          "pattern": "^(?![\\s\\S]*(PasswordAuthentication|PermitRootLogin)\\s+yes)"
        }
      ],
      "canonicalAnswer": "PasswordAuthentication no\nPermitRootLogin no",
      "explanation": "Check with `sshd -t`, then reload sshd. Test the key from another window before you close the one you are in."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "sshd",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "Two files in `/etc/ssh/sshd_config.d/` set the same option. Which value counts?",
      "options": [
        "The stricter one",
        "The last one read",
        "Neither: sshd does not start",
        "The first one read, in order of file name"
      ],
      "correct": 3,
      "explanation": "That is why people give such a file a low number, like `01-hardening.conf`. `sshd -T` shows the values in use."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Copying files",
      "assessmentArea": "fundamentals",
      "source": "10-networking-ssh/README.md",
      "prompt": "Match each tool with its typical use:",
      "pairs": [
        {
          "left": "`scp`",
          "right": "Quick copy of a file"
        },
        {
          "left": "`rsync`",
          "right": "Folders; sends only what changed"
        },
        {
          "left": "`sftp`",
          "right": "Browse and transfer in a session"
        }
      ],
      "explanation": "All three run over SSH, so the same key works for them."
    }
  ]
});

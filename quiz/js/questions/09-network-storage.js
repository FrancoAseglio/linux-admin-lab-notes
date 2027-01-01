window.Quiz.questionData.push({
  "id": "network-storage",
  "title": "Network storage: NFS and autofs",
  "short": "NFS & autofs",
  "description": "Lab 9: mounting NFS shares by hand, at boot, and on demand with autofs maps.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "NFS",
      "assessmentArea": "fundamentals",
      "source": "09-network-storage/README.md",
      "prompt": "List the folders that `server2` shares over NFS.",
      "acceptedAnswers": [
        "showmount -e server2",
        "sudo showmount -e server2"
      ],
      "canonicalAnswer": "showmount -e server2",
      "explanation": "The command is in the package `nfs-utils`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "NFS at boot",
      "assessmentArea": "artifact-application",
      "source": "09-network-storage/README.md",
      "prompt": "What does `_netdev` do in this line?",
      "code": "server2:/exports/docs /mnt/docs nfs defaults,_netdev 0 0",
      "options": [
        "It tells the system to wait for the network before mounting",
        "It encrypts the connection",
        "It chooses the network card",
        "It mounts the share read-only"
      ],
      "correct": 0,
      "explanation": "Without a network, an NFS share cannot be mounted."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "NFS",
      "assessmentArea": "fundamentals",
      "source": "09-network-storage/README.md",
      "prompt": "As root on the client you get `Permission denied` when you write to a share exported as `rw`. Why?",
      "options": [
        "Root squash turns root into `nobody`",
        "NFS is always read-only",
        "The firewall blocks writing",
        "The share must be mounted with `sudo`"
      ],
      "correct": 0,
      "explanation": "Root on a client must not be root on the server. The folder's own permissions still count."
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "autofs",
      "assessmentArea": "fundamentals",
      "source": "09-network-storage/README.md",
      "prompt": "Match each autofs entry with its meaning:",
      "pairs": [
        {
          "left": "`/-` in the master file",
          "right": "Use a direct map, with full paths"
        },
        {
          "left": "`/rhome` in the master file",
          "right": "The parent folder of an indirect map"
        },
        {
          "left": "`*` in a map",
          "right": "Any name somebody opens"
        },
        {
          "left": "`&` in a map",
          "right": "That same name, on the server"
        }
      ],
      "explanation": "The master file says which map to use, and the map says what to mount."
    },
    {
      "type": "artifact",
      "difficulty": "Advanced",
      "category": "autofs",
      "assessmentArea": "artifact-application",
      "source": "09-network-storage/README.md",
      "prompt": "Home folders are on `server2:/exports/homes`, and must appear below `/rhome`, read and write. Write the line of the master file (the map is `/etc/auto.rhome`), then the single line of the map.",
      "placeholder": "/rhome ...\n* ...",
      "checks": [
        {
          "label": "Master file: parent folder and map",
          "pattern": "^/rhome/?\\s+/etc/auto\\.rhome(\\s|$)"
        },
        {
          "label": "Map: a wildcard for any user",
          "pattern": "^\\*\\s"
        },
        {
          "label": "Map: read and write",
          "pattern": "^\\*\\s+-(\\S+,)?rw\\b"
        },
        {
          "label": "Map: the same name on the server",
          "pattern": "^\\*\\s+(-\\S+\\s+)?server2:/exports/homes/&\\s*$"
        }
      ],
      "canonicalAnswer": "/rhome /etc/auto.rhome\n* -rw server2:/exports/homes/&",
      "explanation": "The first line goes in a file in `/etc/auto.master.d/` whose name ends in `.autofs`. The second goes in `/etc/auto.rhome`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "autofs",
      "assessmentArea": "artifact-application",
      "source": "09-network-storage/README.md",
      "prompt": "The master file says `/shares /etc/auto.shares`. Where does this map line make the share appear?",
      "code": "docs -ro server2:/exports/docs",
      "options": [
        "`/shares/docs`",
        "`/etc/auto.shares/docs`",
        "`/docs`",
        "`/exports/docs`"
      ],
      "correct": 0,
      "explanation": "In an indirect map, the first word is a name below the parent folder."
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "autofs",
      "assessmentArea": "fundamentals",
      "source": "09-network-storage/README.md",
      "prompt": "With autofs, a share is mounted as soon as the server boots.",
      "correct": false,
      "explanation": "It is mounted when somebody opens the folder, and unmounted when nobody uses it."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "autofs",
      "assessmentArea": "fundamentals",
      "source": "09-network-storage/README.md",
      "prompt": "You changed an autofs map. Make autofs read it again.",
      "acceptedAnswers": [
        "sudo systemctl restart autofs",
        "systemctl restart autofs",
        "sudo systemctl reload autofs",
        "systemctl reload autofs",
        "sudo systemctl restart autofs.service",
        "systemctl restart autofs.service"
      ],
      "canonicalAnswer": "sudo systemctl restart autofs",
      "explanation": "Then open the folder by its full name to test it."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "SELinux",
      "assessmentArea": "fundamentals",
      "source": "09-network-storage/README.md",
      "prompt": "Home folders are on NFS. Switch the SELinux boolean `use_nfs_home_dirs` on, permanently.",
      "acceptedAnswers": [
        "sudo setsebool -P use_nfs_home_dirs on",
        "setsebool -P use_nfs_home_dirs on",
        "sudo setsebool -P use_nfs_home_dirs 1",
        "setsebool -P use_nfs_home_dirs 1",
        "sudo setsebool -P use_nfs_home_dirs=1",
        "setsebool -P use_nfs_home_dirs=1",
        "sudo setsebool -P use_nfs_home_dirs=on",
        "setsebool -P use_nfs_home_dirs=on"
      ],
      "canonicalAnswer": "sudo setsebool -P use_nfs_home_dirs on",
      "explanation": "Without `-P` it is lost at the reboot."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "NFS",
      "assessmentArea": "fundamentals",
      "source": "09-network-storage/README.md",
      "prompt": "Why should a user have the same id on the client and on the server?",
      "options": [
        "`useradd` requires it",
        "autofs looks for the id in the path",
        "NFS compares the numbers, not the names",
        "The passwords would not match"
      ],
      "correct": 2,
      "explanation": "With different numbers, the files would seem to belong to somebody else."
    }
  ]
});

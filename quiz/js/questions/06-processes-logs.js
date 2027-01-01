window.Quiz.questionData.push({
  "id": "processes-logs",
  "title": "Processes, logs and tuning",
  "short": "Processes & logs",
  "description": "Lab 6: finding and stopping processes, priorities, the journal and tuned profiles.",
  "questions": [
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Priority",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Which nice value gives a process the highest priority?",
      "options": [
        "-20",
        "0",
        "100",
        "19"
      ],
      "correct": 0,
      "explanation": "Think of politeness: 19 lets everybody pass, and -20 goes first."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Priority",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Start `sleep 500` in the background with nice value 7.",
      "acceptedAnswers": [
        "nice -n 7 sleep 500 &",
        "nice -n 7 sleep 500&",
        "nice -7 sleep 500 &",
        "nice -n7 sleep 500 &"
      ],
      "canonicalAnswer": "nice -n 7 sleep 500 &",
      "explanation": "`nice` starts a new process. `renice` changes one that already runs."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Priority",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Change the nice value of process 1234 to -5.",
      "acceptedAnswers": [
        "sudo renice -n -5 -p 1234",
        "renice -n -5 -p 1234",
        "sudo renice -n -5 1234",
        "renice -n -5 1234",
        "sudo renice -5 -p 1234",
        "renice -5 -p 1234",
        "sudo renice -5 1234",
        "renice -5 1234"
      ],
      "canonicalAnswer": "sudo renice -n -5 -p 1234",
      "explanation": "Only root may lower the value."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Priority",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "As a normal user you run `renice -n 5` on your own process, which now has the value 10. What happens?",
      "options": [
        "`Permission denied`: only root may lower it",
        "It changes to 5",
        "It changes to 15",
        "The process stops"
      ],
      "correct": 0,
      "explanation": "Going from 10 to 5 means being less polite. A normal user can only go up."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Signals",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Match each signal with its meaning:",
      "pairs": [
        {
          "left": "15 (TERM)",
          "right": "Please stop, and clean up"
        },
        {
          "left": "9 (KILL)",
          "right": "Stop at once; cannot be caught"
        },
        {
          "left": "1 (HUP)",
          "right": "Often used for \"reload\""
        }
      ],
      "explanation": "`kill` sends 15 unless you say otherwise. Try it before you use 9."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Signals",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Process 1234 ignores a normal `kill`. End it.",
      "acceptedAnswers": [
        "kill -9 1234",
        "sudo kill -9 1234",
        "kill -KILL 1234",
        "kill -SIGKILL 1234",
        "kill -s KILL 1234",
        "kill -s 9 1234"
      ],
      "canonicalAnswer": "kill -9 1234",
      "explanation": "Signal 9 cannot be caught, so the program has no chance to clean up."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Journal",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Show the journal of `sshd`, only for the current boot.",
      "acceptedAnswers": [
        "sudo journalctl -u sshd -b",
        "journalctl -u sshd -b",
        "sudo journalctl -b -u sshd",
        "journalctl -b -u sshd",
        "sudo journalctl -u sshd -b 0",
        "journalctl -u sshd -b 0"
      ],
      "canonicalAnswer": "sudo journalctl -u sshd -b",
      "explanation": "`-b -1` would be the previous boot."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Journal",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Show today's messages of priority `err` or worse.",
      "acceptedAnswers": [
        "sudo journalctl -p err --since today",
        "journalctl -p err --since today",
        "sudo journalctl --since today -p err",
        "journalctl --since today -p err",
        "sudo journalctl -p err -S today",
        "journalctl -p err -S today"
      ],
      "canonicalAnswer": "sudo journalctl -p err --since today",
      "explanation": "`-p err` includes the more serious levels too."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Journal",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "With AlmaLinux's default settings and no folder `/var/log/journal`, the journal is lost at a reboot.",
      "correct": true,
      "explanation": "It lives in `/run`, which is in memory. `Storage=persistent`, or creating the folder, keeps it on disk."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Text logs",
      "assessmentArea": "fundamentals",
      "source": "06-processes-logs/README.md",
      "prompt": "Which file records logins and the use of `sudo`?",
      "options": [
        "`/var/log/dnf.log`",
        "`/var/log/messages`",
        "`/etc/login.defs`",
        "`/var/log/secure`"
      ],
      "correct": 3,
      "explanation": "`messages` is the general log. Both are written by `rsyslog`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "tuned",
      "assessmentArea": "artifact-application",
      "source": "06-processes-logs/README.md",
      "prompt": "What does this command do?",
      "code": "sudo tuned-adm profile $(tuned-adm recommend)",
      "options": [
        "Shows the recommended profile, without changing anything",
        "Sets the profile that tuned suggests for this machine",
        "Creates a new profile called `recommend`",
        "Compares two profiles"
      ],
      "correct": 1,
      "explanation": "`$( )` inserts the name of the recommended profile. Check with `tuned-adm active`."
    }
  ]
});

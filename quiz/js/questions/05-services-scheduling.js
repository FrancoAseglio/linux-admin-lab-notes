window.Quiz.questionData.push({
  "id": "services-scheduling",
  "title": "Services, scheduling and time",
  "short": "Services & scheduling",
  "description": "Lab 5: systemd services and timers, cron, at, time servers and boot targets.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Services",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "Start `httpd` now and at every boot, with one command.",
      "acceptedAnswers": [
        "sudo systemctl enable --now httpd",
        "systemctl enable --now httpd",
        "sudo systemctl enable --now httpd.service",
        "systemctl enable --now httpd.service"
      ],
      "canonicalAnswer": "sudo systemctl enable --now httpd",
      "explanation": "`start` alone is lost at the reboot, and `enable` alone does not start it now."
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Services",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "Match each command with its effect:",
      "pairs": [
        {
          "left": "`start`",
          "right": "Runs it now, only until the reboot"
        },
        {
          "left": "`enable`",
          "right": "Starts it at boot, but not now"
        },
        {
          "left": "`disable`",
          "right": "No longer starts at boot"
        },
        {
          "left": "`mask`",
          "right": "Cannot be started at all"
        }
      ],
      "explanation": "Running now and starting at boot are two separate questions."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Unit files",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "You changed a file in `/etc/systemd/system`. What comes before restarting the service?",
      "options": [
        "`systemctl enable`",
        "`systemctl daemon-reload`",
        "`systemctl isolate`",
        "`reboot`"
      ],
      "correct": 1,
      "explanation": "Without it, systemd still uses the old version of the file."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Timers",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "`hello.timer` should start `hello.service`. Which unit do you enable?",
      "options": [
        "Neither: timers are always active",
        "`hello.service`",
        "Both",
        "`hello.timer`"
      ],
      "correct": 3,
      "explanation": "The timer starts the service with the same name."
    },
    {
      "type": "artifact",
      "difficulty": "Advanced",
      "category": "Timers",
      "assessmentArea": "artifact-application",
      "source": "05-services-scheduling/README.md",
      "prompt": "Write `stamp.timer`. It runs `stamp.service` every 10 minutes and can be enabled at boot.",
      "placeholder": "[Timer]\n...",
      "checks": [
        {
          "label": "Has a [Timer] section",
          "pattern": "^\\[Timer\\]\\s*$"
        },
        {
          "label": "Runs every 10 minutes",
          "pattern": "^(OnCalendar\\s*=\\s*(\\*-\\*-\\* )?\\*:(0|00)/10(:00)?|OnUnitActiveSec\\s*=\\s*10\\s*(m|min|minutes)?)\\s*$"
        },
        {
          "label": "Has an [Install] section",
          "pattern": "^\\[Install\\]\\s*$"
        },
        {
          "label": "Is started by timers.target",
          "pattern": "^WantedBy\\s*=\\s*timers\\.target\\s*$"
        }
      ],
      "canonicalAnswer": "[Unit]\nDescription=Run stamp every 10 minutes\n\n[Timer]\nOnCalendar=*:0/10\n\n[Install]\nWantedBy=timers.target",
      "explanation": "`*:0/10` is every hour, from minute 0, every 10 minutes. Test it with `systemd-analyze calendar '*:0/10'`."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "cron",
      "assessmentArea": "artifact-application",
      "source": "05-services-scheduling/README.md",
      "prompt": "When does this job run?",
      "code": "30 2 * * 1 /usr/bin/true",
      "options": [
        "On the first of the month at 2:30",
        "Every Monday at 2:30",
        "Every Monday at 30 minutes past 1",
        "Every day at 2:30, in January"
      ],
      "correct": 1,
      "explanation": "The order is minute, hour, day of month, month, day of week. 1 is Monday."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "cron",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "As an administrator, open `carla`'s crontab to edit it.",
      "acceptedAnswers": [
        "sudo crontab -e -u carla",
        "crontab -e -u carla",
        "sudo crontab -u carla -e",
        "crontab -u carla -e"
      ],
      "canonicalAnswer": "sudo crontab -e -u carla",
      "explanation": "Without `-u` you would edit root's own table."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "cron",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "What is different in the files of `/etc/cron.d`?",
      "options": [
        "They run only once",
        "They have one more field: the user who runs the job",
        "They have no minute field",
        "They must be executable"
      ],
      "correct": 1,
      "explanation": "For example: `15 4 * * * root /usr/bin/true`."
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "at",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "`at` repeats a job at the same time every day.",
      "correct": false,
      "explanation": "`at` runs a job once. cron and timers repeat it."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Time",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "Which line in `/etc/chrony.conf` makes `time.example.com` the time server?",
      "options": [
        "`sync time.example.com now`",
        "`ntp time.example.com`",
        "`host=time.example.com`",
        "`server time.example.com iburst`"
      ],
      "correct": 3,
      "explanation": "Restart `chronyd` and check with `chronyc sources`. `^*` marks the server in use."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Targets",
      "assessmentArea": "fundamentals",
      "source": "05-services-scheduling/README.md",
      "prompt": "Make the server boot into text mode by default.",
      "acceptedAnswers": [
        "sudo systemctl set-default multi-user.target",
        "systemctl set-default multi-user.target",
        "sudo systemctl set-default multi-user",
        "systemctl set-default multi-user"
      ],
      "canonicalAnswer": "sudo systemctl set-default multi-user.target",
      "explanation": "It counts from the next boot. `isolate` switches now, but only until the reboot."
    }
  ]
});

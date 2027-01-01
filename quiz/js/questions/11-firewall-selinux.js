window.Quiz.questionData.push({
  "id": "firewall-selinux",
  "title": "Firewall and SELinux",
  "short": "Firewall & SELinux",
  "description": "Lab 11: firewalld services, ports and zones; SELinux labels, ports and booleans.",
  "questions": [
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "firewalld",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "You run `firewall-cmd --permanent --add-service=http` and nothing else. What happens?",
      "options": [
        "It is saved, but does not work until a reload",
        "It works now, and is lost at the reboot",
        "It is an error without `--now`",
        "It works now and after the reboot"
      ],
      "correct": 0,
      "explanation": "Follow it with `firewall-cmd --reload`."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "firewalld",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "Open TCP port 8888 in the firewall permanently. (You would reload afterwards.)",
      "acceptedAnswers": [
        "sudo firewall-cmd --permanent --add-port=8888/tcp",
        "firewall-cmd --permanent --add-port=8888/tcp",
        "sudo firewall-cmd --add-port=8888/tcp --permanent",
        "firewall-cmd --add-port=8888/tcp --permanent"
      ],
      "canonicalAnswer": "sudo firewall-cmd --permanent --add-port=8888/tcp",
      "explanation": "Do not forget `/tcp`."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "firewalld",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "Apply the permanent firewall rules now.",
      "acceptedAnswers": [
        "sudo firewall-cmd --reload",
        "firewall-cmd --reload"
      ],
      "canonicalAnswer": "sudo firewall-cmd --reload",
      "explanation": "Rules added without `--permanent` are lost at this point."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Labels",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "Web files are in `/srv/site`. Write the SELinux **rule** that gives the folder and everything in it the type `httpd_sys_content_t`.",
      "placeholder": "semanage fcontext ...",
      "acceptedAnswers": [
        "sudo semanage fcontext -a -t httpd_sys_content_t '/srv/site(/.*)?'",
        "semanage fcontext -a -t httpd_sys_content_t '/srv/site(/.*)?'",
        "sudo semanage fcontext -a -t httpd_sys_content_t \"/srv/site(/.*)?\"",
        "semanage fcontext -a -t httpd_sys_content_t \"/srv/site(/.*)?\""
      ],
      "canonicalAnswer": "sudo semanage fcontext -a -t httpd_sys_content_t '/srv/site(/.*)?'",
      "hint": "The pattern ends in (/.*)?",
      "explanation": "This only writes the rule. The files change when you run `restorecon`."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Labels",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "The rule for `/srv/site` exists. Apply it to the files, including everything inside.",
      "acceptedAnswers": [
        "sudo restorecon -Rv /srv/site",
        "restorecon -Rv /srv/site",
        "sudo restorecon -R /srv/site",
        "restorecon -R /srv/site",
        "sudo restorecon -vR /srv/site",
        "restorecon -vR /srv/site",
        "sudo restorecon -r /srv/site",
        "restorecon -r /srv/site",
        "sudo restorecon -rv /srv/site",
        "restorecon -rv /srv/site",
        "sudo restorecon -R -v /srv/site",
        "restorecon -R -v /srv/site"
      ],
      "canonicalAnswer": "sudo restorecon -Rv /srv/site",
      "explanation": "`chcon` also changes labels, but without a rule: the next relabel undoes it."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Labels",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "You create a page in your home folder and `mv` it to `/var/www/html`. httpd answers `403`. Why?",
      "options": [
        "httpd must be restarted for new files",
        "`mv` keeps the old label",
        "The firewall blocks the file",
        "`mv` changes the owner to root"
      ],
      "correct": 1,
      "explanation": "`cp` creates a new file with the right label. `restorecon` repairs the moved one."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Ports",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "`httpd` must listen on TCP port 8888. Allow it in SELinux.",
      "acceptedAnswers": [
        "sudo semanage port -a -t http_port_t -p tcp 8888",
        "semanage port -a -t http_port_t -p tcp 8888",
        "sudo semanage port -a -p tcp -t http_port_t 8888",
        "semanage port -a -p tcp -t http_port_t 8888"
      ],
      "canonicalAnswer": "sudo semanage port -a -t http_port_t -p tcp 8888",
      "explanation": "The port needs a firewall rule too, if others must reach it."
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Troubleshooting",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "Match what the SELinux log shows with the usual fix:",
      "pairs": [
        {
          "left": "A web file labelled `default_t`",
          "right": "`semanage fcontext`, then `restorecon`"
        },
        {
          "left": "`name_bind` and a port number",
          "right": "`semanage port`"
        },
        {
          "left": "`name_connect` from httpd",
          "right": "`setsebool -P`"
        }
      ],
      "explanation": "Look for refusals with `ausearch -m avc -ts recent`."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Modes",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "What does `setenforce 0` do?",
      "options": [
        "Switches to permissive until the reboot",
        "Switches SELinux off for good",
        "Removes all labels",
        "Switches to permissive for good"
      ],
      "correct": 0,
      "explanation": "`/etc/selinux/config` decides the mode at boot. Leave SELinux enforcing."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Modes",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "In permissive mode SELinux blocks nothing, but still writes problems to the log.",
      "correct": true,
      "explanation": "That makes it good for a quick test: if it works in permissive mode, SELinux was the reason."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Booleans",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "Switch the boolean `httpd_can_network_connect` on, permanently.",
      "acceptedAnswers": [
        "sudo setsebool -P httpd_can_network_connect on",
        "setsebool -P httpd_can_network_connect on",
        "sudo setsebool -P httpd_can_network_connect 1",
        "setsebool -P httpd_can_network_connect 1",
        "sudo setsebool -P httpd_can_network_connect=1",
        "setsebool -P httpd_can_network_connect=1",
        "sudo setsebool -P httpd_can_network_connect=on",
        "setsebool -P httpd_can_network_connect=on"
      ],
      "canonicalAnswer": "sudo setsebool -P httpd_can_network_connect on",
      "explanation": "Without `-P` it is gone after the reboot."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Order of work",
      "assessmentArea": "fundamentals",
      "source": "11-firewall-selinux/README.md",
      "prompt": "httpd must serve a new folder on a new port, to other servers. What does it need, besides its own configuration?",
      "options": [
        "A label rule, a port rule and a firewall rule",
        "SELinux in permissive mode",
        "Only a firewall rule",
        "A label rule only"
      ],
      "correct": 0,
      "explanation": "Folder: `semanage fcontext` and `restorecon`. Port: `semanage port`. Visitors: `firewall-cmd`."
    }
  ]
});

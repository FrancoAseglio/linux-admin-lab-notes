window.Quiz.questionData.push({
  "id": "boot-recovery",
  "title": "Boot and recovery",
  "short": "Boot & recovery",
  "description": "Lab 12: kernel arguments, targets, a lost root password and a broken fstab.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Boot order",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "Match each boot stage with what it does:",
      "pairs": [
        {
          "left": "GRUB",
          "right": "Shows the menu and loads the kernel"
        },
        {
          "left": "initramfs",
          "right": "Mini system that finds the real disk"
        },
        {
          "left": "systemd",
          "right": "Starts the services"
        },
        {
          "left": "Target",
          "right": "The state the system ends up in"
        }
      ],
      "explanation": "You can stop at GRUB and change a single boot."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Root password",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "You lost root's password. What do you add at the end of the `linux` line in GRUB?",
      "options": [
        "`selinux=root`",
        "`single-user=root`",
        "`password=reset`",
        "`init=/bin/bash`"
      ],
      "correct": 3,
      "explanation": "Press `e` to edit the entry, and `Ctrl+X` to boot. You get a root shell without a password."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Root password",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "You booted with `init=/bin/bash`. Make the root filesystem writable.",
      "acceptedAnswers": [
        "mount -o remount,rw /",
        "mount -o rw,remount /"
      ],
      "canonicalAnswer": "mount -o remount,rw /",
      "explanation": "It is read-only at this point, so `passwd` could not save the change."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Root password",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "You changed root's password with `init=/bin/bash`. Ask SELinux to relabel all files at the next boot.",
      "acceptedAnswers": [
        "touch /.autorelabel"
      ],
      "canonicalAnswer": "touch /.autorelabel",
      "explanation": "Without it, `/etc/shadow` has a wrong label and nobody can log in. Finish with `exec /sbin/init`."
    },
    {
      "type": "artifact",
      "difficulty": "Advanced",
      "category": "Root password",
      "assessmentArea": "artifact-application",
      "source": "12-boot-recovery/README.md",
      "prompt": "You have a shell from `init=/bin/bash`. Write the four commands that reset root's password and continue the boot, one per line.",
      "placeholder": "mount ...",
      "checks": [
        {
          "label": "Makes / writable",
          "pattern": "^\\s*mount\\s+-o\\s*(remount,rw|rw,remount)\\s+/\\s*$"
        },
        {
          "label": "Changes the password",
          "pattern": "^\\s*passwd(\\s+root)?\\s*$"
        },
        {
          "label": "Asks for a relabel",
          "pattern": "^\\s*touch\\s+/\\.autorelabel\\s*$"
        },
        {
          "label": "Continues the boot",
          "pattern": "^\\s*exec\\s+(/usr)?(/sbin/init|/lib/systemd/systemd)\\s*$"
        },
        {
          "label": "In the right order",
          "pattern": "mount[\\s\\S]*passwd[\\s\\S]*exec"
        }
      ],
      "canonicalAnswer": "mount -o remount,rw /\npasswd root\ntouch /.autorelabel\nexec /sbin/init",
      "explanation": "This is the most famous repair. Practise it until you need no notes."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Kernel arguments",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "Add the argument `quiet` to all installed kernels, for good.",
      "acceptedAnswers": [
        "sudo grubby --update-kernel=ALL --args='quiet'",
        "grubby --update-kernel=ALL --args='quiet'",
        "sudo grubby --update-kernel=ALL --args=\"quiet\"",
        "grubby --update-kernel=ALL --args=\"quiet\"",
        "sudo grubby --update-kernel=ALL --args=quiet",
        "grubby --update-kernel=ALL --args=quiet",
        "sudo grubby --update-kernel ALL --args quiet",
        "grubby --update-kernel ALL --args quiet",
        "sudo grubby --args=quiet --update-kernel=ALL",
        "grubby --args=quiet --update-kernel=ALL"
      ],
      "canonicalAnswer": "sudo grubby --update-kernel=ALL --args='quiet'",
      "explanation": "`--remove-args` takes it away again."
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Kernel arguments",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "An argument that you add by pressing `e` in the GRUB menu is still there at the next boot.",
      "correct": false,
      "explanation": "It counts for that boot only. Use `grubby` for a permanent change."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "fstab",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "The server stops in emergency mode because of a wrong line in fstab. What do you do after typing root's password?",
      "options": [
        "Reinstall the boot loader",
        "Run `mkfs` on the missing disk",
        "Set `multi-user.target` as default",
        "Correct the line, test with `mount -a`, then reboot"
      ],
      "correct": 3,
      "explanation": "If `/` is read-only, run `mount -o remount,rw /` first. `journalctl -b -p err` shows the reason."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Targets",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "Switch to the rescue target now, without a reboot.",
      "acceptedAnswers": [
        "sudo systemctl isolate rescue.target",
        "systemctl isolate rescue.target",
        "sudo systemctl isolate rescue",
        "systemctl isolate rescue",
        "sudo systemctl rescue",
        "systemctl rescue"
      ],
      "canonicalAnswer": "sudo systemctl isolate rescue.target",
      "explanation": "Do it from the console: the network stops, and SSH with it."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Targets",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "How do you boot into the rescue target only once?",
      "options": [
        "Run `systemctl enable rescue.target`",
        "Add `systemd.unit=rescue.target` to the `linux` line in GRUB",
        "Add `rescue` to `/etc/fstab`",
        "Run `systemctl set-default rescue.target`"
      ],
      "correct": 1,
      "explanation": "`set-default` would change every boot."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "GRUB menu",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "You changed `GRUB_TIMEOUT` in `/etc/default/grub`. Rebuild `/boot/grub2/grub.cfg`.",
      "acceptedAnswers": [
        "sudo grub2-mkconfig -o /boot/grub2/grub.cfg",
        "grub2-mkconfig -o /boot/grub2/grub.cfg"
      ],
      "canonicalAnswer": "sudo grub2-mkconfig -o /boot/grub2/grub.cfg",
      "explanation": "`/etc/default/grub` is only the source. The boot menu reads `grub.cfg`."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "fstab",
      "assessmentArea": "fundamentals",
      "source": "12-boot-recovery/README.md",
      "prompt": "A disk in fstab may sometimes be missing. Which option lets the server boot anyway?",
      "options": [
        "`ro`",
        "`defaults`",
        "`_netdev`",
        "`nofail`"
      ],
      "correct": 3,
      "explanation": "Without it, systemd waits about 90 seconds and then enters emergency mode."
    }
  ]
});

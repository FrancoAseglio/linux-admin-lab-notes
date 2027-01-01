window.Quiz.questionData.push({
  "id": "partitions-filesystems",
  "title": "Partitions and filesystems",
  "short": "Partitions & filesystems",
  "description": "Lab 7: GPT partitions, XFS, ext4 and VFAT, fstab, repairs and busy mount points.",
  "questions": [
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Order of work",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "In which order do you make a new disk usable?",
      "options": [
        "Add to fstab, mount, partition, format",
        "Format, partition, mount, add to fstab",
        "Mount, format, partition, add to fstab",
        "Partition, format, mount, add to fstab"
      ],
      "correct": 3,
      "explanation": "Each layer needs the one below it."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Filesystems",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "Format `/dev/vdb1` as XFS with the label `data`.",
      "acceptedAnswers": [
        "sudo mkfs.xfs -L data /dev/vdb1",
        "mkfs.xfs -L data /dev/vdb1",
        "sudo mkfs -t xfs -L data /dev/vdb1",
        "mkfs -t xfs -L data /dev/vdb1"
      ],
      "canonicalAnswer": "sudo mkfs.xfs -L data /dev/vdb1",
      "explanation": "For VFAT the label option is `-n`."
    },
    {
      "type": "artifact",
      "difficulty": "Intermediate",
      "category": "fstab",
      "assessmentArea": "artifact-application",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "Write two lines for `/etc/fstab`: the ext4 filesystem with the label `logs` on `/logs`, with the default options; and the VFAT filesystem with the label `USB` on `/mnt/usb`, read-only.",
      "placeholder": "LABEL=...",
      "checks": [
        {
          "label": "Finds logs by label",
          "pattern": "^LABEL=\"?logs\"?\\s+/logs\\s"
        },
        {
          "label": "Type and options of logs",
          "pattern": "^LABEL=\"?logs\"?\\s+/logs/?\\s+ext4\\s+defaults\\b"
        },
        {
          "label": "Finds USB by label",
          "pattern": "^LABEL=\"?USB\"?\\s+/mnt/usb\\s"
        },
        {
          "label": "USB is VFAT and read-only",
          "pattern": "^LABEL=\"?USB\"?\\s+/mnt/usb/?\\s+vfat\\s+(\\S+,)?ro(,\\S+)?(\\s|$)"
        }
      ],
      "canonicalAnswer": "LABEL=logs /logs ext4 defaults 0 0\nLABEL=USB /mnt/usb vfat ro 0 0",
      "explanation": "The fields are what, where, type, options, dump and check order. The mount points must exist."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "fstab",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "Why is a UUID safer than `/dev/vdb1` in `/etc/fstab`?",
      "options": [
        "The disk's name can change, the UUID does not",
        "It mounts faster",
        "The UUID is encrypted",
        "systemd does not accept device names"
      ],
      "correct": 0,
      "explanation": "If a disk is added, `vdb` may become `vdc`. Find the UUID with `blkid` or `lsblk -f`."
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Filesystems",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "Match each filesystem with its description:",
      "pairs": [
        {
          "left": "XFS",
          "right": "AlmaLinux's default; can grow, never shrink"
        },
        {
          "left": "ext4",
          "right": "Can grow, and shrink while unmounted"
        },
        {
          "left": "VFAT",
          "right": "No Linux owners; used for USB sticks"
        }
      ],
      "explanation": "Because XFS cannot shrink, start small and grow when you need to."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "fstab",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "You edited `/etc/fstab`. Mount everything in it that is not mounted yet.",
      "acceptedAnswers": [
        "sudo mount -a",
        "mount -a",
        "sudo mount --all",
        "mount --all"
      ],
      "canonicalAnswer": "sudo mount -a",
      "explanation": "If this works without errors, your lines will probably work at boot. Run `findmnt --verify` too."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Busy mounts",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "`umount /data` says `target is busy`. Use `fuser` to list the processes that use this filesystem.",
      "acceptedAnswers": [
        "sudo fuser -vm /data",
        "fuser -vm /data",
        "sudo fuser -mv /data",
        "fuser -mv /data",
        "sudo fuser -v -m /data",
        "fuser -v -m /data",
        "sudo fuser -m -v /data",
        "fuser -m -v /data",
        "sudo fuser -m /data",
        "fuser -m /data"
      ],
      "canonicalAnswer": "sudo fuser -vm /data",
      "explanation": "Often it is your own shell, standing in the folder: `cd ~`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Order of work",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "You want to delete a partition that is mounted and listed in fstab. What is the right order?",
      "options": [
        "Format it, then delete it",
        "Delete the partition, then reboot",
        "Unmount it, remove the fstab line, delete the partition",
        "Remove the fstab line, delete the partition, unmount it"
      ],
      "correct": 2,
      "explanation": "If the line stays in fstab, the next boot looks for a partition that is gone."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Repair",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "You may run `xfs_repair` on a filesystem while it is mounted.",
      "correct": false,
      "explanation": "Unmount it first. `xfs_repair -n` only checks. For ext4 the tool is `e2fsck`."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "parted",
      "assessmentArea": "artifact-application",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "What does this command create?",
      "code": "sudo parted -s /dev/vdb mkpart logs 1GiB 2GiB",
      "options": [
        "A partition of 2 GiB, called `logs`",
        "A 3 GiB partition with an ext4 filesystem",
        "A partition of about 1 GiB, called `logs`",
        "Two partitions of 1 GiB"
      ],
      "correct": 2,
      "explanation": "The numbers are the start and the end, not the size. It creates no filesystem either."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Labels",
      "assessmentArea": "fundamentals",
      "source": "07-partitions-filesystems/README.md",
      "prompt": "You change the label of an ext4 filesystem that fstab mounts by label. What else must you do?",
      "options": [
        "Format it again",
        "Nothing: fstab follows the change",
        "Change the label in `/etc/fstab` too",
        "Delete the mount point"
      ],
      "correct": 2,
      "explanation": "The old label no longer exists, so the next boot would fail to find it."
    }
  ]
});

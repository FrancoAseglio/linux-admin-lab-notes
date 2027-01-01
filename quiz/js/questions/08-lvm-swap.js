window.Quiz.questionData.push({
  "id": "lvm-swap",
  "title": "LVM and swap",
  "short": "LVM & swap",
  "description": "Lab 8: physical volumes, volume groups, logical volumes, growing them and adding swap.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "LVM layers",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "Match each LVM layer with its role:",
      "pairs": [
        {
          "left": "Physical volume (PV)",
          "right": "A disk or partition given to LVM"
        },
        {
          "left": "Volume group (VG)",
          "right": "One pool made of all of them"
        },
        {
          "left": "Logical volume (LV)",
          "right": "A slice of the pool that you format"
        },
        {
          "left": "Extent (PE)",
          "right": "The small block LVM counts in"
        }
      ],
      "explanation": "You build from the bottom up, and take apart from the top down."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Growing",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "Make `/dev/vg_data/lv_web` 300 MB **bigger**, together with its filesystem.",
      "acceptedAnswers": [
        "sudo lvextend -r -L +300M /dev/vg_data/lv_web",
        "lvextend -r -L +300M /dev/vg_data/lv_web",
        "sudo lvextend -L +300M -r /dev/vg_data/lv_web",
        "lvextend -L +300M -r /dev/vg_data/lv_web",
        "sudo lvextend -rL +300M /dev/vg_data/lv_web",
        "lvextend -rL +300M /dev/vg_data/lv_web",
        "sudo lvextend -r -L +300M vg_data/lv_web",
        "lvextend -r -L +300M vg_data/lv_web",
        "sudo lvresize -r -L +300M /dev/vg_data/lv_web",
        "lvresize -r -L +300M /dev/vg_data/lv_web"
      ],
      "canonicalAnswer": "sudo lvextend -r -L +300M /dev/vg_data/lv_web",
      "explanation": "Without `+` you ask for 300 MB in total. Without `-r` only the volume grows."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Growing",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "You grew a volume, but `df` shows the old size. What was forgotten?",
      "options": [
        "`mount -a`, so the volume is not mounted",
        "A reboot",
        "`-r`, so the filesystem did not grow",
        "`vgextend`, so the group is full"
      ],
      "correct": 2,
      "explanation": "For ext4, repair it with `resize2fs` and the device. For XFS, use `xfs_growfs` and the mount point."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Extents",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "Create the volume group `vg_exam` on `/dev/vdc1` with 16 MiB extents.",
      "acceptedAnswers": [
        "sudo vgcreate -s 16M vg_exam /dev/vdc1",
        "vgcreate -s 16M vg_exam /dev/vdc1"
      ],
      "canonicalAnswer": "sudo vgcreate -s 16M vg_exam /dev/vdc1",
      "explanation": "Set the extent size when you create the group. The default is 4 MiB."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Extents",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "Create the logical volume `lv_exam` with 40 extents in the group `vg_exam`.",
      "acceptedAnswers": [
        "sudo lvcreate -n lv_exam -l 40 vg_exam",
        "lvcreate -n lv_exam -l 40 vg_exam",
        "sudo lvcreate -l 40 -n lv_exam vg_exam",
        "lvcreate -l 40 -n lv_exam vg_exam"
      ],
      "canonicalAnswer": "sudo lvcreate -n lv_exam -l 40 vg_exam",
      "explanation": "Small `-l` counts extents and capital `-L` is a size."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Extents",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "The extent size is 8 MiB. How big is a volume of 50 extents?",
      "options": [
        "400 MiB",
        "200 MiB",
        "50 MiB",
        "800 MiB"
      ],
      "correct": 0,
      "explanation": "50 × 8 MiB = 400 MiB."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Groups",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "`vg_data` is full. Add `/dev/vdc1` to it.",
      "acceptedAnswers": [
        "sudo vgextend vg_data /dev/vdc1",
        "vgextend vg_data /dev/vdc1"
      ],
      "canonicalAnswer": "sudo vgextend vg_data /dev/vdc1",
      "explanation": "First the group, then the partition."
    },
    {
      "type": "command",
      "difficulty": "Advanced",
      "category": "Growing",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "Give `/dev/vg_data/lv_web` all the space left in its group, together with its filesystem.",
      "acceptedAnswers": [
        "sudo lvextend -r -l +100%FREE /dev/vg_data/lv_web",
        "lvextend -r -l +100%FREE /dev/vg_data/lv_web",
        "sudo lvextend -l +100%FREE -r /dev/vg_data/lv_web",
        "lvextend -l +100%FREE -r /dev/vg_data/lv_web",
        "sudo lvextend -r -l +100%FREE vg_data/lv_web",
        "lvextend -r -l +100%FREE vg_data/lv_web",
        "sudo lvresize -r -l +100%FREE /dev/vg_data/lv_web",
        "lvresize -r -l +100%FREE /dev/vg_data/lv_web"
      ],
      "canonicalAnswer": "sudo lvextend -r -l +100%FREE /dev/vg_data/lv_web",
      "explanation": "Percentages work with the small `-l`."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Swap",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "Prepare `/dev/vdb3` as swap.",
      "acceptedAnswers": [
        "sudo mkswap /dev/vdb3",
        "mkswap /dev/vdb3"
      ],
      "canonicalAnswer": "sudo mkswap /dev/vdb3",
      "explanation": "Then add it to fstab and switch it on with `swapon -a`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Swap",
      "assessmentArea": "artifact-application",
      "source": "08-lvm-swap/README.md",
      "prompt": "Which fstab line is right for swap?",
      "options": [
        "`swap /dev/vg_small/lv_swap defaults 0 0`",
        "`/dev/vg_small/lv_swap /swap xfs defaults 0 0`",
        "`/dev/vg_small/lv_swap / swap none 0 0`",
        "`/dev/vg_small/lv_swap none swap defaults 0 0`"
      ],
      "correct": 3,
      "explanation": "Swap does not appear in a folder, so the second field is `none`."
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Growing",
      "assessmentArea": "fundamentals",
      "source": "08-lvm-swap/README.md",
      "prompt": "To grow a logical volume with XFS you must unmount it first.",
      "correct": false,
      "explanation": "XFS and ext4 both grow while they are in use. That is the reason to use LVM."
    }
  ]
});

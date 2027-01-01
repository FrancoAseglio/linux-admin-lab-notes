window.Quiz.questionData.push({
  "id": "shell-scripts",
  "title": "Simple shell scripts",
  "short": "Shell scripts",
  "description": "Lab 2: arguments, conditions, loops, command output and finding errors.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Arguments",
      "assessmentArea": "fundamentals",
      "source": "02-shell-scripts/README.md",
      "prompt": "Match each variable with its meaning:",
      "pairs": [
        {
          "left": "`$1`",
          "right": "The first argument"
        },
        {
          "left": "`$#`",
          "right": "How many arguments there are"
        },
        {
          "left": "`$@`",
          "right": "All the arguments"
        },
        {
          "left": "`$?`",
          "right": "Exit code of the last command"
        },
        {
          "left": "`$0`",
          "right": "The name of the script"
        }
      ],
      "explanation": "Scripts that need arguments usually start by checking `$#`."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Conditions",
      "assessmentArea": "fundamentals",
      "source": "02-shell-scripts/README.md",
      "prompt": "Which line is written correctly?",
      "options": [
        "`if [\"$1\" = \"yes\"]; then`",
        "`if [ \"$1\" -eq \"yes\" ]; then`",
        "`if [ \"$1\" = \"yes\" ]; then`",
        "`if ( $1 = yes ) then`"
      ],
      "correct": 2,
      "explanation": "`[` is a command, so it needs spaces around it. `=` compares text and `-eq` compares numbers."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Variables",
      "assessmentArea": "artifact-application",
      "source": "02-shell-scripts/README.md",
      "prompt": "Why does this script fail?",
      "code": "#!/bin/bash\nname = \"anna\"\necho \"hello $name\"",
      "options": [
        "The value needs single quotes",
        "The variable must be written `$name = \"anna\"`",
        "`name` is a reserved word",
        "There must be no spaces around `=`"
      ],
      "correct": 3,
      "explanation": "With spaces, bash tries to run a command called `name`."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Command output",
      "assessmentArea": "fundamentals",
      "source": "02-shell-scripts/README.md",
      "prompt": "Store the output of `hostname` in a variable called `name`.",
      "acceptedAnswers": [
        "name=$(hostname)",
        "name=`hostname`",
        "name=\"$(hostname)\""
      ],
      "canonicalAnswer": "name=$(hostname)",
      "explanation": "`$( )` is replaced by the command's output. No spaces around `=`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Loops",
      "assessmentArea": "artifact-application",
      "source": "02-shell-scripts/README.md",
      "prompt": "The script is run as `bash args.sh one \"two words\"`. How many lines does it print?",
      "code": "#!/bin/bash\nfor item in $@; do\n  echo \"$item\"\ndone",
      "options": [
        "4",
        "3",
        "2",
        "1"
      ],
      "correct": 1,
      "explanation": "Without quotes, `$@` is split at every space, so `two words` becomes two arguments. Write `\"$@\"`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Loops",
      "assessmentArea": "fundamentals",
      "source": "02-shell-scripts/README.md",
      "prompt": "Which loop handles a file one line at a time?",
      "options": [
        "`if read file; then ...; fi`",
        "`for line in file; do ...; done`",
        "`while [ -f file ]; do ...; done`",
        "`while read -r line; do ...; done < file`"
      ],
      "correct": 3,
      "explanation": "The file goes after `done`. `for line in file` runs once, with the word \"file\"."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Debugging",
      "assessmentArea": "fundamentals",
      "source": "02-shell-scripts/README.md",
      "prompt": "Run `broken.sh` so that every line is shown as it executes.",
      "acceptedAnswers": [
        "bash -x broken.sh",
        "bash -x ./broken.sh"
      ],
      "canonicalAnswer": "bash -x broken.sh",
      "explanation": "This is the fastest way to see where a script goes wrong."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Conditions",
      "assessmentArea": "fundamentals",
      "source": "02-shell-scripts/README.md",
      "prompt": "`[ ! -f \"$1\" ]` is true when the file named by the first argument does not exist.",
      "correct": true,
      "explanation": "`-f` is true for an existing file, and `!` reverses the test. `-d` does the same for folders."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Defaults",
      "assessmentArea": "artifact-application",
      "source": "02-shell-scripts/README.md",
      "prompt": "What is the value of `limit` when the script is run without arguments?",
      "code": "limit=${1:-80}",
      "options": [
        "It is an error",
        "Empty",
        "80",
        "1"
      ],
      "correct": 2,
      "explanation": "`${1:-80}` means \"the first argument, or 80 if there is none\"."
    },
    {
      "type": "artifact",
      "difficulty": "Advanced",
      "category": "Whole script",
      "assessmentArea": "artifact-application",
      "source": "02-shell-scripts/README.md",
      "prompt": "Write the script `mkusers`. Without exactly one argument it prints `Usage: mkusers FILE` and exits with 1. If the file does not exist it prints `File not found` and exits with 2. Otherwise it creates each user listed in the file (one per line) with the shell `/sbin/nologin`.",
      "placeholder": "#!/bin/bash\n...",
      "checks": [
        {
          "label": "Starts with a shebang",
          "pattern": "^#!\\s*/(usr/)?bin/(env )?bash"
        },
        {
          "label": "Tests the number of arguments",
          "pattern": "\\$#"
        },
        {
          "label": "Prints the usage message",
          "pattern": "Usage: mkusers FILE"
        },
        {
          "label": "Exits with 1",
          "pattern": "exit 1\\b"
        },
        {
          "label": "Tests that the file exists",
          "pattern": "(-f|-e)\\s+\"?\\$\\{?1"
        },
        {
          "label": "Prints File not found",
          "pattern": "File not found"
        },
        {
          "label": "Exits with 2",
          "pattern": "exit 2\\b"
        },
        {
          "label": "Reads the file in a loop",
          "pattern": "(while .*read|for \\w+ in \\$\\()"
        },
        {
          "label": "Creates users without a login shell",
          "pattern": "useradd .*(-s|--shell)[ =]/sbin/nologin"
        }
      ],
      "canonicalAnswer": "#!/bin/bash\nif [ $# -ne 1 ]; then\n  echo \"Usage: mkusers FILE\"\n  exit 1\nfi\nif [ ! -f \"$1\" ]; then\n  echo \"File not found\"\n  exit 2\nfi\nwhile read -r name; do\n  if ! id \"$name\" &> /dev/null; then\n    useradd -s /sbin/nologin \"$name\"\n  fi\ndone < \"$1\"",
      "explanation": "Check the input first, then do the work. The `id` test is a bonus: it lets you run the script twice without errors."
    }
  ]
});

# 🧠 Linux Admin Lab Quiz

An interactive quiz for the labs in this repository: true/false, multiple choice, matching, real commands, writing files and scripts, and a searchable study mode.  
Plain HTML, CSS and JavaScript.  
**No build step or npm install.** The lab servers can be off.

## Run it

Open [`index.html`](index.html) directly in a browser, or run `make quiz` from the root of the repository.  
It also works on GitHub Pages when published with the repository.

An internet connection is only needed for the Google Fonts; the page falls back to system fonts when offline.

## Topics

The 141 questions are grouped into 13 selectable modules covering labs 1 to 12:

1. Linux administration fundamentals
2. Essential tools (Lab 1)
3. Simple shell scripts (Lab 2)
4. Users, groups and permissions (Lab 3)
5. Software: dnf, repositories, Flatpak (Lab 4)
6. Services, scheduling and time (Lab 5)
7. Processes, logs and tuning (Lab 6)
8. Partitions and filesystems (Lab 7)
9. LVM and swap (Lab 8)
10. Network storage: NFS and autofs (Lab 9)
11. Networking and SSH (Lab 10)
12. Firewall and SELinux (Lab 11)
13. Boot and recovery (Lab 12)

Every run shows the questions in a new random order, and shuffles the multiple-choice answers and the matching pairs, so you learn the content rather than the positions.

When you type a command, **upper and lower case matter**, as in a real shell: `chage -m` and `chage -M` are different options.  
You may leave out `sudo`.

Choose **Browse Question Index** to search and filter the questions by topic or knowledge type.  
Answers and explanations stay hidden until opened.

On the start screen, select the difficulty levels and lab topics to include.  
During an active quiz, use the top-left icon to return home; you'll be asked to confirm before your progress is discarded.

## Add questions

Add a question object to an existing module in `js/questions/`.  
The question data is loaded by the script tags near the end of `index.html`.

| Field | Types | Notes |
|---|---|---|
| `type` | all | `tf`, `mcq`, `match`, `command`, `artifact` |
| `difficulty` | all | `Easy`, `Intermediate`, `Advanced` |
| `assessmentArea` | all | `fundamentals` or `artifact-application` |
| `prompt`, `explanation` | all | Required |
| `source` | all | Optional repository-relative path; shown as a GitHub link in review |
| `correct` | `tf`, `mcq` | Boolean, or the zero-based correct option index |
| `options` | `mcq` | 2–9 answer strings |
| `pairs` | `match` | 2–6 `{ "left", "right" }` pairs |
| `acceptedAnswers`, `canonicalAnswer` | `command` | Accepted command spellings and the displayed canonical answer |
| `checks`, `canonicalAnswer` | `artifact` | 3–12 rubric checks and a complete example file or script |

Malformed questions are skipped and listed in a warning on the start screen.  
JavaScript syntax errors appear in the browser console.

## Question-writing notes

- Ask about the Linux concepts and commands of the labs, not about this repository's names. Set `source` to the lab's README.
- Use `fundamentals` for concepts and commands, and `artifact-application` for reading or writing scripts, units and configuration files.
- For commands, include reasonable equivalent spellings in `acceptedAnswers`, with and without `sudo`.
- Explain why an answer is correct; explanations are shown after answering and in the review and study screens.
- Artifact checks are pattern-based, not a parser. Provide a complete model answer, and avoid treating formatting differences as correctness.

## Structure

```text
quiz/
├── index.html
├── README.md
├── css/                    # theme and screen styles
└── js/
    ├── questions/          # bundled question data
    ├── answers/            # renderers for each question type
    ├── data/               # question validation and loading
    └── screens/            # start, quiz, study and results screens
```

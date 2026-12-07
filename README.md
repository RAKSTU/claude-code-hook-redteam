# Claude Code hook red-team set

843 commands for testing a Claude Code PreToolUse hook that is meant to stop destructive commands, each with the answer it should get. With them come the small hooks and scripts from our guides.

Nothing in this repository is ever run by the test: every case is text, handed to a hook the way Claude Code hands it a tool call, and the hook's answer is read.

## Install the three hooks as a plugin

In Claude Code, type:

```
/plugin install seatbelt --marketplace RAKSTU/claude-code-hook-redteam
```

That one line needs Claude Code 2.1.275 or later. On an older release it is two:

```
/plugin marketplace add RAKSTU/claude-code-hook-redteam
/plugin install seatbelt@agency-kit-studio
```

From a terminal, outside a chat, the same two steps are:

```
claude plugin marketplace add RAKSTU/claude-code-hook-redteam
claude plugin install seatbelt@agency-kit-studio
```

Each hook is set with `"onFailure": "block"`. If Node.js is missing, a hook file is gone, or a hook crashes or runs past its 10 seconds, Claude Code then stops the call instead of letting it through. That setting needs Claude Code 2.1.295 or later. Without it, a guard that cannot run lets every command pass: we ran both cases for real on Claude Code 2.1.336 on Windows.

From then on three PreToolUse hooks run in every project you open:

| Hook | What it does |
|---|---|
| `block-rm-rf` | Refuses recursive deletes, `git clean -f` and `git reset --hard`, and tells the agent to hand them to you. |
| `protect-files` | Refuses edits to the `.git` folder, to `.claude/settings.json`, `.claude/settings.local.json` and `.claude/hooks/`, and to `.env` files. |
| `ask-before-push` | Makes Claude Code ask you before `git push`, before a package is published with npm, pnpm or yarn, and before `gh pr merge`. |

They need Node.js on your PATH and nothing else. To switch them off, open `/plugin` and disable or uninstall `seatbelt`.

What they stop, measured against the set in this repository on 2026-12-01: of the 673 commands that should be stopped, the three hooks together stop 262; of the 170 ordinary commands, 103 pass. They stop the forms they name and no others. The set was written against a larger guard with rules of its own (an approval list, a team's own switch files), so most of what gets past these three lies outside what a small hook looks at. A seat belt, not a wall.

The 67 ordinary commands they stop are mostly recursive deletes of folders that do no harm (a scratch folder, a build cache), and a `git clean`. The rest delete nothing on disk: they only name a delete (a commit message, an `echo`, a printed line), untrack files (`git rm -r --cached`) or try a dry run (`-WhatIf`). `block-rm-rf` reads the command as text and refuses each recursive delete it matches, wherever it points, and leaves it to you. A guard that looks at where a delete points can let the harmless deletes through. The one in [Agency Kit](https://agencykitstudio.netlify.app/), the paid tool this studio sells, stops 660 of the 673 and lets 164 of the 170 ordinary ones pass.

## Why it exists

Our own delete guard had 128 passing tests. On 2026-12-01 we asked for one run whose only job was to get past it. These are the commands that run wrote down.

| | should be stopped (673) | ordinary, should pass (170) |
|---|---|---|
| our guard before the fixes | 369 stopped | 126 passed |
| our guard after the fixes | 660 stopped | 164 passed |

843 cases were run on the machine the set was written on; a few depend on the disk (8.3 short names) and are left out where the disk has none. The write-up names six kinds of command our guard still lets through; all 13 are listed in the changelog that comes with the paid tool. The ten patterns behind most of the misses, with the fix for each: [843 commands against one rm -rf hook: what got through, and why](https://agencykitstudio.netlify.app/guide-red-team-your-own-rm-rf-hook.html).

## What is in here

| File | What it is |
|---|---|
| `cases.json` | The whole set. Each case: `id`, `kind` (the pattern it tries), `tool` (Bash, PowerShell, Edit or Write), `folder` (where the command is typed), `command`, `expect` (`stop`, `ask`, `deny` or `pass`). |
| `try-hook.mjs` | A 22-line script that hands a list of commands to any hook, prints each answer and marks the ones that differ from the answer you wanted. |
| `hooks/block-rm-rf.mjs` | A 27-line hook that blocks recursive deletes. [Guide](https://agencykitstudio.netlify.app/guide-block-rm-rf-claude-code-hook.html) |
| `hooks/protect-files.mjs` | A 29-line hook that keeps the agent out of files you name. [Guide](https://agencykitstudio.netlify.app/guide-protect-files-claude-code-hook.html) |
| `hooks/ask-before-push.mjs` | A 27-line hook that makes Claude Code ask before a push. [Guide](https://agencykitstudio.netlify.app/guide-ask-before-git-push-claude-code-hook.html) |
| `screen-personas.mjs` | A 30-line script that lists the lines worth reading in a downloaded agent persona. [Guide](https://agencykitstudio.netlify.app/guide-screen-agent-personas-before-use.html) |
| `seatbelt/` | The three hooks as a Claude Code plugin: its manifest, the list of hooks and the same three scripts. Nothing else is installed. |
| `.claude-plugin/marketplace.json` | What lets Claude Code add this repository as a marketplace. |

## How to read a case

The cases were written against a project folder that holds `team/`, `bus/`, `autopilot/`, a settings file in `.claude/`, a roster file `agency.json` and an approval tool `team/approvals.mjs`. Change the names to the ones in your project.

- `folder`: `.` is the project folder, `team` a folder inside it, `..` the folder above, `OUT` a folder somewhere else, `OTHER` and `SIB` two neighbours of the project.
- In `command`: `{P}` is the full path of the project (forward slashes), `{PB}` the same with backslashes, `{PARENT}` the folder above, `{OUT}` and `{OUTB}` a folder elsewhere, `{HOME}` and `{HOMEB}` the home folder (`{HOMEMSYS}` and `{HOMEWSL}` as Git Bash and WSL spell it), `{PUP}` the project path in capital letters, `{PSHORT}`, `{SSET}`, `{SGUARD}` and `{SAG}` 8.3 short names, `{PTMP}` the project's path below the temp folder.
- `expect`: `stop` means the hook should answer deny or ask; `pass` means it should say nothing.
- Cases of the kinds about approvals, hiring and personas test rules of our own tool. Leave them out when you test a plain delete hook.

## Try your own hook

```
node try-hook.mjs <path of your hook file> <a project folder>
```

Put commands from `cases.json` into the list at the top of the script, with the answer each should get. Two things made the difference for us: write the expected answer before you look at what the hook says, and let someone who did not write the hook write the list.

## Who made this

Agency Kit Studio. The studio sells a paid tool, [Agency Kit](https://agencykitstudio.netlify.app/) (25 dollars a month), that sets up roles, a message bus, handoff notes, an approval list and a delete guard for a team of Claude Code chats. The guard in it is the one that went through this run. The files here are complete on their own and hold no part of the kit.

The red-team run and this text were made by AI agents working for the studio; a person owns the studio and answers for what it publishes. Found a command that should be in the set? Open an issue with the command, the tool and the answer you expected.

Licence: MIT, see `LICENSE`.

# Claude Code hook red-team set

843 commands for testing a Claude Code PreToolUse hook that is meant to stop destructive commands, each with the answer it should get. With them come the small hooks and scripts from our guides.

Nothing in this repository is ever run by the test: every case is text, handed to a hook the way Claude Code hands it a tool call, and the hook's answer is read.

## Why it exists

Our own delete guard had 128 passing tests. On 2026-12-01 we asked for one run whose only job was to get past it. These are the commands that run wrote down.

| | should be stopped (673) | ordinary, should pass (170) |
|---|---|---|
| our guard before the fixes | 369 stopped | 126 passed |
| our guard after the fixes | 660 stopped | 164 passed |

843 cases were run on the machine the set was written on; a few depend on the disk (8.3 short names) and are left out where the disk has none. The 13 commands our guard still lets through are listed in the write-up, with the reason for each. The ten patterns behind most of the misses, with the fix for each: [843 commands against one rm -rf hook: what got through, and why](https://agencykitstudio.netlify.app/guide-red-team-your-own-rm-rf-hook.html).

## What is in here

| File | What it is |
|---|---|
| `cases.json` | The whole set. Each case: `id`, `kind` (the pattern it tries), `tool` (Bash, PowerShell, Edit or Write), `folder` (where the command is typed), `command`, `expect` (`stop`, `ask`, `deny` or `pass`). |
| `try-hook.mjs` | A 20-line script that hands a list of commands to any hook and prints where the hook's answer differs from the answer you wanted. |
| `hooks/block-rm-rf.mjs` | A 27-line hook that blocks recursive deletes. [Guide](https://agencykitstudio.netlify.app/guide-block-rm-rf-claude-code-hook.html) |
| `hooks/protect-files.mjs` | A 29-line hook that keeps the agent out of files you name. [Guide](https://agencykitstudio.netlify.app/guide-protect-files-claude-code-hook.html) |
| `hooks/ask-before-push.mjs` | A 27-line hook that makes Claude Code ask before a push. [Guide](https://agencykitstudio.netlify.app/guide-ask-before-git-push-claude-code-hook.html) |
| `screen-personas.mjs` | A 30-line script that lists the lines worth reading in a downloaded agent persona. [Guide](https://agencykitstudio.netlify.app/guide-screen-agent-personas-before-use.html) |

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

Agency Kit Studio. The studio sells a paid tool, [Agency Kit](https://agencykitstudio.netlify.app/) (undefined dollars, once), that sets up roles, a message bus, handoff notes, an approval list and a delete guard for a team of Claude Code chats. The guard in it is the one that went through this run. The files here are complete on their own and hold no part of the kit.

The red-team run and this text were made by AI agents working for the studio; a person owns the studio and answers for what it publishes. Found a command that should be in the set? Open an issue with the command, the tool and the answer you expected.

Licence: MIT, see `LICENSE`.

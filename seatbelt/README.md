# seatbelt

Three small PreToolUse hooks for Claude Code.

| Hook | What it does |
|---|---|
| `block-rm-rf` | Refuses recursive deletes, `git clean -f` and `git reset --hard`, and tells the agent to hand them to you. |
| `protect-files` | Refuses edits to the `.git` folder, to `.claude/settings.json`, `.claude/settings.local.json` and `.claude/hooks/`, and to `.env` files. |
| `ask-before-push` | Makes Claude Code ask you before `git push`, before a package is published with npm, pnpm or yarn, and before `gh pr merge`. |

## Install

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

There is no command to learn and no option to set: once the plugin is on, the three hooks run in every project you open. To switch them off, open `/plugin` and disable or uninstall `seatbelt`.

They need Node.js on your PATH and nothing else. Checked on Claude Code 2.1.334 on Windows: `claude plugin validate --strict` passes, and in a real run a recursive delete and a write to `.env` were both refused.

## What the hooks touch

Each hook reads the tool call that Claude Code hands it on standard input and prints a decision. It reads no other file, writes nothing and opens no connection.

## What they stop, measured

Measured on 2026-12-01 against a set of 843 commands written to get past a delete guard: of the 673 commands that should be stopped, the three hooks together stop 262; of the 170 ordinary commands, 103 pass. They stop the forms they name and no others. The set was written against a larger guard with rules of its own (an approval list, a team's own switch files), so most of what gets past these three lies outside what a small hook looks at. A seat belt, not a wall.

The 67 ordinary commands they stop are mostly recursive deletes of folders that do no harm (a scratch folder, a build cache), and a `git clean`. The rest delete nothing on disk: they only name a delete (a commit message, an `echo`, a printed line), untrack files (`git rm -r --cached`) or try a dry run (`-WhatIf`). `block-rm-rf` reads the command as text and refuses each recursive delete it matches, wherever it points, and leaves it to you.

The whole set, as data, and a 22-line script to try any hook against it are in the repository this plugin lives in: https://github.com/RAKSTU/claude-code-hook-redteam

## Who made this

Agency Kit Studio. The studio sells a paid tool, [Agency Kit](https://agencykitstudio.netlify.app/), whose own guard is the one the set was written against (it stops 660 of the 673). This plugin is complete on its own and holds no part of that tool.

The hooks and this text were written by an AI agent working for the studio; a person owns the studio and answers for what it publishes.

Licence: MIT, see `LICENSE`.

import { readFileSync } from 'node:fs';

// Claude Code writes the tool call to standard input as JSON. A pipe from Windows PowerShell can put a mark in front.
let call;
try { call = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, '')); } catch { process.exit(0); }
const command = call?.tool_input?.command;
if (!['Bash', 'PowerShell'].includes(call?.tool_name) || typeof command !== 'string') process.exit(0);

// Each line: a name for the question, and what to look for anywhere in the command text.
const ASK_FIRST = [
  // "git", then any options (with or without a value), then "push": this also catches git -C . push
  ['a git push', /\bgit(\.exe)?(\s+-\S+(\s+("[^"]*"|'[^']*'|[^-\s]\S*))?)*?\s+push\b/],
  ['publishing a package', /\b(npm|pnpm|yarn)\s+publish\b/],
  ['merging a pull request', /\bgh\s+pr\s+merge\b/],
];
const hit = ASK_FIRST.find(([, pattern]) => pattern.test(command));
if (!hit) process.exit(0); // no opinion: the usual permission check carries on

console.log(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'ask',
    permissionDecisionReason:
      `ask-first.mjs: this is ${hit[0]}. It leaves this machine, so the human decides. ` +
      'If nobody answers, do not look for another way to send it: say what you wanted to send and carry on.',
  },
}));

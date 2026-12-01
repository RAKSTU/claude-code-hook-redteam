import { readFileSync } from 'node:fs';

// Claude Code writes the tool call to standard input as JSON. A pipe from Windows PowerShell can put a mark in front.
let call;
try { call = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, '')); } catch { process.exit(0); }
if (!call || !['Bash', 'PowerShell'].includes(call.tool_name)) process.exit(0);

const command = String(call.tool_input?.command ?? '');
const RULES = [
  ['rm with a recursive flag', /\brm\s+(?:-\S+\s+)*(?:-[fivd]*r[fivd]*|--recursive)(?:\s|$)/i],
  ['a delete with -r or -Recurse', /\b(?:remove-item|ri|rm|rd|rmdir|del|erase)\b[^|;&\n]*\s-r(?:ec\w*)?(?![\w-])/i],
  ['rd /s or del /s', /\b(?:rd|rmdir|del|erase)\b[^|;&\n]*\s\/s(?:\s|$)/i],
  ['git clean -f', /\bgit\b[^|;&\n]*\sclean\s[^|;&\n]*-[a-z]*f/i],
  ['git reset --hard', /\bgit\b[^|;&\n]*\sreset\s[^|;&\n]*--hard\b/i],
];
const hit = RULES.find(([, pattern]) => pattern.test(command));
if (!hit) process.exit(0); // no opinion: the usual permission check carries on

console.log(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason:
      `Blocked by no-delete.mjs: ${hit[0]}. Recursive deletes are the human's job in this project. ` +
      'Ask them to run it, or move the files into a folder named trash instead.',
  },
}));

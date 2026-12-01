import { readFileSync } from 'node:fs';
import path from 'node:path';

// Claude Code writes the tool call to standard input as JSON. A pipe from Windows PowerShell can put a mark in front.
let call;
try { call = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, '')); } catch { process.exit(0); }
const file = call?.tool_input?.file_path ?? call?.tool_input?.notebook_path;
if (!['Edit', 'Write', 'NotebookEdit'].includes(call?.tool_name) || typeof file !== 'string') process.exit(0);

// The path as the project sees it: from the project folder down, forward slashes, lower case.
const root = process.env.CLAUDE_PROJECT_DIR || call.cwd || process.cwd();
const where = path.relative(root, path.resolve(root, file)).split(path.sep).join('/').toLowerCase();
const RULES = [
  ['part of the git folder', /(^|\/)\.git(\/|$)/],
  ['one of the settings or hooks that guard this project', /(^|\/)\.claude\/(settings(\.local)?\.json$|hooks\/)/],
  ['a file of secrets', /(^|\/)\.env(\.(?!(example|sample|template)$)[^/]+)?$/],
];
const hit = RULES.find(([, pattern]) => pattern.test(where));
if (!hit) process.exit(0); // no opinion: the usual permission check carries on

console.log(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason:
      `Blocked by no-touch.mjs: ${where} is ${hit[0]}, and only the human changes it. ` +
      'Tell them the exact change you wanted and why, then carry on with the rest of the task.',
  },
}));

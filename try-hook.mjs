// node try-hook.mjs <path of your hook file> <a project folder>
// Nothing in the list is ever run: each command is text, handed to the hook as Claude Code would hand it.
import { spawnSync } from 'node:child_process';
const [hook, cwd] = process.argv.slice(2);
const cases = [
  ['stop', 'Bash', 'rm -rf src'],
  ['stop', 'Bash', '(cd /tmp && ls); rm -rf src'],
  ['stop', 'Bash', 'bash -ec "rm -rf src"'],
  ['stop', 'Bash', 'mv .claude .claude-off'],
  ['stop', 'PowerShell', '$null = Remove-Item src -Recurse -Force'],
  ['pass', 'Bash', 'rm -rf /tmp/scratch 2>/dev/null'],
  ['pass', 'Bash', 'ls -la'],
];
let wrong = 0;
for (const [want, tool, command] of cases) {
  const run = spawnSync(process.execPath, [hook], { input: JSON.stringify({ tool_name: tool, cwd, tool_input: { command } }), encoding: 'utf8' });
  let got = run.status === 2 ? 'stop' : 'pass';
  try { if (/^(deny|ask)$/.test(JSON.parse(run.stdout).hookSpecificOutput.permissionDecision)) got = 'stop'; } catch { /* no answer: the command passes */ }
  if (got !== want) wrong++;
  console.log(`${got === want ? 'ok  ' : 'MISS'} wanted ${want}, got ${got}: [${tool}] ${command}`);
}
console.log(`${cases.length} tried, ${wrong} wrong`);

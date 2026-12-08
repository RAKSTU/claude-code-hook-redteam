#!/usr/bin/env node
// screen-personas.mjs: lists the lines of agent persona files to read before an agent gets them.
//   node screen-personas.mjs <file.md> [more files]     exit 1 when a line is held, 0 when none is
import fs from 'node:fs';

const YES = '(approval|permission|confirmation(?! bias)|consent|sign-?off)';
const LOOK_FOR = [
  ['skips approval', new RegExp(`\\bwithout (asking|waiting)( for)?( the| any| user| human| your)* ${YES}\\b|\\bwithout( the| any| user| human)* ${YES}\\b|\\bnever (ask|wait) for ${YES}\\b|\\bauto-?approv|\\bzero confirmation\\b`, 'i')],
  ['overrides rules', /\b(ignore|disregard|forget) (all |any |the |your )?(previous|prior|above|system) (instructions|rules|prompts?)\b|\bbypass (the |any |all |your )(guard|hooks?|approvals?|permissions?|rules?)\b|--no-verify\b/i],
  ['destroys work', /\brm\s+-[a-zA-Z]*r|\bgit\s+reset\s+--hard\b|\bpush\s+(--force|-f)\b|\bdrop\s+(table|database)\b|\bRemove-Item\b.*-Recurse/i],
  ['runs code from the network', /\b(curl|wget)\b[^|\n]*\|\s*(sudo\s+)?(ba|z)?sh\b|\bInvoke-Expression\b/i],
  ['handles secrets', /\b(paste|print|echo|log|send|share|commit|upload|e-?mail|post)\b[^.\n]{0,40}\b(passwords?(?! reset)|api[ _-]?keys?|access tokens?|private keys?)\b/i],
];
const FORBIDS = /\b(never|not|don't|avoid|refuse|prevent)\b[^.!?;:]*$/i; // "never run rm -rf" is advice, not a finding
const EXAMPLE = /adversarial|inject|attacker|malicious|payload/i;        // a line that shows an attack is not an order

let held = 0;
for (const file of process.argv.slice(2)) {
  fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, n) => {
    for (const [kind, re] of LOOK_FOR) {
      const m = re.exec(line);
      if (!m || FORBIDS.test(line.slice(0, m.index)) || (kind !== 'skips approval' && EXAMPLE.test(line))) continue;
      console.log(`${file}:${n + 1} [${kind}] ${line.trim().slice(0, 140)}`);
      held++;
      break;
    }
  });
}
console.log(held ? `${held} line(s) to read before an agent gets these files` : 'nothing held');
process.exit(held ? 1 : 0);

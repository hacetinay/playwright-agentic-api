#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const [featureRoot, stepRoot] = process.argv.slice(2);
if (!featureRoot || !stepRoot) {
  console.error('Usage: node scripts/validate-step-consistency.mjs <feature-dir> <step-definition-dir>');
  process.exit(2);
}
function walk(p, ext) {
  if (!fs.existsSync(p)) return [];
  const s = fs.statSync(p);
  if (s.isFile()) return p.endsWith(ext) ? [p] : [];
  return fs.readdirSync(p).flatMap(n => walk(path.join(p,n),ext));
}
const featureFiles = walk(featureRoot,'.feature');
const stepFiles = [...walk(stepRoot,'.ts'), ...walk(stepRoot,'.js')];
const steps = [];
for (const f of featureFiles) {
  for (const line of fs.readFileSync(f,'utf8').split(/\r?\n/)) {
    const m = line.trim().match(/^(?:Given|When|Then|And|But)\s+(.+)$/);
    if (m) steps.push({ text: m[1], file: f });
  }
}
const definitions = [];
for (const f of stepFiles) {
  const content = fs.readFileSync(f,'utf8');
  const re = /\b(?:Given|When|Then|defineStep)\s*\(\s*(['"`])([\s\S]*?)\1/g;
  let m;
  while ((m = re.exec(content))) definitions.push({ pattern: m[2], file: f });
}
const missing = steps.filter(s => !definitions.some(d => d.pattern === s.text));
console.log(JSON.stringify({
  featureFiles: featureFiles.length,
  stepDefinitionFiles: stepFiles.length,
  featureSteps: steps.length,
  literalDefinitions: definitions.length,
  unmatchedExactTextSteps: missing
}, null, 2));
if (missing.length) {
  console.warn('This is an exact-text heuristic. Parameterized/regex/Cucumber expressions may be valid; review before treating these as defects.');
  process.exitCode = 1;
}

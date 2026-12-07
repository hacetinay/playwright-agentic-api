#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) {
  console.error('Usage: node scripts/validate-gherkin.mjs <feature-file-or-directory>');
  process.exit(2);
}
function walk(p) {
  const s = fs.statSync(p);
  if (s.isFile()) return p.endsWith('.feature') ? [p] : [];
  return fs.readdirSync(p).flatMap(n => walk(path.join(p,n)));
}
const files = walk(target);
if (!files.length) { console.error('No .feature files found.'); process.exit(1); }
let errors = 0;
for (const file of files) {
  const lines = fs.readFileSync(file,'utf8').split(/\r?\n/);
  let feature = false, scenario = false, whenSeen = false, thenSeen = false;
  lines.forEach((line,i) => {
    const t = line.trim();
    if (/^Feature:/.test(t)) feature = true;
    if (/^(Scenario|Scenario Outline):/.test(t)) { scenario = true; whenSeen = false; thenSeen = false; }
    if (/^(Given|When|Then|And|But)\b/.test(t)) {
      if (/^When\b/.test(t)) whenSeen = true;
      if (/^Then\b/.test(t)) thenSeen = true;
    }
    if (/^(When|Then|Given|And|But)\b/.test(t) && !scenario) {
      console.error(`${file}:${i+1}: step appears before a Scenario`); errors++;
    }
  });
  if (!feature) { console.error(`${file}: missing Feature:`); errors++; }
  if (!scenario) { console.error(`${file}: missing Scenario:`); errors++; }
  if (!whenSeen || !thenSeen) console.warn(`${file}: lightweight check could not confirm When and Then in the final scenario; review manually.`);
}
console.log(`Checked ${files.length} feature file(s); errors: ${errors}.`);
if (errors) process.exit(1);

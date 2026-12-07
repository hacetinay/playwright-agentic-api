#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) {
  console.error('Usage: node scripts/validate-tags.mjs <feature-file-or-directory>');
  process.exit(2);
}
function walk(p) {
  const s = fs.statSync(p);
  if (s.isFile()) return p.endsWith('.feature') ? [p] : [];
  return fs.readdirSync(p).flatMap(n => walk(path.join(p,n)));
}
const files = walk(target);
const invalid = [];
const seen = new Map();
for (const file of files) {
  const lines = fs.readFileSync(file,'utf8').split(/\r?\n/);
  lines.forEach((line,i) => {
    const t = line.trim();
    if (!t.startsWith('@')) return;
    for (const tag of t.split(/\s+/)) {
      if (!/^@[A-Za-z0-9_-]+$/.test(tag)) invalid.push(`${file}:${i+1}: invalid tag ${tag}`);
      if (seen.has(tag)) seen.set(tag, seen.get(tag)+1); else seen.set(tag,1);
    }
  });
}
invalid.forEach(x => console.error(x));
console.log(`Feature files: ${files.length}; distinct tags: ${seen.size}.`);
if (invalid.length) process.exit(1);

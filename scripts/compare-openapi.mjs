#!/usr/bin/env node
import fs from 'node:fs';

const [oldFile, newFile] = process.argv.slice(2);
if (!oldFile || !newFile) {
  console.error('Usage: node scripts/compare-openapi.mjs <old-openapi.json> <new-openapi.json>');
  process.exit(2);
}
const load = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const methods = new Set(['get','post','put','patch','delete','options','head','trace']);
function collect(doc) {
  const map = new Map();
  for (const [route, item] of Object.entries(doc.paths || {})) {
    for (const [method, op] of Object.entries(item || {})) {
      if (methods.has(method.toLowerCase())) map.set(`${method.toUpperCase()} ${route}`, op);
    }
  }
  return map;
}
const oldMap = collect(load(oldFile));
const newMap = collect(load(newFile));
const added = [...newMap.keys()].filter(k => !oldMap.has(k)).sort();
const removed = [...oldMap.keys()].filter(k => !newMap.has(k)).sort();
const changed = [...newMap.keys()].filter(k => oldMap.has(k) &&
  JSON.stringify(oldMap.get(k)) !== JSON.stringify(newMap.get(k))).sort();
console.log(JSON.stringify({ added, removed, changed, unchanged: [...newMap.keys()].filter(k => oldMap.has(k) && !changed.includes(k)).length }, null, 2));
if (!added.length && !removed.length && !changed.length) console.log('No operation-level differences detected.');

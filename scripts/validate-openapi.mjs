#!/usr/bin/env node
import fs from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/validate-openapi.mjs <openapi.json>');
  process.exit(2);
}
let doc;
try { doc = JSON.parse(fs.readFileSync(file, 'utf8')); }
catch (e) { console.error(`Invalid JSON: ${e.message}`); process.exit(1); }

const errors = [];
const warnings = [];
if (!doc || typeof doc !== 'object' || Array.isArray(doc)) errors.push('Root must be a JSON object.');
if (!doc.openapi && !doc.swagger) errors.push('Missing "openapi" or "swagger" version.');
if (doc.openapi && !String(doc.openapi).startsWith('3.')) errors.push(`Unsupported OpenAPI version: ${doc.openapi}`);
if (doc.swagger && !String(doc.swagger).startsWith('2.')) errors.push(`Unsupported Swagger version: ${doc.swagger}`);
if (!doc.info || typeof doc.info.title !== 'string' || typeof doc.info.version !== 'string') errors.push('Missing info.title or info.version.');
if (!doc.paths || typeof doc.paths !== 'object' || Array.isArray(doc.paths)) errors.push('Missing paths object.');

const methods = new Set(['get','post','put','patch','delete','options','head','trace']);
let count = 0;
for (const [path, item] of Object.entries(doc.paths || {})) {
  if (!path.startsWith('/')) warnings.push(`Path should begin with "/": ${path}`);
  if (!item || typeof item !== 'object') { errors.push(`Path item is not an object: ${path}`); continue; }
  for (const [method, op] of Object.entries(item)) {
    if (!methods.has(method.toLowerCase())) continue;
    count++;
    if (!op || typeof op !== 'object') errors.push(`Operation must be an object: ${method.toUpperCase()} ${path}`);
  }
}
if (!count) errors.push('No HTTP operations found in paths.');
const refs = JSON.stringify(doc).match(/"\$ref"\s*:\s*"([^"]+)"/g) || [];
for (const raw of refs) {
  const ref = raw.match(/"([^"]+)"\s*$/)?.[1] || '';
  if (ref && !ref.startsWith('#/')) warnings.push(`External $ref is not resolved by this pack: ${ref}`);
}
for (const w of warnings) console.warn(`WARN: ${w}`);
for (const e of errors) console.error(`ERROR: ${e}`);
if (errors.length) process.exit(1);
console.log(`OpenAPI JSON structure looks valid. Operations found: ${count}.`);
console.log('Note: this is a structural pre-check, not full OpenAPI schema validation.');

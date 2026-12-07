#!/usr/bin/env node
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const input = process.argv[2];
const outIndex = process.argv.indexOf('--out');
const output = outIndex >= 0 ? process.argv[outIndex + 1] : 'endpoint-inventory.json';
if (!input || (outIndex >= 0 && !output)) {
  console.error('Usage: node scripts/build-inventory.mjs <openapi.json> [--out inventory.json]');
  process.exit(2);
}
const raw = fs.readFileSync(input, 'utf8');
const doc = JSON.parse(raw);
if (!doc.paths || typeof doc.paths !== 'object') {
  console.error('Spec has no valid paths object. Run validate-openapi.mjs first.');
  process.exit(1);
}
const methods = new Set(['get','post','put','patch','delete','options','head','trace']);
const endpoints = [];
for (const [route, item] of Object.entries(doc.paths)) {
  for (const [method, operation] of Object.entries(item || {})) {
    if (!methods.has(method.toLowerCase())) continue;
    const upper = method.toUpperCase();
    const id = `${upper} ${route}`;
    endpoints.push({
      endpointId: id,
      method: upper,
      path: route,
      operationId: operation?.operationId ?? null,
      summary: operation?.summary ?? null,
      tags: Array.isArray(operation?.tags) ? operation.tags : [],
      status: 'PENDING',
      contractFile: null,
      approvedAt: null
    });
  }
}
endpoints.sort((a,b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
const result = {
  schemaVersion: 1,
  specFile: path.resolve(input),
  specSha256: crypto.createHash('sha256').update(raw).digest('hex'),
  apiTitle: doc.info?.title ?? null,
  apiVersion: doc.info?.version ?? null,
  generatedAt: new Date().toISOString(),
  reviewScope: 'ALL_ENDPOINTS',
  approvalPolicy: 'ENDPOINT_BY_ENDPOINT',
  endpoints
};
fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
console.log(`Wrote ${endpoints.length} endpoint(s) to ${output}. All statuses are PENDING.`);

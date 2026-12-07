#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const [inventoryFile, featureRoot] = process.argv.slice(2);
const outIndex = process.argv.indexOf('--out');
const output = outIndex >= 0 ? process.argv[outIndex+1] : 'traceability.json';
if (!inventoryFile || !featureRoot || (outIndex >= 0 && !output)) {
  console.error('Usage: node scripts/generate-traceability.mjs <inventory.json> <feature-dir> [--out traceability.json]');
  process.exit(2);
}
const inventory = JSON.parse(fs.readFileSync(inventoryFile,'utf8'));
function walk(p) {
  if (!fs.existsSync(p)) return [];
  const s = fs.statSync(p);
  if (s.isFile()) return p.endsWith('.feature') ? [p] : [];
  return fs.readdirSync(p).flatMap(n => walk(path.join(p,n)));
}
const featureFiles = walk(featureRoot);
const features = featureFiles.map(file => {
  const content = fs.readFileSync(file,'utf8');
  const scenarios = [...content.matchAll(/^\s*(?:Scenario|Scenario Outline):\s*(.+)$/gm)].map(m => m[1].trim());
  return { file, scenarios, endpointMatches: [] };
});
for (const endpoint of inventory.endpoints || []) {
  const key = `${endpoint.method} ${endpoint.path}`;
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const re = new RegExp(escaped.replace(/\\\{[^}]+\\\}/g,'[^/]+'));
  for (const feature of features) {
    const text = fs.readFileSync(feature.file,'utf8');
    if (text.includes(key) || re.test(text)) {
      feature.endpointMatches.push(endpoint.endpointId);
    }
  }
}
const endpointCoverage = (inventory.endpoints || []).map(e => ({
  endpointId: e.endpointId,
  status: e.status,
  featureFiles: features.filter(f => f.endpointMatches.includes(e.endpointId)).map(f => f.file),
  scenarioCount: features.filter(f => f.endpointMatches.includes(e.endpointId)).reduce((n,f) => n + f.scenarios.length,0)
}));
const result = {
  generatedAt: new Date().toISOString(),
  specSha256: inventory.specSha256,
  endpointCount: endpointCoverage.length,
  endpointsWithFeatureMatch: endpointCoverage.filter(e => e.featureFiles.length).length,
  endpointsWithoutFeatureMatch: endpointCoverage.filter(e => !e.featureFiles.length).map(e => e.endpointId),
  endpointCoverage,
  featureFiles: features
};
fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});
fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log(`Wrote traceability report to ${output}. Matching is heuristic; inspect endpoint-to-feature mappings before relying on percentages.`);

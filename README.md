# API Test Agent Pack

A drop-in set of agent instructions and deterministic utility scripts for an **existing Playwright + TypeScript + Cucumber.js API automation framework**.

This package does not create a new test framework and does not include application-specific test code.

## Included agents

| Agent | Responsibility |
|---|---|
| `swagger-analyzer` | Analyze one OpenAPI endpoint at a time and prepare its contract |
| `test-designer` | Design positive-first, then negative, Cucumber scenarios and create approved feature files |
| `api-test-reviewer` | Review contract fidelity, coverage, duplication and quality |
| `api-automation-developer` | Implement step definitions and test data for approved feature files in the existing framework |
| `api-execution` | Run approved tests and report evidence |

The API pack intentionally contains five API agents. The existing Orchestrator and Healer are not replaced or redefined by this package.

## User-approved workflow decisions carried into this pack

- Pure API automation using Playwright `APIRequestContext`, TypeScript and Cucumber.js.
- Extend the initialized project; do not scaffold a new framework.
- Input is a user-provided OpenAPI/Swagger JSON file.
- Inventory scope: all endpoints.
- Review and approval gate: endpoint by endpoint.
- Show analyzed and pending endpoint status; do not silently advance.
- Positive scenarios first, then negative scenarios.
- Announce each endpoint/action/contract and each proposed file/command before acting.
- No unapproved edits, overwrites, fixes, dependency installs, Jira issues, publishing or PR merges.
- Human approval is required for bug-ticket creation; PR merge is human-only.
- Never weaken expected assertions to make a test pass.

## Suggested placement

Copy `.github/agents/` and `scripts/` into the existing repository. Keep the scripts in this pack separate from application/framework code until you have reviewed them.

## Deterministic scripts

The scripts use only Node.js built-in modules and are invoked with Node (no package installation required):

```bash
node scripts/validate-openapi.mjs path/to/openapi.json
node scripts/build-inventory.mjs path/to/openapi.json --out api-agent-output/endpoint-inventory.json
node scripts/compare-openapi.mjs old-openapi.json new-openapi.json
node scripts/validate-gherkin.mjs path/to/features
node scripts/validate-step-consistency.mjs path/to/features path/to/step-definitions
node scripts/validate-tags.mjs path/to/features
node scripts/generate-traceability.mjs api-agent-output/endpoint-inventory.json path/to/features --out api-agent-output/traceability.json
```

Run from the repository root. Use the actual paths in your project. Review every command before running it in your environment.

## Endpoint status lifecycle

`PENDING` → `ANALYZED_PENDING_USER_APPROVAL` → `APPROVED`

An endpoint may instead become `BLOCKED` when its contract is ambiguous, invalid or incomplete. Approval is never inferred from analysis completion.

## Output files

The inventory script writes endpoint IDs, method/path, operation metadata and a `PENDING` status. Keep generated working files under a reviewable output directory; do not commit them unless you choose to.

## Limitations

- OpenAPI `$ref` resolution in the inventory validator is local-document only; external references are reported as unsupported.
- The scripts are deterministic structural checks, not a substitute for human contract review or Cucumber execution.
- Gherkin checks are intentionally lightweight and do not replace the official Gherkin parser or project linting.
- The scripts do not call APIs, modify application data, create Jira issues or modify your framework.
# playwright-agentic-api

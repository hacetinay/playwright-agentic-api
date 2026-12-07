# Agent Handoff Contract

## Orchestrator-owned state
The Orchestrator owns the master run record and controls sequencing. Each agent returns a separate structured result; agents must not overwrite the master record.

Recommended master fields:
- `runId`, `specFile`, `specSha256`, `createdAt`, `updatedAt`
- `endpoints[]`: `endpointId`, `method`, `path`, `status`, `contractFile`, `approvedAt`
- `artifacts[]`: path, type, endpointId, version/hash
- `decisions[]`: user decision, scope, timestamp
- `currentStep`, `lastCompletedStep`, `blockedReason`

## Endpoint result
Each endpoint agent result should identify:
- endpoint ID, method, path and OpenAPI operationId
- input artifact hash/version
- agent and action
- status: `PENDING`, `ANALYZED_PENDING_USER_APPROVAL`, `APPROVED`, `BLOCKED`, `DESIGNED`, `REVIEWED`, `IMPLEMENTED`, `EXECUTED`
- evidence and output artifact paths
- unresolved questions and explicit user decision required

## Approval rules
1. Analysis is not approval.
2. Scenario design requires an approved endpoint contract.
3. Implementation requires approved scenarios and explicit file-operation approval.
4. Execution requires explicit command/scope approval.
5. Fixes require user approval.
6. Jira bug creation requires user approval.
7. PR merge is human-only.

## Scenario-to-automation handoff
1. The test designer proposes scenarios for an approved endpoint contract and obtains user approval.
2. The test designer announces the exact feature file operation and obtains explicit approval before creating or updating the file.
3. The designer hands off the feature file path, approved contract, scenario details and relevant artifact versions for independent review.
4. The API test reviewer reviews the feature file; findings must be addressed or explicitly accepted before automation.
5. The automation developer uses the approved feature file to implement step definitions and test data or fixtures when needed, after explicit approval of each file operation. Feature changes return to the test designer.

## Recovery and duplicate prevention
- Persist status after each completed step.
- On restart, read the master record and continue from the last completed step.
- Compare the OpenAPI content hash and endpoint identity before repeating work.
- If the same spec hash and endpoint are already covered, report existing artifacts and ask whether a re-review is wanted; do not duplicate work.
- If the spec hash changes, run the diff script and identify affected operations before re-analysis.
- Never silently overwrite an approved artifact.

## Script contract
Scripts are deterministic utilities. They read input files and write only the explicitly requested output file. They do not call external services or edit framework files.

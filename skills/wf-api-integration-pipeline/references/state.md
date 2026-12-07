# Save and resume integration progress

Store local decisions in the project workspace. On each run, use the Developer Center to reconcile application and acceptance state.

## Location and writing rules

- Store progress at `<Workspace-Root>/.worldfirst/pipeline-state.json`. Use the current workspace root, or ask the customer for a project directory if the current location is outside the project. Report the path when creating the file.
- When creating `.worldfirst/` inside a Git repository, add it to `.git/info/exclude` so the ignore rule stays local to that checkout.
- Store only local decisions and facts unavailable from the server. Keep key material and complete CLI outputs out of the file.
- Update the complete JSON file and `updatedAt` after each step or customer decision that affects the workflow.

## Structure

```json
{
  "schemaVersion": 1,
  "skill": "wf-api-integration-pipeline",
  "updatedAt": "2026-11-19T10:00:00+08:00",
  "activeClientId": "SANDBOX_XXXXXXXX",
  "draft": null,
  "apps": {
    "SANDBOX_XXXXXXXX": {
      "appName": "WF_Global_Payouts",
      "authMethod": "API_KEY",
      "currentNode": "dev_settings",
      "nodes": {
        "basic_info": { "status": "DONE", "at": "2026-11-19T09:00:00+08:00" },
        "webhook": { "status": "DONE", "at": "2026-11-19T09:10:00+08:00" },
        "security_setting": { "status": "DONE", "at": "2026-11-19T09:20:00+08:00" },
        "dev_settings": { "status": "IN_PROGRESS" },
        "sys_analysis": { "status": "INIT" },
        "coding": { "status": "INIT" },
        "integration_case": { "status": "INIT" },
        "case_execution": { "status": "INIT" },
        "release_submit": { "status": "INIT" },
        "prod_config": { "status": "INIT" }
      },
      "integration": {
        "mode": "code",
        "projectDir": "/Users/me/projects/my-app",
        "git": { "used": true, "branch": "worldfirst-integration" },
        "environment": { "language": "<target module language>", "buildTool": "<build tool>", "framework": "<framework or runtime>" },
        "keyManagement": { "scheme": "env", "depth": null, "provider": null, "params": { "apiKeyEnv": "WORLDFIRST_API_KEY", "webhookSecretEnv": "WORLDFIRST_WEBHOOK_SECRET" } },
        "sysAnalysisDoc": "docs/wf-system-analysis.md",
        "files": [{ "path": "<relative path of generated file>", "changeType": "added" }]
      },
      "acceptance": { "planFile": ".worldfirst/acceptance-plan.json", "confirmedAt": null },
      "release": { "processId": null, "submittedAt": null },
      "prodConfig": { "productionClientId": null, "publicKeyProcessId": null, "ipWhitelistProcessId": null, "subAccountAuth": null }
    }
  }
}
```

| Field | Description |
| --- | --- |
| `activeClientId` | Sandbox client ID of the active application. Use null before creating or selecting one. |
| `draft` | Application choices collected before creation, for example `{"step":"naming","categories":[...],"interfaceIds":[18000075],"appName":"WF_x","authMethod":null}`. Set to null after creation succeeds. |
| `apps.<id>.nodes.<node>.status` | `INIT` for a step that has not started, `IN_PROGRESS` for active work, `DONE` for completion, or `SKIPPED` when the workflow permits skipping. |
| `integration.mode` | `code` to generate an integration or `skip` to proceed directly to acceptance planning. |
| `integration.keyManagement` | Credential-loading approach, provider, and configuration names or key identifiers. |
| `integration.files` | Paths of files added or modified during implementation, relative to the project root. |
| `acceptance.planFile` | Path to the [acceptance plan](nodes/07-integration-case.md#plan-file). |
| `release.processId` / `prodConfig.*ProcessId` | Approval process IDs used to resume tracking the corresponding approvals. |

## Determine where to resume from server state

1. With an `activeClientId`, refresh the application with `worldfirst app overview --app-id <ClientId> --json`. If it is unavailable or unauthorized, ask the customer to select another application or create one.
2. Reconcile each step with the server. If server and local state differ, use the server state and explain the difference to the customer.

| Step | Basis |
| --- | --- |
| `basic_info` | A V2 application exists according to `appVersion`. |
| `webhook` | A nonempty `webhookConfigs` list confirms completion. If empty, honor a locally recorded `SKIPPED` decision. |
| `security_setting` | API key: `state` has moved past `SANDBOX_SETUP`. RSA: `publicKeyInfoList` includes `issuer=partner`. |
| `dev_settings` / `sys_analysis` / `coding` | Use local records and report missing project directories or state files. |
| `integration_case` | The plan's `caseOrderId` values match the current `acceptance cases` response. Rebuild the plan if the case list changed. |
| `case_execution` | All cases returned by `acceptance cases` must be `status=FINISH`. |
| `release_submit` | `LIVE`, `LIVE_EDITING`, `EDIT_TESTING`, and `EDIT_GO_LIVE_SUBMITTED` indicate completion. `GO_LIVE_SUBMITTED` indicates an approval in progress. |
| `prod_config` | Local records only |

3. Resume at the first step whose state is neither `DONE` nor `SKIPPED`.
4. For an existing application without local state, infer server-backed progress from the table. Steps 4–6 require local evidence. If the integration already exists, review it starting from project setup, or let the customer skip code integration and proceed to acceptance planning.
5. When a `draft` exists and `activeClientId` is empty, ask whether to resume the draft or start again. If resuming, use `draft.step` to select where to continue.

## Application states

| State | Meaning | Phase |
| --- | --- | --- |
| `SANDBOX_SETUP` | Sandbox configuration is pending. | Application creation |
| `TESTING` | Sandbox security is configured and testing can proceed. | Integration and testing |
| `GO_LIVE_SUBMITTED` | Go-live approval is in progress. | Release submission |
| `LIVE` | The application is live. | Production configuration |
| `LIVE_EDITING` / `EDIT_TESTING` / `EDIT_GO_LIVE_SUBMITTED` | A live application is being updated. | Application changes |
| `OFFLINE` / `DELETING` | The application is offline or pending deletion. | Pipeline unavailable |

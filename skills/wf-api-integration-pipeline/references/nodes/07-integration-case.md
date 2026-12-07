# Step 7 · Plan acceptance tests

> Corresponds to Harness step `integration_case` (skill: WorldFirst-integration-case).

**Goal.** Retrieve the required Developer Center acceptance cases for the application. Build a one-to-one plan that orders cases by business dependencies and translates the server's description into pass criteria for each step.
**Completion criteria.** The customer has confirmed the plan and the plan file is saved.

## Requirements

1. **Use the server as the sole source.** Run `acceptance cases` first. Never invent cases from code, documentation, templates, or conversation history.
2. **Preserve one-to-one coverage.** Include every server case with the original `caseOrderId`, even if it seems irrelevant or duplicated. Include all listed steps and their original `nodeDefineId` values. Keep the case and step counts unchanged.
3. **Preserve step order.** Keep each case's steps in ascending order of the server's `step` field. Only the order between cases may change.
4. **Translate the pass criteria.** Derive `expect` solely from `description`, `checkPoints`, and `expectedResults` for the step. Keep the server's conditions unchanged.
5. **Use customer-visible results.** Keep internal resultCodeIds such as `IPAY_RS_*` out of `expect`. Use verifiable outcomes such as `resultStatus=S`, a returned `payoutId`, or `PROCESSING`. Use the current server data for all assertions.

## Step 1 · Retrieve the acceptance requirements

```bash
worldfirst acceptance cases --client-id <ClientId> --json
```

`data` contains `caseCount` and `cases[]`. Each case includes `caseOrderId`, `caseDefineId`, `groupName`, `name`, `description`, `status`, `flowOrderId`, `interfaceUrl`, and `steps[]`. Each step includes `nodeDefineId`, `step`, `name`, `nodeType`, `description`, `checkPoints`, `expectedResults`, `interfaceUrl`, `requestMethod`, and `status`. The server already filters the required cases and customer-actionable steps. Use the complete returned set.

- If retrieval fails, report the actual CLI error and stop. Ask the customer to sign in if needed or run `worldfirst login --reauth` to grant application access.
- If `caseCount=0`, ask the customer to finish API selection and case initialization in the Developer Center before continuing.

## Step 2 · Choose an execution order

Order the cases by business data flow. Resources, records, and quotes from upstream cases become inputs or verification data for downstream cases. Follow the usual workflow using only the cases returned by the server. Skip missing stages without inventing cases.

| Scenario | Case execution order |
| --- | --- |
| Payouts and transfers | Balance query → beneficiary setup → FX quote → payout consultation → payout creation → payout status query → transaction review → statement reconciliation |
| Spot FX | Rate query → quote → FX settlement → settlement query → balance check |
| Forward FX | Quote → create a forward deal → query the deal → cancel if applicable → settle |
| Cardholders and cards | Create a cardholder → issue a card → query the card → review card transactions |
| Global accounts | Create an account → query the account → update or close if applicable |
| Collections and deposits | Query a deposit → list deposits |

- Number cases with `execOrder` from 1, with one number per case.
- Order dependent cases first by dependency. Place independent cases afterward and group them by `groupName`.
- Keep all cases with `status=FINISH` in the plan. They can appear at the end.
- Use `scenario` for the business scenario name and group related cases together.

## Step 3 · Derive pass criteria for each step

Use the step's `description`, `checkPoints[]`, and `expectedResults[].description`. `successTip` can supply extra context. Write one or two sentences in Chinese describing the action and what constitutes a pass. For example, specify that creating the payout succeeds when the response contains `resultStatus=S`, includes `payoutId`, and reports `PROCESSING` or `SUCCESS` if the server lists those conditions.

- Preserve the exact statuses and field values in the server's criteria.
- If the description is ambiguous, write only the criteria it provides and refer to the endpoint's response documentation. If the description is empty, say that the endpoint documentation defines success and the server supplied no more detailed criteria.

## Step 4 · Check the plan against the requirements

- The plan contains `caseCount` cases, with each CLI `caseOrderId` present exactly once.
- Each case has the same number of steps and the same `nodeDefineId` values as its server `steps`.
- The `execOrder` values are consecutive integers starting at 1.
- Each `expect` is populated and excludes internal result identifiers.

## Step 5 · Present the plan for confirmation

Summarize the ordering, including the required case count, the main business sequence, and independent cases. Group by scenario in a read-only table with execution order, case name, step names, and pass criteria. Ask the customer to confirm or request adjustments.

The customer can request either of these changes.

- Reorder cases. Update `execOrder` and show the complete revised plan.
- Refine scenario labels or wording. Update `scenario` or `expect` while preserving all server conditions and show the revised plan.

Decline requests to add, delete, merge, or split cases, to add or remove steps, or to change the server's pass criteria. Explain that the Developer Center determines the case set, steps, and conditions. Offer to adjust case order instead. Keep every `caseOrderId` and `nodeDefineId` unchanged.

## Step 6 · Save the confirmed plan

After the customer confirms, run `acceptance cases` again and repeat the one-to-one check from step 4. Rebuild the plan from the latest results if the server's case list has changed. If the check passes, save the plan and update the progress file with `acceptance.planFile`, `acceptance.confirmedAt`, and the step status `DONE`.

### Plan file

Save the plan at `<Workspace-Root>/.worldfirst/acceptance-plan.json`. Record the proposed order, scenario labels, and pass criteria. Use the latest server response for endpoint paths and other server-defined fields.

```json
{
  "clientId": "SANDBOX_XXXXXXXX",
  "confirmedAt": "2026-11-19T11:00:00+08:00",
  "caseCount": 2,
  "cases": [
    {
      "caseOrderId": "<server caseOrderId as returned>",
      "execOrder": 1,
      "scenario": "single payout happy path",
      "name": "<server case name for display>",
      "steps": [
        { "nodeDefineId": "<server nodeDefineId as returned>", "name": "<step name>", "expect": "<pass criteria translated from the server description>" }
      ]
    }
  ]
}
```

After saving, confirm that the plan covers every required Developer Center case. Show execution order, scenarios, cases, and steps, then ask whether to start testing.

## Scope

- If the customer requests merging or removing cases, explain that Developer Center controls the case set and offer to change the execution order.
- Use the official WorldFirst documentation for business-rule questions. Keep the server-provided case list unchanged.

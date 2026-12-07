# Step 8 · Run acceptance tests

> Corresponds to Developer Harness step `case_execution`. The Harness interface drives execution, while this workflow follows the same evaluation rules in conversation.

**Goal.** Run each required case in the planned order. The customer's integration sends real sandbox requests. The agent finds each call in the logs and evaluates it against the plan, then checks the Developer Center's server state to confirm a pass.
**Completion criteria.** Every required case returned by `acceptance cases` has `status=FINISH`.

Tell the customer before execution that the agent's assessment is advisory. The Developer Center server determines whether a step passes.

## Precondition

1. Confirm that `.worldfirst/acceptance-plan.json` exists and its `caseOrderId` set matches the current `acceptance cases` response. If it differs, return to acceptance planning.
2. The customer's integration must run with **sandbox** credentials from the system design. Make the webhook endpoint reachable for cases that require it. For local development, ask the customer to run `worldfirst listen --app-id <ClientId> --forward-to http://localhost:<port>` in a separate terminal.
3. Use the customer's integration code, such as the running service, an endpoint, or an existing script, for the API call. With explicit consent, you may run an existing entry point in their project. Keep resource commands, `post`, and `trigger` out of the acceptance execution path.

## Step 1 · Synchronize progress

Run `worldfirst acceptance cases --client-id <ClientId> --json` and join the server results to the plan by `caseOrderId` and `nodeDefineId`. Use the latest server case names, step order, `interfaceUrl`, `requestMethod`, and status. Read case execution order and pass criteria from the plan. Show cases by `execOrder`, step counts, current status, and remaining failures. If all cases are `FINISH`, continue to Completion.

## Step 2 · Execute the current case

Select the case with the lowest `execOrder` whose `status` is not `FINISH`. The customer may select a different case to run first.

1. **Only one case can run per application at a time.** If another case is `PROCESSING`, notify the customer and run `worldfirst acceptance cancel --case-order-id <other-case-order-id> --client-id <ClientId> --json` to free the slot. Completed steps retain their progress.
2. If the current case is not `PROCESSING`, start it with `worldfirst acceptance start --case-order-id <caseOrderId> --client-id <ClientId> --json`. Starting an already running case succeeds idempotently. Steps advance only with an active process.
3. Run step 3 for each unfinished case step in ascending order of the server's `step` field. After confirming every step, report the case as passed and proceed to the next case.

## Step 3 · Execute and verify a case step

1. Show `Steps i/n · <step name>`, the target endpoint `<METHOD> <path>`, and the pass criterion `<expect>`.
2. Record the start time T0 as the current UTC time minus two minutes to allow for clock skew. Ask the customer to send the request from their integration and confirm when it completes.
3. Query the request log.

   ```bash
   worldfirst logs api --app-id <ClientId> --env SANDBOX --start <T0 RFC3339> --size 50 --json
   ```

   Expand `logDateGroups[].logMessages[]` and check matching records from newest to oldest.
   - Path matching. Strip the scheme, host, query, and leading and trailing slashes. Compare `requestMessage.url` with `interfaceUrl` case-insensitively. An exact match or one path ending in the other is a match.
   - Method matching. Require the methods to match if both sides provide one.
   - If `interfaceUrl` is an internal name or event code instead of a request path, check webhook delivery with `worldfirst logs notify --app-id <ClientId> --env SANDBOX --start <T0> --json` when applicable. For other steps, explain that confirmation comes from the server state checked below.
4. If no matching call appears, report the missing method and path. Check for the wrong environment or gateway, a request that did not reach WorldFirst, or a delayed log. Ask the customer to verify and retry or request another check.
5. Evaluate each matching record against the pass criteria until one passes.
   - Use the stated pass criteria as the sole basis. Preserve all conditions and add none.
   - Parse `responseMessage.responseBody`, decoding a JSON-encoded string if needed. Evaluate the business fields specified by the pass criteria instead of relying on transport status or internal result identifiers.
   - Skip records for other endpoints. If a matching record lacks enough information, identify the missing evidence.
   - Report the assessment and the relevant fields without including complete request or response bodies.
6. Verify the server state. Run `worldfirst acceptance detail --case-order-id <caseOrderId> --client-id <ClientId> --json` and find the step by `nodeDefineId`.
   - If `status=FINISH`, continue to the next step.
   - If the step is not `FINISH`, allow about 10 seconds for the asynchronous server event and recheck up to 3 times. If it still has not advanced, report the actual status and ask the customer to request another check later. Do not claim it passed.
7. If the step fails the checks, show the unmet condition and the corresponding correction. After the customer resends the call, record a new T0 and repeat the log checks.

## Stop and switch

- To stop, cancel the active case with `acceptance cancel` and tell the customer that completed steps retain their progress.
- To switch cases, run `acceptance cancel` for the active case, then start the requested case in step 2.

## Completed

Run `acceptance cases` again. If every required case has `status=FINISH`, mark this step `DONE`, confirm completion, and ask whether to proceed to release submission. Otherwise, list the remaining cases and continue testing.

# Step 1 · Create a sandbox application

> Corresponds to Developer Harness step `basic_info`.

**Goal.** Select the APIs, sign the API service agreement, choose an authentication method, and create a sandbox application.
**Completion criteria.** `app create` returns a Client ID prefixed with `SANDBOX_`, or the customer selects an existing V2 application.

## Sources

- Use `worldfirst app catalog --json` as the source of truth for the API catalog. It groups APIs by category and module. Use `interfaceId` for application creation and updates, and read `funcName`, `requestMethod`, `url`, `docUrl`, and `integrated` from the current response.
- If the catalog request fails, follow the [CLI error handling guidance](../cli.md#handle-error-codes) and stop. Use the current server-provided API names and `interfaceId` values.
- Use the following category labels when presenting the catalog. Preserve the original `categoryName` for unlisted categories.

| `categoryName` | Category | Group |
| --- | --- | --- |
| AccountManagement | Account management | Fund management category |
| GlobalPayout | Global payments | Fund management category |
| ForeignExchange | Foreign exchange | Fund management |
| Receivings | Collection management | Fund management category |
| Issuing | Card issuing | Platforms and supporting services |
| Connected | Connected account management | Platforms and supporting services |
| StatementManagement | Reconciliation and reporting | Platforms and supporting services |
| Supporting | Documents and supporting services | Platforms and supporting services |
| Authorization | Authorization | Platforms and supporting services |

## Step 0 · Choose the application flow

- If progress contains `draft`, follow item 5 of the [resume guidance](../state.md#determine-where-to-resume-from-server-state) and ask whether to resume or start again.
- For a new session, ask whether to create an application or use an existing one.
  - To use an existing application, run `worldfirst app list --page-size 50 --json` and present applications with `appVersion=V2`, including their names, client IDs, states, and authentication methods. Explain the V2 requirement if needed. Use `worldfirst app granted --json` to identify authorized applications. For an unauthorized application, ask the customer to run `worldfirst login --reauth` and grant access. Use `app overview` to show application details and its integrated APIs, then record `activeClientId` and `basic_info=DONE`. Follow the [resume guidance](../state.md#determine-where-to-resume-from-server-state) to find the next step. If the API list is empty, offer to update it.
  - To create an application, proceed to step 1.

The customer can revise earlier selections in steps 1–5 before creating the application.

## Step 1 · Select integration goals

Briefly introduce the WorldFirst integration assistant and ask which business scenarios the customer wants to support. Run `app catalog`, number the categories in the fund management and platforms and supporting services groups, and add a short description in Chinese. Accept a number, category name, or all categories.

- When the client is uncertain, a brief description of the core values of each scene helps make decisions.
- If the customer selects all categories, select every API in the catalog and proceed to step 3.
- If a requested API is absent, explain that it is unavailable for integration in the Developer Center.
- Save the selected categories in `draft.categories` and set `draft.step="features"`.

## Step 2 · Review required API capabilities

Group the APIs under the modules in each selected category.

```text
Account Management
  Balances
    1. Query account balances          POST /api/open/v1/balances/query
    2. List balance history           POST /api/open/v1/balances/listHistory
  Global Accounts
    3. Create a global account        POST /api/open/v1/globalAccounts/create
```

- Present up to four modules at a time. Describe each API in Chinese and include `requestMethod url`.
- Accept the customer's numbered selections. Interpret “all” as every API in the current batch or category.
- If the customer selects zero APIs, explain that at least one is required and return to step 1.
- Resolve each selected API to its `interfaceId`, save `draft.interfaceIds`, and set `draft.step="contract"`.

## Step 3 · Sign the API service agreements

Run `worldfirst contract status --json` each time this step is entered. The customer may already have signed through another channel. The agreement applies to the user and is independent of the application, so `--app-id` is optional.

1. With `data.signed=true`, proceed to step 4 and set `draft.step="naming"`.
2. `data.signed=false`: Execute `worldfirst contract config --json`, show clients:
   - Display the service agreement version from `data.agreementVersion` and its original link from `data.apiProtocolUrl`.
   - List the selected APIs by category for review.
   - Ask the customer to sign, revise the API list, or defer signing.
3. With the customer's consent, run `worldfirst contract sign --consent --json`. If `data.signed=true` or `alreadySigned=true`, confirm signing, set `draft.step="naming"`, and proceed to step 4. On failure, explain the cause and offer to retry or defer signing.
4. To revise the list, return to step 2 and confirm the revised selection before restarting this step.
5. If the customer defers signing, explain that the signed agreement is required to create an application. Resume this step when the customer is ready to sign.
6. If the CLI reports `AUTH_*`, `NETWORK_ERROR`, or `API_ERROR`, explain the error and wait until the signing status can be verified.

## Step 4 · Name the application

Suggest a name based on the selected scenarios and ask the customer to confirm it or enter a different name.

- Use 3–20 characters: letters, digits, Chinese characters, and underscores.
- Start with `WF_`. For one or two scenarios, add the scenario keywords and an integration suffix. For three or more, use the primary keyword and a combined-integration suffix. For all scenarios, use an all-scenarios label. Shorten keywords to fit the limit.
- Explain validation errors and ask for a valid name. Save the confirmed value as `draft.appName` and set `draft.step="auth_method"`.

## Step 5 · Select authentication and create application

Ask the customer to choose one authentication method before creating the application.

1. **API key (`API_KEY`).** Recommended for new integrations. Send `Authorization: Bearer <API Key>` and verify webhooks with the webhook secret and HMAC-SHA-256.
2. **RSA key pair (`RSA`).** Sign requests with the private key using SHA256withRSA. Verify responses and notifications with the WorldFirst public key. Upload a 2048-bit RSA public key.

The authentication method cannot change after creation. Once the customer has chosen, repeat the application name, authentication method, API count, and API list. Run the next command after confirmation.

```bash
worldfirst app create --name "<app-name>" --interface-ids <id1,id2,...> --auth-method <API_KEY|RSA> --consent --json
```

**Successful response.** Use the Client ID from `data.appId`.

1. Set `activeClientId=<appId>` and create `apps.<appId>` with `appName`, `authMethod`, `basic_info=DONE`, and `currentNode="webhook"`. Set `draft=null`.
2. If the CLI reports that its application catalog is out of sync, run `worldfirst login --json` to synchronize it. See the CLI reference.
3. Show the customer the application name, ClientId, authentication mode, and API gateway URL. Read `data.value` from `worldfirst config get base_api_url --json`. If it is empty, use `region` from `whoami --verify` to resolve the gateway as follows. SG maps to `https://open-sea.worldfirst.com`, EU to `https://open-eu.worldfirst.com`, and US to `https://open-na.worldfirst.com`. If the gateway is still unclear, ask the customer to check the Developer Center.
4. Offer to proceed to webhook subscriptions. Tell the customer they can also return later to change the integrated API list. Ask whether to continue.

**On failure**, explain that application creation failed and summarize the actual CLI error. Use the corresponding recovery path below.

| Cause | Resolution |
| --- | --- |
| Duplicate or invalid application name | Suggest a valid name and return to step 4. |
| Invalid or incomplete API IDs | Refresh the catalog and return to step 2. |
| No login or document expired | Ask the client to log in and try again. |
| Unsupported authentication method | Ask the customer to choose again. Never switch authentication modes on their behalf. |
| Temporary server error | Offer to retry or change the application name. |

Use the ClientId returned by the CLI. Report errors and confirm creation only after the CLI succeeds.

## Update the integrated APIs

When the customer asks to change the integrated APIs, follow this procedure.

1. Read the current API list from `integratedInterfaces` in `app overview`. Use `app catalog` to find available APIs.
2. Ask whether to add or remove APIs.
3. **Add APIs.** Present the available modules in batches.
   1. List modules with unintegrated APIs and include the available API count for each.
   2. Show the unintegrated APIs for up to four selected modules at a time and collect the customer's selections.
   3. Show both the additions and the full proposed list for confirmation.
4. **Remove APIs.** Number the current APIs by category, collect the selections to remove, and confirm the resulting list.
5. After confirmation, submit the complete retained list of API IDs.

   ```bash
   worldfirst app update-interfaces --app-id <ClientId> --interface-ids <all-interface-ids> --json
   ```

6. On success, show the resulting API list from the submitted selection or a fresh `app overview`. If integration code or an acceptance plan already exists, explain that changes may require updating the code and refreshing the plan.
7. On failure, report the actual cause. A live application may need `LIVE_EDITING` or `EDIT_TESTING` state before updating. Refresh expired IDs or retry a temporary error as appropriate.

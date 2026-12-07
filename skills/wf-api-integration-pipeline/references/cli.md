# WorldFirst CLI reference

## CLI command conventions

- Pass `--json` to each automated command. Parse stdout as `{"ok":true,"data":...}` on success or `{"ok":false,"error":{"code":"...","message":"..."}}` on failure. Use `error.code` to select the next action. Progress messages do not affect the JSON result.
- Specify the application for every application-scoped command.
  - Most commands use `--app-id <ClientId>`.
  - `acceptance` commands use `--client-id <ClientId>`.
  - `webhooks delete` accepts neither flag. Scope the command with `WF_CLIENT_ID=<ClientId> worldfirst webhooks delete ...`. In PowerShell, set `$env:WF_CLIENT_ID='<ClientId>'` before running the command, then clear it with `Remove-Item Env:WF_CLIENT_ID`.
- Specify the application ID explicitly. Avoid `worldfirst app use`, which changes the customer's globally selected application.
- Omit `--base-url`. The CLI manages service addresses centrally, and passing this flag permanently changes its configuration.
- Read the full output of `app overview`, `app catalog`, `webhooks events`, and `acceptance cases`. Avoid truncating JSON with `head` or `tail`.
- Use the command forms in this reference. For `unknown command` or `unknown flag`, check `worldfirst <Command> --help` and recommend upgrading the CLI if the installed version lacks the command or flag.
- Run long-lived commands such as `listen` and `logs tail` in a separate terminal or as a background task if the host supports it. These commands continue until interrupted with Ctrl+C.
- Prefer the file argument (`--key-file`) for a multiline PEM public key. For commands without a file argument (`--public-key`), use `"$(cat public_key.pem)"` in bash/zsh and `(Get-Content -Raw .\public_key.pem)` in PowerShell.
- Use RFC 3339 timestamps in UTC, such as `2026-11-19T08:00:00Z`, or milliseconds for time parameters such as `logs api --start`.

## Prerequisite checks (run at the start of each session)

1. Run `worldfirst --version`. If the command is unavailable, direct the customer to the WorldFirst Developer Center installation instructions for macOS or Windows. Resume when the customer has installed the CLI and reopened the terminal. Use the Developer Center as the source for installation URLs.
2. Run `worldfirst whoami --json` and check the authentication state.
   - If `data.authenticated=true`, continue. The CLI refreshes expired credentials automatically when `data.expired=true`.
   - `data.authenticated=false`. Ask the customer to run `worldfirst login` in their own terminal and complete device authorization in the browser. Without a browser, they can run `worldfirst login --no-browser` and open the displayed link manually. After the customer confirms, run `worldfirst whoami --verify --json` to verify. Running `login` in this conversation would block until browser authorization completes.
3. Run `worldfirst whoami --verify --json` when you need the account region or know-your-business (KYB) verification level. Read `data.region` and `data.server_biz_certification_level`.

## Handle error codes

| Error | Meaning | Action |
| --- | --- | --- |
| `AUTH_REQUIRED` / `AUTH_EXPIRED` | The customer is signed out, or the session expired and could not be refreshed | Ask the customer to run `worldfirst login`, then retry |
| `SCOPE_REQUIRED` | The session lacks the required Developer Center permissions | Ask the customer to run `worldfirst login --reauth` and grant the required permissions |
| `AUTH_DENIED` / `AUTH_PENDING_TIMEOUT` | Authorization was declined or timed out | Ask the customer to run `worldfirst login` again |
| Message contains `CLI_APP_NOT_GRANTED` | The current CLI session does not have access to the application | Ask the customer to run `worldfirst login --reauth` and select the application on the authorization page |
| Message contains `not synchronized` or `run worldfirst login` | The local application list is out of date | If `whoami` shows an active session, run `worldfirst login --json` to sync without opening a browser, then retry. Otherwise, ask the customer to sign in |
| `APP_REQUIRED` / `APP_MISMATCH` / `CONTEXT_MISMATCH` | The application ID is missing or conflicts with another selection | Verify the explicit ClientId and check for a conflicting `WF_CLIENT_ID` |
| `NEED_CONFIRMATION` | A write operation requires `--consent` or `--yes` | Obtain explicit customer consent before retrying with the appropriate flag |
| `WRITE_FORBIDDEN` | The write or `trigger` operation is unavailable for production applications | Use a sandbox ClientId or the command specified in the applicable pipeline step |
| `NETWORK_ERROR` | The CLI could not reach the service | Ask the customer to check their network or proxy before retrying |
| `API_ERROR` | The service returned a business error | Read the message and error code, explain the cause to the customer, and follow the failure procedure for the current step |
| `INVALID_INPUT` | The input is invalid | Correct the input. Check `--help` if the accepted syntax is unclear |
| `INVALID_RESPONSE` / `INTERNAL_ERROR` | The CLI received an unexpected response or encountered an internal error | Retry later or recommend upgrading the CLI |

Treat a failed call as unresolved. Resume the step when you have verified results.

## Preflight checklist

### Account, agreement, and region

| Purpose | Command | Key result |
| --- | --- | --- |
| Login status | `worldfirst whoami --json` | `authenticated`, `expired` |
| Server verification, account region, and KYB level | `worldfirst whoami --verify --json` | `region`, `server_biz_certification_level` |
| Agreement signature status | `worldfirst contract status --json` | `signed` |
| Agreement version and document URL | `worldfirst contract config --json` | `agreementVersion`, `apiProtocolUrl` |
| Sign the agreement (consent required) | `worldfirst contract sign --consent --json` | `signed`, `alreadySigned` |
| API gateway address | `worldfirst config get base_api_url --json` | `value` (set from the account region at sign-in) |

### Applications

| Purpose | Command | Key result |
| --- | --- | --- |
| Available APIs | `worldfirst app catalog --json` | `categoryList[].moduleList[].interfaceList[]` fields include `interfaceId`, `funcName`, `requestMethod`, `url`, `docUrl`, and `integrated` |
| List applications | `worldfirst app list --page-size 50 --json` | `dataList[]` fields include `appId`, `name`, `state`, `appVersion`, and `authMethod` |
| Applications granted to the current CLI session | `worldfirst app granted --json` | `granted_app_ids` (ignore the `SANDBOX_` prefix on either side when comparing IDs) |
| Create application (subject to consent) | `worldfirst app create --name "<app-name>" --interface-ids <id1,id2> --auth-method <API_KEY\|RSA> --consent --json` | `appId` (`SANDBOX_` prefix), `authMethod` |
| Application overview | `worldfirst app overview --app-id <ClientId> --json` | `appInfo` (`name`, `state`, `appVersion`, `authMethod`, `publicKeyInfoList`, `keyUsage` and `ipWhiteList` of `apiKeyInfos`), `integratedInterfaces[]`, `webhookConfigs[]` |
| Application details | `worldfirst app detail --app-id <ClientId> --json` | `state`, `authMethod`, `publicKeyInfoList` |
| Replace the integrated APIs (consent required) | `worldfirst app update-interfaces --app-id <ClientId> --interface-ids <all-interface-ids> --json` | — |

### Webhooks

| Purpose | Command | Key result |
| --- | --- | --- |
| Available webhook events | `worldfirst webhooks events --app-id <ClientId> [--config-id <config-id>] --json` | `[].moduleName`, `[].webhookList[]`: `funcName` (event code), `interfaceId` (event ID), `recommended`, `occupied`, `selected` |
| List subscriptions | `worldfirst webhooks list --app-id <ClientId> --json` | `list[]`: `id`, `name`, `url`, `eventCount` |
| Create a subscription (consent required) | `worldfirst webhooks subscribe --app-id <ClientId> --name "<name>" --url <URL> --webhook-id <event-ids> --json` | `config.id` |
| Update a subscription (consent required) | `worldfirst webhooks subscribe --app-id <ClientId> --config-id <config-id> [--name "<new-name>"] [--url <new-URL>] [--webhook-id <all-event-ids>] --json` | Only supplied fields change. Passing `--webhook-id` replaces the full set of events |
| Delete a subscription (consent required) | `WF_CLIENT_ID=<ClientId> worldfirst webhooks delete --id <config-id> --yes --json` | `deleted` |

### Security settings

| Purpose | Command |
| --- | --- |
| Replace the sandbox IP allowlist (API_KEY, consent required) | `worldfirst app set-ip-whitelist --app-id <ClientId> --ip "<IPv4,IPv4>" --json` |
| Complete sandbox API key setup (omit public key arguments) | `worldfirst app set-key --app-id <ClientId> --json` |
| Upload the merchant's RSA public key (consent required) | `worldfirst app set-key --app-id <ClientId> --key-file <public_key.pem> --json` |
| Retrieve the WorldFirst platform public key (RSA) | `worldfirst app platform-key --app-id <ClientId> --json` |

### Acceptance testing

| Purpose | Command |
| --- | --- |
| Acceptance test cases and progress | `worldfirst acceptance cases --client-id <ClientId> --json` |
| Individual cases and step progress | `worldfirst acceptance detail --case-order-id <caseOrderId> --client-id <ClientId> --json` |
| Start a test case (idempotent) | `worldfirst acceptance start --case-order-id <caseOrderId> --client-id <ClientId> --json` |
| Cancel an active test case | `worldfirst acceptance cancel --case-order-id <caseOrderId> --client-id <ClientId> --json` |
| API request logs | `worldfirst logs api --app-id <ClientId> --env SANDBOX --start <RFC3339> --size 50 --json` |
| Webhook delivery logs | `worldfirst logs notify --app-id <ClientId> --env SANDBOX --start <RFC3339> --json` |

### Release and production

For production configuration, derive `<ProdClientId>` by removing the `SANDBOX_` prefix from the sandbox ClientId.

| Purpose | Command |
| --- | --- |
| Submit a go-live approval request (consent required) | `worldfirst app approval submit --app-id <ClientId> --action-type GO_LIVE --reason "<reason>" --json` |
| Query approval details | `worldfirst app approval detail --app-id <ClientId> [--action-type GO_LIVE] [--process-id <processId>] --json` |
| Activate the application after approval (consent required) | `worldfirst app approval activate --app-id <ClientId> --process-id <processId> --json` |
| Production information | `worldfirst app prod-config prod-info --app-id <ProdClientId> --json` |
| Submit production key (RSA, subject to consent) | `worldfirst app approval submit --app-id <ProdClientId> --public-key "$(cat public_key.pem)" --reason "Configure production public key" --json` |
| Query production public key approval | `worldfirst app approval detail --app-id <ProdClientId> --action-type EDIT_PUBLIC_KEY [--process-id <processId>] --json` |
| List the production IP allowlist (API_KEY) | `worldfirst app prod-config ip-whitelist list --app-id <ProdClientId> --json` |
| Replace the production IP allowlist (consent required) | `worldfirst app prod-config ip-whitelist set --app-id <ProdClientId> --ip "<IPv4,IPv4>" --reason "Configure production IP allowlist" --json` |
| List production sub-accounts | `worldfirst app prod-config sub-accounts --app-id <ProdClientId> --json` |
| Enable sub-account access (consent required) | `worldfirst app prod-config sub-account-auth enable --app-id <ProdClientId> --json` |

### Commands only the customer may run in a separate terminal

| Purpose | Command |
| --- | --- |
| Sign in or reauthorize | `worldfirst login` / `worldfirst login --reauth` |
| View the plaintext sandbox API key and webhook secret | `worldfirst app api-key info --app-id <SANDBOX_ClientId>` |
| Reveal the production API key (one-time) and view the production webhook secret | `worldfirst app api-key reveal --app-id <ClientId> --webhook` (confirm with `y`) |
| View production API key information again | `worldfirst app api-key info --app-id <ProdClientId> --webhook` |
| Configure the CLI's RSA signing key (required only for `trigger`) | `worldfirst api-key set --app-id <ClientId> --file <Path-to-private-key>` |

### Debugging tools

- Use `worldfirst listen --app-id <ClientId> --forward-to http://localhost:<Port>` to receive sandbox webhook notifications at a local endpoint while the listener is running. The existing subscription URL stays in place.
- Use `worldfirst logs notify ...` to inspect webhook deliveries and endpoint responses.
- `worldfirst trigger list` / `worldfirst trigger <Scene> --app-id <ClientId>` make a real sandbox call to generate a test event. Obtain consent before creating sandbox data. For RSA applications, the customer must configure a signing private key for CLI first. Use this for debugging only. Write the customer integration code to complete acceptance.

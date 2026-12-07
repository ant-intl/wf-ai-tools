# Step 2 · Subscribe to webhooks

> Corresponds to Developer Harness step `webhook`.

**Goal.** Review and manage the application's webhook event subscriptions.
**Completion criteria.** The application has at least one subscription, or the customer defers setup and the step is marked `SKIPPED`.

## Product restrictions

- Each application supports up to five subscription configurations. At the limit, offer to modify or delete an existing configuration.
- Each event can belong to a single configuration. Treat `occupied=true` as unavailable when adding events.
- Each subscription configuration supports up to 100 events.

## Sources

- Read existing subscriptions from `webhookConfigs` (`id`, `name`, `url`, and `eventGroups[].events[].eventCode`) in `worldfirst app overview --app-id <ClientId> --json`.
- Use `worldfirst webhooks events --app-id <ClientId> --json` as the source of truth for subscribable events. The response groups events by module.

| Field | Usage |
| --- | --- |
| `moduleName` | Module name returned by the API. Use the labels below for display. |
| `funcName` / `url` | Event code, such as `payouts.SUCCESS`. Preserve the exact spelling, including values such as `FAIL` and `CANCELED`. |
| `interfaceId` | Event ID accepted by `webhooks subscribe --webhook-id`. Use the current catalog value. |
| `recommended` | The server recommends the event for the application's enabled APIs. |
| `occupied` | The event is subscribed by another configuration in this application. Exclude it. |
| `selected` | Already subscribed by the specified configuration. This applies when the query includes `--config-id`. |

Use the original `moduleName` for any unlisted module.

| Module | Display label | Example events |
| --- | --- | --- |
| GlobalAccounts | Global accounts | `globalAccounts.ACTIVE/FAILED` for account status changes. |
| Balance | Balances | `balances.CHANGED` for balance changes. |
| Payouts | Payouts | `payouts.SUCCESS/FAILED` for payout results. |
| Beneficiaries | Beneficiary management | `beneficiaries.ACTIVE/REJECTED` for beneficiary verification results. |
| Settlement | FX settlement | `fx.settlements.*` for settlement outcomes. |
| ForwardDeal | FX forward deals | `fx.deals.*` for deal status and margin changes. |
| ConfirmationLetter | Confirmation letters | `confirmationLetters.*` for document generation. |

Describe events by module and status when the catalog provides only a code. For example, describe `payouts.*` as payout status notifications. If an event is absent from the current catalog, explain that it is unavailable for subscription.

## Step 0 · Show existing subscriptions

Read `app overview`:

- **Existing subscriptions.** Show the count, names, URLs, and event codes. Offer to add a subscription if below the limit, modify an existing one, or mark the step `DONE` if the current subscriptions meet the customer's needs.
- **No subscriptions.** Proceed to step 1.

## Step 1 · Confirm a recommended event set

Run `webhooks events` and collect available recommendations with `recommended=true` and `occupied=false`. Keep each `interfaceId` for step 3. If all recommended events are already subscribed or there are no available recommendations, continue to step 2.

When every `recommended` value is false, use the module coverage of the enabled APIs to suggest events. Account management maps to GlobalAccounts and Balance, payouts to Payouts and Beneficiaries, FX to Settlement and ForwardDeal, and document management to ConfirmationLetter.

Group recommended events by module and show each event's code and a description in Chinese. Select the recommended events by default and allow the customer to exclude any by number. Offer these choices.

1. Confirm the selected events and proceed to name and URL entry.
2. Review additional events from other modules.
3. Defer webhook setup if no configuration exists, or discard the new configuration if one already exists.

- On confirmation, use the final list and proceed to step 3. If the customer removes every event, ask them to select at least one.
- To review additional events, continue to step 2.
- To defer setup, mark this step `SKIPPED`. Explain that the customer can add subscriptions later and offer to proceed to security settings.
- To discard the addition, return to step 0 and show the existing configurations.

## Step 2 · Select modules and events

1. List modules with available events and include the event count for each. Ask the customer to select modules.
2. In batches of up to four modules, list events with `occupied=false` and let the customer select them. Leave additional events unselected by default.
3. Combine confirmed events from steps 1 and 2. Proceed to step 3 once the list includes at least one event.

If the customer selects all events, include available events up to the 100-event limit and exclude occupied events.

## Step 3 · Name and create subscriptions

1. Ask the customer to confirm the subscription name and callback URL.
   - Use a name of 3–30 characters containing letters, digits, Chinese characters, or underscores. Start suggested names with `WF_` and use keywords from the selected categories.
   - Use a valid HTTP or HTTPS URL that accepts WorldFirst POST notifications. For local sandbox testing, the customer can receive notifications with `worldfirst listen --app-id <ClientId> --forward-to http://localhost:<Port>`. See the [CLI debugging guide](../cli.md#debugging-tools).
2. Resolve the confirmed event codes to the `interfaceId` values returned by `webhooks events`. Refresh the catalog if it is missing or subscriptions changed. If an ID remains unavailable, explain the omission and remove the event from the proposed list.
3. Review the name, URL, and event count with the customer. Run the following command after confirmation.

   ```bash
   worldfirst webhooks subscribe --app-id <ClientId> --name "<name>" --url <URL> --webhook-id <event-ids> --json
   ```

4. **On success**, show the returned `config`, mark this step `DONE`, and ask whether to configure another subscription or continue to security settings.
5. **On failure**, explain the error, such as a duplicate name, invalid URL, occupied event, or configuration limit. Confirm any correction before retrying.

## Modify subscriptions

1. Use `app overview` to identify the configuration ID, name, URL, and current events.
2. Ask the customer to choose an action. 1) Add events. 2) Remove events. 3) Change the name or URL. 4) Delete the subscription. 5) Cancel the change.
3. **Add events.** Run `webhooks events --app-id <ClientId> --config-id <config-id> --json`. Show events that are neither selected in this configuration nor occupied elsewhere. After confirmation, submit the full updated list with `webhooks subscribe --app-id <ClientId> --config-id <config-id> --webhook-id <Full-amount-of-current-event-ID-+-new-event-ID>`.
4. **Remove events.** Show the current events, collect the customer's selection, and confirm the retained list. Run `webhooks subscribe --app-id <ClientId> --config-id <config-id> --webhook-id <Keep-Event-ID>`. Use the delete operation to remove the entire subscription.
5. **Change the name or URL.** Show the current values and confirm the changes before running `webhooks subscribe --app-id <ClientId> --config-id <config-id> [--name "<new-name>"] [--url <new-URL>]`.
6. **Delete the subscription.** Explain that the application will stop receiving these events. After confirmation, run `WF_CLIENT_ID=<ClientId> worldfirst webhooks delete --id <config-id> --yes --json`.
7. **Cancel changes.** Show the existing subscription.
8. Show the latest subscription after each successful change.

## Scope

- If the customer is unsure which events to select, explain the purpose of each relevant event group.
- Let the customer revisit earlier selections before applying changes.
- If `webhooks events` or `app overview` fails, explain the actual cause, such as network access or authorization, and suggest retrying. Never invent event codes or IDs.

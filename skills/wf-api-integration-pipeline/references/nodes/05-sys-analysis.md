# Step 5 · Design the integration

> Corresponds to Developer Harness step `sys_analysis`.

**Goal.** Select how the integration will load credentials and design it using the current API documentation and the target project's structure.
**Completion criteria.** Create `<project-directory>/docs/wf-system-analysis.md` and present a structured summary to the customer.

## Inputs

- Read the client ID and authentication method from the progress file and `app overview`.
- Read the gateway URL from the application setup step, which uses `worldfirst config get base_api_url --json` and the account region.
- Read the current APIs from `integratedInterfaces` in `app overview`. Use `url`, `requestMethod`, and `funcName`.
- Read the project directory and environment report from the project setup step.

Select the credentials and verification keys based on authentication mode.

| Authentication mode | Credential 1 | Credential or key 2 |
| --- | --- | --- |
| API key | API key for requests. | Webhook secret for HMAC verification. |
| RSA | Merchant private key for request signing. | WorldFirst public key for response and webhook verification. Protect it from unauthorized replacement. |

Choose a loading mechanism for both values. Collect only configuration references and keep credential contents out of conversation, state files, and generated code.

## Step 1 · Select a key management scheme

Summarize the known client ID and gateway URL. Ask how the deployment will supply credentials before reading project files or designing the integration.

1. **Environment variables.** Use deployment-managed environment variables for containers, Kubernetes, or similar environments.
2. **External configuration file.** Mount the file at deployment time and keep its contents outside Git.
3. **Key or secret manager.** Use a managed provider and store only key IDs or secret references in application configuration.
4. **Configuration service.** Use encrypted configuration from an existing service such as Nacos, Apollo, or Vault.

## Step 2 · Collect configuration values for the selected approach

Collect only the configuration names or paths needed for the selected approach. Offer the defaults below.

| Approach | Parameters | RSA defaults | API key defaults |
| --- | --- | --- | --- |
| Environment variables | Names of the first and second variables | `WF_PRIVATE_KEY` / `WF_WF_PUBLIC_KEY` | `WORLDFIRST_API_KEY` / `WORLDFIRST_WEBHOOK_SECRET` |
| External configuration file | Path relative to the deployment directory | `config/wf-credentials.properties` | `config/wf-credentials.properties` |
| | Names of the first and second configuration keys | `wf.private-key` / `wf.wf-public-key` | `wf.api-key` / `wf.webhook-secret` |

**Key management and configuration services**

1. Ask how much to implement. Offer a complete integration with the provider SDK, or a provider skeleton whose retrieval logic the customer completes.
2. For a complete integration, ask which provider the customer uses.
   - Key management: Alibaba Cloud KMS, AWS Secrets Manager, or another provider.
   - Configuration service: Nacos, Apollo, HashiCorp Vault, or another provider.
   - For an unlisted provider, collect skeleton configuration and mark the provider-specific retrieval logic for implementation.
3. Offer these defaults.

| Provider | Parameters | RSA defaults | API key defaults |
| --- | --- | --- | --- |
| Alibaba Cloud KMS | First and second `secretName` values and `regionId` | `wf-private-key` / `wf-public-key` / `cn-hangzhou` | `wf-api-key` / `wf-webhook-secret` / `cn-hangzhou` |
| AWS Secrets Manager | First and second secret IDs and region | `wf/private-key` / `wf/public-key` / `ap-southeast-1` | `wf/api-key` / `wf/webhook-secret` / `ap-southeast-1` |
| Nacos | First and second `dataId` values and group | `wf.private-key` / `wf.public-key` / `DEFAULT_GROUP` | `wf.api-key` / `wf.webhook-secret` / `DEFAULT_GROUP` |
| Apollo | First and second keys and namespace | `wf.private-key` / `wf.public-key` / `application` | `wf.api-key` / `wf.webhook-secret` / `application` |
| Vault | First and second secret paths | `secret/wf/private-key` / `secret/wf/public-key` | `secret/wf/api-key` / `secret/wf/webhook-secret` |
| Key management skeleton | Configuration keys for the first and second references | `wf.kms.private-key-id` / `wf.kms.wf-public-key-id` | `wf.kms.api-key-id` / `wf.kms.webhook-secret-id` |
| Configuration service skeleton | Configuration keys for the first and second values | `wf.private-key` / `wf.public-key` | `wf.api-key` / `wf.webhook-secret` |

After confirmation, record the approach, implementation depth, provider, and parameter names under `integration.keyManagement`.

## Step 3 · Write the system design document

1. Follow [Fetch API definitions](06-coding.md#fetch-api-definitions) to retrieve the current endpoint, parameter, error, authentication, and webhook documentation. If an authoritative definition cannot be retrieved, report which one is unavailable and stop.
2. Identify the modules and packages where WorldFirst calls and callbacks belong. Reuse the project's configuration and HTTP conventions.
3. Tell the customer that the design will be saved to `docs/wf-system-analysis.md`. If the file exists, update it in place or confirm before replacing it.
   1. **Architecture.** Describe the application's calls to the WorldFirst gateway and its webhook entry point.
   2. **Endpoint inventory.** Record each method, path, business purpose, and documentation link.
   3. **Configuration.** Record the client ID, gateway URL, and separate sandbox and production configuration.
   4. **Authentication and credential management.** Document the chosen mode, provider, integration depth, and configuration references such as variable names and key IDs. Describe how to update the WorldFirst public key for RSA or accept both `signature` and `previousSignature` during webhook secret rotation for API key applications. Keep credential contents outside source control, state, and logs.
   5. **Request authentication and response verification.**
      - API key: Send `Authorization: Bearer <API-KEY>` over HTTPS. Omit `Client-Id`, `Request-Time`, and `Signature`.
      - RSA: Sign requests with SHA256withRSA, format the `Signature` header as documented, and verify responses before using their contents.
   6. **Webhook handling.** Verify the original request body. For API key applications, use HMAC-SHA-256 and check the allowed time difference for `request-time`. For RSA applications, verify with the WorldFirst public key. Deduplicate by event `id`, then return HTTP 200 with `{"result":{"resultStatus":"S","resultCode":"SUCCESS","resultMessage":"success"}}` after processing. Sign the acknowledgment for RSA applications and apply the documented retry policy.
   7. **Error handling and retries.** Use a unique `requestId` for each idempotent write. Document `REPEAT_REQ_INCONSISTENT`, `REPEAT_REQUEST`, timeouts, and retries. When the outcome is unknown, query it before proceeding and retain the original `requestId`.
   8. **Sandbox testing.** Describe the test setup and use `worldfirst listen` to receive webhook notifications locally when needed.
4. Present a Markdown summary of the design.
5. Mark this step `DONE`, record `integration.sysAnalysisDoc`, and ask whether to proceed to implementation.

<p align="center">
  <img alt="WF API Integration Skill" src="resources/logos/wf-api-skill-logo.svg" width="80" height="80">
</p>

<p align="center">
  <a href="https://github.com/trending">
    <img src="https://img.shields.io/badge/WorldFirst-API%20Integration-blue?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg=="/>
  </a>
</p>

[![License: MIT-0](https://img.shields.io/badge/License-MIT--0-blue.svg)](LICENSE)
[![Skills](https://img.shields.io/badge/Skills-2-green)](#which-skill-do-i-need)
[![Operations](https://img.shields.io/badge/Operations-118-orange)](#which-skill-do-i-need)

🌐 **Language / 语言:** [English](README.md) | [中文](README_zh.md)

# WorldFirst API Integration Skills

WorldFirst (WF) endpoint guides, JSON Schema, and authentication and webhook rules for AI coding agents. Use the language the user requests or the one used by the target project, then implement HTTPS calls with that project's libraries.

This repository ships two integration skills, one for each API version.

## Which Skill Do I Need?

Choose the skill that matches the endpoint prefix in your integration.

| | **WorldFirst Classic API** | **WorldFirst Enhanced API** |
|---|---|---|
| Directory | [`wf-api-integration-classic/`](skills/wf-api-integration-classic/) | [`wf-api-integration-enhanced/`](skills/wf-api-integration-enhanced/) |
| Description | Integrate Classic transfers, payouts, beneficiary management, accounts, statements, and trade orders. | Integrate Enhanced global and connected accounts, single and batch payouts, card issuing, foreign exchange, and reporting. |
| API surface | `/amsin/api/v1/business/*` | `/api/open/v1/*` (Enhanced API) |
| Languages | Any language with HTTPS support | Any language with HTTPS support |
| Modules / operations | 6 / 26 | 27 / 92 |
| Entry point | [SKILL.md](skills/wf-api-integration-classic/SKILL.md) | [SKILL.md](skills/wf-api-integration-enhanced/SKILL.md) |

> Unsure which prefix applies to you? Check the credentials and endpoint host in your WF onboarding material.

---

## WorldFirst Classic API

Fund flows and account operations on `/amsin/api/v1/business/*`.

| Domain | Module | Endpoints | Covers |
|---|---|---|---|
| Fund Transfer | [Transfer](skills/wf-api-integration-classic/references/transfer/README.md) | 4 | Consult rate/fee, transfer between WF accounts, inquiry, result notification |
| Payouts | [Payout](skills/wf-api-integration-classic/references/payout/README.md) | 4 | Consult, pay to bank card or e-wallet, inquiry, result notification |
| Beneficiaries | [Beneficiary](skills/wf-api-integration-classic/references/beneficiary/README.md) | 6 | Card-template inquiry, bind / remove / edit / list, bind notification |
| Accounts | [Account Management](skills/wf-api-integration-classic/references/account-management/README.md) | 7 | Account info, balance, FX quota, sub-users, stores, vostro & balance-change notifications |
| Statements & Reports | [Statement Management](skills/wf-api-integration-classic/references/statement-management/README.md) | 2 | Statement list and detail |
| Trade Documents | [Trade Order Management](skills/wf-api-integration-classic/references/trade-order/README.md) | 3 | Submit trade orders (B2C settlement / B2B association), query, notify |

Endpoint-level parameters, examples and error codes live in each module's `<endpoint>/GUIDE.md`; module-level flows and enums live in the module `README.md`.

---

## WorldFirst Enhanced API

The Enhanced API (`/api/open/v1/*`) provides per-endpoint guides and request and response schemas, with API Key and RSA authentication guidance.

The 92 documented operations use 91 distinct HTTP method and path pairs. Query Account Information and Query a Connected Account share `POST /api/open/v1/accounts/query` and have separate request contracts.

| Domain | Module | Endpoints | Covers |
|---|---|---|---|
| Authorization | [OAuth2](skills/wf-api-integration-enhanced/references/authorization/oauth2/README.md) | 3 | Start authorization, request access token, revoke token |
| Authorization | [Agreements](skills/wf-api-integration-enhanced/references/authorization/agreements/README.md) | 2 | Grant and cancel a merchant's authorization for business scenarios |
| Accounts | [Balance](skills/wf-api-integration-enhanced/references/accounts/balance/README.md) | 2 | Current balances, balance change history |
| Accounts | [Global Accounts](skills/wf-api-integration-enhanced/references/accounts/global-accounts/README.md) | 5 | Open, query, update, close, and list global receiving accounts |
| Accounts | [Account Information](skills/wf-api-integration-enhanced/references/accounts/account-information/README.md) | 3 | Query account details and list or query linked marketplace stores |
| Receiving | [Deposits](skills/wf-api-integration-enhanced/references/receiving/deposits/README.md) | 2 | Deposit list and single-deposit detail |
| Connected | [Connected Accounts](skills/wf-api-integration-enhanced/references/connected/connected-accounts/README.md) | 4 | Onboard, query, list, and close sub-merchants |
| Connected | [Charge](skills/wf-api-integration-enhanced/references/connected/charge/README.md) | 3 | Create, query, and list charges against merchant balances |
| Connected | [Referral](skills/wf-api-integration-enhanced/references/connected/referral/README.md) | 2 | Create and query partner invitation links |
| Payouts | [Beneficiaries](skills/wf-api-integration-enhanced/references/payouts/beneficiaries/README.md) | 7 | Template inquiry, create / query / list / update / remove, validate |
| Payouts | [Payouts](skills/wf-api-integration-enhanced/references/payouts/payouts/README.md) | 4 | Consult, create and query payouts, and list single or batch payouts |
| Payouts | [Batch Payouts](skills/wf-api-integration-enhanced/references/payouts/batch-payouts/README.md) | 9 | Batch Payouts |
| FX | [Quote](skills/wf-api-integration-enhanced/references/foreign-exchange/quote/README.md) | 3 | Live rates, rate history, create binding quote |
| FX | [Deal](skills/wf-api-integration-enhanced/references/foreign-exchange/deal/README.md) | 5 | Create / query / cancel deal, list deals, margin charge records |
| FX | [Settlement](skills/wf-api-integration-enhanced/references/foreign-exchange/settlement/README.md) | 3 | Create settlement, query settlement, list settlements |
| FX | [Reference](skills/wf-api-integration-enhanced/references/foreign-exchange/reference/README.md) | 2 | Trading calendar, supported currency pairs |
| Issuing | [Cardholders](skills/wf-api-integration-enhanced/references/issuing/cardholders/README.md) | 4 | Register cardholder with KYC, query, list, delete |
| Issuing | [Budget](skills/wf-api-integration-enhanced/references/issuing/budget/README.md) | 6 | Create / query / list budget accounts, deposit, withdraw, daily balances |
| Issuing | [OTP Management](skills/wf-api-integration-enhanced/references/issuing/otp-management/README.md) | 2 | Query and update whether 3DS OTP is delivered via API |
| Issuing | [Cards Management](skills/wf-api-integration-enhanced/references/issuing/cards-management/README.md) | 5 | Card management |
| Issuing | [Transaction](skills/wf-api-integration-enhanced/references/issuing/transactions/README.md) | 1 | List card transactions |
| Reporting | [Statement Report](skills/wf-api-integration-enhanced/references/reporting/statement-report/README.md) | 2 | Statement list and single-statement detail |
| Reporting | [Download Report](skills/wf-api-integration-enhanced/references/reporting/download-report/README.md) | 3 | Report downloads |
| Supporting | [File Upload and Download](skills/wf-api-integration-enhanced/references/supporting-service/file-upload-download/README.md) | 2 | Upload file (Base64), get temporary download URL |
| Supporting | [Confirmation Letter](skills/wf-api-integration-enhanced/references/supporting-service/confirmation-letters/README.md) | 2 | Create confirmation letter download task, query task and link |
| Supporting | [Request for Information](skills/wf-api-integration-enhanced/references/supporting-service/request-for-information/README.md) | 3 | Request for Information |
| Supporting | [Trade Order Management](skills/wf-api-integration-enhanced/references/supporting-service/trade-orders/README.md) | 3 | Submit a trade order batch, query batch status, and query available CNY conversion quota |

The [module and endpoint index](skills/wf-api-integration-enhanced/references/routing.md#module-and-endpoint-index) lists the available interfaces. The [decision tree](skills/wf-api-integration-enhanced/references/routing.md#quick-decision-tree) maps a business question to a module, and each module `README.md` lists its endpoint guides.

---

## Quick Start

With Node.js 22.20 or later, run this command from your project and select the skill for your API version and your coding agent.

```bash
npx skills add https://github.com/ant-intl/wf-ai-tools
```

To install the Enhanced Skill directly for Claude Code:

```bash
npx skills add https://github.com/ant-intl/wf-ai-tools --skill wf-api-integration-enhanced --agent claude-code
```

Add `--list` to the first command to preview the available Skills.

Ask your agent for the endpoint you need. Each endpoint's JSON Schema defines the payload fields and their descriptions. Its guide covers the operation, authentication, examples, and scenario-specific rules. The [TypeScript RSA example](examples/rsa.ts) illustrates request signing, raw response verification, and a signed webhook acknowledgment.

- [Classic API integration](skills/wf-api-integration-classic/references/common/README.md)
- [Enhanced API integration](skills/wf-api-integration-enhanced/references/common/README.md)

## Repository Layout

```text
skills/       Classic and Enhanced Agent Skills
examples/     TypeScript RSA signing and verification example
src/skills/   Skill catalog and installer
src/cli.ts    Installer CLI entry point
test/         Offline tests
```

## Common Ground

For RSA256 in either API version, use `SHA256withRSA`, a PKCS#8 private key, an X.509 WorldFirst public key, and the applicable `keyVersion` in the `Signature` header. Verify signatures against the original response or webhook bytes before parsing.

Security rules that apply to any generated code:

- **Keys never in source** — load from file paths, environment variables or a secrets manager; keep `.pem` files out of version control.
- **Idempotency on writes** — fund-moving operations carry a unique request ID; retrying with the same ID and identical payload must be safe.
- **Never assume a final result** — confirm via inquiry endpoints or async notifications; an unknown outcome is queried, not blindly re-sent with a new ID.
- **Environment isolation** — sandbox and production use different client IDs and key pairs; HTTPS only, no plaintext logging of keys or full response bodies.

## Notes

- Generated code is a starting point: verify business logic, amounts, currencies and status handling in your own review.
- Where a guide and the live WF documentation disagree, follow the live documentation and raise it so the skill can be corrected.
- Add new modules and endpoints under the owning skill's `references/` directory. Keep the routing reference, endpoint guide, and JSON Schema aligned.
- When editing `examples/rsa.ts`, update both Skills' bundled `references/common/rsa-example.ts` files from that source. Tests verify that the copies match.

## License

Maintainers can run `npm ci`, `npm test`, and `npm pack --dry-run` to check types, endpoint contracts, installation, and package contents.

[MIT-0](LICENSE)

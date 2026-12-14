<p align="center">
  <img alt="WF API 集成技能" src="resources/logos/wf-api-skill-logo.svg" width="80" height="80">
</p>

<p align="center">
  <a href="https://github.com/trending">
    <img src="https://img.shields.io/badge/WorldFirst-API%20%E9%9B%86%E6%88%90-blue?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg=="/>
  </a>
</p>

[![License: MIT-0](https://img.shields.io/badge/License-MIT--0-blue.svg)](LICENSE)
[![技能数量](https://img.shields.io/badge/%E6%8A%80%E8%83%BD-2%20%E4%B8%AA-green)](#%E8%AF%A5%E9%80%89%E5%93%AA%E4%B8%AA%E6%8A%80%E8%83%BD)
[![操作数量](https://img.shields.io/badge/%E6%93%8D%E4%BD%9C-118%20%E4%B8%AA-orange)](#%E8%AF%A5%E9%80%89%E5%93%AA%E4%B8%AA%E6%8A%80%E8%83%BD)

🌐 **语言 / Language:** [English](README.md) | [中文](README_zh.md)

# WorldFirst API 集成技能

为 AI 编码助手提供万里汇（WorldFirst，下称 WF）接口指引、JSON Schema、认证和 Webhook 处理规则。Agent 优先使用用户指定的语言，否则根据目标工程选择语言，并复用工程现有的库实现 HTTPS 调用。

本仓库提供 Classic 和 Enhanced 两个 API 集成技能。

## 该选哪个技能

按需要接入的接口前缀选择对应技能。

| | **WorldFirst Classic API** | **WorldFirst Enhanced API** |
|---|---|---|
| 目录 | [`wf-api-integration-classic/`](skills/wf-api-integration-classic/) | [`wf-api-integration-enhanced/`](skills/wf-api-integration-enhanced/) |
| 描述 | 接入 Classic 转账、付款、收款人管理、账户、账单和贸易订单。 | 接入 Enhanced 全球收款账户、二级商户管理、单笔和批量付款、发卡、外汇及报表。 |
| 接口前缀 | `/amsin/api/v1/business/*` | `/api/open/v1/*`（Enhanced API） |
| 支持语言 | 任意支持 HTTPS 的语言 | 任意支持 HTTPS 的语言 |
| 模块 / 操作 | 6 / 26 | 27 / 92 |
| 技能入口 | [SKILL.md](skills/wf-api-integration-classic/SKILL.md) | [SKILL.md](skills/wf-api-integration-enhanced/SKILL.md) |

> 不确定自己走哪个前缀？查一下 WF 开户材料里的 endpoint 与凭证。

---

## WorldFirst Classic API

面向 `/amsin/api/v1/business/*` 的资金与账户能力。

| 业务域 | 模块 | 接口数 | 能力 |
|---|---|---|---|
| 资金划转 | [转账](skills/wf-api-integration-classic/references/transfer/README.md) | 4 | 汇率手续费咨询、WF 账户间划转、结果查询、结果通知 |
| 付款 | [全球分发](skills/wf-api-integration-classic/references/payout/README.md) | 4 | 代发咨询、付款到银行卡/电子钱包、结果查询、结果通知 |
| 收款人 | [收款人管理](skills/wf-api-integration-classic/references/beneficiary/README.md) | 6 | 卡模板查询、绑定/删除/编辑、列表查询、绑定结果通知 |
| 账户 | [账户管理](skills/wf-api-integration-classic/references/account-management/README.md) | 7 | 账户信息、余额、结汇额度、子账号、店铺，及充值与余额变动通知 |
| 账单与报告 | [账单管理](skills/wf-api-integration-classic/references/statement-management/README.md) | 2 | 交易流水列表与详情 |
| 贸易单证 | [交易信息管理](skills/wf-api-integration-classic/references/trade-order/README.md) | 3 | 上传交易订单（B2C 结汇 / B2B 关联）、结果查询、异步通知 |

接口级参数、示例与错误码见各模块下 `<接口>/GUIDE.md`；模块级流程、枚举与注意事项见模块 `README.md`。

---

## WorldFirst Enhanced API

面向 Enhanced API（`/api/open/v1/*`），提供逐接口指引、请求和响应 Schema，以及 API Key 与 RSA 认证规则。

Enhanced 的 92 个操作对应 91 个不同的 HTTP 方法与路径组合。账户信息查询和二级商户查询共用 `POST /api/open/v1/accounts/query`，各自有独立的请求契约。

| 业务域 | 模块 | 接口数 | 能力 |
|---|---|---|---|
| 身份验证 | [授权管理（OAuth2）](skills/wf-api-integration-enhanced/references/authorization/oauth2/README.md) | 3 | 发起授权、换取访问令牌、撤销令牌 |
| 身份验证 | [协议授权](skills/wf-api-integration-enhanced/references/authorization/agreements/README.md) | 2 | 为指定业务场景授予或取消商户授权 |
| 账户 | [余额管理](skills/wf-api-integration-enhanced/references/accounts/balance/README.md) | 2 | 查询账户余额、余额变动历史 |
| 账户 | [全球收款账户](skills/wf-api-integration-enhanced/references/accounts/global-accounts/README.md) | 5 | 开通、查询、更新、关闭全球收款账户，及列表分页 |
| 账户 | [账户管理](skills/wf-api-integration-enhanced/references/accounts/account-information/README.md) | 3 | 查询账户信息和关联店铺，分页查看店铺 |
| 收款 | [收款](skills/wf-api-integration-enhanced/references/receiving/deposits/README.md) | 2 | 收款记录列表与详情 |
| 平台 | [二级商户管理](skills/wf-api-integration-enhanced/references/connected/connected-accounts/README.md) | 4 | 二级商户入驻、查询详情、分页查询和关闭 |
| 平台 | [余额代扣](skills/wf-api-integration-enhanced/references/connected/charge/README.md) | 3 | 发起扣款、查询扣款结果和列表 |
| 平台 | [推荐](skills/wf-api-integration-enhanced/references/connected/referral/README.md) | 2 | 创建邀请链接、查询邀请和授权状态 |
| 全球分发 | [收款人](skills/wf-api-integration-enhanced/references/payouts/beneficiaries/README.md) | 7 | 卡模板查询、创建/查询/列表/更新/删除收款人、信息校验 |
| 全球分发 | [单笔付款](skills/wf-api-integration-enhanced/references/payouts/payouts/README.md) | 4 | 代发咨询、发起代发、结果查询，及单笔或批量付款列表 |
| 全球分发 | [批量付款](skills/wf-api-integration-enhanced/references/payouts/batch-payouts/README.md) | 9 | 批量付款 |
| 外汇 | [外汇报价](skills/wf-api-integration-enhanced/references/foreign-exchange/quote/README.md) | 3 | 实时汇率、历史汇率、创建绑定报价 |
| 外汇 | [外汇交易](skills/wf-api-integration-enhanced/references/foreign-exchange/deal/README.md) | 5 | 创建/查询/取消交易、交易列表、保证金追缴记录 |
| 外汇 | [外汇交割](skills/wf-api-integration-enhanced/references/foreign-exchange/settlement/README.md) | 3 | 创建交割、查询交割和查询交割列表 |
| 外汇 | [参考信息](skills/wf-api-integration-enhanced/references/foreign-exchange/reference/README.md) | 2 | 交易日历、支持的币种对查询 |
| 卡产品 | [持卡人管理](skills/wf-api-integration-enhanced/references/issuing/cardholders/README.md) | 4 | 持卡人注册与 KYC 审核、查询、列表、删除 |
| 卡产品 | [额度管理](skills/wf-api-integration-enhanced/references/issuing/budget/README.md) | 6 | 预算账户创建/查询/列表、入金、出金、每日余额 |
| 卡产品 | [OTP管理](skills/wf-api-integration-enhanced/references/issuing/otp-management/README.md) | 2 | 查询、更新 3DS OTP 是否通过 API 投递 |
| 卡产品 | [卡管理](skills/wf-api-integration-enhanced/references/issuing/cards-management/README.md) | 5 | 卡片管理 |
| 卡产品 | [账单管理](skills/wf-api-integration-enhanced/references/issuing/transactions/README.md) | 1 | 查询卡交易记录 |
| 对账与报表 | [账务账单](skills/wf-api-integration-enhanced/references/reporting/statement-report/README.md) | 2 | 对账单列表与单笔详情 |
| 对账与报表 | [报表下载](skills/wf-api-integration-enhanced/references/reporting/download-report/README.md) | 3 | 报表下载 |
| 管理工具 | [文件上传下载](skills/wf-api-integration-enhanced/references/supporting-service/file-upload-download/README.md) | 2 | Base64 上传文件、获取临时下载链接 |
| 管理工具 | [凭证管理](skills/wf-api-integration-enhanced/references/supporting-service/confirmation-letters/README.md) | 2 | 创建确认函下载任务、查询任务状态与链接 |
| 管理工具 | [材料补充](skills/wf-api-integration-enhanced/references/supporting-service/request-for-information/README.md) | 3 | 查询待补充材料并提交答复 |
| 管理工具 | [贸易材料管理](skills/wf-api-integration-enhanced/references/supporting-service/trade-orders/README.md) | 3 | 提交贸易订单批次、查询处理状态和查询可用结汇额度 |

[模块与接口索引](skills/wf-api-integration-enhanced/references/routing.md#module-and-endpoint-index)列出可用接口。[快速决策树](skills/wf-api-integration-enhanced/references/routing.md#quick-decision-tree)将业务场景映射到模块，各模块的 `README.md` 列出对应的接口指引。

---

## 快速开始

使用 Node.js 22.20 或更新版本。在目标工程运行下列命令，按 API 版本选择 Skill，再选择要安装到的 Agent。

```bash
npx skills add https://github.com/ant-intl/wf-ai-tools
```

为 Claude Code 直接安装 Enhanced Skill：

```bash
npx skills add https://github.com/ant-intl/wf-ai-tools --skill wf-api-integration-enhanced --agent claude-code
```

在第一条命令后加 `--list` 可以预览可安装的 Skill。

向 Agent 描述要接入的接口。JSON Schema 提供字段结构和释义，接口指南保留调用方式、认证、示例及场景规则。Agent 根据这些信息用目标工程的语言实现请求。[TypeScript RSA 参考示例](examples/rsa.ts) 展示请求签名、响应原文验签和 Webhook 应答签名。

- [Classic API 接入](skills/wf-api-integration-classic/references/common/README.md)
- [Enhanced API 接入](skills/wf-api-integration-enhanced/references/common/README.md)

## 仓库结构

```text
skills/       Classic 和 Enhanced Skill
examples/     TypeScript RSA 签名与验签参考示例
src/skills/   Skill 目录与安装逻辑
src/cli.ts    安装器命令入口
test/         离线测试
```

## 共同底座

两个 API 版本的 RSA256 方案均使用 `SHA256withRSA`、PKCS#8 私钥和 X.509 万里汇公钥。按应用配置在 `Signature` 头中填写 `keyVersion`，解析响应或异步通知前，使用原始字节验签。

适用于任何生成代码的安全底线：

- **密钥不入代码** — 通过文件路径、环境变量或密钥管理服务加载，`.pem` 文件不得提交版本库。
- **写操作幂等** — 资金类操作携带唯一请求 ID；用同一 ID 且参数完全一致重试必须安全。
- **结果不可假定** — 最终状态以查询接口或异步通知为准；结果未知时先查证，禁止换新 ID 重复发起。
- **环境隔离** — 沙箱与生产使用不同 clientId 与密钥对；仅走 HTTPS；密钥与完整响应体不得出现在日志中。

## 注意事项

- 生成代码是起点而非终点：业务逻辑、金额与币种精度、状态流转需自行复核。
- 若技能文档与 WF 线上文档不一致，以线上文档为准，并反馈以便修正技能内容。
- 新增模块或接口放在所属技能的 `references/` 下，并同步更新路由文档、接口指引与 JSON Schema。
- 更新 `examples/rsa.ts` 时，将同一份源码同步到两个 Skill 的 `references/common/rsa-example.ts`。测试会检查它们是否一致。

## 许可

维护者可运行 `npm ci`、`npm test` 与 `npm pack --dry-run`，检查类型、接口契约、安装和发布内容。

[MIT-0](LICENSE)

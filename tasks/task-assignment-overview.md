# Task Assignment Overview — AWS Serverless Task Manager
> **Timeline:** 20/05 → 01/06/2026 (2 tuần)
> **Team:** 3 người — A (Leader), B (Backend+Infra), C (Frontend+Hosting+Monitor)
> **Đề:** CSC11006 Cloud Computing Project 2

---

## Terraform ownership (chốt)

```text
terraform/
├── versions.tf          ← A (DONE)
├── provider.tf          ← A (DONE)
├── variables.tf         ← A (DONE, extend khi cần)
├── locals.tf            ← A (DONE)
├── outputs.tf           ← A (update khi B, C thêm resource)
│
├── network.tf           ← B
├── dynamodb.tf          ← B
├── iam.tf               ← B
├── lambda.tf            ← B
│
├── api-gateway.tf       ← C
├── s3-cloudfront.tf     ← C
├── monitoring.tf        ← C
│
├── cognito.tf           ← A
├── budget.tf            ← A
└── env/dev.tfvars.example ← A (DONE)
```

> ⚠️ **Rule:** B và C chạy `terraform plan` để verify. **Chỉ A chạy `terraform apply`** — báo team trước mỗi lần apply.

---

## Role summary

| Person | Terraform | Code | Evidence | Report |
|---|---|---|---|---|
| **A — Leader** | `cognito.tf`, `budget.tf` | Docs, architecture | SE-1→4, CO-1→2, COST-1→3 | Review + video demo |
| **B — Backend** | `network.tf`, `dynamodb.tf`, `iam.tf`, `lambda.tf` | 4 Lambda handlers + seed data | NE-1→4, IM-1→3, MON-5→6 | VPC Endpoint + Lambda scaling |
| **C — Frontend** | `api-gateway.tf`, `s3-cloudfront.tf`, `monitoring.tf` | Frontend 7 files + filters | CO-3→4, MON-1→4 | Request flow + CDN/OAC |

---

## Gantt chart

```mermaid
gantt
    title 2-Week Sprint (20/05 → 01/06)
    dateFormat  YYYY-MM-DD
    axisFormat  %d/%m

    section A — Leader
    A01 AWS setup + invite team          :a1, 2026-05-20, 1d
    A02 GitHub invite + branch rules     :a2, 2026-05-20, 1d
    A03 Architecture docs                :a3, 2026-05-21, 2d
    A04 cognito.tf                       :a4, 2026-05-22, 2d
    A05 Test users (alice, bob)          :a5, after a4, 1d
    A06 Review B PR + terraform apply    :a6, 2026-05-25, 1d
    A07 budget.tf                        :a7, 2026-05-27, 1d
    A08 Review C PR + apply              :a8, 2026-05-28, 1d
    A09 Evidence SE/CO/COST              :crit, a9, 2026-05-29, 2d
    A10 Video demo                       :a10, 2026-05-31, 1d
    A11 Final review + submit            :crit, a11, 2026-06-01, 1d

    section B — Backend + Infra
    B01 Setup AWS CLI + clone            :b1, 2026-05-20, 1d
    B02 network.tf                       :b2, 2026-05-21, 1d
    B03 dynamodb.tf                      :b3, 2026-05-21, 1d
    B04 iam.tf                           :b4, 2026-05-22, 1d
    B05 4 Lambda handlers                :b5, 2026-05-22, 3d
    B06 lambda.tf                        :b6, 2026-05-24, 1d
    B07 PR review                        :b7, 2026-05-25, 1d
    B08 Seed data + smoke test           :b8, 2026-05-26, 2d
    B09 Evidence NE/IM                   :b9, 2026-05-29, 1d
    B10 Report VPC Endpoint + Scaling    :b10, 2026-05-30, 1d

    section C — Frontend + Hosting
    C01 Setup AWS CLI + clone            :c1, 2026-05-20, 1d
    C02 Login page + auth.js             :c2, 2026-05-21, 2d
    C03 CRUD UI + tasks.js + ui.js       :c3, 2026-05-22, 2d
    C04 api.js + JWT integration         :c4, 2026-05-24, 1d
    C05 api-gateway.tf                   :c5, 2026-05-24, 2d
    C06 PR review                        :c6, 2026-05-25, 1d
    C07 Filter UI (priority + date)      :c7, 2026-05-26, 1d
    C08 s3-cloudfront.tf                 :c8, 2026-05-26, 2d
    C09 Upload frontend + verify CF      :c9, after c8, 1d
    C10 monitoring.tf (dashboard + alarms):c10, 2026-05-28, 2d
    C11 Evidence CO/MON                  :c11, 2026-05-29, 1d
    C12 Report Request flow + CDN        :c12, 2026-05-30, 1d
```

---

## Dependency flow

```mermaid
graph LR
    A01[A01 AWS Setup] --> B01 & C01
    A04[A04 cognito.tf] --> A05[A05 Test Users]
    B02[B02 network.tf] --> B04[B04 iam.tf]
    B03[B03 dynamodb.tf] --> B04
    B04 --> B05[B05 Lambda code]
    B05 --> B06[B06 lambda.tf]
    B06 --> B07[B07 PR]
    A04 --> B07
    B07 --> A06[A06 Apply Rd1]
    A06 --> B08[B08 Seed+Smoke]
    C04[C04 api.js] --> C05[C05 api-gateway.tf]
    B06 --> C05
    C05 --> C06[C06 PR]
    C06 --> A08[A08 Apply Rd2]
    A08 --> C09[C09 Verify CF]
    C08[C08 s3-cf.tf] --> C09
    C09 --> A09[A09 Evidence SE]
    C10[C10 monitoring.tf] --> C11[C11 Evidence MON]
    A07[A07 budget.tf] --> A09
    A09 --> A10[A10 Video]
    B09[B09 Evidence NE/IM] --> A11[A11 Submit]
    C11 --> A11
    B10 & C12 --> A11
    A10 --> A11
```

---

## Terraform apply order (Leader A)

```text
Round 1 — sau khi A04 + B07 PR merge (~25/05):
  resources: network, dynamodb, iam, lambda, cognito
  verify:    Lambda VpcConfig, DynamoDB GW Endpoint, Cognito User Pool active

Round 2 — sau khi C06 PR merge (~26/05):
  resources: api-gateway
  verify:    curl no-token → 401, curl valid-token → 200

Round 3 — sau khi C08 + A07 (~28/05):
  resources: s3-cloudfront, budget
  verify:    S3 direct → 403, CloudFront → 200, Budget page active

Round 4 — sau khi C10 (~30/05):
  resources: monitoring
  verify:    Dashboard data, 2 alarms active, SNS email confirmed
```

---

## Rubric coverage

| Hạng mục | % | Tasks |
|---|---|---|
| Chức năng 4 CRUD + filters | 20% | B05, C02–C04, C07, B08 |
| Triển khai Đám mây | 25% | B02–B06, A04, C05, C08 |
| Hiểu biết Kiến trúc | 20% | B10 + C12 (report), A03 (arch docs) |
| Giám sát | 10% | C10 |
| Hiệu quả Chi phí | 15% | B02 (no NAT), B06 (reserved concurrency), A07 |
| Tài liệu | 10% | A03, B10, C12, GenAI log, A10 (video) |

---

*Chi tiết từng người: xem [tasks-person-A.md](file:///C:/Users/tdtho/.gemini/antigravity-ide/brain/a4f77460-f97d-4384-83f4-a992d00f7b20/tasks-person-A.md) · [tasks-person-B.md](file:///C:/Users/tdtho/.gemini/antigravity-ide/brain/a4f77460-f97d-4384-83f4-a992d00f7b20/tasks-person-B.md) · [tasks-person-C.md](file:///C:/Users/tdtho/.gemini/antigravity-ide/brain/a4f77460-f97d-4384-83f4-a992d00f7b20/tasks-person-C.md)*

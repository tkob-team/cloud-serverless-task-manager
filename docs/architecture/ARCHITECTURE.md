# Architecture — Cloud Serverless Task Manager

> **Region:** `ap-southeast-1` (Singapore) — bắt buộc nhất quán toàn bộ project.

---

## 1. Sơ đồ hệ thống tổng quan

```mermaid
graph TB
    subgraph Internet
        Browser["🌐 Browser\n(User)"]
    end

    subgraph AWS["AWS Cloud — ap-southeast-1"]
        subgraph CDN["Hosting Layer"]
            CF["☁️ CloudFront Distribution\n(d1abc.cloudfront.net)\nHTTPS only, redirect HTTP"]
            OAC["🔑 Origin Access Control\n(Sig V4 signing)"]
            S3["🗄️ Private S3 Bucket\nBlock Public Access: ON\nChỉ CF OAC được đọc"]
        end

        subgraph Auth["Authentication"]
            Cognito["👤 Cognito User Pool\n+ App Client (no secret)\nJWT ID Token, 1h TTL"]
        end

        subgraph API["API Layer"]
            APIGW["🚪 API Gateway REST API\nstage: prod\nThrottle: 100 rps / Burst: 50"]
            Authorizer["🛡️ Cognito Authorizer\nValidates JWT ID Token\nInjects claims → Lambda event"]
        end

        subgraph VPC["Custom VPC 10.0.0.0/16 — Private (No Internet)"]
            subgraph SubA["Private Subnet AZ-a (10.0.1.0/24)"]
                L1["λ get-tasks"]
                L2["λ create-task"]
            end
            subgraph SubB["Private Subnet AZ-b (10.0.2.0/24)"]
                L3["λ update-task"]
                L4["λ delete-task"]
            end
            Endpoint["🔌 DynamoDB Gateway Endpoint\nTraffic đi qua AWS backbone\nKhông ra internet"]
            SG["Security Group Lambda\nNo inbound / HTTPS egress only"]
        end

        subgraph DB["Database"]
            DDB["📦 DynamoDB TasksTable\nPK: taskId (String)\nGSI: userId-index\nBilling: PAY_PER_REQUEST"]
        end

        subgraph Ops["Observability"]
            CW["📊 CloudWatch\nLogs + Dashboard + Alarms"]
            SNS["📧 SNS Topic\nEmail alerts"]
            Budget["💰 Budget $0.01\nMonthly cost guard"]
        end
    end

    Browser -->|"HTTPS GET /index.html"| CF
    CF --> OAC
    OAC -->|"Signed request (Sig V4)"| S3

    Browser -->|"Login (email + password)"| Cognito
    Cognito -->|"JWT ID Token"| Browser

    Browser -->|"HTTPS + Authorization: Bearer JWT"| APIGW
    APIGW --> Authorizer
    Authorizer -->|"Validate JWT"| Cognito
    Authorizer -->|"Inject claims"| APIGW
    APIGW --> L1 & L2 & L3 & L4
    L1 & L2 & L3 & L4 --- SG
    L1 & L2 & L3 & L4 --> Endpoint
    Endpoint --> DDB

    L1 & L2 & L3 & L4 --> CW
    CW --> SNS
```

---

## 2. Request flow chi tiết

### Flow 1: Tải ứng dụng (Static assets)

```
Browser
  → HTTPS GET https://d1abc.cloudfront.net/
  → CloudFront edge (cache MISS lần đầu)
  → OAC ký request bằng Signature V4
  → S3 GetObject /index.html (chỉ CF mới có quyền)
  → CloudFront cache response tại edge
  → Browser nhận HTML, tải CSS + JS
```

### Flow 2: Đăng nhập

```
Browser
  → Cognito SDK: authenticateUser(email, password)
  → Cognito xác thực, phát JWT ID Token (1 giờ TTL)
  → Browser lưu token vào sessionStorage
```

### Flow 3: CRUD API (đại diện: POST /tasks)

```
Browser
  → POST /prod/tasks
  → Header: Authorization: Bearer <JWT>
  → API Gateway nhận request
  → Cognito Authorizer: validate JWT signature + expiry + audience
      ← Lấy public keys từ Cognito JWKS endpoint (cached)
  → API Gateway inject claims (sub = userId) vào event.requestContext
  → Invoke create-task Lambda (inside Private Subnet)
  → Lambda: parse body → validate → generate taskId → PutItem
  → DynamoDB qua Gateway Endpoint (traffic nội bộ AWS, không ra internet)
  → 201 Created + task JSON
```

---

## 3. Responsibility matrix — Mỗi service làm đúng 1 việc

| Service | Làm | KHÔNG làm |
|---|---|---|
| **CloudFront** | Serve static files qua HTTPS, cache tại edge | Xử lý API, auth user |
| **OAC** | Ký request CF→S3 bằng Sig V4 | Proxy, lưu data |
| **S3** | Lưu HTML/CSS/JS | Serve trực tiếp (Block Public Access ON) |
| **Cognito** | Xác thực user, phát JWT | Lưu task data, xử lý API |
| **API Gateway** | Route → Lambda, apply auth + throttle + CORS | Business logic |
| **Cognito Authorizer** | Validate JWT mỗi request | Authenticate user (việc của Cognito) |
| **Lambda (x4)** | Business logic CRUD, validate, ownership check | Routing |
| **DynamoDB** | Lưu tasks, Query theo userId-index GSI | Filter nếu không có GSI |
| **Gateway Endpoint** | Route traffic Lambda→DDB qua AWS backbone | Server, proxy |
| **IAM Role (x4)** | Cho phép Lambda thao tác DDB/CW/ENI | End-user auth |
| **CloudWatch** | Logs, metrics, dashboard, alarms | Block request |
| **SNS** | Fanout alarm → email | Trigger Lambda |

> **Debug rule:** Khi lỗi, trace theo thứ tự: Browser → CloudFront → API GW → Authorizer → Lambda → DynamoDB.

---

## 4. API Contract

### Base URL

```
https://<api-id>.execute-api.ap-southeast-1.amazonaws.com/prod
```

### Headers bắt buộc (mọi request trừ OPTIONS)

```
Authorization: Bearer <Cognito ID Token>
Content-Type: application/json
```

### Endpoints

| Method | Path | Mô tả | Lambda |
|---|---|---|---|
| GET | /tasks | Lấy tất cả task của user hiện tại | get-tasks |
| POST | /tasks | Tạo task mới | create-task |
| PUT | /tasks/{id} | Cập nhật task (ownership check) | update-task |
| DELETE | /tasks/{id} | Xoá task (ownership check) | delete-task |
| OPTIONS | /tasks | CORS preflight | Mock (API GW) |
| OPTIONS | /tasks/{id} | CORS preflight | Mock (API GW) |

### POST /tasks — Request body

```json
{
  "title":       "string (required, 1-200 ký tự)",
  "description": "string (optional, max 1000)",
  "priority":    "high | medium | low (required)",
  "dueDate":     "YYYY-MM-DD (required)",
  "status":      "pending | done (required)"
}
```

### Error codes

| HTTP | Code | Khi nào |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Thiếu field, sai enum |
| 400 | `INVALID_JSON` | Body không parse được |
| 401 | *(API GW tự trả)* | Token missing/expired/invalid |
| 403 | `OWNERSHIP_ERROR` | userId JWT ≠ userId task |
| 404 | `NOT_FOUND` | taskId không tồn tại |
| 500 | `INTERNAL_ERROR` | Lambda exception |

### CORS headers (Lambda phải trả trong mọi response)

```
Access-Control-Allow-Origin:  https://<cloudfront-domain>.cloudfront.net
Access-Control-Allow-Headers: Content-Type,Authorization
Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS
```

---

## 5. DynamoDB Schema

### Table config

```
Table name:   task-manager-dev-tasks
Billing mode: PAY_PER_REQUEST
Hash key:     taskId (String)
Sort key:     (none)

GSI:
  Name:        userId-index
  Hash key:    userId (String)
  Projection:  ALL
```

### Item schema

```json
{
  "taskId":      "UUID v4 — crypto.randomUUID()",
  "userId":      "JWT claims.sub — KHÔNG lấy từ request body",
  "title":       "string",
  "description": "string | undefined",
  "priority":    "high | medium | low",
  "dueDate":     "YYYY-MM-DD",
  "status":      "pending | done",
  "createdAt":   "ISO 8601",
  "updatedAt":   "ISO 8601 — chỉ set khi update"
}
```

### Query patterns

| Operation | Key used | DynamoDB operation |
|---|---|---|
| GET /tasks | `userId` → userId-index GSI | `Query` (KeyConditionExpression) |
| POST /tasks | `taskId` (new) | `PutItem` |
| PUT /tasks/{id} | `taskId` → GetItem (ownership) + UpdateItem | `GetItem` + `UpdateItem` |
| DELETE /tasks/{id} | `taskId` → GetItem (ownership) + DeleteItem | `GetItem` + `DeleteItem` |

> ⚠️ **Không dùng Scan** — vi phạm rubric performance. Luôn dùng Query với GSI.

---

## 6. IAM Least Privilege — 4 roles riêng biệt

| Role | DynamoDB Actions | Resource |
|---|---|---|
| get-tasks-role | `dynamodb:Query` | `<table-arn>/index/userId-index` |
| create-task-role | `dynamodb:PutItem` | `<table-arn>` |
| update-task-role | `dynamodb:GetItem`, `dynamodb:UpdateItem` | `<table-arn>` |
| delete-task-role | `dynamodb:GetItem`, `dynamodb:DeleteItem` | `<table-arn>` |

Mỗi role còn cần: `AWSLambdaVPCAccessExecutionRole` (để Lambda tạo ENI trong private subnet).

> ⚠️ **Không dùng `*` trong Action hoặc Resource** — rubric trừ điểm.

---

## 7. Network — Private VPC, không có NAT Gateway

```
VPC CIDR:    10.0.0.0/16
Subnet AZ-a: 10.0.1.0/24 (private)
Subnet AZ-b: 10.0.2.0/24 (private)

DynamoDB Gateway Endpoint:
  Service:         com.amazonaws.ap-southeast-1.dynamodb
  Type:            Gateway (free, không phải Interface)
  Route table:     private RT → pl-xxx (DDB prefix list) → vpce-xxx

Lambda Security Group:
  Inbound:  (none)
  Outbound: TCP 443 → 0.0.0.0/0 (cho AWS service calls qua Gateway Endpoint)
```

**Lý do không có NAT Gateway:** NAT Gateway tốn $0.045/giờ ≈ $32/tháng. Lambda truy cập DynamoDB qua Gateway Endpoint (miễn phí). Không cần internet access trong private subnet.

# Evidence Collection Guide

> Hướng dẫn chụp minh chứng cho từng tiêu chí rubric.
> **Lưu tất cả vào folder `evidence/` theo cấu trúc bên dưới — không commit lên Git.**

---

## Cấu trúc folder

```
evidence/
├── SE/          ← Security: Cognito, HTTPS
│   ├── SE-1-cognito-user-pool.png
│   ├── SE-2-cognito-app-client.png
│   ├── SE-3-https-cloudfront.png
│   └── SE-4-s3-block-public.png
├── NE/          ← Network: VPC, private subnets, Gateway Endpoint
│   ├── NE-1-vpc.png
│   ├── NE-2-lambda-vpc.png
│   ├── NE-3-route-table-endpoint.png
│   └── NE-4-no-nat-gateway.png
├── IM/          ← IAM: 4 roles, least privilege
│   ├── IM-1-iam-roles-list.png
│   ├── IM-2-policy-json-no-wildcard.png
│   └── IM-3-lambda-execution-role.png
├── CO/          ← Cognito Auth: 401 without token, 200 with token
│   ├── CO-3-no-token-401.png
│   └── CO-4-valid-token-200.png
├── MON/         ← Monitoring: Dashboard, Alarms, SNS, Logs
│   ├── MON-1-cloudwatch-dashboard.png
│   ├── MON-2-lambda-error-alarm.png
│   ├── MON-3-api-5xx-alarm.png
│   ├── MON-4-sns-confirmed.png
│   ├── MON-5-success-log.png
│   └── MON-6-error-log.png
├── COST/        ← Cost: Budget, no NAT, PAY_PER_REQUEST
│   ├── COST-1-budget-alert.png
│   └── COST-2-dynamodb-on-demand.png
└── DEMO/        ← Video demo + screenshot UI
    ├── demo-video.mp4
    ├── ui-task-list.png
    ├── ui-create-task.png
    └── ui-filter.png
```

---

## Tạo folder structure

Chạy lệnh này một lần trong root repo:

```powershell
# Từ cloud-serverless-task-manager/
New-Item -ItemType Directory -Force -Path @(
  "evidence/SE",
  "evidence/NE",
  "evidence/IM",
  "evidence/CO",
  "evidence/MON",
  "evidence/COST",
  "evidence/DEMO"
)
```

---

## Hướng dẫn lấy từng evidence

### SE — Security

| ID | Nơi chụp | Phải thấy |
|---|---|---|
| **SE-1** | AWS Console → Cognito → User Pools | User pool tên `task-manager-dev-user-pool` |
| **SE-2** | User Pool → App clients | App client không có client secret |
| **SE-3** | CloudFront → Distribution → Domain | URL `https://xxx.cloudfront.net` trả 200, `http://` redirect → `https://` |
| **SE-4** | S3 → bucket → Permissions → Block public access | Tất cả 4 options đang ON (bật) |

---

### NE — Network

| ID | Nơi chụp | Phải thấy |
|---|---|---|
| **NE-1** | VPC Console → Your VPCs | `task-manager-dev-vpc` với CIDR `10.0.0.0/16` |
| **NE-2** | Lambda → một function → Configuration → VPC | Subnets private + Security Group |
| **NE-3** | VPC → Route tables → private RT → Routes tab | Route: `pl-xxxxxx` (DynamoDB prefix) → `vpce-xxxx` |
| **NE-4** | VPC → NAT gateways | Danh sách trống hoặc không có NAT nào trong VPC này |

**Cách lấy NE-3 bằng CLI:**
```powershell
aws ec2 describe-route-tables --profile project2 `
  --filters "Name=tag:Name,Values=task-manager-dev-private-rt" `
  --query "RouteTables[0].Routes"
```

---

### IM — IAM

| ID | Nơi chụp | Phải thấy |
|---|---|---|
| **IM-1** | IAM → Roles → filter "task-manager" | 4 roles: get-tasks, create-task, update-task, delete-task |
| **IM-2** | Click 1 role → Permissions → JSON | Không có `"Action": "*"` hoặc `"Resource": "*"` |
| **IM-3** | Lambda → function → Configuration → Permissions | Execution role đúng với function (get-tasks dùng get-tasks-role) |

---

### CO — Cognito Auth

**CO-3: Gọi không có token → phải 401**

```powershell
# Thay bằng API URL thật sau khi deploy
$API = "https://<api-id>.execute-api.ap-southeast-1.amazonaws.com/prod"
curl -i "$API/tasks"
# Phải thấy: HTTP/2 401
```

**CO-4: Gọi với token hợp lệ → phải 200**

```powershell
$TOKEN = "eyJ..."   # Lấy từ frontend sau khi đăng nhập
curl -i -H "Authorization: Bearer $TOKEN" "$API/tasks"
# Phải thấy: HTTP/2 200 + body tasks JSON
```

Chụp cả terminal output — đảm bảo thấy URL, status code, và response body.

---

### MON — Monitoring

| ID | Nơi chụp | Phải thấy |
|---|---|---|
| **MON-1** | CloudWatch → Dashboards → task-manager-dev-dashboard | Tối thiểu 5 widgets có data (không blank) |
| **MON-2** | CloudWatch → Alarms → task-manager-dev-lambda-errors | Alarm tồn tại, trạng thái OK hoặc ALARM |
| **MON-3** | CloudWatch → Alarms → task-manager-dev-api-5xx | Tương tự |
| **MON-4** | SNS → Topics → task-manager-dev-alerts → Subscriptions | Status = **Confirmed** (không phải PendingConfirmation) |
| **MON-5** | CloudWatch → Log groups → /aws/lambda/task-manager-dev-get-tasks → 1 log stream | Thấy dòng `REPORT RequestId: xxx Duration: xx ms` |
| **MON-6** | Gửi POST thiếu title → Lambda log | Thấy `VALIDATION_ERROR` trong log |

**Tạo traffic để có data trong dashboard:**
```powershell
$TOKEN = "eyJ..."
$API = "https://<api-id>..."
1..10 | ForEach-Object {
  Invoke-WebRequest -Uri "$API/tasks" -Headers @{Authorization = "Bearer $TOKEN"} | Out-Null
}
```

---

### COST — Cost

| ID | Nơi chụp | Phải thấy |
|---|---|---|
| **COST-1** | Billing → Budgets → project2-monthly-budget | Budget $0.01, email subscription Active |
| **COST-2** | DynamoDB → TasksTable → Overview | Billing mode: PAY_PER_REQUEST (không phải Provisioned) |

---

### DEMO — Video demo

Video phải demo đủ:
1. Mở browser → CloudFront URL → load trang
2. Đăng nhập bằng tài khoản test
3. Tạo 1 task mới (POST)
4. Xem danh sách task (GET)
5. Cập nhật 1 task (PUT)
6. Xoá 1 task (DELETE)
7. Filter theo priority hoặc due date

**Gợi ý tool record:** OBS Studio (miễn phí) hoặc Win + G (Xbox Game Bar trên Windows).

---

## Naming convention cho file evidence

```
<ID>-<mô-tả-ngắn>.png

Ví dụ:
  NE-1-vpc.png
  IM-2-policy-json-no-wildcard.png
  MON-5-success-log.png
```

Đặt tên chuẩn để dễ reference trong báo cáo.

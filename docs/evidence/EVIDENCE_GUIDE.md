# Evidence Collection Guide — Theo Yêu cầu Đề bài PROJECT2

> **16 mục bằng chứng bắt buộc** theo rubric. Thiếu bất kỳ mục nào bị trừ điểm dù hệ thống hoạt động đúng.  
> Lưu file theo đúng tên vào `evidence/<FOLDER>/` tương ứng.

---

## Cấu trúc folder (đề bài quy định)

```
evidence/
├── SE/       ← S3/CloudFront security (25% Triển khai Đám mây)
├── CO/       ← Cognito Auth (25% Triển khai Đám mây / Bảo mật)
├── NE/       ← Networking VPC (20% Hiểu biết Kiến trúc)
├── IM/       ← IAM Least Privilege (25% Triển khai Đám mây)
├── MON/      ← Monitoring (10% Giám sát)
├── COST/     ← Chi phí (15% Hiệu quả Chi phí)
└── DEMO/     ← Video + UI screenshots (20% Chức năng)
```

---

## SE — Bảo mật Frontend (4 mục bắt buộc)

| ID | Mục | Cách chụp | File lưu |
|---|---|---|---|
| **SE-1** | S3 Block Public Access — 4 checkbox ON | S3 → bucket `task-manager-dev-frontend-*` → **Permissions** tab | `SE/SE-1_s3_block_public_access.png` |
| **SE-2** | Truy cập trực tiếp S3 bị 403 | `curl -i https://<bucket>.s3.ap-southeast-1.amazonaws.com/index.html` | `SE/SE-2_s3_direct_403.png` |
| **SE-3** | CloudFront trả 200 | Mở browser → CloudFront domain → trang load | `SE/SE-3_cloudfront_200.png` |
| **SE-4** | OAC gắn vào CloudFront | CloudFront → Distribution → **Origins** → click origin → thấy "Origin access control settings" + tên OAC | `SE/SE-4_cloudfront_oac.png` |

---

## CO — Cognito Auth (4 mục bắt buộc)

| ID | Mục | Cách chụp | File lưu | Trạng thái |
|---|---|---|---|---|
| **CO-1** | Cognito User Pool đã tạo | Cognito → User Pools → thấy `task-manager-dev-user-pool` + Pool ID | `CO/CO-1_cognito_user_pool.png` | ❌ Chưa có |
| **CO-2** | API GW Authorizer cấu hình | API Gateway → `task-manager-dev-api` → **Authorizers** → thấy Cognito Authorizer + User Pool ARN | `CO/CO-2_api_gateway_authorizer.png` | ❌ Chưa có |
| **CO-3** | API không token → 401 | `curl -i <API_URL>/tasks` | `CO/CO-3_api_without_token_401.png` | ✅ Đã có |
| **CO-4** | API có token → 200 | `curl -i -H "Authorization: Bearer $TOKEN" <API_URL>/tasks` | `CO/CO-4_api_with_valid_token_200.png` | ✅ Đã có |

---

## NE — Networking (5 mục bắt buộc)

| ID | Mục | Cách chụp | File lưu | Trạng thái |
|---|---|---|---|---|
| **NE-1** | VPC Endpoint cho DynamoDB | VPC → **Endpoints** → thấy `com.amazonaws.ap-southeast-1.dynamodb`, Status: Available | `NE/NE-1_vpc_endpoint.png` | ❌ Chưa có |
| **NE-2** | Lambda có VpcConfig | Lambda → `task-manager-dev-get-tasks` → **Configuration** → **VPC** → thấy Subnets + SG | `NE/NE-2_lambda_vpc_config.png` | ❌ Chưa có |
| **NE-3** | Route table có Endpoint route | VPC → Route tables → private RT → **Routes** → thấy `pl-67a5400e` → `vpce-07aff50578b6663ad` | `NE/NE-3_route_table.png` | ❌ Chưa có |
| **NE-4** | Không có NAT Gateway | VPC → **NAT gateways** → danh sách trống hoặc toàn Deleted | `NE/NE-4_no_nat_gateway.png` | ❌ Chưa có |
| **NE-5** | Lambda log gọi DynamoDB thành công | CloudWatch → `/aws/lambda/task-manager-dev-get-tasks` → log stream → thấy `REPORT RequestId` 200, không có NetworkingError | `NE/NE-5_lambda_dynamodb_success_log.png` | ❌ Chưa có |

**Lệnh CLI lấy NE-3:**
```powershell
aws ec2 describe-route-tables --profile project2 `
  --filters "Name=tag:Name,Values=task-manager-dev-private-rt" `
  --query "RouteTables[0].Routes"
```

---

## IM — IAM Least Privilege (3 mục bắt buộc)

| ID | Mục | Cách chụp | File lưu | Trạng thái |
|---|---|---|---|---|
| **IM-1** | Hai IAM Roles riêng biệt | IAM → **Roles** → filter `task-manager` → thấy 4 roles (GetTasks, CreateTask, UpdateTask, DeleteTask) | `IM/IM-1_iam_roles_list.png` | ❌ Chưa có |
| **IM-2** | Policy JSON ARN cụ thể | Click 1 role → **Permissions** → expand inline policy → **JSON** → thấy DynamoDB ARN cụ thể trong Resource (không phải `*`) | `IM/IM-2_policy_json_no_wildcard.png` | ❌ Chưa có |
| **IM-3** | Lambda gắn Role đúng | Lambda → function → **Configuration** → **Permissions** → thấy Execution role = đúng role tương ứng | `IM/IM-3_lambda_execution_role.png` | ❌ Chưa có |

---

## MON — Monitoring (6 mục)

| ID | Mục | Cách chụp | File lưu | Trạng thái |
|---|---|---|---|---|
| **MON-1** | Dashboard 5+ widgets có data | CloudWatch → **Dashboards** → `task-manager-dev-dashboard` → thấy widgets có data thực | `MON/MON-1_*.png` | ✅ Đã có (2 ảnh) |
| **MON-2** | Lambda error alarm | CloudWatch → **Alarms** → `task-manager-dev-lambda-error-alarm` | `MON/MON-2_*.png` | ✅ Đã có (2 ảnh) |
| **MON-3** | API 5XX alarm | CloudWatch → **Alarms** → `task-manager-dev-api-5xx-alarm` | `MON/MON-3_*.png` | ✅ Đã có (2 ảnh) |
| **MON-4** | SNS email Confirmed | SNS → Topics → `task-manager-dev-alerts` → **Subscriptions** → Status = Confirmed | `MON/MON-4_sns_email_confirmed.png` | ✅ Đã có |
| **MON-5** | Lambda success log | CloudWatch → log group → log stream → thấy `REPORT RequestId:... Duration:... Billed Duration:... Memory Used:...` | `MON/MON-5_lambda_success_log.png` | ❌ Chưa có |
| **MON-6** | Lambda error log | Gửi POST thiếu title → CloudWatch log → thấy `VALIDATION_ERROR` hoặc stack trace | `MON/MON-6_lambda_error_log.png` | ❌ Chưa có |

**Tạo traffic để có log:**
```powershell
$API = "https://y4lsg5joo0.execute-api.ap-southeast-1.amazonaws.com/prod"
$TOKEN = "<lấy từ browser sau khi đăng nhập>"
# GET để có success log (NE-5 / MON-5)
curl -i -H "Authorization: Bearer $TOKEN" "$API/tasks"
# POST thiếu field để có error log (MON-6)
curl -i -X POST "$API/tasks" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"priority":"high"}'
```

---

## COST — Chi phí (3 mục)

| ID | Mục | Cách chụp | File lưu | Trạng thái |
|---|---|---|---|---|
| **COST-1** | AWS Budget $0.01 | Billing → **Budgets** → thấy `task-manager-dev-monthly-budget` + 2 thresholds (80%, 100%) | `COST/COST-1_aws_budget.png` | ❌ Cần apply budget.tf trước |
| **COST-2** | DynamoDB PAY_PER_REQUEST | DynamoDB → Tables → `task-manager-dev-tasks` → **Overview** → Billing mode: **On-demand** | `COST/COST-2_dynamodb_on_demand.png` | ❌ Chưa có |
| **COST-3** | Billing cost ≤ $0.01 | Billing Dashboard hoặc Cost Explorer → tổng chi phí dự án | `COST/COST-3_billing_cost.png` | ❌ Chưa có |

---

## DEMO — Video và UI

| ID | Mục | Yêu cầu | File lưu | Trạng thái |
|---|---|---|---|---|
| **DEMO-video** | Video demo đủ 7 bước | CloudFront load → Login → CREATE → GET → UPDATE → DELETE → Filter | `DEMO/demo-video.mp4` | ❌ Chưa có |
| **DEMO-2users** | DynamoDB có 2 users | DynamoDB → Items → thấy tasks của 2 userId khác nhau | `DEMO/dynamodb_2_users.png` | ❌ Chưa xác nhận |
| *CRUD screenshots* | 4 CRUD operations | APP-1_* | `DEMO/APP-1_*.png` | ✅ Đã có |
| *Filter screenshots* | Filter UI | APP-2_* | `DEMO/APP-2_*.png` | ✅ Đã có |

---

## Tóm tắt nhanh — Thứ tự chụp tối ưu (1 phiên làm việc)

```
1. [AWS Console - CloudFront]  SE-3, SE-4
2. [AWS Console - S3]          SE-1
3. [Terminal curl]             SE-2
4. [AWS Console - Cognito]     CO-1
5. [AWS Console - API GW]      CO-2
6. [AWS Console - VPC]         NE-1, NE-3, NE-4
7. [AWS Console - Lambda]      NE-2, IM-3
8. [AWS Console - IAM]         IM-1, IM-2
9. [Terminal curl]             Tạo traffic (GET + POST lỗi)
10. [AWS Console - CloudWatch] NE-5, MON-5, MON-6
11. [AWS Console - DynamoDB]   COST-2, DEMO-2users
12. [AWS Console - Billing]    COST-1 (sau khi apply budget.tf), COST-3
```

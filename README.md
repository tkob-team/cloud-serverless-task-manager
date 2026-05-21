# Cloud Serverless Task Manager

Ứng dụng quản lý công việc serverless trên AWS — **Cloud Computing Project 2**.

## Kiến trúc nhanh

```
Browser → CloudFront (HTTPS) → S3 (private, static frontend)
Browser → API Gateway → Cognito Authorizer → Lambda (x4) → DynamoDB
Lambda chạy trong Private VPC, truy cập DynamoDB qua Gateway Endpoint (không NAT)
```

Chi tiết: [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)

---

## Bắt đầu nhanh (Clone → Setup → Verify)

### 1. Clone repo

```powershell
git clone https://github.com/tkob-team/cloud-serverless-task-manager.git
cd cloud-serverless-task-manager
git checkout develop
```

### 2. Cài công cụ

```powershell
node --version     # cần >= 20.x
aws --version      # cần v2.x
terraform version  # cần >= 1.6
```

Xem hướng dẫn cài đặt đầy đủ: [docs/SETUP.md](docs/SETUP.md)

### 3. Cấu hình AWS CLI

```powershell
aws configure --profile project2
# Nhập Access Key ID và Secret do A gửi riêng
# Region: ap-southeast-1
# Output: json
```

Verify:
```powershell
aws sts get-caller-identity --profile project2
# Phải thấy "Arn": "...iam::260932760865:user/<username>"
```

### 4. Setup .env

```powershell
Copy-Item .env.example .env
# Mở .env và điền email alert ngay
# Các giá trị khác điền sau khi A chạy terraform apply
```

### 5. Setup Terraform

```powershell
cd terraform
terraform init
Copy-Item env\dev.tfvars.example env\dev.tfvars
# Mở dev.tfvars và điền alert_email
terraform validate
# → "Success! The configuration is valid."
```

---

## Cấu trúc repository

```
cloud-serverless-task-manager/
├── frontend/               Static HTML/CSS/JS
│   ├── index.html          Trang chính (task list)
│   ├── login.html          Trang đăng nhập
│   ├── styles.css          Stylesheet
│   └── js/
│       ├── config.js       API URL + Cognito IDs (điền sau deploy)
│       ├── auth.js         Cognito login/logout/token
│       ├── api.js          Fetch wrapper với JWT
│       ├── tasks.js        CRUD logic + filter
│       └── ui.js           DOM rendering
├── backend/
│   ├── shared/             Helpers dùng chung cho các Lambda
│   │   ├── dynamodb.js     DynamoDB DocumentClient
│   │   ├── response.js     jsonResponse() helper
│   │   └── validation.js   validateTaskInput()
│   ├── get-tasks/          GET /tasks handler
│   ├── create-task/        POST /tasks handler
│   ├── update-task/        PUT /tasks/{id} handler
│   └── delete-task/        DELETE /tasks/{id} handler
├── terraform/
│   ├── versions.tf         Lock Terraform + AWS provider version
│   ├── provider.tf         AWS provider (region, profile)
│   ├── variables.tf        Input variables
│   ├── locals.tf           name_prefix, common_tags
│   ├── outputs.tf          Export: API URL, Cognito IDs, CloudFront domain
│   ├── cognito.tf          [A] User Pool + App Client
│   ├── budget.tf           [A] Monthly cost budget
│   ├── network.tf          [B] VPC + subnets + Gateway Endpoint + SG
│   ├── dynamodb.tf         [B] DynamoDB table + GSI
│   ├── iam.tf              [B] 4 Lambda execution roles (least privilege)
│   ├── lambda.tf           [B] 4 Lambda functions + CloudWatch log groups
│   ├── api-gateway.tf      [C] REST API + CORS + Cognito Authorizer + deployment
│   ├── s3-cloudfront.tf    [C] S3 + OAC + CloudFront distribution
│   ├── monitoring.tf       [C] Dashboard + 2 alarms + SNS topic
│   └── env/
│       └── dev.tfvars.example  Template — copy sang dev.tfvars (không commit)
├── scripts/
│   ├── package-lambdas.sh  Đóng gói Lambda thành .zip
│   ├── seed-dynamodb.js    Tạo test data
│   └── smoke-test.sh       Kiểm tra API endpoints cơ bản
├── docs/
│   ├── SETUP.md            Hướng dẫn setup đầy đủ cho B và C
│   ├── EVIDENCE.md         Hướng dẫn chụp minh chứng theo rubric
│   └── architecture/
│       └── ARCHITECTURE.md  Kiến trúc chi tiết, API contract, DynamoDB schema
├── tasks/
│   ├── task-assignment-overview.md  Tổng quan phân công
│   ├── tasks-person-A.md            Task chi tiết của A
│   ├── tasks-person-B.md            Task chi tiết của B
│   └── tasks-person-C.md            Task chi tiết của C
├── evidence/               Minh chứng rubric — KHÔNG commit lên Git
├── .env.example            Template môi trường — ĐƯỢC commit
├── .env                    Giá trị thật — KHÔNG commit (gitignored)
└── .gitignore
```

---

## Lệnh validate thường dùng

```powershell
# Trong thư mục terraform/
terraform fmt -recursive                        # Format code
terraform validate                              # Kiểm tra syntax
terraform plan -var-file="env/dev.tfvars"       # Preview thay đổi

# Verify AWS identity
aws sts get-caller-identity --profile project2

# Xem infrastructure outputs sau khi deploy
terraform output
```

---

## Quy tắc làm việc nhóm

| Quy tắc | Lý do |
|---|---|
| `terraform apply` chỉ A chạy | Tránh state conflict — Terraform state là tập trung |
| B và C chỉ chạy `terraform plan` | Verify code mà không tạo resource thật |
| Mỗi người làm branch riêng | `feature/backend-infra` (B), `feature/frontend-api` (C) |
| PR vào `develop`, assign A review | Code review trước khi merge |
| Không commit `.env`, `*.tfvars`, `*.tfstate` | Security — đã gitignore |

---

## Tài liệu tham khảo

- [Architecture](docs/architecture/ARCHITECTURE.md) — Kiến trúc hệ thống, API contract, schema
- [Setup Guide](docs/SETUP.md) — Hướng dẫn setup từ đầu cho thành viên mới
- [Evidence Guide](docs/EVIDENCE.md) — Hướng dẫn chụp minh chứng rubric

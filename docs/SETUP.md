# Setup Guide — AWS CLI & Terraform

> Dành cho **tất cả thành viên** (B và C) trước khi bắt đầu viết code.
> Thời gian ước tính: **30–45 phút**.

---

## Bước 1: Cài đặt công cụ

### Kiểm tra đã có chưa

```powershell
python --version   # cần >= 3.12
aws --version      # cần v2.x
terraform version  # cần >= 1.6
git --version
```

### Cài nếu chưa có

| Tool | Link tải | Lệnh kiểm tra |
|---|---|---|
| Python 3.12 | https://www.python.org/downloads/ | `python --version` |
| AWS CLI v2 | https://awscli.amazonaws.com/AWSCLIV2.msi | `aws --version` |
| Terraform | `winget install Hashicorp.Terraform` | `terraform version` |
| Git | https://git-scm.com/download/win | `git --version` |

---

## Bước 2: Clone repository

```powershell
git clone https://github.com/tkob-team/cloud-serverless-task-manager.git
cd cloud-serverless-task-manager
```

---

## Bước 3: Cấu hình AWS CLI

> A sẽ gửi cho bạn **Access Key ID** và **Secret Access Key** riêng qua tin nhắn cá nhân.

```powershell
aws configure --profile project2
```

Nhập lần lượt khi được hỏi:
```
AWS Access Key ID [None]:     <Access Key ID từ A>
AWS Secret Access Key [None]: <Secret Access Key từ A>
Default region name [None]:   ap-southeast-1
Default output format [None]: json
```

### Verify login thành công

```powershell
aws sts get-caller-identity --profile project2
```

**Output đúng — thấy username của bạn:**
```json
{
    "UserId": "AIDAXXXXXXXXXXXXX",
    "Account": "260932760865",
    "Arn": "arn:aws:iam::260932760865:user/teammate-b"
}
```

**Nếu lỗi:**

| Lỗi | Fix |
|---|---|
| `Unable to locate credentials` | Chạy lại `aws configure --profile project2` |
| `InvalidClientTokenId` | Key ID bị sai/thừa khoảng trắng — copy lại cẩn thận |
| `SignatureDoesNotMatch` | Secret Key sai — nhờ A tạo lại key mới |
| `AccessDenied` | Nhắn A check lại quyền IAM |

### Kiểm tra region

```powershell
aws configure list --profile project2
# Region phải là ap-southeast-1
```

---

## Bước 4: Setup Terraform

### Init — tải AWS Provider

```powershell
cd terraform
terraform init
```

**Output thành công:**
```
Initializing provider plugins...
- Installing hashicorp/aws v5.x.x...
Terraform has been successfully initialized!
```

### Tạo file `dev.tfvars` local

```powershell
# Trong thư mục terraform/
Copy-Item env\dev.tfvars.example env\dev.tfvars
```

Mở file `terraform/env/dev.tfvars` và điền (giữ nguyên phần còn lại):
```hcl
aws_region   = "ap-southeast-1"
aws_profile  = "project2"
environment  = "dev"
project_name = "task-manager"
alert_email  = "your-email@gmail.com"
allowed_origin = "https://placeholder.cloudfront.net"
```

> ⚠️ File `dev.tfvars` đã có trong `.gitignore` — **không bao giờ commit**.

### Validate syntax

```powershell
terraform fmt -recursive   # auto-format
terraform validate         # kiểm tra syntax
```

**Output validate đúng:**
```
Success! The configuration is valid.
```

---

## Bước 5: Tạo branch và bắt đầu làm việc

```powershell
# Checkout develop trước
git checkout develop
git pull origin develop

# Tạo branch của bạn
git checkout -b feature/backend-infra    # Person B
# hoặc
git checkout -b feature/frontend-api     # Person C
```

---

## Bước 6: Quy trình Terraform — Chỉ `plan`, không `apply`

> **Chỉ A (Leader) mới chạy `terraform apply`.** B và C chỉ dùng `plan` để verify code.

```powershell
# Xem trước những gì Terraform sẽ tạo — KHÔNG tạo resource thật
terraform plan -var-file="env/dev.tfvars"
```

**Output plan bình thường:**
```
Plan: X to add, 0 to change, 0 to destroy.
```

**Nếu lỗi trong plan:**
```
Error: Reference to undeclared resource ...
→ Resource bạn reference chưa được tạo trong file .tf nào
→ Kiểm tra lại tên resource và file chứa nó
```

---

## Bước 7: Setup .env cho scripts local

```powershell
# Trong root repo (cloud-serverless-task-manager/)
Copy-Item .env.example .env
```

Điền `.env` dần theo tiến độ deploy (A sẽ cung cấp sau mỗi lần apply):

```env
AWS_REGION=ap-southeast-1
AWS_PROFILE=project2

# Điền sau apply round 1 (A's cognito.tf)
COGNITO_USER_POOL_ID=ap-southeast-1_xxxxxxxxx
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
COGNITO_REGION=ap-southeast-1

# Điền sau apply round 2 (C's api-gateway.tf)
API_BASE_URL=https://<api-id>.execute-api.ap-southeast-1.amazonaws.com/prod

# Điền sau apply round 3 (C's s3-cloudfront.tf)
CLOUDFRONT_DOMAIN=xxxxxxxxxxxx.cloudfront.net
S3_BUCKET_NAME=task-manager-dev-frontend-xxxxxxxxxxxx

# DynamoDB
DYNAMODB_TABLE_NAME=task-manager-dev-tasks
```

---

## Bước 8: Tạo Pull Request

```powershell
git add <files bạn thay đổi>
git commit -m "feat: mô tả ngắn gọn"
git push origin feature/backend-infra   # hoặc feature/frontend-api
```

Sau đó vào GitHub → **Compare & pull request** → **base: develop** → **assign A làm reviewer**.

---

## Quick reference commands

```powershell
# AWS
aws sts get-caller-identity --profile project2      # Verify identity
aws configure list --profile project2               # Xem config hiện tại
aws dynamodb list-tables --profile project2         # List DynamoDB tables
aws lambda list-functions --profile project2        # List Lambda functions

# Terraform (trong thư mục terraform/)
terraform fmt -recursive                            # Format
terraform validate                                  # Syntax check
terraform plan -var-file="env/dev.tfvars"           # Preview
terraform output                                    # Xem outputs (sau khi apply)
terraform output cognito_user_pool_id               # Lấy giá trị cụ thể

# Git
git status                                          # Xem thay đổi
git log --oneline -5                                # 5 commit gần nhất
git diff                                            # Xem diff trước khi commit
```

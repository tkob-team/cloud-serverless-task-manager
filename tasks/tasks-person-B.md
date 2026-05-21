# Tasks — Person B (Backend + Infrastructure)

> **Terraform sở hữu:** `network.tf`, `dynamodb.tf`, `iam.tf`, `lambda.tf`
> **Code:** 4 Lambda CRUD handlers + seed data + smoke test
> **Evidence:** NE-1→4, IM-1→3, MON-5→6

---

## Setup (Ngày 1 — 20/05)

### B01 — AWS CLI + Terraform setup
**Deadline:** 20/05

```bash
# 1. Tạo Access Key sau khi login Console
# IAM → Users → <username> → Security credentials → Create access key → CLI

# 2. Configure AWS CLI
aws configure --profile project2
# Access Key ID: <từ A>
# Secret: <từ A>
# Region: ap-southeast-1
# Output: json

# 3. Verify
aws sts get-caller-identity --profile project2

# 4. Clone repo + terraform init
git clone https://github.com/<org>/cloud-serverless-task-manager.git
cd cloud-serverless-task-manager/terraform
terraform init

# 5. Checkout branch riêng
git checkout -b feature/backend-infra
```

**Reference:** [notes/02-setup-guide](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/02-setup-guide-local-aws-github-terraform.md)

---

## Tuần 1 (20/05 → 25/05)

---

### B02 — Terraform: `network.tf`
**Deadline:** 21/05 | **Effort:** ~3h

**File:** `terraform/network.tf`

**Resources cần implement:**

```hcl
# VPC
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true
  tags = merge(local.common_tags, { Name = "${local.name_prefix}-vpc" })
}

# Private Subnets (2 AZ — bắt buộc cho Lambda high availability)
resource "aws_subnet" "private_a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.1.0/24"
  availability_zone = "${var.aws_region}a"
  tags = merge(local.common_tags, { Name = "${local.name_prefix}-private-a" })
}

resource "aws_subnet" "private_b" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.2.0/24"
  availability_zone = "${var.aws_region}b"
  tags = merge(local.common_tags, { Name = "${local.name_prefix}-private-b" })
}

# Route Table (private — không có internet gateway entry)
resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id
  tags   = merge(local.common_tags, { Name = "${local.name_prefix}-private-rt" })
}

resource "aws_route_table_association" "private_a" {
  subnet_id      = aws_subnet.private_a.id
  route_table_id = aws_route_table.private.id
}

resource "aws_route_table_association" "private_b" {
  subnet_id      = aws_subnet.private_b.id
  route_table_id = aws_route_table.private.id
}

# DynamoDB Gateway Endpoint (traffic đi qua AWS backbone, không ra internet)
resource "aws_vpc_endpoint" "dynamodb" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.${var.aws_region}.dynamodb"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = [aws_route_table.private.id]
  tags = merge(local.common_tags, { Name = "${local.name_prefix}-ddb-endpoint" })
}

# Security Group cho Lambda (no inbound, HTTPS outbound)
resource "aws_security_group" "lambda" {
  name        = "${local.name_prefix}-lambda-sg"
  description = "Security group for Lambda functions in private VPC"
  vpc_id      = aws_vpc.main.id

  egress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    description = "HTTPS to AWS services via Gateway Endpoint"
  }

  tags = local.common_tags
}
```

**Outputs cần add vào `outputs.tf` (báo A):**
```hcl
output "vpc_id"              { value = aws_vpc.main.id }
output "private_subnet_ids"  { value = [aws_subnet.private_a.id, aws_subnet.private_b.id] }
output "lambda_sg_id"        { value = aws_security_group.lambda.id }
```

**Verify (sau apply):**
```bash
# Check VPC endpoint có route pl-xxx → vpce-xxx
aws ec2 describe-vpc-endpoints --profile project2 \
  --filters "Name=service-name,Values=com.amazonaws.ap-southeast-1.dynamodb"
```

**Reference:** [notes/06-network](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/06-network-vpc-private-subnets-dynamodb-endpoint.md)

---

### B03 — Terraform: `dynamodb.tf`
**Deadline:** 21/05 | **Effort:** ~1h

**File:** `terraform/dynamodb.tf`

```hcl
resource "aws_dynamodb_table" "tasks" {
  name         = "${local.name_prefix}-tasks"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "taskId"

  attribute {
    name = "taskId"
    type = "S"
  }

  attribute {
    name = "userId"
    type = "S"
  }

  global_secondary_index {
    name            = "userId-index"
    hash_key        = "userId"
    projection_type = "ALL"
  }

  tags = local.common_tags
}
```

**Outputs:**
```hcl
output "dynamodb_table_name" { value = aws_dynamodb_table.tasks.name }
output "dynamodb_table_arn"  { value = aws_dynamodb_table.tasks.arn }
```

**Reference:** [notes/05-database](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/05-database-dynamodb-schema-gsi-seed-data.md)

---

### B04 — Terraform: `iam.tf`
**Deadline:** 22/05 | **Effort:** ~3h | **Depends on:** B03

**File:** `terraform/iam.tf`

Pattern cho mỗi Lambda — làm x4 (get, create, update, delete):

```hcl
# Trust policy — cho Lambda service assume role này
data "aws_iam_policy_document" "lambda_trust" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

# Role cho get-tasks
resource "aws_iam_role" "get_tasks" {
  name               = "${local.name_prefix}-get-tasks-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_trust.json
  tags               = local.common_tags
}

# Policy — chỉ cho phép Query trên GSI (không phải *)
resource "aws_iam_role_policy" "get_tasks_dynamodb" {
  name = "dynamodb-query"
  role = aws_iam_role.get_tasks.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["dynamodb:Query"]
      Resource = "${aws_dynamodb_table.tasks.arn}/index/userId-index"
    }]
  })
}

# VPC execution — cần để Lambda tạo ENI trong VPC
resource "aws_iam_role_policy_attachment" "get_tasks_vpc" {
  role       = aws_iam_role.get_tasks.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}
```

**DynamoDB actions per Lambda:**
| Lambda | DynamoDB Actions | Resource |
|---|---|---|
| get-tasks | `dynamodb:Query` | `<table-arn>/index/userId-index` |
| create-task | `dynamodb:PutItem` | `<table-arn>` |
| update-task | `dynamodb:GetItem`, `dynamodb:UpdateItem` | `<table-arn>` |
| delete-task | `dynamodb:GetItem`, `dynamodb:DeleteItem` | `<table-arn>` |

> ⚠️ KHÔNG dùng `*` trong Action hoặc Resource — rubric trừ điểm IM-2.

**Reference:** [notes/07-security](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/07-security-iam-least-privilege-cognito.md)

---

### B05 — Backend: 4 Lambda handlers
**Deadline:** 24/05 | **Effort:** ~6h

**Reference:** [notes/04-backend](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/04-backend-api-4-lambda-crud-handlers.md)

#### get-tasks/index.js
```js
const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { documentClient, getTableName } = require("./shared/dynamodb");
const { jsonResponse } = require("./shared/response");

exports.handler = async (event) => {
  const userId = event.requestContext?.authorizer?.claims?.sub;
  if (!userId) return jsonResponse(401, { message: "Unauthorized" });

  const result = await documentClient.send(new QueryCommand({
    TableName: getTableName(),
    IndexName: process.env.USER_ID_INDEX || "userId-index",
    KeyConditionExpression: "userId = :uid",
    ExpressionAttributeValues: { ":uid": userId },
  }));

  return jsonResponse(200, { tasks: result.Items || [] });
};
```

#### create-task/index.js
```js
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { documentClient, getTableName } = require("./shared/dynamodb");
const { jsonResponse, parseJsonBody } = require("./shared/response");
const { validateTaskInput } = require("./shared/validation");
const crypto = require("crypto");

exports.handler = async (event) => {
  const userId = event.requestContext?.authorizer?.claims?.sub;
  if (!userId) return jsonResponse(401, { message: "Unauthorized" });

  let body;
  try { body = parseJsonBody(event); }
  catch (e) { return jsonResponse(400, { message: e.message, code: e.code }); }

  const { valid, errors } = validateTaskInput(body);
  if (!valid) return jsonResponse(400, { message: errors[0], code: "VALIDATION_ERROR" });

  const task = {
    taskId:      crypto.randomUUID(),
    userId,                        // ← KHÔNG nhận từ body
    title:       body.title.trim(),
    description: body.description || "",
    priority:    body.priority,
    dueDate:     body.dueDate,
    status:      body.status,
    createdAt:   new Date().toISOString(),
  };

  await documentClient.send(new PutCommand({ TableName: getTableName(), Item: task }));
  return jsonResponse(201, task);
};
```

#### update-task/index.js (ownership check)
```js
const { GetCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { documentClient, getTableName } = require("./shared/dynamodb");
const { jsonResponse, parseJsonBody } = require("./shared/response");

exports.handler = async (event) => {
  const userId = event.requestContext?.authorizer?.claims?.sub;
  const taskId = event.pathParameters?.id;
  if (!userId) return jsonResponse(401, { message: "Unauthorized" });
  if (!taskId) return jsonResponse(400, { message: "Task ID required" });

  // 1. Get existing task
  const { Item } = await documentClient.send(new GetCommand({
    TableName: getTableName(), Key: { taskId },
  }));
  if (!Item) return jsonResponse(404, { message: "Task not found", code: "NOT_FOUND" });

  // 2. Ownership check — QUAN TRỌNG
  if (Item.userId !== userId) return jsonResponse(403, { message: "Forbidden", code: "OWNERSHIP_ERROR" });

  // 3. Build UpdateExpression dynamically
  let body;
  try { body = parseJsonBody(event); } catch (e) { return jsonResponse(400, { message: e.message }); }

  const fields = ["title", "description", "priority", "dueDate", "status"];
  const updates = fields.filter(f => body[f] !== undefined);
  if (updates.length === 0) return jsonResponse(400, { message: "No fields to update" });

  const UpdateExpression = "SET " + updates.map(f => `#${f} = :${f}`).join(", ") + ", updatedAt = :updatedAt";
  const ExpressionAttributeNames = Object.fromEntries(updates.map(f => [`#${f}`, f]));
  const ExpressionAttributeValues = Object.fromEntries(updates.map(f => [`:${f}`, body[f]]));
  ExpressionAttributeValues[":updatedAt"] = new Date().toISOString();

  const { Attributes } = await documentClient.send(new UpdateCommand({
    TableName: getTableName(), Key: { taskId },
    UpdateExpression, ExpressionAttributeNames, ExpressionAttributeValues,
    ReturnValues: "ALL_NEW",
  }));

  return jsonResponse(200, Attributes);
};
```

#### delete-task/index.js (ownership check)
```js
const { GetCommand, DeleteCommand } = require("@aws-sdk/lib-dynamodb");
const { documentClient, getTableName } = require("./shared/dynamodb");
const { jsonResponse } = require("./shared/response");

exports.handler = async (event) => {
  const userId = event.requestContext?.authorizer?.claims?.sub;
  const taskId = event.pathParameters?.id;
  if (!userId) return jsonResponse(401, { message: "Unauthorized" });
  if (!taskId) return jsonResponse(400, { message: "Task ID required" });

  const { Item } = await documentClient.send(new GetCommand({
    TableName: getTableName(), Key: { taskId },
  }));
  if (!Item) return jsonResponse(404, { message: "Task not found", code: "NOT_FOUND" });
  if (Item.userId !== userId) return jsonResponse(403, { message: "Forbidden", code: "OWNERSHIP_ERROR" });

  await documentClient.send(new DeleteCommand({ TableName: getTableName(), Key: { taskId } }));
  return jsonResponse(200, { message: "Task deleted", taskId });
};
```

---

### B06 — Terraform: `lambda.tf`
**Deadline:** 24/05 | **Effort:** ~3h | **Depends on:** B02, B04, B05

**Trước khi viết TF:**
```bash
# Package lambdas
bash scripts/package-lambdas.sh
# → backend/get-tasks.zip, create-task.zip, update-task.zip, delete-task.zip
```

**File:** `terraform/lambda.tf` — pattern cho mỗi function (x4):

```hcl
resource "aws_lambda_function" "get_tasks" {
  function_name = "${local.name_prefix}-get-tasks"
  filename      = "${path.module}/../backend/get-tasks.zip"
  handler       = "index.handler"
  runtime       = "nodejs20.x"
  role          = aws_iam_role.get_tasks.arn

  source_code_hash = filebase64sha256("${path.module}/../backend/get-tasks.zip")

  vpc_config {
    subnet_ids         = [aws_subnet.private_a.id, aws_subnet.private_b.id]
    security_group_ids = [aws_security_group.lambda.id]
  }

  reserved_concurrent_executions = 5   # Cost guardrail

  environment {
    variables = {
      TABLE_NAME     = aws_dynamodb_table.tasks.name
      USER_ID_INDEX  = "userId-index"
      ALLOWED_ORIGIN = var.allowed_origin
    }
  }

  tags = local.common_tags
}

# CloudWatch log group (7-day retention)
resource "aws_cloudwatch_log_group" "get_tasks" {
  name              = "/aws/lambda/${aws_lambda_function.get_tasks.function_name}"
  retention_in_days = 7
  tags              = local.common_tags
}
```

**Reference:** [notes/04-backend](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/04-backend-api-4-lambda-crud-handlers.md)

---

### B07 — Pull Request
**Deadline:** 25/05

```bash
git add terraform/network.tf terraform/dynamodb.tf terraform/iam.tf terraform/lambda.tf
git add backend/get-tasks/index.js backend/create-task/index.js
git add backend/update-task/index.js backend/delete-task/index.js
git commit -m "feat: network, dynamodb, iam, lambda terraform + 4 CRUD handlers"
git push origin feature/backend-infra
# → Tạo Pull Request → assign A làm reviewer
```

---

## Tuần 2 (26/05 → 01/06)

---

### B08 — Seed data
**Deadline:** 26/05 | **Depends on:** A06 (cần sub UUID của alice và bob)

```bash
# A sẽ gửi sub UUID. Điền vào scripts/seed-dynamodb.js
# Dòng: { userId: "<alice-sub>", ... }

TABLE_NAME=task-manager-dev-tasks \
AWS_PROFILE=project2 \
node scripts/seed-dynamodb.js
```

---

### B09 — Smoke test
**Deadline:** 27/05 | **Depends on:** B08 + terraform apply round 2

```bash
# Lấy ID Token cho alice (dùng Cognito CLI hoặc frontend login)
# Sau đó:
API_BASE_URL=https://<api-id>.execute-api.ap-southeast-1.amazonaws.com/prod \
ID_TOKEN=<alice-id-token> \
bash scripts/smoke-test.sh

# Phải pass:
# curl no token → 401
# curl valid token GET /tasks → 200
# curl POST /tasks → 201
# curl PUT /tasks/<id> → 200
# curl DELETE /tasks/<id> → 200
```

---

### B10 — Evidence: NE-1→4, IM-1→3, MON-5→6
**Deadline:** 29/05

| ID | Cách lấy | File |
|---|---|---|
| **NE-1** | VPC Console → Your VPCs → thấy `task-manager-dev-vpc` + CIDR | `NE-1-vpc.png` |
| **NE-2** | Lambda → Configuration → VPC → thấy subnets + SG | `NE-2-lambda-vpc.png` |
| **NE-3** | VPC → Route Tables → private RT → Routes → thấy `pl-xxx → vpce-xxx` | `NE-3-route-table.png` |
| **NE-4** | VPC → NAT Gateways → danh sách trống | `NE-4-no-nat.png` |
| **IM-1** | IAM → Roles → filter "task-manager" → thấy 4 roles riêng | `IM-1-iam-roles.png` |
| **IM-2** | IAM → 1 role → Permissions → JSON view → không có `*` | `IM-2-policy-json.png` |
| **IM-3** | Lambda → Configuration → Permissions → thấy execution role đúng | `IM-3-lambda-role.png` |
| **MON-5** | CloudWatch → Log groups → `/aws/lambda/task-manager-dev-get-tasks` → 1 log stream → thấy REPORT line | `MON-5-success-log.png` |
| **MON-6** | Gửi POST request thiếu `title` → Lambda log thấy VALIDATION_ERROR | `MON-6-error-log.png` |

---

### B11 — Report: VPC Endpoint + Lambda Scaling
**Deadline:** 30/05 | **Effort:** ~2h

Viết 2 sections trong file báo cáo chung (C tạo file, B điền vào):

**Section 1: VPC Endpoint (~4%)**
- Tại sao Lambda private subnet cần VPC Endpoint để kết nối DynamoDB
- Traffic đi qua AWS private backbone (không ra internet)
- So sánh vs NAT Gateway: phí $0.045/giờ vs $0, bảo mật tốt hơn

**Section 2: Lambda Auto-Scaling (~6%)**
- Lambda scale từ 0 → N concurrent theo request
- API Gateway hoạt động như load balancer tự nhiên
- Tại sao không cần ALB
- Reserved concurrency = 5: giới hạn chi phí, tránh runaway

**Reference:** [notes/04-backend](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/04-backend-api-4-lambda-crud-handlers.md), [notes/06-network](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/06-network-vpc-private-subnets-dynamodb-endpoint.md)

# Tasks — Person C (Frontend + Hosting + Monitoring)

> **Terraform sở hữu:** `api-gateway.tf`, `s3-cloudfront.tf`, `monitoring.tf`
> **Code:** Frontend HTML/CSS/JS (7 files) + filter UI
> **Evidence:** CO-3→4, MON-1→4

---

## Setup (Ngày 1 — 20/05)

### C01 — AWS CLI + Terraform setup
**Deadline:** 20/05

```bash
# Giống B01 — xem tasks-person-B.md

aws configure --profile project2
aws sts get-caller-identity --profile project2

git clone https://github.com/<org>/cloud-serverless-task-manager.git
cd cloud-serverless-task-manager/terraform
terraform init

git checkout -b feature/frontend-api
```

---

## Tuần 1 (20/05 → 25/05)

---

### C02 — Frontend: Login page + `auth.js`
**Deadline:** 22/05 | **Effort:** ~3h

**File:** `frontend/login.html` — form với fields: Email, Password, buttons Login + Signup

**File:** `frontend/js/auth.js`

```js
// Dùng amazon-cognito-identity-js từ CDN (không cần npm install)
// https://unpkg.com/amazon-cognito-identity-js@6/dist/amazon-cognito-identity.min.js

const getUserPool = () => new AmazonCognitoIdentity.CognitoUserPool({
  UserPoolId: window.APP_CONFIG.COGNITO_USER_POOL_ID,
  ClientId:   window.APP_CONFIG.COGNITO_CLIENT_ID,
});

function login(email, password) {
  return new Promise((resolve, reject) => {
    const user = new AmazonCognitoIdentity.CognitoUser({
      Username: email,
      Pool: getUserPool(),
    });
    user.authenticateUser(
      new AmazonCognitoIdentity.AuthenticationDetails({ Username: email, Password: password }),
      {
        onSuccess: (result) => {
          // Lưu ID Token (không phải Access Token)
          sessionStorage.setItem("id_token", result.getIdToken().getJwtToken());
          resolve(result);
        },
        onFailure: reject,
      }
    );
  });
}

function logout() {
  getUserPool().getCurrentUser()?.signOut();
  sessionStorage.removeItem("id_token");
  window.location.href = "/login.html";
}

function getToken() {
  return sessionStorage.getItem("id_token");
}
```

**File:** `frontend/js/config.js` — điền sau khi A chạy terraform apply:
```js
window.APP_CONFIG = {
  API_BASE_URL:         "https://<api-id>.execute-api.ap-southeast-1.amazonaws.com/prod",
  COGNITO_USER_POOL_ID: "<user-pool-id>",
  COGNITO_CLIENT_ID:    "<app-client-id>",
  COGNITO_REGION:       "ap-southeast-1",
};
```

**Reference:** [notes/03-frontend](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/03-frontend-app-ui-auth-api-client.md)

---

### C03 — Frontend: CRUD UI
**Deadline:** 24/05 | **Effort:** ~4h

**File:** `frontend/index.html` — layout:
- Header (logout button)
- Filter bar (priority dropdown, date picker)
- Task list container
- Create task modal/form

**File:** `frontend/js/ui.js` — DOM manipulation:
```js
function renderTaskList(tasks) {
  const container = document.getElementById("task-list");
  container.innerHTML = tasks.map(task => `
    <div class="task-card" data-id="${task.taskId}">
      <h3>${task.title}</h3>
      <span class="priority priority-${task.priority}">${task.priority}</span>
      <span class="status">${task.status}</span>
      <span class="due">${task.dueDate}</span>
      <button onclick="editTask('${task.taskId}')">Edit</button>
      <button onclick="deleteTask('${task.taskId}')">Delete</button>
    </div>
  `).join("");
}

function showError(message) {
  document.getElementById("error-banner").textContent = message;
}
```

**File:** `frontend/js/tasks.js` — gọi api.js:
```js
async function loadTasks(filters = {}) {
  const tasks = await api.getTasks();
  let filtered = tasks;
  if (filters.priority) filtered = filtered.filter(t => t.priority === filters.priority);
  if (filters.dueDate)  filtered = filtered.filter(t => t.dueDate <= filters.dueDate);
  renderTaskList(filtered);
}
```

---

### C04 — Frontend: `api.js` + JWT integration
**Deadline:** 24/05 | **Effort:** ~2h

**File:** `frontend/js/api.js`
```js
async function request(method, path, body) {
  const token = getToken();   // từ auth.js
  if (!token) {
    window.location.href = "/login.html";
    return;
  }

  const res = await fetch(`${window.APP_CONFIG.API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    logout();   // từ auth.js
    return;
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  return res.json();
}

const api = {
  getTasks:    ()           => request("GET",    "/tasks"),
  createTask:  (body)       => request("POST",   "/tasks", body),
  updateTask:  (id, body)   => request("PUT",    `/tasks/${id}`, body),
  deleteTask:  (id)         => request("DELETE", `/tasks/${id}`),
};
```

---

### C05 — Terraform: `api-gateway.tf`
**Deadline:** 25/05 | **Effort:** ~5h | **Depends on:** B06

**File:** `terraform/api-gateway.tf`

```hcl
resource "aws_api_gateway_rest_api" "main" {
  name = "${local.name_prefix}-api"
  tags = local.common_tags
}

# Resource: /tasks
resource "aws_api_gateway_resource" "tasks" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_rest_api.main.root_resource_id
  path_part   = "tasks"
}

# Resource: /tasks/{id}
resource "aws_api_gateway_resource" "task_id" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.tasks.id
  path_part   = "{id}"
}

# GET /tasks — với Cognito authorizer
resource "aws_api_gateway_method" "get_tasks" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = aws_api_gateway_resource.tasks.id
  http_method   = "GET"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id  # từ cognito.tf của A
}

resource "aws_api_gateway_integration" "get_tasks" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = aws_api_gateway_resource.tasks.id
  http_method             = aws_api_gateway_method.get_tasks.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = aws_lambda_function.get_tasks.invoke_arn  # từ lambda.tf của B
}

# OPTIONS /tasks — cho CORS preflight
resource "aws_api_gateway_method" "options_tasks" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = aws_api_gateway_resource.tasks.id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "options_tasks" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = aws_api_gateway_resource.tasks.id
  http_method = aws_api_gateway_method.options_tasks.http_method
  type        = "MOCK"
  request_templates = { "application/json" = "{\"statusCode\": 200}" }
}

# ... (POST /tasks, PUT /tasks/{id}, DELETE /tasks/{id}, OPTIONS /tasks/{id} — pattern tương tự)

# Deployment + Stage
resource "aws_api_gateway_deployment" "main" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  depends_on  = [
    aws_api_gateway_integration.get_tasks,
    # ... các integration khác
  ]
  lifecycle { create_before_destroy = true }
}

resource "aws_api_gateway_stage" "prod" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  deployment_id = aws_api_gateway_deployment.main.id
  stage_name    = "prod"

  default_route_settings {
    throttling_burst_limit = 50
    throttling_rate_limit  = 100
  }

  tags = local.common_tags
}

# Lambda permissions — cho phép API GW invoke từng Lambda
resource "aws_lambda_permission" "get_tasks" {
  statement_id  = "AllowAPIGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.get_tasks.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}
```

**Outputs:**
```hcl
output "api_base_url" {
  value = aws_api_gateway_stage.prod.invoke_url
}
```

**Reference:** [notes/08-api-gateway](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/08-api-gateway-rest-cors-throttling.md)

---

### C06 — Pull Request
**Deadline:** 25/05

```bash
git add frontend/ terraform/api-gateway.tf
git commit -m "feat: frontend shell + api-gateway terraform"
git push origin feature/frontend-api
# → Tạo PR → assign A làm reviewer
```

---

## Tuần 2 (26/05 → 01/06)

---

### C07 — Frontend: Filter UI
**Deadline:** 26/05 | **Effort:** ~2h

Trong `frontend/index.html`:
```html
<div id="filters">
  <select id="filter-priority" onchange="applyFilters()">
    <option value="">All priorities</option>
    <option value="high">High</option>
    <option value="medium">Medium</option>
    <option value="low">Low</option>
  </select>
  <input type="date" id="filter-due" onchange="applyFilters()">
  <button onclick="clearFilters()">Clear</button>
</div>
```

Trong `tasks.js`:
```js
function applyFilters() {
  const priority = document.getElementById("filter-priority").value;
  const dueDate  = document.getElementById("filter-due").value;
  loadTasks({ priority: priority || undefined, dueDate: dueDate || undefined });
}
```

---

### C08 — Terraform: `s3-cloudfront.tf`
**Deadline:** 28/05 | **Effort:** ~4h

**File:** `terraform/s3-cloudfront.tf`

```hcl
# S3 Bucket — private
resource "aws_s3_bucket" "frontend" {
  bucket = "${local.name_prefix}-frontend-${data.aws_caller_identity.current.account_id}"
  tags   = local.common_tags
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket                  = aws_s3_bucket.frontend.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# OAC — ký request CloudFront → S3
resource "aws_cloudfront_origin_access_control" "frontend" {
  name                              = "${local.name_prefix}-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# CloudFront Distribution
resource "aws_cloudfront_distribution" "frontend" {
  enabled             = true
  default_root_object = "index.html"

  origin {
    domain_name              = aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id                = "S3-${aws_s3_bucket.frontend.bucket}"
    origin_access_control_id = aws_cloudfront_origin_access_control.frontend.id
  }

  default_cache_behavior {
    target_origin_id       = "S3-${aws_s3_bucket.frontend.bucket}"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    forwarded_values {
      query_string = false
      cookies { forward = "none" }
    }
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }

  tags = local.common_tags
}

# S3 Bucket Policy — chỉ cho CloudFront OAC truy cập
resource "aws_s3_bucket_policy" "frontend" {
  bucket = aws_s3_bucket.frontend.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "AllowCloudFrontOAC"
      Effect    = "Allow"
      Principal = { Service = "cloudfront.amazonaws.com" }
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.frontend.arn}/*"
      Condition = {
        StringEquals = {
          "AWS:SourceArn" = aws_cloudfront_distribution.frontend.arn
        }
      }
    }]
  })
}

data "aws_caller_identity" "current" {}
```

**Outputs:**
```hcl
output "cloudfront_domain" { value = aws_cloudfront_distribution.frontend.domain_name }
output "s3_bucket_name"    { value = aws_s3_bucket.frontend.bucket }
```

**Reference:** [notes/09a-hosting](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/09a-hosting-cloudfront-oac-private-s3.md)

---

### C09 — Upload frontend + verify
**Deadline:** 28/05 | **Depends on:** A apply s3-cloudfront.tf

```bash
# 1. Điền config.js với giá trị thật từ terraform output
# API_BASE_URL = terraform output api_base_url
# COGNITO_USER_POOL_ID = terraform output cognito_user_pool_id
# COGNITO_CLIENT_ID = terraform output cognito_client_id

# 2. Upload
aws s3 sync frontend/ s3://$(terraform output -raw s3_bucket_name) --profile project2

# 3. Verify
# S3 direct → phải 403
curl -i "https://$(terraform output -raw s3_bucket_name).s3.ap-southeast-1.amazonaws.com/index.html"

# CloudFront → phải 200
curl -i "https://$(terraform output -raw cloudfront_domain)/index.html"
```

---

### C10 — Terraform: `monitoring.tf`
**Deadline:** 29/05 | **Effort:** ~4h | **Depends on:** B06 (Lambda functions phải tồn tại)

**File:** `terraform/monitoring.tf`

```hcl
# SNS Topic + Email Subscription
resource "aws_sns_topic" "alerts" {
  name = "${local.name_prefix}-alerts"
  tags = local.common_tags
}

resource "aws_sns_topic_subscription" "email" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
  # Sau khi apply, kiểm tra email → click confirm → subscription status = Confirmed
}

# Alarm 1: Lambda errors
resource "aws_cloudwatch_metric_alarm" "lambda_errors" {
  alarm_name          = "${local.name_prefix}-lambda-errors"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "Errors"
  namespace           = "AWS/Lambda"
  period              = 60
  statistic           = "Sum"
  threshold           = 1
  alarm_description   = "Lambda error rate exceeded"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  tags                = local.common_tags
}

# Alarm 2: API 5xx
resource "aws_cloudwatch_metric_alarm" "api_5xx" {
  alarm_name          = "${local.name_prefix}-api-5xx"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "5XXError"
  namespace           = "AWS/ApiGateway"
  period              = 60
  statistic           = "Sum"
  threshold           = 1
  dimensions = {
    ApiName = "${local.name_prefix}-api"
    Stage   = "prod"
  }
  alarm_actions = [aws_sns_topic.alerts.arn]
  tags          = local.common_tags
}

# CloudWatch Dashboard — 5 widgets minimum
resource "aws_cloudwatch_dashboard" "main" {
  dashboard_name = "${local.name_prefix}-dashboard"
  dashboard_body = jsonencode({
    widgets = [
      {
        type = "metric", x = 0, y = 0, width = 12, height = 6,
        properties = {
          title  = "Lambda Invocations"
          metrics = [["AWS/Lambda", "Invocations", "FunctionName", "${local.name_prefix}-get-tasks"],
                     ["AWS/Lambda", "Invocations", "FunctionName", "${local.name_prefix}-create-task"]]
          period = 60, stat = "Sum", view = "timeSeries"
        }
      },
      {
        type = "metric", x = 12, y = 0, width = 12, height = 6,
        properties = {
          title  = "Lambda Errors"
          metrics = [["AWS/Lambda", "Errors", "FunctionName", "${local.name_prefix}-get-tasks"],
                     ["AWS/Lambda", "Errors", "FunctionName", "${local.name_prefix}-create-task"]]
          period = 60, stat = "Sum", view = "timeSeries"
        }
      },
      {
        type = "metric", x = 0, y = 6, width = 12, height = 6,
        properties = {
          title   = "Lambda Duration (ms)"
          metrics = [["AWS/Lambda", "Duration", "FunctionName", "${local.name_prefix}-get-tasks"]]
          period  = 60, stat = "Average", view = "timeSeries"
        }
      },
      {
        type = "metric", x = 12, y = 6, width = 12, height = 6,
        properties = {
          title   = "API Gateway Requests"
          metrics = [["AWS/ApiGateway", "Count", "ApiName", "${local.name_prefix}-api", "Stage", "prod"]]
          period  = 60, stat = "Sum", view = "timeSeries"
        }
      },
      {
        type = "metric", x = 0, y = 12, width = 12, height = 6,
        properties = {
          title   = "API 4xx / 5xx Errors"
          metrics = [["AWS/ApiGateway", "4XXError", "ApiName", "${local.name_prefix}-api", "Stage", "prod"],
                     ["AWS/ApiGateway", "5XXError", "ApiName", "${local.name_prefix}-api", "Stage", "prod"]]
          period  = 60, stat = "Sum", view = "timeSeries"
        }
      }
    ]
  })
}
```

**Generate traffic sau apply:**
```bash
# Chạy nhiều lần để có data thực trong dashboard
for i in {1..10}; do
  curl -s -o /dev/null -H "Authorization: Bearer $ID_TOKEN" \
    "$API_BASE_URL/tasks"
done
```

**Reference:** [notes/10-observability](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/10-observability-cloudwatch-alarms-sns.md)

---

### C11 — Evidence: CO-3→4, MON-1→4
**Deadline:** 29/05

| ID | Cách lấy | File |
|---|---|---|
| **CO-3** | `curl -i $API_BASE_URL/tasks` (không có token) → 401 | `CO-3-no-token-401.png` |
| **CO-4** | `curl -i -H "Authorization: Bearer $TOKEN" $API_BASE_URL/tasks` → 200 | `CO-4-valid-token-200.png` |
| **MON-1** | CloudWatch → Dashboards → `task-manager-dev-dashboard` → thấy 5+ widgets có data | `MON-1-dashboard.png` |
| **MON-2** | CloudWatch → Alarms → `task-manager-dev-lambda-errors` | `MON-2-error-alarm.png` |
| **MON-3** | CloudWatch → Alarms → `task-manager-dev-api-5xx` | `MON-3-5xx-alarm.png` |
| **MON-4** | SNS → Subscriptions → status = `Confirmed` | `MON-4-sns-confirmed.png` |

---

### C12 — Report: Request Flow + CDN/OAC
**Deadline:** 30/05 | **Effort:** ~2h

Viết 2 sections trong báo cáo chung:

**Section 1: Request Flow (~8%)**
Mô tả từng bước khi user nhấn "Tạo công việc":
1. Browser → CloudFront (nếu GET static file) hoặc API GW
2. API GW → Cognito Authorizer validate JWT
3. API GW → invoke Lambda
4. Lambda (private subnet) → DynamoDB qua Gateway Endpoint (private backbone)
5. DynamoDB trả kết quả ngược lại → 201 Created về browser

**Section 2: CDN và OAC (~4%)**
- CloudFront cache HIT vs MISS: lần đầu MISS → fetch S3, lần sau HIT → edge
- OAC là gì: ký Signature V4 cho mọi request CF → S3
- Tại sao S3 phải private: bắt mọi request phải qua CloudFront (HTTPS, global edge)
- Bucket policy chỉ allow `AWS:SourceArn = CloudFront Distribution ARN`

**Reference:** [notes/09a-hosting](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/09a-hosting-cloudfront-oac-private-s3.md), [notes/08-api-gateway](file:///d:/Workspace/1.%20Study/courses-fit-hcmus/3rd-year/cloud/project2-cloud/notes/08-api-gateway-rest-cors-throttling.md)

---

### C13 — GenAI prompt log (nếu dùng)
**Deadline:** 30/05

> Rubric: "Nếu có sử dụng GenAI, phải cung cấp lịch sử prompt" — **bắt buộc, trừ điểm nếu thiếu.**

Export chat history → PDF hoặc screenshot → đính vào `docs/evidence/genai-prompt-history.pdf`

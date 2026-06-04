# GenAI Prompt History — Codex

> File này ghi nhận các prompt dùng với Codex/GenAI để hỗ trợ tạo hoặc chỉnh sửa code, Terraform và report draft. Các bước triển khai, kiểm chứng, chụp evidence và commit vẫn do con người thực hiện.

## Mục lục

- [1. Mục đích](#1-mục-đích)
- [2. Tóm tắt sử dụng GenAI](#2-tóm-tắt-sử-dụng-genai)
- [3. Prompt log theo task](#3-prompt-log-theo-task)
- [4. Trách nhiệm con người và quy trình kiểm chứng](#4-trách-nhiệm-con-người-và-quy-trình-kiểm-chứng)
- [5. Giới hạn](#5-giới-hạn)
- [6. Full prompts and reference usage](#6-full-prompts-and-reference-usage)

## 1. Mục đích
Tài liệu này ghi nhận lịch sử sử dụng GenAI/Codex trong CSC11006 Project 2. Mục tiêu là thể hiện rõ cách nhóm dùng prompt để hỗ trợ triển khai, debug, kiểm chứng, thu thập evidence và hoàn thiện báo cáo; đồng thời khẳng định mọi kết quả đều được con người rà soát trước khi chốt.

## 2. Tóm tắt sử dụng GenAI
| Area | GenAI assistance used for | Human verification |
|---|---|---|
| C02 Cognito login/signup | Soạn và chỉnh login/signup pages, `auth.js`, sessionStorage token handling, confirm password, toast/status cho auth | Test local với Cognito thật, kiểm tra token trong sessionStorage, kiểm tra Console không lỗi đỏ |
| C03 Task UI and filters | Dựng UI task manager responsive, mock-first CRUD, filter priority/due date, toast feedback, layout polish | Test create/edit/delete/toggle/filter, kiểm tra auth guard và giao diện trên trình duyệt |
| C04 Frontend API/JWT integration | Kết nối `api.js` + `tasks.js` với API thật, gắn Authorization Bearer token, xử lý 401 | DevTools Network kiểm tra GET/POST/PUT/DELETE, xác nhận dữ liệu load lại từ API/DynamoDB |
| C05 API Gateway Terraform | Khai báo REST routes, Cognito Authorizer, Lambda proxy integration, CORS OPTIONS, deployment/stage, Lambda permissions | `terraform fmt/validate/plan` + soát plan không có EC2/NAT Gateway/CORS wildcard |
| C08 S3/CloudFront/OAC Terraform | Thiết kế private S3 + CloudFront + OAC, bucket policy chỉ cho CloudFront | Kiểm tra CloudFront 200, direct S3 403, xác nhận OAC attached |
| C10 CloudWatch/SNS monitoring Terraform | SNS topic/subscription, Lambda error alarm, API 5XX alarm, CloudWatch dashboard widgets | `terraform apply` + xác nhận SNS email confirmed, dashboard có dữ liệu thực, alarms tồn tại |
| C12 Report request flow + CDN/OAC | Soạn và polish báo cáo request flow, CORS, auth flow, cache HIT/MISS, compliance | Rà soát facts/evidence và chỉnh câu chữ tiếng Việt cho bản nộp |


> Ghi chú phạm vi: File Codex này ghi lại các task có prompt Codex đầy đủ trong quá trình làm việc: C02, C03, C04, C05, C08, C10, C12. Các task chủ yếu dùng ChatGPT để hướng dẫn/review/evidence như C01, C06, C07, C09, C11, C13 được ghi riêng trong `genai-prompt-history-chatgpt.md`.

## 3. Prompt log theo task

### C02
- Prompt tập trung vào triển khai luồng Cognito signup/login cho frontend tĩnh, ràng buộc sessionStorage, không dùng secret phía client.
- Có các prompt tiếp theo để polish UX: thêm confirm password, thêm toast/status, và tinh chỉnh không hiện success toast khi login redirect ngay.

### C03
- Prompt tập trung vào UI task manager + filters chạy mock-first trước khi có API thật.
- Có prompt tiếp theo để vá UX (toast dễ thấy hơn) và polish layout card (badge + action buttons thẳng hàng).

### C04
- Prompt tập trung chuyển từ mock sessionStorage sang API thật, vẫn giữ hành vi UI C03.
- Trọng tâm kỹ thuật: Authorization header, xử lý 401, đồng bộ `window.taskState.tasks`.

### C05
- Prompt yêu cầu hoàn thiện `api-gateway.tf` cho REST API `/tasks` và `/tasks/{id}`.
- Ràng buộc rõ: Cognito Authorizer cho CRUD, CORS không wildcard, không tạo EC2/NAT Gateway, không apply trong bước này.

### C08
- Prompt yêu cầu dựng private S3 + CloudFront + OAC bằng Terraform, giữ S3 private và CloudFront là public entry point.
- Có checklist validate security (direct S3 403, CloudFront 200, OAC attached).

### C10
- Prompt yêu cầu dựng monitoring stack: SNS + alarms + CloudWatch dashboard >= 5 widgets metrics thực.
- Ràng buộc scope chỉ monitoring, tránh thay đổi tài nguyên không liên quan.

### C12
- Prompt yêu cầu viết phần report request flow + CDN/OAC và prompt polish tiếng Việt.
- Nhấn mạnh giữ nguyên facts đã deploy, không thêm unsupported claims, không lộ secrets.

## 4. Trách nhiệm con người và quy trình kiểm chứng
GenAI chỉ đóng vai trò hỗ trợ. Nhóm/người dùng thực hiện kiểm chứng thủ công trước khi chấp nhận kết quả:
- `terraform fmt`
- `terraform validate`
- `terraform plan`
- `terraform apply` (ở các task cần triển khai thật)
- Soát plan để bảo đảm không có EC2, không có NAT Gateway, không public S3, không CORS wildcard `*`
- AWS CLI checks và kiểm tra trên AWS Console
- Browser DevTools Network để xác nhận luồng API GET/POST/PUT/DELETE và auth header
- Kiểm thử manual qua CloudFront domain
- Đối chiếu evidence trong `docs/evidence/C11`

## 5. Giới hạn
- GenAI được dùng cho hỗ trợ phân tích, draft nội dung, debug và đề xuất cấu hình.
- Quyết định cuối cùng, thao tác deploy AWS, chụp evidence và commit do con người thực hiện.
- Tài liệu không chứa secrets, access keys, password hoặc full JWT token.

## 6. Full prompts and reference usage

### C02 — Login/Sign up pages + auth.js

**Prompt used — Part 1**

```text
You are working on CSC11006 Cloud Project 2 in repository cloud-serverless-task-manager.

Task: C02 — Login/Sign up pages + auth.js

Context:
- Frontend must stay static: plain HTML/CSS/JavaScript served from S3 + CloudFront later.
- Do NOT introduce React, Vite, Webpack, Express, or a Node frontend server.
- Backend/API/Cognito real outputs may not be ready yet, so use config placeholders from frontend/js/config.js.
- Do NOT hardcode secrets.
- Do NOT use a Cognito client secret in frontend.
- Tokens must be stored in sessionStorage, not localStorage.
- Existing files include:
  - frontend/login.html
  - frontend/index.html
  - frontend/styles.css
  - frontend/js/config.js
  - frontend/js/auth.js
  - frontend/js/api.js
  - frontend/js/tasks.js
  - frontend/js/ui.js

Requirements:
1. First inspect current frontend files and summarize what already exists.
2. Implement C02 with minimal changes:
   - Complete login.html wiring.
   - Add signup.html if missing.
   - Implement frontend/js/auth.js with:
     - read config from window.APP_CONFIG
     - signUp(email, password)
     - login(email, password)
     - logout()
     - getIdToken()
     - isAuthenticated()
     - requireAuth()
     - redirect to login.html when protected page has no token
     - redirect to index.html after successful login
     - display readable status/error messages
   - Use sessionStorage keys with clear names.
3. Use plain browser JavaScript only. If a Cognito browser library is needed, add it via a script tag and clearly explain why.
4. Update index.html only if needed to support auth guard/logout link, but do not implement C03 task UI changes yet.
5. Update styles.css only minimally for signup/login consistency.
6. Keep config.js as a safe template with placeholders:
   - API_BASE_URL
   - COGNITO_REGION
   - COGNITO_USER_POOL_ID
   - COGNITO_CLIENT_ID
7. Do not commit .env, credentials, access keys, tfvars, or generated secrets.

Validation:
- The frontend should still open locally with python -m http.server 5500.
- login.html and signup.html should render without console syntax errors.
- If Cognito config still contains placeholders, the UI should show a clear message like "Cognito configuration is not ready" instead of crashing.
- Provide a short report listing:
  - Files changed
  - Commands to run
  - What is fully done
  - What remains blocked by A05 Cognito outputs
```

**Prompt used — Part 2**

```text
You are working on CSC11006 Cloud Project 2 in repository `cloud-serverless-task-manager`.

Task: C02 UX polish — signup confirm password + auth toast messages.

Context:

* C02 Cognito login/signup frontend is already implemented.
* Real Cognito config is now available in `frontend/js/config.js`.
* Manual signup test succeeded:

  * Cognito request returned 200.
  * UI showed “Account created. Complete email verification, then sign in.”
  * Console had no red errors.
* C03 task UI already has toast-style feedback. Auth pages should feel consistent.

Important:

* Keep plain HTML/CSS/JavaScript only.
* Do not introduce React, npm packages, or external libraries.
* Do not modify Terraform.
* Do not modify backend.
* Do not change task CRUD logic.
* Do not run terraform apply.

Allowed files:

* frontend/signup.html
* frontend/login.html only if needed for shared toast/status markup
* frontend/js/auth.js
* frontend/styles.css

Requirements:

1. Add a Confirm Password field to `signup.html`.

   * Use a clear label: “Confirm password”.
   * Use `type="password"`.
   * Use appropriate autocomplete value, for example `new-password`.
2. In signup submit handling, validate before calling Cognito:

   * password must not be empty
   * confirm password must not be empty
   * password and confirm password must match
3. If passwords do not match:

   * Do not call Cognito.
   * Show a clear error message.
4. Add toast-style feedback for auth pages:

   * Signup success should show visible toast.
   * Signup/login errors should show visible toast.
   * Login success may show toast briefly if current flow supports it, but do not delay redirect unnecessarily.
5. Keep accessibility reasonable:

   * Use an aria-live region or role="status".
   * Preserve readable inline status if useful.
6. Preserve existing behavior:

   * Placeholder config should still show a friendly message instead of crashing.
   * Login should still store Cognito tokens in sessionStorage.
   * Login should still redirect to index.html.
   * Logout behavior should remain unchanged.
7. Keep C03 task UI behavior unchanged.

Validation:

* Run local frontend:
  `python -m http.server 5500`
* Open `http://localhost:5500/signup.html`.
* Test mismatched passwords:

  * Expected: no Cognito request, visible error toast/status.
* Test valid signup:

  * Expected: Cognito request succeeds, visible success toast/status.
* Open `http://localhost:5500/login.html`.
* Test login page still renders normally with no console errors.

Output:

* Files changed
* What changed
* Manual test steps
* Any remaining issues
```

**Prompt used — Part 3**

```text
In frontend/js/auth.js, adjust auth toast behavior:
- Keep toast for signup success and all auth errors.
- Do not show success toast for login success because the page redirects immediately.
- Preserve login redirect behavior and token storage.
- Do not change Terraform/backend/task UI.
```

**AI output / assistance**
- Gợi ý wiring đầy đủ cho login/signup theo `window.APP_CONFIG`.
- Chuẩn hóa lưu token vào sessionStorage, giữ `requireAuth()` và redirect đúng trang.
- Bổ sung validate confirm password trước khi gọi Cognito.
- Đồng bộ feedback auth theo dạng toast tương tự C03.

**Human verification**
- Chạy local bằng `python -m http.server 5500`.
- Test signup/login trên trình duyệt, kiểm tra Console không lỗi đỏ.
- Kiểm tra token xuất hiện trong sessionStorage.
- Soát lại behavior: login thành công redirect ngay, không giữ success toast gây nhiễu.

**References/evidence used and why**

| Reference | Used for |
| --- | --- |
| `frontend/login.html` | Kiểm tra markup và form login sau khi AI hỗ trợ wiring. |
| `frontend/signup.html` | Kiểm tra confirm password field và thông báo trạng thái. |
| `frontend/js/auth.js` | Đối chiếu logic Cognito auth, sessionStorage, redirect, toast. |

### C03 — Task UI + filters

**Prompt used — Part 1**

```text
You are working on CSC11006 Cloud Project 2 in repository cloud-serverless-task-manager.

Task: C03 — Task UI + filters

Context:
- This is a Cloud course project, so keep frontend simple and static.
- Use plain HTML/CSS/JavaScript only.
- Do NOT introduce React, Vite, Webpack, npm frontend build, Bootstrap, Tailwind, or any framework.
- Frontend will later be hosted as static files through S3 private bucket + CloudFront + OAC.
- C02 auth work is already done. Do not rewrite auth.js.
- C04 api.js integration will be handled later. Do not significantly rewrite api.js.
- C03 must work with mock/in-memory tasks before the real API is ready.
- Keep existing auth guard behavior: unauthenticated user should be redirected from index.html to login.html.

Allowed files to modify:
- frontend/index.html
- frontend/styles.css
- frontend/js/ui.js
- frontend/js/tasks.js

Avoid modifying:
- frontend/js/auth.js
- frontend/js/api.js
- frontend/js/config.js
- Terraform files
- backend files

Requirements:
1. First inspect the current frontend files and summarize current structure.
2. Implement a responsive Task Manager UI in index.html:
   - task form with title, description, priority, dueDate, status
   - submit button for create/update
   - cancel edit button if editing
   - task list container
   - empty state
   - status/error message area
   - filter controls for priority and due date
   - logout button should keep working
3. Implement frontend/js/tasks.js as mock-first task service:
   - keep tasks in memory or sessionStorage/localStorage only if already used consistently
   - support listTasks()
   - createTask(payload)
   - updateTask(taskId, payload)
   - deleteTask(taskId)
   - optionally toggleStatus(taskId)
   - use task fields matching the project schema:
     taskId, userId, title, description, priority, dueDate, status, createdAt
   - priority values: low, medium, high
   - status values: pending, done
4. Implement frontend/js/ui.js:
   - render task list
   - create task
   - edit task
   - delete task
   - filter by priority
   - filter by dueDate
   - show error/success/empty states
   - keep auth guard using window.auth.requireAuth()
5. Keep the UI clean and responsive, but do not over-engineer.
6. Do not hardcode real API URL, Cognito values, AWS credentials, or secrets.
7. Do not remove C02 auth behavior.

Validation:
- App should run with:
  python -m http.server 5500
- In Incognito, opening /index.html without token should redirect to /login.html.
- For C03 local UI testing, describe how to temporarily inject a fake id token in sessionStorage so index.html can be viewed without real Cognito.
- After fake token is set, index.html should allow create/edit/delete/filter with mock tasks.
- Browser Console should have no red errors.

Output a short report:
- Files changed
- Commands to run
- Manual test steps
- What is completed
- What remains for C04/API integration
```

**Prompt used — Part 2**

```text
You are working on CSC11006 Cloud Project 2 in repository cloud-serverless-task-manager.

Task: C03 small UX patch — make status messages more visible.

Context:
- C03 Task UI + filters is implemented.
- Current success/error messages appear as inline text near the filters, for example "Task created."
- The message works, but it is too easy to miss during demo.
- Keep the app static with plain HTML/CSS/JavaScript.
- Do not introduce any library or framework.
- Do not touch Terraform, backend, auth.js, api.js, or config.js.

Allowed files:
- frontend/index.html
- frontend/styles.css
- frontend/js/ui.js

Requirements:
1. Keep the existing status/error behavior.
2. Add a lightweight toast notification area, preferably fixed top-right or bottom-right.
3. Success and error messages should be shown as toast.
4. Toast should auto-hide after a few seconds.
5. Toast should be accessible enough:
   - role="status" or aria-live region
   - readable text
6. Do not use alert().
7. Do not use modal/dialog for normal CRUD feedback.
8. Keep inline status only if useful, but avoid duplicate visual clutter.
9. Ensure existing CRUD/filter behavior remains unchanged.

Validation:
- python -m http.server 5500
- Inject fake token to enter index.html.
- Create task should show a visible toast.
- Edit/delete/filter actions should still work.
- Browser Console should have no red errors.

Output:
- Files changed
- What changed
- Manual test steps
```

**Prompt used — Part 3**

```text
You are working on CSC11006 Cloud Project 2 in repository cloud-serverless-task-manager.

Task: C03 UI polish — align task item badge and action buttons.

Context:
- C03 Task UI + filters is implemented and functionally working.
- Current task item layout looks visually misaligned: status badge and buttons are floating/uneven compared to the task content.
- This is a CSS/layout polish only.
- Do not change CRUD/filter logic unless absolutely necessary.
- Keep plain HTML/CSS/JavaScript only.
- Do not touch Terraform, backend, auth.js, api.js, or config.js.

Allowed files:
- frontend/styles.css
- frontend/js/ui.js only if needed for class names/markup structure

Requirements:
1. Improve task item layout so each task card has:
   - left/content area for title, description, metadata
   - right/actions area for status badge and action buttons
2. Status badge and buttons should be vertically centered and aligned consistently.
3. Buttons should have consistent height, padding, and spacing.
4. On smaller screens, actions should wrap below content cleanly.
5. Preserve existing actions:
   - Mark done / Mark pending
   - Edit
   - Delete
6. Preserve existing status badge behavior:
   - Pending
   - Done
7. Do not change task data shape.
8. Do not change mock service logic.
9. Browser console should have no red errors.

Validation:
- Run `python -m http.server 5500`
- Inject fake token if needed.
- Create at least 2 tasks with different statuses.
- Verify task cards look aligned.
- Verify Mark done/Edit/Delete still work.

Output:
- Files changed
- What layout/classes changed
- Manual test steps
```

**AI output / assistance**
- Hỗ trợ dựng UI task form/list/filter bám sát schema task.
- Hỗ trợ service mock-first cho CRUD trước khi có API thật.
- Đề xuất toast feedback dễ quan sát khi demo.
- Đề xuất chỉnh layout card để badge và action buttons thẳng hàng, responsive tốt hơn.

**Human verification**
- Inject fake token để vào `index.html` khi chưa login Cognito thật.
- Test create/edit/delete/toggle/filter trên browser.
- Kiểm tra toast hiển thị/auto-hide và không có lỗi Console.
- Kiểm tra auth guard vẫn redirect khi không có token.

**References/evidence used and why**

| Reference | Used for |
| --- | --- |
| `docs/evidence/C11/APP-1_cloudfront_crud_get_200.png` | Chứng minh luồng đọc danh sách task hoạt động. |
| `docs/evidence/C11/APP-1_cloudfront_crud_create_201.png` | Chứng minh tạo task thành công. |
| `docs/evidence/C11/APP-1_cloudfront_crud_update_200.png` | Chứng minh cập nhật task thành công. |
| `docs/evidence/C11/APP-1_cloudfront_crud_delete_200.png` | Chứng minh xóa task thành công. |
| `docs/evidence/C11/APP-2_cloudfront_filter_priority.png` | Chứng minh filter theo priority hoạt động. |
| `docs/evidence/C11/APP-2_cloudfront_filter_due_date.png` | Chứng minh filter theo due date hoạt động. |
| `docs/evidence/C11/APP-2_cloudfront_filter_combined.png` | Chứng minh filter kết hợp hoạt động. |
| `docs/evidence/C11/APP-2_cloudfront_filter_clear.png` | Chứng minh clear filter hoạt động. |

### C04 — Connect task UI to real API with JWT

**Prompt used**

```text
You are working on CSC11006 Cloud Project 2 in repository `cloud-serverless-task-manager`.

Task: C04 — Connect task UI to real API with JWT.

Context:
- C02 is done: Cognito signup/login works with real outputs.
- C03 is done: task UI CRUD/filter/toast works with mock sessionStorage.
- C05 is done: API Gateway is deployed and GET /tasks without token returns 401.
- `frontend/js/api.js` already has a request wrapper and exposes `window.taskApi`.
- `frontend/js/tasks.js` currently uses mock sessionStorage only.
- We want to keep the existing UI behavior from C03, but use the real API through `window.taskApi`.

Important:
- Keep plain HTML/CSS/JavaScript only.
- Do not introduce React, npm packages, or external libraries.
- Do not modify Terraform.
- Do not modify backend.
- Do not change Cognito configuration values.
- Do not break C03 UI layout, filters, toast/status, edit/delete/toggle behavior.

Allowed files:
- frontend/js/api.js
- frontend/js/tasks.js
- frontend/js/ui.js only if necessary

Avoid modifying:
- terraform/*
- backend/*
- frontend/styles.css unless absolutely necessary
- frontend/login.html
- frontend/signup.html
- frontend/js/config.js

Requirements:
1. Improve `frontend/js/api.js` only if needed:
   - Keep using `window.APP_CONFIG.API_BASE_URL`.
   - Attach `Authorization: Bearer <idToken>` from `window.auth.getIdToken()` or sessionStorage.
   - On 401, call `window.auth.logout()` if available; otherwise clear auth session keys and redirect to login.html.
   - Correctly handle empty response bodies such as DELETE responses.
   - Parse JSON error messages clearly.

2. Refactor `frontend/js/tasks.js`:
   - Preserve the public interface:
     - window.taskService.listTasks
     - window.taskService.createTask
     - window.taskService.updateTask
     - window.taskService.deleteTask
     - window.taskService.toggleStatus
     - window.taskActions with same methods if currently used
   - Replace sessionStorage mock CRUD with real API calls through `window.taskApi`.
   - `listTasks()` should call `window.taskApi.listTasks()`.
   - `createTask(payload)` should call `window.taskApi.createTask(payload)`.
   - `updateTask(taskId, payload)` should call `window.taskApi.updateTask(taskId, payload)`.
   - `deleteTask(taskId)` should call `window.taskApi.deleteTask(taskId)`.
   - `toggleStatus(taskId)` may:
     - find the current task from in-memory state/window.taskState.tasks, then call updateTask with the next status, or
     - call listTasks first, then update the target.
   - Preserve client-side validation for title and dueDate if currently useful, but do not duplicate too much backend validation.
   - Keep normalization for priority/status/dueDate if useful for UI consistency.

3. Preserve `window.taskState.tasks`:
   - After list/create/update/delete/toggle, keep local taskState in sync so existing UI rendering still works.

4. Keep filters client-side:
   - Existing priority/dueDate filtering in UI should continue working on loaded API tasks.

5. Error behavior:
   - API errors should surface as clear Error messages so existing UI toast/status can display them.

6. Validation:
   - Run local frontend:
     `python -m http.server 5500`
   - Login with Cognito test user.
   - Open index.html.
   - Verify Network GET /tasks includes Authorization header.
   - Verify authenticated GET /tasks returns 200.
   - Create task calls POST /tasks.
   - Edit task calls PUT /tasks/{id}.
   - Toggle status calls PUT /tasks/{id}.
   - Delete task calls DELETE /tasks/{id}.
   - Console has no red errors.
   - Refresh page and verify tasks are loaded from API/DynamoDB, not sessionStorage.

Output:
- Files changed
- Summary of API integration changes
- Manual test steps
- Any remaining issues
```

**AI output / assistance**
- Gợi ý chuẩn hóa request wrapper trong `api.js` để gắn JWT vào header.
- Hỗ trợ luồng xử lý 401 (logout/clear session + redirect).
- Hỗ trợ refactor `tasks.js` từ mock sang API mà vẫn giữ interface cũ.
- Hỗ trợ giữ filters client-side và đồng bộ `window.taskState.tasks`.

**Human verification**
- Kiểm tra DevTools Network: có `Authorization: Bearer <idToken>`.
- Xác nhận GET/POST/PUT/DELETE hoạt động với mã phản hồi kỳ vọng.
- Refresh trang để xác nhận dữ liệu đọc lại từ API/DynamoDB.
- Kiểm tra Console không lỗi đỏ.

**References/evidence used and why**

| Reference | Used for |
| --- | --- |
| `docs/evidence/C11/CO-3_api_without_token_401.png` | Chứng minh API chặn request không token khi kiểm thử auth. |
| `docs/evidence/C11/CO-4_api_with_valid_token_200.png` | Chứng minh token hợp lệ có thể gọi API thành công. |
| `docs/evidence/C11/APP-1_cloudfront_crud_get_200.png` | Đối chiếu request GET hoạt động qua API thật. |
| `docs/evidence/C11/APP-1_cloudfront_crud_create_201.png` | Đối chiếu request POST hoạt động. |
| `docs/evidence/C11/APP-1_cloudfront_crud_update_200.png` | Đối chiếu request PUT hoạt động. |
| `docs/evidence/C11/APP-1_cloudfront_crud_delete_200.png` | Đối chiếu request DELETE hoạt động. |

### C05 — Terraform api-gateway.tf

**Prompt used**

```text
You are working on CSC11006 Cloud Project 2 in repository cloud-serverless-task-manager.

Task: C05 — Terraform api-gateway.tf

Context:
- A05 Cognito code is already implemented.
- Backend Lambda functions are already defined in terraform/lambda.tf:
  - aws_lambda_function.get_tasks
  - aws_lambda_function.create_task
  - aws_lambda_function.update_task
  - aws_lambda_function.delete_task
- Cognito authorizer exists in terraform/cognito.tf:
  - aws_api_gateway_authorizer.cognito
- Existing terraform/api-gateway.tf currently appears incomplete/TODO.
- The project requires API Gateway REST API, not HTTP API.
- Stage must be `prod`.
- All /tasks API requests must require valid Cognito JWT token except CORS OPTIONS.
- CORS must NOT use wildcard "*".
- CORS must use var.allowed_origin.
- Do NOT create NAT Gateway.
- Do NOT create EC2.
- Do NOT modify backend handler code.
- Do NOT modify frontend code.
- Do NOT run terraform apply.

Allowed files:
- terraform/api-gateway.tf
- terraform/outputs.tf only if necessary
- terraform/variables.tf only if strictly necessary

Avoid modifying:
- frontend/*
- backend/*
- terraform/network.tf
- terraform/lambda.tf
- terraform/cognito.tf
- terraform/s3-cloudfront.tf
- terraform/monitoring.tf
- terraform/budget.tf

Requirements:
1. Inspect current Terraform files before editing:
   - api-gateway.tf
   - lambda.tf
   - cognito.tf
   - variables.tf
   - outputs.tf
2. Implement API Gateway REST API resources:
   - /tasks
   - /tasks/{id}
3. Implement methods:
   - GET /tasks
   - POST /tasks
   - PUT /tasks/{id}
   - DELETE /tasks/{id}
4. Protect the four CRUD methods with Cognito Authorizer:
   - authorization = "COGNITO_USER_POOLS"
   - authorizer_id = aws_api_gateway_authorizer.cognito.id
5. Implement Lambda proxy integrations:
   - GET /tasks -> aws_lambda_function.get_tasks.invoke_arn
   - POST /tasks -> aws_lambda_function.create_task.invoke_arn
   - PUT /tasks/{id} -> aws_lambda_function.update_task.invoke_arn
   - DELETE /tasks/{id} -> aws_lambda_function.delete_task.invoke_arn
6. Implement Lambda permissions for API Gateway invoke:
   - one permission per Lambda or a safe scoped pattern
   - avoid overly broad permissions if possible
7. Implement CORS OPTIONS for /tasks and /tasks/{id}:
   - no authorization
   - Access-Control-Allow-Origin must be var.allowed_origin
   - Access-Control-Allow-Headers should include Content-Type and Authorization
   - Access-Control-Allow-Methods should include OPTIONS and relevant methods
   - Do not use "*"
8. Implement deployment and stage:
   - deployment should depend on methods/integrations
   - stage name = "prod"
   - enable basic throttling if current pattern supports it, but avoid overcomplicating
9. Ensure output api_base_url remains correct:
   - https://${aws_api_gateway_rest_api.main.id}.execute-api.${var.aws_region}.amazonaws.com/prod

Validation:
- Run:
  terraform fmt
  terraform validate
  terraform plan -var-file="env/dev.tfvars" -out=tfplan
- Do not run terraform apply.
- After plan, confirm plan includes:
  - aws_api_gateway_method
  - aws_api_gateway_integration
  - aws_api_gateway_deployment
  - aws_api_gateway_stage
- Confirm plan does NOT include:
  - aws_nat_gateway
  - aws_instance
  - Access-Control-Allow-Origin = "*"

Output a short report:
- Files changed
- API resources/methods created
- Authorizer behavior
- CORS behavior
- Validation commands run
- Any remaining blockers
```

**AI output / assistance**
- Hỗ trợ cấu trúc REST resources `/tasks`, `/tasks/{id}` và CRUD methods.
- Hỗ trợ cấu hình Cognito Authorizer cho CRUD và OPTIONS không auth.
- Hỗ trợ Lambda proxy integrations + permissions theo scope an toàn.
- Hỗ trợ deployment/stage `prod` và checklist kiểm tra CORS.

**Human verification**
- Chạy `terraform fmt`, `terraform validate`, `terraform plan -var-file="env/dev.tfvars" -out=tfplan`.
- Soát Terraform plan để xác nhận có API Gateway method/integration/deployment/stage.
- Soát plan để xác nhận không có EC2/NAT Gateway và không dùng CORS wildcard `*`.
- Đối chiếu kiểm thử API: no-token 401, valid-token 200.

**References/evidence used and why**

| Reference | Used for |
| --- | --- |
| `terraform/api-gateway.tf` | File triển khai chính cho REST API, methods, integrations, CORS và stage. |
| `terraform/cognito.tf` | Xác nhận resource Cognito Authorizer được dùng đúng. |
| `terraform/lambda.tf` | Đối chiếu Lambda names/invoke ARN cho từng CRUD integration. |
| `docs/evidence/C11/CO-3_api_without_token_401.png` | Chứng minh API trả 401 khi không có token. |
| `docs/evidence/C11/CO-4_api_with_valid_token_200.png` | Chứng minh API chấp nhận token hợp lệ. |

### C08 — Terraform s3-cloudfront.tf

**Prompt used**

```text
You are working on CSC11006 Cloud Project 2 in repository `cloud-serverless-task-manager`.

Task: C08 — Terraform s3-cloudfront.tf
Note: In `For Hiệp.docx`, this may correspond to “C07 — Terraform s3-cloudfront.tf”. Follow the tracker task code C08.

Current state:

* `terraform/s3-cloudfront.tf` currently only contains TODO comments.
* `terraform/outputs.tf` currently has a placeholder `cloudfront_domain = "<distribution-id>.cloudfront.net"`.
* C01–C06 are completed.
* C05 API Gateway is already deployed.
* C04 frontend API/JWT integration is verified locally.
* Frontend static files are under `frontend/`.

Task goal:
Implement private S3 + CloudFront OAC hosting infrastructure using Terraform.

Hard constraints:

* No EC2.
* No NAT Gateway.
* Do NOT enable S3 Static Website Hosting.
* S3 bucket must be private.
* S3 Block Public Access must be ON for all four settings.
* CloudFront must be the public entry point for frontend.
* Use CloudFront Origin Access Control (OAC), not public S3 access.
* Bucket policy must allow CloudFront service principal to read objects only for this CloudFront distribution.
* Direct S3 object URL must return 403 after upload.
* CloudFront URL must return 200 after upload.
* Do not use CORS wildcard "*".
* Do not modify backend.
* Do not modify frontend.
* Do not run terraform apply.

Allowed files:

* terraform/s3-cloudfront.tf
* terraform/outputs.tf only if necessary
* terraform/locals.tf only if necessary
* terraform/variables.tf only if strictly necessary

Avoid modifying:

* frontend/*
* backend/*
* terraform/api-gateway.tf
* terraform/lambda.tf
* terraform/network.tf
* terraform/cognito.tf
* terraform/monitoring.tf
* terraform/budget.tf
* terraform/dynamodb.tf
* terraform/iam.tf

Before editing:

1. Inspect existing Terraform naming/tagging patterns:

   * terraform/locals.tf
   * terraform/variables.tf
   * terraform/provider.tf
   * terraform/outputs.tf
2. Reuse existing `local.name_prefix`, `local.common_tags`, or equivalent naming/tagging conventions if present.
3. Do not invent a new naming convention if one already exists.

Implementation requirements:

1. In `terraform/s3-cloudfront.tf`, create a private S3 bucket for frontend assets.

   * Use a deterministic name based on the project/environment/name prefix.
   * Keep bucket private.
   * Do not configure website hosting.

2. Add S3 ownership/public access controls as appropriate.

   * Add `aws_s3_bucket_public_access_block`.
   * Set all four flags to true:

     * block_public_acls = true
     * block_public_policy = true
     * ignore_public_acls = true
     * restrict_public_buckets = true

3. Add CloudFront Origin Access Control:

   * resource type: `aws_cloudfront_origin_access_control`
   * origin_type = "s3"
   * signing_behavior = "always"
   * signing_protocol = "sigv4"

4. Add CloudFront distribution:

   * enabled = true
   * default_root_object = "index.html"
   * origin domain should use the S3 bucket regional domain name, not a website endpoint.
   * use `origin_access_control_id`.
   * viewer_protocol_policy = "redirect-to-https".
   * allowed_methods should include GET, HEAD, OPTIONS.
   * cached_methods should include GET, HEAD.
   * use default CloudFront certificate.
   * use PriceClass_100 if acceptable for cost control.
   * Do not create ACM/custom domain in this task.
   * Add safe default cache behavior for static frontend assets.
   * Add custom error response 403 -> /index.html with response code 200 and 404 -> /index.html with response code 200 only if appropriate for SPA/static routing; do not weaken S3 privacy.

5. Add S3 bucket policy:

   * Principal Service = "cloudfront.amazonaws.com".
   * Action = "s3:GetObject".
   * Resource = S3 bucket objects only.
   * Condition:

     * AWS:SourceArn equals the CloudFront distribution ARN.
   * Do not allow public principal `"*"`.
   * Do not allow direct public S3 access.

6. Update outputs in `terraform/outputs.tf`:

   * Replace placeholder `cloudfront_domain` with the actual CloudFront distribution domain name.
   * Add `s3_bucket_name`.
   * Add `cloudfront_distribution_id`.
   * Add `cloudfront_oac_id` if useful.
   * Preserve all existing API/Cognito/Lambda/DynamoDB outputs.

Do not upload frontend files in this task.
Do not change `allowed_origin` yet.
CORS update to CloudFront domain will be done after CloudFront domain exists and frontend upload is verified.

Validation commands to run:

* terraform fmt
* terraform validate
* terraform plan -var-file="env/dev.tfvars" -out=tfplan

Plan inspection:
After plan, inspect and report whether the plan includes:

* aws_s3_bucket
* aws_s3_bucket_public_access_block
* aws_cloudfront_origin_access_control
* aws_cloudfront_distribution
* aws_s3_bucket_policy

Also confirm the plan does NOT include:

* aws_instance
* aws_nat_gateway
* aws_s3_bucket_website_configuration
* public S3 policy
* CORS wildcard "*"

Output a short report:

* Files changed
* Resources added
* Outputs added/updated
* Security properties
* Validation commands run
* Plan summary
* Any remaining blockers

Do not run terraform apply.
```

**AI output / assistance**
- Hỗ trợ cấu hình private S3 bucket + Block Public Access đầy đủ 4 flags.
- Hỗ trợ cấu hình CloudFront distribution với OAC và origin S3 đúng chuẩn.
- Hỗ trợ bucket policy giới hạn principal CloudFront + `AWS:SourceArn`.
- Hỗ trợ cập nhật outputs phục vụ bước sync frontend/CORS sau đó.

**Human verification**
- Chạy `terraform fmt`, `terraform validate`, `terraform plan` theo var-file dev.
- Soát plan để xác nhận có S3 bucket, CloudFront distribution, OAC, bucket policy.
- Soát plan để xác nhận không có `aws_instance`, `aws_nat_gateway`, `aws_s3_bucket_website_configuration`, public S3 policy.
- Kiểm thử sau deploy: CloudFront 200, direct S3 403, OAC attached.

**References/evidence used and why**

| Reference | Used for |
| --- | --- |
| `terraform/s3-cloudfront.tf` | File chính triển khai private S3 + CloudFront + OAC. |
| `terraform/outputs.tf` | Đối chiếu outputs domain/distribution/bucket cho các bước sau. |
| `C08_cloudfront_200_app_loads.png` | Evidence C08 dùng chứng minh CloudFront truy cập ứng dụng thành công (200). |
| `C08_direct_s3_403_access_denied.png` | Evidence C08 dùng chứng minh direct S3 object URL bị 403 AccessDenied. |
| `C08_cloudfront_oac_attached.png` | Evidence C08 dùng chứng minh OAC đã được attach vào distribution. |

### C10 — Terraform monitoring.tf

**Prompt used**

```text
You are working on CSC11006 Cloud Project 2 in repository `cloud-serverless-task-manager`.

Task: C10 — Terraform monitoring.tf

Context:

* C01–C09 are completed.
* API Gateway REST API is deployed with stage `prod`.
* Exactly 4 Lambda functions already exist in Terraform:

  * aws_lambda_function.get_tasks
  * aws_lambda_function.create_task
  * aws_lambda_function.update_task
  * aws_lambda_function.delete_task
* API Gateway resource is:

  * aws_api_gateway_rest_api.main
  * aws_api_gateway_stage.prod
* Terraform already has outputs for Lambda function names, API base URL, CloudFront domain, etc.
* `terraform/monitoring.tf` currently only has a TODO comment.
* `terraform/env/dev.tfvars` already has `alert_email`.

Task goal:
Implement Observability resources using Terraform:

* SNS topic + email subscription
* Lambda-Error-Alarm
* API-5xx-Alarm
* CloudWatch dashboard with at least 5 widgets using real project metrics

Hard constraints:

* No EC2.
* No NAT Gateway.
* Do not modify frontend.
* Do not modify backend.
* Do not modify API Gateway routing logic.
* Do not modify Lambda code.
* Do not run terraform apply.
* Keep changes scoped to monitoring/outputs unless absolutely necessary.

Allowed files:

* terraform/monitoring.tf
* terraform/outputs.tf only if adding useful monitoring outputs
* terraform/variables.tf only if `alert_email` variable is missing

Avoid modifying:

* frontend/*
* backend/*
* terraform/api-gateway.tf
* terraform/lambda.tf
* terraform/s3-cloudfront.tf
* terraform/network.tf
* terraform/cognito.tf
* terraform/dynamodb.tf
* terraform/iam.tf

Before editing:

1. Inspect existing Terraform naming/tagging patterns:

   * terraform/locals.tf
   * terraform/variables.tf
   * terraform/outputs.tf
   * terraform/lambda.tf
   * terraform/api-gateway.tf
2. Reuse existing `local.name_prefix`, `local.common_tags`, and existing resource references.
3. Check whether `var.alert_email` already exists. If it exists, reuse it. If it does not exist, add it to variables.tf.

Implementation requirements:

1. SNS:

   * Create an SNS topic for alerts.
   * Create an email subscription using `var.alert_email`.
   * Use names based on `local.name_prefix`.
   * Use common tags where supported.

2. Lambda-Error-Alarm:

   * Create a CloudWatch metric alarm named similar to:
     `${local.name_prefix}-lambda-error-alarm`
   * Metric namespace: `AWS/Lambda`
   * Metric name: `Errors`
   * Statistic: `Sum`
   * Period: 300 seconds
   * Evaluation periods: 1
   * Threshold: > 10 errors / 5 minutes
   * Comparison operator: GreaterThanThreshold
   * The alarm should cover the 4 task Lambda functions.
   * Prefer metric math over creating 4 separate required alarms if possible:
     sum errors across:

     * aws_lambda_function.get_tasks.function_name
     * aws_lambda_function.create_task.function_name
     * aws_lambda_function.update_task.function_name
     * aws_lambda_function.delete_task.function_name
   * Alarm actions should notify the SNS topic.
   * OK actions may also notify the SNS topic if appropriate.

3. API-5xx-Alarm:

   * Create a CloudWatch metric alarm named similar to:
     `${local.name_prefix}-api-5xx-alarm`
   * Metric namespace: `AWS/ApiGateway`
   * Metric name: `5XXError`
   * Statistic: `Sum`
   * Period: 300 seconds
   * Evaluation periods: 1
   * Threshold: > 5 errors / 5 minutes
   * Comparison operator: GreaterThanThreshold
   * Dimensions should target the REST API and prod stage.
   * Alarm actions should notify the SNS topic.
   * Use correct API Gateway CloudWatch dimensions for REST API/stage.

4. CloudWatch Dashboard:

   * Create `aws_cloudwatch_dashboard`.
   * Dashboard name should be based on `local.name_prefix`, for example `task-manager-dev-dashboard`.
   * Include at least 5 widgets with real metrics.
   * Suggested widgets:

     1. API Gateway Count / request volume for prod stage
     2. API Gateway 4XXError and 5XXError
     3. API Gateway Latency and IntegrationLatency
     4. Lambda Invocations for all 4 functions
     5. Lambda Errors for all 4 functions
     6. Lambda Duration for all 4 functions
     7. DynamoDB ConsumedReadCapacityUnits / ConsumedWriteCapacityUnits or SuccessfulRequestLatency if suitable
     8. CloudFront Requests / 4xx / 5xx if the distribution resource exists
   * At least 5 widgets must be present.
   * Use Terraform `jsonencode` for dashboard_body.
   * Widgets should use actual Terraform resource references rather than hardcoded names where possible.

5. Outputs:
   Add useful outputs if not already present:

   * sns_topic_arn
   * sns_subscription_email
   * lambda_error_alarm_name
   * api_5xx_alarm_name
   * cloudwatch_dashboard_name

Validation commands to run:

* terraform fmt
* terraform validate
* terraform plan -var-file="env/dev.tfvars" -out=tfplan

Plan inspection:
After plan, inspect and report whether the plan includes:

* aws_sns_topic
* aws_sns_topic_subscription
* aws_cloudwatch_metric_alarm for Lambda errors
* aws_cloudwatch_metric_alarm for API 5XX
* aws_cloudwatch_dashboard

Also confirm the plan does NOT include:

* aws_instance
* aws_nat_gateway
* unrelated frontend/backend changes
* resource destruction outside monitoring if any

Output a short report:

* Files changed
* Resources added
* Outputs added/updated
* Dashboard widget list
* Alarm thresholds
* Validation commands run
* Plan summary
* Any remaining blockers, especially SNS email confirmation

Do not run terraform apply.
```

**AI output / assistance**
- Hỗ trợ cấu trúc resource cho SNS topic + email subscription.
- Hỗ trợ định nghĩa Lambda-Error-Alarm và API-5xx-Alarm theo threshold yêu cầu.
- Hỗ trợ dựng CloudWatch dashboard body bằng `jsonencode` với widgets metrics thực.
- Hỗ trợ đề xuất outputs monitoring phục vụ vận hành.

**Human verification**
- Chạy `terraform fmt`, `terraform validate`, `terraform plan`, và `terraform apply` ở bước triển khai monitoring.
- Xác nhận SNS email subscription đã confirmed.
- Kiểm tra dashboard có từ 5 widget trở lên với dữ liệu thực.
- Kiểm tra alarm actions gửi về SNS topic đúng cấu hình.

**References/evidence used and why**

| Reference | Used for |
| --- | --- |
| `terraform/monitoring.tf` | File chính triển khai dashboard/alarms/SNS. |
| `docs/evidence/C11/MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png` | Chứng minh dashboard có widget và dữ liệu thực (phần 1). |
| `docs/evidence/C11/MON-1_cloudwatch_dashboard_5_widgets_real_data_part2.png` | Bổ sung bằng chứng dashboard (phần 2). |
| `docs/evidence/C11/MON-2_lambda_error_alarm_details.png` | Chứng minh Lambda error alarm tồn tại. |
| `docs/evidence/C11/MON-2_lambda_error_alarm_sns_action.png` | Chứng minh Lambda alarm đã gắn SNS action. |
| `docs/evidence/C11/MON-3_api_5xx_alarm_details.png` | Chứng minh API 5XX alarm tồn tại. |
| `docs/evidence/C11/MON-3_api_5xx_alarm_sns_action.png` | Chứng minh API 5XX alarm đã gắn SNS action. |
| `docs/evidence/C11/MON-4_sns_email_confirmed.png` | Chứng minh SNS email subscription đã confirm. |

### C12 — Report request flow + CDN/OAC sections

**Prompt used — Part 1**

```text
You are working on CSC11006 Cloud Project 2 in repository `cloud-serverless-task-manager`.

Task: C12 — Report: Request flow + CDN/OAC sections
Note: In `For Hiệp.docx`, this corresponds to “C11 — Report sections: request flow + CDN/OAC”. Follow the tracker task code C12.

Current repo context:

* Existing docs:

  * `docs/architecture/ARCHITECTURE.md`
  * `docs/architecture/README.md`
  * `docs/evidence/EVIDENCE.md`
  * `docs/evidence/C11/...`
* There is currently no `docs/report/` folder.
* Create a new report draft file:

  * `docs/report/request-flow-cdn-oac.md`

Task goal:
Write report sections explaining:

* End-to-end request flow
* CloudFront + private S3 + OAC design
* Why direct S3 access is denied
* CloudFront cache HIT/MISS behavior
* CORS origin design
* Cognito/API Gateway/Lambda/DynamoDB flow
* How the design satisfies the project constraints

Important deployed values:

* CloudFront domain: `https://d3cd0xthfrm01r.cloudfront.net`
* API base URL: `https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod`
* S3 bucket: `task-manager-dev-frontend-260932760865`
* API Gateway stage: `prod`
* DynamoDB table: `task-manager-dev-tasks`
* SNS topic: `task-manager-dev-alerts`
* Dashboard: `task-manager-dev-dashboard`

Evidence folder:

* `docs/evidence/C11/`

Useful evidence references:

* `CO-3_api_without_token_401.png`
* `CO-4_api_with_valid_token_200.png`
* `APP-1_cloudfront_crud_get_200.png`
* `APP-1_cloudfront_crud_create_201.png`
* `APP-1_cloudfront_crud_update_200.png`
* `APP-1_cloudfront_crud_delete_200.png`
* `APP-2_cloudfront_filter_priority.png`
* `APP-2_cloudfront_filter_due_date.png`
* `APP-2_cloudfront_filter_combined.png`
* `APP-2_cloudfront_filter_clear.png`
* `MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png`
* `MON-1_cloudwatch_dashboard_5_widgets_real_data_part2.png`
* `MON-2_lambda_error_alarm_details.png`
* `MON-2_lambda_error_alarm_sns_action.png`
* `MON-3_api_5xx_alarm_details.png`
* `MON-3_api_5xx_alarm_sns_action.png`
* `MON-4_sns_email_confirmed.png`

Hard constraints to mention:

* No EC2.
* No NAT Gateway.
* S3 bucket is private.
* S3 Block Public Access is enabled.
* No S3 Static Website Hosting.
* CloudFront is the public entry point for the frontend.
* CloudFront uses Origin Access Control (OAC) for S3 origin access.
* Direct S3 object URL returns 403 / AccessDenied.
* CORS does not use wildcard `*`.
* API Gateway is REST API, stage `prod`.
* No token returns 401.
* Valid Cognito token returns 200.
* CRUD uses four Lambda functions, not one merged Lambda.
* Lambda functions run in private subnets.
* DynamoDB is accessed through the VPC/DynamoDB Gateway Endpoint design.

Allowed files:

* `docs/report/request-flow-cdn-oac.md`
* Optionally `docs/report/README.md` only if useful

Avoid modifying:

* `frontend/*`
* `backend/*`
* `terraform/*`
* existing evidence images
* existing architecture files unless absolutely necessary

Writing language and style:

* Write in Vietnamese.
* Keep AWS service names and standard terms in English where appropriate.
* Make it clear enough for final report and oral defense.
* Explain the “why”, not only the “what”.
* Avoid unsupported claims.
* Do not include secrets or full JWT tokens.
* Do not overclaim cache HIT if the exact screenshot is not included; explain HIT/MISS behavior conceptually and mention it can be observed through response headers or CloudFront metrics.

Required file structure for `docs/report/request-flow-cdn-oac.md`:

# Request Flow and CDN/OAC Design

## 1. Tổng quan request flow

Explain the full flow:
Browser → CloudFront → private S3 for static assets → Cognito login → browser stores ID token → API Gateway with Authorization Bearer token → Cognito Authorizer → Lambda → DynamoDB → response back to browser.

Include a small text diagram.

## 2. Static frontend hosting với CloudFront và private S3

Explain:

* S3 stores static HTML/CSS/JS.
* S3 bucket is private.
* S3 Block Public Access is enabled.
* S3 Static Website Hosting is not used.
* CloudFront is the only public frontend entry point.
* CloudFront domain loads the app successfully.

## 3. Origin Access Control và vì sao direct S3 bị 403

Explain:

* CloudFront OAC signs requests to S3 using SigV4.
* S3 bucket policy allows `cloudfront.amazonaws.com` only when `AWS:SourceArn` matches the CloudFront distribution.
* Direct browser/S3 object URL has no valid CloudFront OAC signing context, so S3 returns 403 / AccessDenied.
* This satisfies private S3 requirement.

## 4. CloudFront cache HIT/MISS

Explain:

* Cache MISS: edge location does not have the object or cache expired, so CloudFront fetches from S3 origin.
* Cache HIT: edge location already has a fresh cached object, so CloudFront serves without going back to S3.
* Benefits: lower latency, fewer origin requests, better static asset delivery.
* After deployment changes, `aws s3 sync` uploads files and CloudFront invalidation or cache expiration is used to deliver new versions.
* For this project, CloudFront metrics are shown in the dashboard.

## 5. Authentication and API request flow

Explain:

* User logs in through Cognito from the frontend.
* Browser stores `csc11006.auth.idToken` in sessionStorage.
* Frontend sends API requests with `Authorization: Bearer <idToken>`.
* API Gateway Cognito Authorizer validates the token.
* No token returns 401.
* Valid token allows request to Lambda.
* Lambda handles task CRUD and reads/writes DynamoDB.

Mention CRUD endpoints:

* GET /tasks
* POST /tasks
* PUT /tasks/{id}
* DELETE /tasks/{id}

## 6. CORS design

Explain:

* Frontend origin is `https://d3cd0xthfrm01r.cloudfront.net`.
* API Gateway CORS allows only that origin.
* Wildcard `*` is not used.
* OPTIONS preflight is needed because requests use `Authorization` and JSON.
* `/tasks` supports GET/POST.
* `/tasks/{id}` supports PUT/DELETE.

## 7. Observability and evidence linkage

Explain:

* CloudWatch dashboard has API, Lambda, DynamoDB, and CloudFront metrics.
* Lambda-Error-Alarm monitors total Lambda errors across CRUD functions.
* API-5xx-Alarm monitors API Gateway 5XX.
* SNS email subscription is confirmed.
* Reference evidence files under `docs/evidence/C11/`.

## 8. Constraint compliance summary

Use a concise table:

* Requirement
* Implementation
* Evidence / verification

Cover:

* No EC2
* No NAT Gateway
* Private S3
* No S3 static website hosting
* OAC attached
* Direct S3 403
* CloudFront 200
* No CORS wildcard
* No token 401
* Valid token 200
* Dashboard 5+ widgets with data

Validation after writing:

* Run `git status --short`
* Do not run Terraform commands.
* Do not run app deployment commands.

Output:

* File created/changed
* Short summary of sections written
* Any review notes for Hòa/leader
```

**Prompt used — Part 2**

```text
You are working on CSC11006 Cloud Project 2 in repository `cloud-serverless-task-manager`.

Task: C12 — Polish report language to Vietnamese

File to edit:

* `docs/report/request-flow-cdn-oac.md`

Goal:
Convert the report section to Vietnamese consistently, while keeping standard technical terms in English where appropriate.

Scope:

* Only modify `docs/report/request-flow-cdn-oac.md`.
* Do not modify Terraform.
* Do not modify frontend/backend source code.
* Do not modify evidence images.
* Do not change deployed values, URLs, evidence filenames, or architecture facts.

Requirements:

1. Convert all English headings and prose to Vietnamese.
   Examples:

   * `# Request Flow and CDN/OAC Design`
     → `# Luồng request và thiết kế CDN/OAC`
   * `## 5. Authentication and API request flow`
     → `## 5. Luồng xác thực và gọi API`
   * `## 8. Constraint compliance summary`
     → `## 8. Tóm tắt mức độ đáp ứng ràng buộc`
   * `Evidence / verification`
     → `Evidence / kiểm chứng` or `Bằng chứng / kiểm chứng`

2. Keep common technical terms in English when they are clearer or standard:

   * API
   * CDN
   * CloudFront
   * S3
   * OAC
   * Origin Access Control
   * CORS
   * JWT
   * ID token
   * sessionStorage
   * API Gateway
   * Cognito Authorizer
   * Lambda
   * DynamoDB
   * Cache HIT / Cache MISS
   * CloudWatch
   * SNS
   * endpoint
   * bucket
   * frontend/backend
   * request/response
   * header
   * stage
   * evidence

3. Keep the writing natural in Vietnamese.

   * Avoid awkward literal translation.
   * Keep the tone suitable for a final technical report and oral defense.
   * Explain the “why” clearly, not only the “what”.

4. Preserve all factual content:

   * CloudFront domain: `https://d3cd0xthfrm01r.cloudfront.net`
   * API base URL: `https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod`
   * S3 bucket: `task-manager-dev-frontend-260932760865`
   * DynamoDB table: `task-manager-dev-tasks`
   * Evidence filenames under `docs/evidence/C11/`
   * No EC2
   * No NAT Gateway
   * Private S3
   * No S3 Static Website Hosting
   * OAC attached
   * Direct S3 returns 403
   * CloudFront returns 200
   * No CORS wildcard `*`
   * No token returns 401
   * Valid token returns 200
   * Dashboard has 5+ widgets with data

5. Add a small CDN/OAC evidence subsection in section 7 if it is not already present.
   Mention these as C08 evidence files:

   * `C08_cloudfront_200_app_loads.png`
   * `C08_direct_s3_403_access_denied.png`
   * `C08_cloudfront_oac_attached.png`

6. Do not add unsupported claims.

7. Do not include secrets or full JWT tokens.

8. Keep Markdown formatting clean.

After editing, output:

* Summary of language changes
* Any review notes
```

**AI output / assistance**
- Hỗ trợ tạo khung report `docs/report/request-flow-cdn-oac.md` theo 8 mục rõ ràng.
- Hỗ trợ diễn giải request flow, OAC, CORS, auth flow và constraint compliance.
- Hỗ trợ polish tiếng Việt và chuẩn hóa heading/terminology.
- Hỗ trợ bổ sung phần evidence C08 vào mục liên quan.

**Human verification**
- Đối chiếu lại toàn bộ facts đã deploy (domain, API URL, bucket, table, stage).
- Kiểm tra nội dung report khớp evidence C11 và evidence C08.
- Rà soát không có unsupported claims và không lộ thông tin nhạy cảm.

**References/evidence used and why**

| Reference | Used for |
| --- | --- |
| `docs/report/request-flow-cdn-oac.md` | Tài liệu báo cáo chính được soạn/polish ở C12. |
| `docs/evidence/C11/CO-3_api_without_token_401.png` | Đối chiếu khẳng định no-token request trả 401. |
| `docs/evidence/C11/CO-4_api_with_valid_token_200.png` | Đối chiếu khẳng định valid-token request trả 200. |
| `docs/evidence/C11/MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png` | Đối chiếu khẳng định dashboard có dữ liệu thực. |
| `docs/evidence/C11/MON-1_cloudwatch_dashboard_5_widgets_real_data_part2.png` | Bổ sung bằng chứng dashboard phần còn lại. |
| `C08_cloudfront_200_app_loads.png` | Evidence C08 dùng cho khẳng định CloudFront truy cập frontend thành công. |
| `C08_direct_s3_403_access_denied.png` | Evidence C08 dùng cho khẳng định direct S3 bị 403. |
| `C08_cloudfront_oac_attached.png` | Evidence C08 dùng cho khẳng định OAC đã attach. |

Ghi chú quy trình: Quá trình đầy đủ có iterative review nhiều vòng, kiểm tra terminal output, kiểm tra Terraform plan, AWS CLI checks và manual browser verification trước khi chốt kết quả nộp.
## 7. Kết luận

Các prompt trong tài liệu cho thấy Codex/GenAI được sử dụng có kiểm soát: mỗi prompt đều nêu rõ context, scope, constraints, allowed files, validation và expected output. Các kết quả do AI hỗ trợ không được chấp nhận tự động; người dùng/nhóm đã kiểm chứng bằng terminal output, Terraform plan/apply, AWS CLI, AWS Console, Browser DevTools, manual testing và evidence trước khi commit.

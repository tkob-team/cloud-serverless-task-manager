# GenAI Prompt History — ChatGPT Guidance

## 1. Mục đích

Tài liệu này ghi lại các prompt đã dùng với ChatGPT trong quá trình thực hiện các task C01–C13 của CSC11006 Cloud Project 2. File này tập trung vào các lần ChatGPT hỗ trợ hướng dẫn quy trình, review output, debug, kiểm chứng, evidence naming và handoff.

File này nên được dùng song song với `genai-prompt-history-codex.md`, là file ghi lại các prompt dùng với Codex để tạo/chỉnh code, Terraform và report draft.

ChatGPT không trực tiếp deploy tài nguyên AWS. Người dùng tự chạy command, tự kiểm tra output, tự chụp evidence và tự commit.

## 2. Tóm tắt sử dụng ChatGPT

| Task | ChatGPT assistance used for | Human verification |
|---|---|---|
| Initial | Đọc bối cảnh đề Project 2, cấu trúc repository, For Hiệp.docx và Task Tracker.xlsx.; Xác định các task của Hiệp, dependency và hard constraints ban đầu. | Người dùng cung cấp đề, note nhóm trưởng, tracker và cây thư mục repo.; Người dùng đối chiếu task của mình với tracker trước khi bắt đầu. |
| C01 | Hướng dẫn khởi động C01 bằng checklist nhỏ, phù hợp khi người dùng bị trễ deadline/burnout.; Nhắc kiểm tra từng bước và chỉ chuyển task khi C01 đã finish. | Người dùng tự checklist lại C01 và xác nhận đã finish hết.; Không có code/Terraform được chấp nhận tự động từ ChatGPT. |
| C02 | Giải thích vì sao static HTML/CSS/JS phù hợp cho môn Cloud, không cần Node/React nếu chỉ cần UI test cloud services.; Hướng dẫn xử lý lỗi Console và cách làm từng lệnh một để dễ feedback. | Người dùng test signup/login với Cognito thật.; Người dùng kiểm tra sessionStorage có token sau login. |
| C03 | Hướng dẫn bắt đầu C03 sau khi C02 xong.; Đề xuất chuyển inline status khó thấy thành toast/dialog nhẹ. | Người dùng test create/edit/delete/toggle/filter trên browser.; Người dùng xác nhận commit `feat(c03): implement task UI and filters`. |
| C04 | Review `api.js` wrapper gắn `Authorization: Bearer <idToken>`.; Review `tasks.js` mock/sessionStorage và hướng dẫn chuyển sang API thật. | Người dùng chạy Terraform update `allowed_origin` cho local testing.; Người dùng test OPTIONS trả đúng `Access-Control-Allow-Origin` sau redeploy. |
| C05 | Giải thích vì sao có lúc làm C05 trước C04 để unblock API thật.; Review workspace để không commit `tfplan` hoặc lockfile không chủ ý. | Người dùng chạy Terraform plan/apply cho API Gateway.; Người dùng chạy `Invoke-WebRequest GET /tasks` không token và bắt status 401. |
| C06 | Đọc tracker người dùng gửi để xác định task tiếp theo.; Review branch/log để xác định C02/C03/C04/C05 đã commit đến đâu. | Người dùng cung cấp `git status`, branch và `git log --oneline -5`.; Người dùng đối chiếu với tracker/leader workflow. |
| C07 | Phát hiện lệch số task giữa tracker tổng và For Hiệp.; Phân biệt C07 trong tracker là filters priority + dueDate, còn task S3/CloudFront bị đánh số khác trong For Hiệp. | Người dùng đối chiếu tracker và For Hiệp.; Filter evidence về sau được chụp và lưu ở C11. |
| C09 | Hướng dẫn đổi `allowed_origin` từ localhost sang CloudFront domain.; Review plan `0 to add, 6 to change` cho Lambda env và OPTIONS CORS response. | Người dùng apply CORS update và redeploy API Gateway stage.; Người dùng test OPTIONS `/tasks` và `/tasks/{id}` trả CloudFront origin. |
| C10 | Xác nhận đúng task C10 là Monitoring dù trước đó có lệch số.; Viết prompt Codex cho `monitoring.tf`. | Người dùng chạy Terraform validate/plan/apply.; Người dùng xác nhận SNS subscription có ARN thật. |
| C11 | Giải thích C11 tracker tương ứng For Hiệp C10.; Hướng dẫn tạo `docs/evidence/C11`. | Người dùng tự chạy API checks và lấy ID token từ browser sessionStorage.; Người dùng tự chụp Browser DevTools, AWS Console và terminal. |
| C12 | Xác nhận C12 tracker tương ứng For Hiệp C11.; Đề xuất tạo `docs/report/request-flow-cdn-oac.md` vì repo chưa có `docs/report`. | Người dùng dùng Codex tạo report.; Người dùng review và polish tiếng Việt. |
| C13 | Giải thích yêu cầu prompt history và ý cô: nên copy prompt thật, không chỉ ghi chung chung.; Đề xuất tách Codex log và ChatGPT log. | Người dùng tự copy prompt thật từ lịch sử chat.; Người dùng tự review file trước khi commit. |

## 3. Full prompts and reference usage

Các prompt bên dưới được giữ nguyên hoặc gần nguyên theo nội dung người dùng đã gửi cho ChatGPT. Một số output terminal dài được giữ lại vì chúng là phần người dùng đưa vào để ChatGPT review và hướng dẫn bước tiếp theo.

### Initial context — Đọc đề, repo, tracker và note nhóm trưởng

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Bây giờ. Tôi sẽ làm đồ án môn Cloud. Đầu tiên, bạn hãy đọc qua đề nhé, sau đó tôi sẽ đưa các file cần thiết để làm cho bạn nhé
Attach file: PROJECT2_V1.pdf (file description)
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Tôi tên là Hiệp nhé: PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager >> tree /F Folder PATH listing for volume New Volume Volume serial number is 000000C9 D811:5A10 D:. │ .env │ .env.example │ .gitignore │ .nvmrc │ LICENSE │ README.md │ ├───backend │ │ package.json │ │ │ ├───create-task │ │ index.js │ │ │ ├───delete-task │ │ index.js │ │ │ ├───get-tasks │ │ index.js │ │ │ ├───shared │ │ dynamodb.js │ │ response.js │ │ validation.js │ │ │ └───update-task │ index.js │ ├───docs │ ├───architecture │ │ README.md │ │ │ └───evidence │ .gitkeep │ ├───frontend │ │ index.html │ │ login.html │ │ styles.css │ │ │ └───js │ api.js │ auth.js │ config.js │ tasks.js │ ui.js │ ├───scripts │ package-lambdas.sh │ seed-dynamodb.js │ smoke-test.sh │ └───terraform │ api-gateway.tf │ budget.tf │ cognito.tf │ dynamodb.tf │ iam.tf │ lambda.tf │ locals.tf │ monitoring.tf │ network.tf │ outputs.tf │ provider.tf │ s3-cloudfront.tf │ variables.tf │ versions.tf │ └───env dev.tfvars dev.tfvars.example dev.tfvars.example: aws_region = "ap-southeast-1" aws_profile = "project2" project_name = "task-manager" environment = "dev" allowed_origin = "https://<cloudfront-domain>.cloudfront.net" alert_email = "student@example.com" Xem qua cả Note cho mình mà nhóm trưởng đã đưa (For Hiệp.docx) cùng với file tracker công việc của nhóm mình nhé (nhắc lại lần nữa là mình tên Hiệp nhé, xem các task của mình có bị dependency gì không nhé)
Attach file: For Hiệp.docx
Attach file: Task Tracker.xlsx
```

</details>

**ChatGPT output / assistance**

- Đọc bối cảnh đề Project 2, cấu trúc repository, For Hiệp.docx và Task Tracker.xlsx.
- Xác định các task của Hiệp, dependency và hard constraints ban đầu.
- Hỗ trợ định hướng workflow theo task: kiểm tra workspace, chạy lệnh, review output, handoff.

**Human verification**

- Người dùng cung cấp đề, note nhóm trưởng, tracker và cây thư mục repo.
- Người dùng đối chiếu task của mình với tracker trước khi bắt đầu.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `PROJECT2_V1.pdf` | Dùng để hiểu yêu cầu tổng thể của đồ án. |
| `For Hiệp.docx` | Dùng để xác định scope task riêng của Hiệp. |
| `Task Tracker.xlsx` | Dùng để xác định task, dependency và acceptance criteria. |

---

### C01 — Kickoff / task orientation

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Vậy giờ bạn đã có tất cả context cho task của mình rồi nhỉ. Bây giờ hướng dẫn mình thực hiện để hoàn thành C01 để kickoff mình nhé, tại vì mình cũng bỏ bê deadline lâu lắm rồi T_T (kiểu burn out nên không muốn bắt đầu cái gì cả)
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Oke. Tôi đã checklist lại C01 của bạn, và tôi thấy đã finish hết
```

</details>

**ChatGPT output / assistance**

- Hướng dẫn khởi động C01 bằng checklist nhỏ, phù hợp khi người dùng bị trễ deadline/burnout.
- Nhắc kiểm tra từng bước và chỉ chuyển task khi C01 đã finish.
- Gợi ý giữ handoff/checklist cho leader.

**Human verification**

- Người dùng tự checklist lại C01 và xác nhận đã finish hết.
- Không có code/Terraform được chấp nhận tự động từ ChatGPT.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| Tracker C01 | Dùng để đối chiếu C01 đã đủ điều kiện hoàn thành. |

---

### C02 — Cognito signup/login frontend

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Tại sao tiếp theo không phải là C02 nhỉ? Mà mỗi lần, hãy nhớ các handoff cho leader cũng như checklist xem đã hoàn thành chưa nhé. (Hoặc có thể đưa lệnh để mình chạy rồi mình copy lại cho bạn)
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Nếu cần code gì, thì có thể viết prompt để codex xử lý nhé. Mà đồ án này chỉ cần có giao diện để test Cloud (của môn cloud mà), tại sao mình lại không dùng node nhỉ. Và theo bạn mình có nên dùng framework hoặc library như react hay không? Hay dùng thuần HTML, CSS, JS là được rồi?
```

</details>

<details>
<summary>Prompt 3</summary>

```text
Tất cả cả login, signup, index đều có lỗi đỏ: onboarding.js:48 Uncaught (in promise) TypeError: Cannot read properties of undefined (reading 'getImageNode') at P (onboarding.js:48:1370681) at F.<anonymous> (onboarding.js:48:1390213) at Generator.<anonymous> (onboarding.js:48:1385411) at Generator.next (onboarding.js:48:1386249) at a (onboarding.js:48:1386479) --- Mà lần sau để làm thì các lệnh làm lần lượt thôi nhé, lỡ đâu khi sử dụng 1 lệnh mà lỗi thì tôi còn fb sớm. Bạn có thể lên checklist cho bản thân rồi làm lần lượt chẳng hạn
```

</details>

<details>
<summary>Prompt 4</summary>

```text
Hiện tại, A05 đã được hoàn thành. Nên trước khi qua làm C03, thì C01 và C02 có cần làm lại cái gì không nhỉ?
```

</details>

<details>
<summary>Prompt 5</summary>

```text
Về output tại C02 lúc nãy mình có hỏi nhóm trưởng, nhóm trưởng bảo file đó tự sinh ra. Tự sinh ra bằng cách dùng terraform apply hay sao nhỉ?
```

</details>

<details>
<summary>Prompt 6</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> git diff --stat warning: in the working copy of 'frontend/js/auth.js', LF will be replaced by CRLF the next time Git touches it warning: in the working copy of 'frontend/js/config.js', LF will be replaced by CRLF the next time Git touches it warning: in the working copy of 'frontend/signup.html', LF will be replaced by CRLF the next time Git touches it frontend/js/auth.js | 79 ++++++++++++++++++++++++++++++++++++++++++++++++--- frontend/js/config.js | 8 +++--- frontend/signup.html | 10 +++++++ 3 files changed, 89 insertions(+), 8 deletions(-) --- Xem giúp mình nhé
```

</details>

<details>
<summary>Prompt 7</summary>

```text
- Có
- Có
- Không
- Có
- Có
---
Mà hiện tại, khi đăng nhập thành công, mình thấy nó có hiện toast ở góc phải, sau đó chuyển trang ngay lập tức nên mất toast, có nên giữ lại không nhỉ?
```

</details>

**ChatGPT output / assistance**

- Giải thích vì sao static HTML/CSS/JS phù hợp cho môn Cloud, không cần Node/React nếu chỉ cần UI test cloud services.
- Hướng dẫn xử lý lỗi Console và cách làm từng lệnh một để dễ feedback.
- Review diff C02 liên quan `auth.js`, `config.js`, `signup.html`.
- Đưa nhận xét UX về toast login success: không nên giữ toast nếu redirect ngay.

**Human verification**

- Người dùng test signup/login với Cognito thật.
- Người dùng kiểm tra sessionStorage có token sau login.
- Người dùng kiểm tra Console không lỗi đỏ.
- Người dùng commit C02.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `frontend/login.html` | Kiểm tra form login và redirect. |
| `frontend/signup.html` | Kiểm tra signup, confirm password, status/toast. |
| `frontend/js/auth.js` | Kiểm tra Cognito auth/sessionStorage/logout/requireAuth. |
| `frontend/js/config.js` | Kiểm tra config Cognito/API không hardcode secret. |

---

### C03 — Task UI + filters

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Được, checklist còn lại mình đã thực hiện hết rồi nhé. Vậy giờ hướng dẫn mình làm C03 nhỉ
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Khoan đã, có hiện nhé. Mà nó hiện như này nên mình không để ý: "Task created.". Có thể làm nó thành dialog/toast hoặc gì đó tương tự không?
```

</details>

<details>
<summary>Prompt 3</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\frontend> git status --short
 M index.html
 M js/tasks.js
 M js/ui.js
 M styles.css
Xem giúp mình nhé
```

</details>

<details>
<summary>Prompt 4</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\frontend> git log -1 --oneline 8252165 (HEAD -> feature/hiep-frontend-api, origin/feature/hiep-frontend-api) feat(c03): implement task UI and filters Xem giúp mình nhé
```

</details>

**ChatGPT output / assistance**

- Hướng dẫn bắt đầu C03 sau khi C02 xong.
- Đề xuất chuyển inline status khó thấy thành toast/dialog nhẹ.
- Review workspace/diff các file UI.
- Xác nhận commit C03 và nhắc test CRUD/filter.

**Human verification**

- Người dùng test create/edit/delete/toggle/filter trên browser.
- Người dùng xác nhận commit `feat(c03): implement task UI and filters`.
- Người dùng kiểm tra Console không lỗi đỏ.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `frontend/index.html` | Kiểm tra task form, list, filters, logout. |
| `frontend/js/tasks.js` | Kiểm tra task service mock-first. |
| `frontend/js/ui.js` | Kiểm tra render/filter/action/toast. |
| `frontend/styles.css` | Kiểm tra layout/toast/card styling. |

---

### C04 — Frontend API/JWT integration

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Xem giúp mình nhé:
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> Get-Content .\frontend\js\api.js

(function () {
  async function request(path, options = {}) {
    const token = window.auth?.getIdToken?.() || sessionStorage.getItem("csc11006.auth.idToken");
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      window.location.href = "./login.html";
      return null;
    }

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.message || "Request failed");
    }

    return body;
  }

  window.taskApi = {
    request,
    listTasks: () => request("/tasks"),
    createTask: (task) =>
      request("/tasks", {
        method: "POST",
        body: JSON.stringify(task),
      }),
    updateTask: (taskId, changes) =>
      request(`/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify(changes),
      }),
    deleteTask: (taskId) =>
      request(`/tasks/${taskId}`, {
        method: "DELETE",
      }),
  };
})();
```

</details>

<details>
<summary>Prompt 2</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> Get-Content .\frontend\js\tasks.js(function () {const STORAGE_KEY = "csc11006.mock.tasks.v1";const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);const ALLOWED_STATUSES = new Set(["pending", "done"]);

function getSessionEmail() {return sessionStorage.getItem("csc11006.auth.email") || "local-user@example.com";}

function nowIso() {return new Date().toISOString();}

function generateTaskId() {const randomPart = Math.random().toString(36).slice(2, 8);return task-${Date.now()}-${randomPart};}

function normalizePriority(value) {const parsed = String(value || "medium").toLowerCase();return ALLOWED_PRIORITIES.has(parsed) ? parsed : "medium";}

function normalizeStatus(value) {const parsed = String(value || "pending").toLowerCase();return ALLOWED_STATUSES.has(parsed) ? parsed : "pending";}

function normalizeDueDate(value) {const raw = String(value || "").trim();if (!raw) {return "";}

return raw.slice(0, 10);

}

function cleanTask(task) {if (!task || typeof task !== "object") {return null;}

return {
  taskId: String(task.taskId || ""),
  userId: String(task.userId || getSessionEmail()),
  title: String(task.title || "").trim(),
  description: String(task.description || "").trim(),
  priority: normalizePriority(task.priority),
  dueDate: normalizeDueDate(task.dueDate),
  status: normalizeStatus(task.status),
  createdAt: String(task.createdAt || nowIso()),
};

}

function readTasks() {try {const raw = sessionStorage.getItem(STORAGE_KEY);if (!raw) {return [];}

  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.map(cleanTask).filter((task) => task && task.taskId && task.title);
} catch (_error) {
  return [];
}

}

function writeTasks(tasks) {sessionStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));}

function clone(task) {return JSON.parse(JSON.stringify(task));}

async function listTasks() {const userId = getSessionEmail();const tasks = readTasks().filter((task) => task.userId === userId);tasks.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));return tasks.map(clone);}

async function createTask(payload) {const title = String(payload?.title || "").trim();if (!title) {throw new Error("Title is required.");}

const dueDate = normalizeDueDate(payload?.dueDate);
if (!dueDate) {
  throw new Error("Due date is required.");
}

const task = {
  taskId: generateTaskId(),
  userId: getSessionEmail(),
  title,
  description: String(payload?.description || "").trim(),
  priority: normalizePriority(payload?.priority),
  dueDate,
  status: normalizeStatus(payload?.status),
  createdAt: nowIso(),
};

const tasks = readTasks();
tasks.unshift(task);
writeTasks(tasks);
return clone(task);

}

async function updateTask(taskId, payload) {const targetId = String(taskId || "").trim();if (!targetId) {throw new Error("Task ID is required.");}

const tasks = readTasks();
const index = tasks.findIndex((task) => task.taskId === targetId && task.userId === getSessionEmail());
if (index === -1) {
  throw new Error("Task not found.");
}

const current = tasks[index];
const updated = {
  ...current,
  title: payload?.title != null ? String(payload.title).trim() : current.title,
  description: payload?.description != null ? String(payload.description).trim() : current.description,
  priority: payload?.priority != null ? normalizePriority(payload.priority) : current.priority,
  dueDate: payload?.dueDate != null ? normalizeDueDate(payload.dueDate) : current.dueDate,
  status: payload?.status != null ? normalizeStatus(payload.status) : current.status,
};

if (!updated.title) {
  throw new Error("Title is required.");
}

if (!updated.dueDate) {
  throw new Error("Due date is required.");
}

tasks[index] = updated;
writeTasks(tasks);
return clone(updated);

}

async function deleteTask(taskId) {const targetId = String(taskId || "").trim();if (!targetId) {throw new Error("Task ID is required.");}

const userId = getSessionEmail();
const tasks = readTasks();
const next = tasks.filter((task) => !(task.taskId === targetId && task.userId === userId));

if (next.length === tasks.length) {
  throw new Error("Task not found.");
}

writeTasks(next);
return true;

}

async function toggleStatus(taskId) {const tasks = await listTasks();const found = tasks.find((task) => task.taskId === taskId);if (!found) {throw new Error("Task not found.");}

const nextStatus = found.status === "done" ? "pending" : "done";
return updateTask(taskId, { status: nextStatus });

}

window.taskService = {listTasks,createTask,updateTask,deleteTask,toggleStatus,};

window.taskState = {tasks: [],};

window.taskActions = {listTasks,createTask,updateTask,deleteTask,toggleStatus,};})();
```

</details>

<details>
<summary>Prompt 3</summary>

```text
- Có
- Có
- 200
- Có vẻ là không
- Có
Tôi thấy có một cái bị lỗi CORS
```

</details>

<details>
<summary>Prompt 4</summary>

```text
```text
allowed_origin = "https://placeholder.cloudfront.net"  
--- 
xem giúp mình nhé
```
```

</details>

<details>
<summary>Prompt 5</summary>

```text
Xem giúp tôi nhé:
Plan: 0 to add, 6 to change, 0 to destroy.
```

</details>

<details>
<summary>Prompt 6</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> terraform show -no-color tfplan | Select-String -Pattern "# .* will be updated in-place|# .* must be replaced|Plan:|allowed_origin|ALLOWED_ORIGIN|Access-Control-Allow-Origin|aws_nat_gateway|aws_instance"

  # aws_api_gateway_integration_response.options_task_id_200 will be updated in-place
          ~ "method.response.header.Access-Control-Allow-Origin"  = 
"'https://placeholder.cloudfront.net'" -> "'http://localhost:5500'"
  # aws_api_gateway_integration_response.options_tasks_200 will be updated in-place
          ~ "method.response.header.Access-Control-Allow-Origin"  = 
"'https://placeholder.cloudfront.net'" -> "'http://localhost:5500'"
  # aws_lambda_function.create_task will be updated in-place
              ~ "ALLOWED_ORIGIN" = "https://placeholder.cloudfront.net" -> 
"http://localhost:5500"
  # aws_lambda_function.delete_task will be updated in-place
              ~ "ALLOWED_ORIGIN" = "https://placeholder.cloudfront.net" -> 
"http://localhost:5500"
  # aws_lambda_function.get_tasks will be updated in-place
              ~ "ALLOWED_ORIGIN" = "https://placeholder.cloudfront.net" -> 
"http://localhost:5500"
  # aws_lambda_function.update_task will be updated in-place
              ~ "ALLOWED_ORIGIN" = "https://placeholder.cloudfront.net" -> 
"http://localhost:5500"
Plan: 0 to add, 6 to change, 0 to destroy.
```

</details>

<details>
<summary>Prompt 7</summary>

```text
Apply complete! Resources: 0 added, 6 changed, 0 destroyed.

Outputs:

api_base_url = "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod"
cloudfront_domain = "<distribution-id>.cloudfront.net"
cognito_authorizer_id = "6ggwvf"
cognito_client_id = "6fohbe6sua1bjbne206igbre95"
cognito_region = "ap-southeast-1"
cognito_user_pool_arn = "arn:aws:cognito-idp:ap-southeast-1:260932760865:userpool/ap-southeast-1_qoclAUXWr"
cognito_user_pool_id = "ap-southeast-1_qoclAUXWr"
create_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-create-task"
create_task_function_name = "task-manager-dev-create-task"
create_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-CreateTaskRole"
create_task_lambda_role_name = "TaskManager-Lambda-CreateTaskRole"
delete_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-delete-task"
delete_task_function_name = "task-manager-dev-delete-task"
delete_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-DeleteTaskRole"
delete_task_lambda_role_name = "TaskManager-Lambda-DeleteTaskRole"
dynamodb_table_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks"
dynamodb_table_name = "task-manager-dev-tasks"
dynamodb_user_id_index_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks/index/userId-index"
dynamodb_user_id_index_name = "userId-index"
dynamodb_vpc_endpoint_id = "vpce-0d27a18a0a27b18f8"
get_tasks_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-get-tasks"
get_tasks_function_name = "task-manager-dev-get-tasks"
get_tasks_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-GetTasksRole"
get_tasks_lambda_role_name = "TaskManager-Lambda-GetTasksRole"
lambda_security_group_id = "sg-03e0f293955518933"
name_prefix = "task-manager-dev"
private_route_table_id = "rtb-0819cfbef4fd7f6ab"
private_subnet_a_id = "subnet-04698a728ebd6b03e"
private_subnet_b_id = "subnet-0658b6b3aaefc23e4"
private_subnet_ids = [
  "subnet-04698a728ebd6b03e",
  "subnet-0658b6b3aaefc23e4",
]
update_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-update-task"
update_task_function_name = "task-manager-dev-update-task"
update_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-UpdateTaskRole"
update_task_lambda_role_name = "TaskManager-Lambda-UpdateTaskRole"
vpc_id = "vpc-0fb2fde0cc741957e"
```

</details>

<details>
<summary>Prompt 8</summary>

```text
Còn nhé. Mà CORS thì chỉ CORS cùng local hoặc cùng deploy thôi mà:). Trên AWS làm gì biết localhost của ai?
```

</details>

<details>
<summary>Prompt 9</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> Invoke-WebRequest `
>>   -Uri "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod/tasks" `
>>   -Method OPTIONS `
>>   -Headers @{
>>     Origin = "http://localhost:5500"
>>     "Access-Control-Request-Method" = "GET"
>>     "Access-Control-Request-Headers" = "authorization,content-type"
>>   }
                                                                                                
StatusCode        : 200
StatusDescription : OK
Content           : 
RawContent        : HTTP/1.1 200 OK
                    Date: Sun, 31 May 2026 17:54:02 GMT
                    Connection: keep-alive
                    x-amzn-RequestId: 48add286-df7e-46d6-82ba-0b1b6af56468
                    Access-Control-Allow-Origin: https://placeholder.cloudfront.net
                    A…
Headers           : {[Date, System.String[]], [Connection, System.String[]], 
                    [x-amzn-RequestId, System.String[]], [Access-Control-Allow-Origin, 
                    System.String[]]…}
Images            : {}
InputFields       : {}
Links             : {}
RawContentLength  : 0
RelationLink      : {}
---
lạ nhỉ
```

</details>

<details>
<summary>Prompt 10</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> terraform show -no-color tfplan | Select-String -Pattern "aws_api_gateway_deployment|aws_api_gateway_stage|must be replaced|destroy and then create|Plan:"

  # aws_api_gateway_deployment.prod will be replaced, as requested
+/- resource "aws_api_gateway_deployment" "prod" {
  # aws_api_gateway_stage.prod will be updated in-place
  ~ resource "aws_api_gateway_stage" "prod" {
Plan: 1 to add, 1 to change, 1 to destroy.


  # aws_api_gateway_stage.prod will be updated in-place
Plan: 1 to add, 1 to change, 1 to destroy.
```

</details>

<details>
<summary>Prompt 11</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> $response = Invoke-WebRequest `
>>   -Uri "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod/tasks" `
>>   -Method OPTIONS `
>>   -Headers @{
>>     Origin = "http://localhost:5500"
>>     "Access-Control-Request-Method" = "GET"
>>     "Access-Control-Request-Headers" = "authorization,content-type"
>>   }
>> 
>> $response.Headers
                                                                                                             
Key                          Value
---                          -----
Date                         {Sun, 31 May 2026 17:58:14 GMT}
Connection                   {keep-alive}
x-amzn-RequestId             {44e2c13f-6dd8-465a-bb5e-4a2cf64b9ad7}
Access-Control-Allow-Origin  {http://localhost:5500}
Access-Control-Allow-Headers {Content-Type,Authorization}
x-amz-apigw-id               {ePd8iGXcSQ0EIUA=}
Access-Control-Allow-Methods {OPTIONS,GET,POST}
Content-Type                 {application/json}
Content-Length               {0}
```

</details>

<details>
<summary>Prompt 12</summary>

```text
- 200
- Có
- Không lỗi
- Refresh vẫn còn
```

</details>

<details>
<summary>Prompt 13</summary>

```text
Bây giờ, giúp tôi viết handoff cùng với hướng dẫn chụp các ảnh Evidence nhé
```

</details>

**ChatGPT output / assistance**

- Review `api.js` wrapper gắn `Authorization: Bearer <idToken>`.
- Review `tasks.js` mock/sessionStorage và hướng dẫn chuyển sang API thật.
- Giải thích lỗi CORS giữa localhost/CloudFront và API Gateway.
- Hướng dẫn redeploy API Gateway để CORS OPTIONS nhận config mới.
- Hướng dẫn verify GET/POST/PUT/DELETE, refresh persistence và handoff C04.

**Human verification**

- Người dùng chạy Terraform update `allowed_origin` cho local testing.
- Người dùng test OPTIONS trả đúng `Access-Control-Allow-Origin` sau redeploy.
- Người dùng test authenticated GET/POST/PUT/DELETE và refresh vẫn còn dữ liệu.
- Người dùng kiểm tra Console không lỗi đỏ.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `frontend/js/api.js` | Kiểm tra Authorization header, 401 handling, response parsing. |
| `frontend/js/tasks.js` | Kiểm tra task service chuyển từ mock sang API thật. |
| `terraform/env/dev.tfvars` | Xác nhận `allowed_origin` theo từng giai đoạn local/CloudFront. |
| `docs/evidence/C11/APP-1_cloudfront_crud_get_200.png` | Dùng về sau để chứng minh GET hoạt động. |
| `docs/evidence/C11/APP-1_cloudfront_crud_create_201.png` | Dùng về sau để chứng minh create task thành công. |

---

### C05 — API Gateway Terraform verification

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager >> git status --short PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> --- Tại sao không làm C04 mà lại làm C05 nhỉ?
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Vậy thôi, làm C05 trước luôn cũng được nhé. Chứ làm C04 -> C05 -> C04 lại cũng bất tiện
```

</details>

<details>
<summary>Prompt 3</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> git status --short M terraform/.terraform.lock.hcl M terraform/api-gateway.tf ?? terraform/tfplan --- Xem giúp mình nhé
```

</details>

<details>
<summary>Prompt 4</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> git status --short M terraform/api-gateway.tf
```

</details>

<details>
<summary>Prompt 5</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> Invoke-WebRequest >> -Uri "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod/tasks" >> -Method GET Invoke-WebRequest: { "message": "Unauthorized" }
```

</details>

<details>
<summary>Prompt 6</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> try { >> Invoke-WebRequest >> -Uri "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod/tasks" >> -Method GET >> } catch { >> "StatusCode: $($_.Exception.Response.StatusCode.value__)" >> "StatusDescription: $($_.Exception.Response.StatusDescription)" >> } StatusCode: 401 StatusDescription:
```

</details>

**ChatGPT output / assistance**

- Giải thích vì sao có lúc làm C05 trước C04 để unblock API thật.
- Review workspace để không commit `tfplan` hoặc lockfile không chủ ý.
- Hướng dẫn test no-token GET `/tasks` trả 401.
- Xác nhận API Gateway/Cognito Authorizer hoạt động khi thấy Unauthorized/401.

**Human verification**

- Người dùng chạy Terraform plan/apply cho API Gateway.
- Người dùng chạy `Invoke-WebRequest GET /tasks` không token và bắt status 401.
- Người dùng kiểm tra `git status` trước commit.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `terraform/api-gateway.tf` | Triển khai REST API, routes, methods, integrations, CORS. |
| `docs/evidence/C11/CO-3_api_without_token_401.png` | Chứng minh request không token trả 401. |

---

### C06 — Task tracker / next-task decision

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Đây nhé, xem rồi hướng dẫn mình nên làm task nào tiếp theo nhé
Attach file: Attach file: Task Tracker.xlsx
```

</details>

<details>
<summary>Prompt 2</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager
>> git status --short
>> git branch --show-current
>> git log --oneline -5
feature/hiep-frontend-api
53e767d (HEAD -> feature/hiep-frontend-api, origin/feature/hiep-frontend-api) feat(c04): integrate task UI with authenticated API
915a530 feat(c02): Done — Cognito signup/login verified locally with real outputs
afd32c9 git commit -m "feat(c05): configure api gateway routes"
8252165 feat(c03): implement task UI and filters
fed756e Merge remote-tracking branch 'origin/develop' into feature/hiep-frontend-api
```

</details>

<details>
<summary>Prompt 3</summary>

```text
Khoan đã, C06 này có cần viết Handoff và evidence gì không nhỉ?
```

</details>

**ChatGPT output / assistance**

- Đọc tracker người dùng gửi để xác định task tiếp theo.
- Review branch/log để xác định C02/C03/C04/C05 đã commit đến đâu.
- Giải thích khi nào C06 cần handoff/evidence, khi nào chỉ là review/PR state.

**Human verification**

- Người dùng cung cấp `git status`, branch và `git log --oneline -5`.
- Người dùng đối chiếu với tracker/leader workflow.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `Task Tracker.xlsx` | Dùng để xác định C06 và task kế tiếp. |
| Git log | Xác nhận các commit trên branch `feature/hiep-frontend-api`. |

---

### C07 — Tracker alignment / filters vs hosting numbering

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Oke, vậy giờ giúp mình thực hiện C07 nhé
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Tiếp tục giúp tôi thực hiện task này nhé:
C08	Terraform s3-cloudfront.tf	Hiệp	4	Hosting	In Progress	26/05/2026	28/05/2026	Tuần 2	C06	Private S3, Block Public Access, CloudFront distribution, OAC, bucket policy	S3 direct 403, CloudFront 200 after upload	🔴 Trễ
---
Task này trong for Hiệp là C07 nhỉ
```

</details>

<details>
<summary>Prompt 3</summary>

```text
Mình chưa sử dụng prompt cho Codex đâu nhé, mình sẽ đưa output cho bạn để viết prompt chuẩn hơn, nhớ lại là làm từng bước nhé
```

</details>

<details>
<summary>Prompt 4</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager
>> git status --short
>> git diff --stat
 M terraform/.terraform.lock.hcl
 M terraform/outputs.tf
 M terraform/s3-cloudfront.tf
?? terraform/tfplan
warning: in the working copy of 'terraform/.terraform.lock.hcl', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'terraform/outputs.tf', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'terraform/s3-cloudfront.tf', LF will be replaced by CRLF the next time Git touches it
 terraform/.terraform.lock.hcl |   1 +
 terraform/outputs.tf          |  21 ++++++--
 terraform/s3-cloudfront.tf    | 118 +++++++++++++++++++++++++++++++++++++++++-
 3 files changed, 135 insertions(+), 5 deletions(-)
```

</details>

<details>
<summary>Prompt 5</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> terraform show -no-color tfplan | Select-String -Pattern "# .* will be created|Plan:|aws_instance|aws_nat_gateway|aws_s3_bucket_website_configuration|aws_s3_bucket_public_access_block|aws_cloudfront_origin_access_control|aws_cloudfront_distribution|aws_s3_bucket_policy|block_public_acls|block_public_policy|ignore_public_acls|restrict_public_buckets|cloudfront.amazonaws.com|AWS:SourceArn"

              + variable = "AWS:SourceArn"
                  + "cloudfront.amazonaws.com",
  # aws_cloudfront_distribution.frontend will be created
  + resource "aws_cloudfront_distribution" "frontend" {
  # aws_cloudfront_origin_access_control.frontend will be created
  + resource "aws_cloudfront_origin_access_control" "frontend" {
  # aws_s3_bucket.frontend will be created
  # aws_s3_bucket_ownership_controls.frontend will be created
  # aws_s3_bucket_policy.frontend will be created
  + resource "aws_s3_bucket_policy" "frontend" {
  # aws_s3_bucket_public_access_block.frontend will be created
  + resource "aws_s3_bucket_public_access_block" "frontend" {
      + block_public_acls       = true
      + block_public_policy     = true
      + ignore_public_acls      = true
      + restrict_public_buckets = true
Plan: 6 to add, 0 to change, 0 to destroy.
```

</details>

<details>
<summary>Prompt 6</summary>

```text
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.

Outputs:

api_base_url = "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod"
cloudfront_distribution_id = "E19M3BP8BMJQCN"
cloudfront_domain = "d3cd0xthfrm01r.cloudfront.net"
cloudfront_oac_id = "EPWPR04S21A6O"
cognito_authorizer_id = "6ggwvf"
cognito_client_id = "6fohbe6sua1bjbne206igbre95"
cognito_region = "ap-southeast-1"
cognito_user_pool_arn = "arn:aws:cognito-idp:ap-southeast-1:260932760865:userpool/ap-southeast-1_qoclAUXWr"
cognito_user_pool_id = "ap-southeast-1_qoclAUXWr"
create_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-create-task"
create_task_function_name = "task-manager-dev-create-task"
create_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-CreateTaskRole"
create_task_lambda_role_name = "TaskManager-Lambda-CreateTaskRole"
delete_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-delete-task"
delete_task_function_name = "task-manager-dev-delete-task"
delete_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-DeleteTaskRole"
delete_task_lambda_role_name = "TaskManager-Lambda-DeleteTaskRole"
dynamodb_table_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks"
dynamodb_table_name = "task-manager-dev-tasks"
dynamodb_user_id_index_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks/index/userId-index"
dynamodb_user_id_index_name = "userId-index"
dynamodb_vpc_endpoint_id = "vpce-0d27a18a0a27b18f8"
get_tasks_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-get-tasks"
get_tasks_function_name = "task-manager-dev-get-tasks"
get_tasks_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-GetTasksRole"
get_tasks_lambda_role_name = "TaskManager-Lambda-GetTasksRole"
lambda_security_group_id = "sg-03e0f293955518933"
name_prefix = "task-manager-dev"
private_route_table_id = "rtb-0819cfbef4fd7f6ab"
private_subnet_a_id = "subnet-04698a728ebd6b03e"
private_subnet_b_id = "subnet-0658b6b3aaefc23e4"
private_subnet_ids = [
  "subnet-04698a728ebd6b03e",
  "subnet-0658b6b3aaefc23e4",
]
s3_bucket_name = "task-manager-dev-frontend-260932760865"
update_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-update-task"
update_task_function_name = "task-manager-dev-update-task"
update_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-UpdateTaskRole"
update_task_lambda_role_name = "TaskManager-Lambda-UpdateTaskRole"
vpc_id = "vpc-0fb2fde0cc741957e"
```

</details>

<details>
<summary>Prompt 7</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> Invoke-WebRequest `
>>   -Uri "https://d3cd0xthfrm01r.cloudfront.net/index.html" `
>>   -Method GET
                                                                                                             
StatusCode        : 200
StatusDescription : OK
Content           : <!doctype html>
                    <html lang="en">
                      <head>
                        <meta charset="utf-8" />
                        <meta name="viewport" content="width=device-width, initial-scale=1" />
                        <title>Task Manager</title>
                        <link rel="stylesh…
RawContent        : HTTP/1.1 200 OK
                    Transfer-Encoding: chunked
                    Connection: keep-alive
                    Date: Sun, 31 May 2026 18:48:07 GMT
                    Server: AmazonS3
                    x-amz-server-side-encryption: AES256
                    ETag: W/"f0f0c08d383d86055b67d5a656926…
Headers           : {[Transfer-Encoding, System.String[]], [Connection, System.String[]], [Date, 
                    System.String[]], [Server, System.String[]]…}
Images            : {}
InputFields       : {@{outerHTML=<input id="titleInput" name="title" type="text" maxlength="120" 
                    placeholder="Task title" required />; tagName=INPUT; id=titleInput; name=title; 
                    type=text; maxlength=120; placeholder=Task title; required=}, @{outerHTML=<input 
                    id="dueDateInput" name="dueDate" type="date" required />; tagName=INPUT; 
                    id=dueDateInput; name=dueDate; type=date; required=}, @{outerHTML=<input 
                    id="filterDueDate" name="filterDueDate" type="date" />; tagName=INPUT; 
                    id=filterDueDate; name=filterDueDate; type=date}}
Links             : {}
RawContentLength  : 3231
RelationLink      : {}
```

</details>

<details>
<summary>Prompt 8</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> Invoke-WebRequest `
>>   -Uri "https://task-manager-dev-frontend-260932760865.s3.ap-southeast-1.amazonaws.com/index.html" `
>>   -Method GET
Invoke-WebRequest:                                                                                           
<Error>
  <Code>AccessDenied</Code>
  <Message>Access Denied</Message>
  <RequestId>BMZ20PWFZZ24FB8K</RequestId>
  <HostId>OHRhcme/wXmduO0Q9rHSj4a+JcN/oP2TZqwJM+FHJcaBSRcn/R3c9LRuHNDZ2XUZc+N4c56sfZ5j1jvIZSqeGPENRvBTp984</HostId>
</Error>
```

</details>

<details>
<summary>Prompt 9</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> aws cloudfront get-distribution `
>>   --id E19M3BP8BMJQCN `
>>   --query "Distribution.DistributionConfig.Origins.Items[0].OriginAccessControlId" `
>>   --output text `
>>   --profile project2
EPWPR04S21A6O
```

</details>

<details>
<summary>Prompt 10</summary>

```text
C08_terraform_outputs_s3_cloudfront.png ảnh này chụp khi nào vậy?
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager
>> git status --short
 M terraform/.terraform.lock.hcl
 M terraform/outputs.tf
 M terraform/s3-cloudfront.tf
?? terraform/tfplan
```

</details>

**ChatGPT output / assistance**

- Phát hiện lệch số task giữa tracker tổng và For Hiệp.
- Phân biệt C07 trong tracker là filters priority + dueDate, còn task S3/CloudFront bị đánh số khác trong For Hiệp.
- Hướng dẫn không dùng prompt sai task khi tracker và For Hiệp lệch mã.

**Human verification**

- Người dùng đối chiếu tracker và For Hiệp.
- Filter evidence về sau được chụp và lưu ở C11.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `docs/evidence/C11/APP-2_cloudfront_filter_priority.png` | Chứng minh filter priority hoạt động. |
| `docs/evidence/C11/APP-2_cloudfront_filter_due_date.png` | Chứng minh filter due date hoạt động. |
| `docs/evidence/C11/APP-2_cloudfront_filter_combined.png` | Chứng minh filter kết hợp hoạt động. |

---

### C09 — CloudFront config sync and CORS verification

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Vậy giờ thực hiện C09 nhỉ. Hướng dẫn tôi nhé
```

</details>

<details>
<summary>Prompt 2</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager
>> git status --short
PS D:\
Xem giúp mình nhé
```

</details>

<details>
<summary>Prompt 3</summary>

```text
Plan: 0 to add, 6 to change, 0 to destroy.
```

</details>

<details>
<summary>Prompt 4</summary>

```text
terraform show -no-color tfplan | Select-String -Pattern "# .* will be updated in-place|# .* must be replaced|Plan:|allowed_origin|ALLOWED_ORIGIN|Access-Control-Allow-Origin|aws_nat_gateway|aws_instance"

  # aws_api_gateway_integration_response.options_task_id_200 will be updated in-place
          ~ "method.response.header.Access-Control-Allow-Origin"  = "'http://localhost:5500'" -> 
"'https://d3cd0xthfrm01r.cloudfront.net'"
  # aws_api_gateway_integration_response.options_tasks_200 will be updated in-place
          ~ "method.response.header.Access-Control-Allow-Origin"  = "'http://localhost:5500'" -> 
"'https://d3cd0xthfrm01r.cloudfront.net'"
  # aws_lambda_function.create_task will be updated in-place
              ~ "ALLOWED_ORIGIN" = "http://localhost:5500" -> "https://d3cd0xthfrm01r.cloudfront.net"
  # aws_lambda_function.delete_task will be updated in-place
              ~ "ALLOWED_ORIGIN" = "http://localhost:5500" -> "https://d3cd0xthfrm01r.cloudfront.net"
  # aws_lambda_function.get_tasks will be updated in-place
              ~ "ALLOWED_ORIGIN" = "http://localhost:5500" -> "https://d3cd0xthfrm01r.cloudfront.net"
  # aws_lambda_function.update_task will be updated in-place
              ~ "ALLOWED_ORIGIN" = "http://localhost:5500" -> "https://d3cd0xthfrm01r.cloudfront.net"
Plan: 0 to add, 6 to change, 0 to destroy.
```

</details>

<details>
<summary>Prompt 5</summary>

```text
Apply complete! Resources: 0 added, 6 changed, 0 destroyed.

Outputs:

api_base_url = "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod"
cloudfront_distribution_id = "E19M3BP8BMJQCN"
cloudfront_domain = "d3cd0xthfrm01r.cloudfront.net"
cloudfront_oac_id = "EPWPR04S21A6O"
cognito_authorizer_id = "6ggwvf"
cognito_client_id = "6fohbe6sua1bjbne206igbre95"
cognito_region = "ap-southeast-1"
cognito_user_pool_arn = "arn:aws:cognito-idp:ap-southeast-1:260932760865:userpool/ap-southeast-1_qoclAUXWr"
cognito_user_pool_id = "ap-southeast-1_qoclAUXWr"
create_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-create-task"
create_task_function_name = "task-manager-dev-create-task"
create_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-CreateTaskRole"
create_task_lambda_role_name = "TaskManager-Lambda-CreateTaskRole"
delete_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-delete-task"
delete_task_function_name = "task-manager-dev-delete-task"
delete_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-DeleteTaskRole"
delete_task_lambda_role_name = "TaskManager-Lambda-DeleteTaskRole"
dynamodb_table_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks"
dynamodb_table_name = "task-manager-dev-tasks"
dynamodb_user_id_index_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks/index/userId-index"
dynamodb_user_id_index_name = "userId-index"
dynamodb_vpc_endpoint_id = "vpce-0d27a18a0a27b18f8"
get_tasks_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-get-tasks"
get_tasks_function_name = "task-manager-dev-get-tasks"
get_tasks_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-GetTasksRole"
get_tasks_lambda_role_name = "TaskManager-Lambda-GetTasksRole"
lambda_security_group_id = "sg-03e0f293955518933"
name_prefix = "task-manager-dev"
private_route_table_id = "rtb-0819cfbef4fd7f6ab"
private_subnet_a_id = "subnet-04698a728ebd6b03e"
private_subnet_b_id = "subnet-0658b6b3aaefc23e4"
private_subnet_ids = [
  "subnet-04698a728ebd6b03e",
  "subnet-0658b6b3aaefc23e4",
]
s3_bucket_name = "task-manager-dev-frontend-260932760865"
update_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-update-task"
update_task_function_name = "task-manager-dev-update-task"
update_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-UpdateTaskRole"
update_task_lambda_role_name = "TaskManager-Lambda-UpdateTaskRole"
vpc_id = "vpc-0fb2fde0cc741957e"
```

</details>

<details>
<summary>Prompt 6</summary>

```text
Terraform used the selected providers to generate the following execution plan. Resource actions are indicated with the
following symbols:
  ~ update in-place
+/- create replacement and then destroy

Terraform planned the following actions, but then encountered a problem:

  # aws_api_gateway_deployment.prod will be replaced, as requested
+/- resource "aws_api_gateway_deployment" "prod" {
      ~ created_date  = "2026-05-31T17:57:30Z" -> (known after apply)
      ~ execution_arn = "arn:aws:execute-api:ap-southeast-1:260932760865:07nyhqpx41/" -> (known after apply)
      ~ id            = "51lezw" -> (known after apply)
      ~ invoke_url    = "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/" -> (known after apply)
        # (3 unchanged attributes hidden)
    }

  # aws_api_gateway_stage.prod will be updated in-place
  ~ resource "aws_api_gateway_stage" "prod" {
      ~ deployment_id         = "51lezw" -> (known after apply)
        id                    = "ags-07nyhqpx41-prod"
        tags                  = {
            "Environment" = "dev"
            "ManagedBy"   = "terraform"
            "Name"        = "task-manager-dev-api-prod"
            "Project"     = "task-manager"
        }
        # (14 unchanged attributes hidden)
    }

Plan: 1 to add, 1 to change, 1 to destroy.
╷
│ Error: listing CloudFront Cache Policies: operation error CloudFront: ListCachePolicies, https response error StatusCode: 200, RequestID: 22d5a27d-4fe6-44c0-846b-585f27f093e0, decomposing response: read tcp 192.168.2.160:57317->44.216.203.15:443: wsarecv: An existing connection was forcibly closed by the remote host.
│ 
│   with data.aws_cloudfront_cache_policy.managed_caching_optimized,
│   on s3-cloudfront.tf line 34, in data "aws_cloudfront_cache_policy" "managed_caching_optimized":
│   34: data "aws_cloudfront_cache_policy" "managed_caching_optimized" {
│ 
╵
---
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> terraform show -no-color tfplan | Select-String -Pattern "aws_api_gateway_deployment|aws_api_gateway_stage|must be replaced|destroy and then create|Plan:|aws_nat_gateway|aws_instance"

  # aws_api_gateway_deployment.prod will be replaced, as requested
+/- resource "aws_api_gateway_deployment" "prod" {
  # aws_api_gateway_stage.prod will be updated in-place
  ~ resource "aws_api_gateway_stage" "prod" {
Plan: 1 to add, 1 to change, 1 to destroy.
---
xem giúp tôi nhé
```

</details>

<details>
<summary>Prompt 7</summary>

```text
Apply complete! Resources: 1 added, 1 changed, 1 destroyed.

Outputs:

api_base_url = "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod"
cloudfront_distribution_id = "E19M3BP8BMJQCN"
cloudfront_domain = "d3cd0xthfrm01r.cloudfront.net"
cloudfront_oac_id = "EPWPR04S21A6O"
cognito_authorizer_id = "6ggwvf"
cognito_client_id = "6fohbe6sua1bjbne206igbre95"
cognito_region = "ap-southeast-1"
cognito_user_pool_arn = "arn:aws:cognito-idp:ap-southeast-1:260932760865:userpool/ap-southeast-1_qoclAUXWr"
cognito_user_pool_id = "ap-southeast-1_qoclAUXWr"
create_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-create-task"
create_task_function_name = "task-manager-dev-create-task"
create_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-CreateTaskRole"
create_task_lambda_role_name = "TaskManager-Lambda-CreateTaskRole"
delete_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-delete-task"
delete_task_function_name = "task-manager-dev-delete-task"
delete_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-DeleteTaskRole"
delete_task_lambda_role_name = "TaskManager-Lambda-DeleteTaskRole"
dynamodb_table_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks"
dynamodb_table_name = "task-manager-dev-tasks"
dynamodb_user_id_index_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks/index/userId-index"
dynamodb_user_id_index_name = "userId-index"
dynamodb_vpc_endpoint_id = "vpce-0d27a18a0a27b18f8"
get_tasks_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-get-tasks"
get_tasks_function_name = "task-manager-dev-get-tasks"
get_tasks_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-GetTasksRole"
get_tasks_lambda_role_name = "TaskManager-Lambda-GetTasksRole"
lambda_security_group_id = "sg-03e0f293955518933"
name_prefix = "task-manager-dev"
private_route_table_id = "rtb-0819cfbef4fd7f6ab"
private_subnet_a_id = "subnet-04698a728ebd6b03e"
private_subnet_b_id = "subnet-0658b6b3aaefc23e4"
private_subnet_ids = [
  "subnet-04698a728ebd6b03e",
  "subnet-0658b6b3aaefc23e4",
]
s3_bucket_name = "task-manager-dev-frontend-260932760865"
update_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-update-task"
update_task_function_name = "task-manager-dev-update-task"
update_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-UpdateTaskRole"
update_task_lambda_role_name = "TaskManager-Lambda-UpdateTaskRole"
vpc_id = "vpc-0fb2fde0cc741957e"
---
xem giúp mình nhé
```

</details>

<details>
<summary>Prompt 8</summary>

```text
"Access-Control-Request-Headers" = "authorization,content-type"
>>   }
>> 
>> $response.Headers
                                                                                                                        
Key                          Value
---                          -----
Date                         {Mon, 01 Jun 2026 06:47:01 GMT}
Connection                   {keep-alive}
x-amzn-RequestId             {2584d3c8-e642-4778-a075-fdcee84a1d67}
Access-Control-Allow-Origin  {https://d3cd0xthfrm01r.cloudfront.net}
Access-Control-Allow-Headers {Content-Type,Authorization}
x-amz-apigw-id               {eROj_FKNSQ0EZOg=}
Access-Control-Allow-Methods {OPTIONS,GET,POST}
Content-Type                 {application/json}
Content-Length               {0}
```

</details>

<details>
<summary>Prompt 9</summary>

```text
-Headers @{
>>     Origin = "https://d3cd0xthfrm01r.cloudfront.net"
>>     "Access-Control-Request-Method" = "PUT"
>>     "Access-Control-Request-Headers" = "authorization,content-type"
>>   }
>> 
>> $response.Headers
                                                                                                                        
Key                          Value
---                          -----
Date                         {Mon, 01 Jun 2026 06:47:56 GMT}
Connection                   {keep-alive}
x-amzn-RequestId             {4ce903da-cc60-4d4f-b517-137b99382ed6}
Access-Control-Allow-Origin  {https://d3cd0xthfrm01r.cloudfront.net}
Access-Control-Allow-Headers {Content-Type,Authorization}
x-amz-apigw-id               {eROskE8OyQ0ENtA=}
Access-Control-Allow-Methods {OPTIONS,PUT,DELETE}
Content-Type                 {application/json}
Content-Length               {0}
---
Cho mình hỏi OPTIONS là gì nhỉ, mình chỉ biết GET, POST, PUT, PATCH, DELETE
```

</details>

<details>
<summary>Prompt 10</summary>

```text
- Login được
- Có
- Create Task POST 201 nhé
- Có PUT 200
- Có DELETE 200
- Console không lỗi
```

</details>

<details>
<summary>Prompt 11</summary>

```text
Giúp mình viết handoff và đặt placeholder cho các evidence nhé
```

</details>

**ChatGPT output / assistance**

- Hướng dẫn đổi `allowed_origin` từ localhost sang CloudFront domain.
- Review plan `0 to add, 6 to change` cho Lambda env và OPTIONS CORS response.
- Hướng dẫn redeploy API Gateway deployment/stage bằng replace.
- Giải thích lỗi CloudFront cache policy listing là lỗi network tạm thời nếu plan cũ vẫn usable.
- Giải thích `OPTIONS` là CORS preflight request.
- Hướng dẫn test hosted app qua CloudFront và viết handoff.

**Human verification**

- Người dùng apply CORS update và redeploy API Gateway stage.
- Người dùng test OPTIONS `/tasks` và `/tasks/{id}` trả CloudFront origin.
- Người dùng test login, GET, POST 201, PUT 200, DELETE 200 qua CloudFront.
- Người dùng xác nhận Console không lỗi đỏ.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `terraform/env/dev.tfvars` | Xác nhận `allowed_origin` trỏ đến CloudFront domain. |
| `docs/evidence/C11/CO-4_api_with_valid_token_200.png` | Chứng minh valid token gọi API thành công. |
| `docs/evidence/C11/APP-1_cloudfront_crud_get_200.png` | Chứng minh GET qua hosted app. |
| `docs/evidence/C11/APP-1_cloudfront_crud_create_201.png` | Chứng minh POST/create qua hosted app. |
| `docs/evidence/C11/APP-1_cloudfront_crud_update_200.png` | Chứng minh PUT/update qua hosted app. |
| `docs/evidence/C11/APP-1_cloudfront_crud_delete_200.png` | Chứng minh DELETE qua hosted app. |

---

### C10 — CloudWatch/SNS monitoring verification

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Vậy là đã hoàn thiện tốt các C01-C09 rồi nhỉ. Giờ hướng dẫn tôi thực hiện C10 nhé
```

</details>

<details>
<summary>Prompt 2</summary>

```text
C10 là task này mà:
C10	Terraform monitoring.tf	Hiệp	4	Observability	Not Started	28/05/2026	29/05/2026	Tuần 2	B06,C05	SNS topic/email, Lambda-Error-Alarm, API-5xx-Alarm, dashboard 5+ widgets	Dashboard has data; SNS confirmed
```

</details>

<details>
<summary>Prompt 3</summary>

```text
Xem giúp mình nhé:
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager
>> git status --short
>> Get-Content .\terraform\monitoring.tf

# TODO: Define CloudWatch dashboard, Lambda/API alarms, SNS topic, and email subscription.
```

</details>

<details>
<summary>Prompt 4</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> git status --short
>> git diff --stat
 M terraform/monitoring.tf
 M terraform/outputs.tf
warning: in the working copy of 'terraform/monitoring.tf', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'terraform/outputs.tf', LF will be replaced by CRLF the next time Git touches it
 terraform/monitoring.tf | 419 +++++++++++++++++++++++++++++++++++++++++++++++-
 terraform/outputs.tf    |  25 +++
 2 files changed, 443 insertions(+), 1 deletion(-)
```

</details>

<details>
<summary>Prompt 5</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> git diff -- terraform/monitoring.tf terraform/outputs.tfwarning: in the working copy of 'terraform/monitoring.tf', LF will be replaced by CRLF the next time Git touches itwarning: in the working copy of 'terraform/outputs.tf', LF will be replaced by CRLF the next time Git touches itdiff --git a/terraform/monitoring.tf b/terraform/monitoring.tfindex 3271cfa..a0c6dc4 100644--- a/terraform/monitoring.tf+++ b/terraform/monitoring.tf@@ -1 +1,418 @@-# TODO: Define CloudWatch dashboard, Lambda/API alarms, SNS topic, and email subscription.+resource "aws_sns_topic" "alerts" {

name = "${local.name_prefix}-alerts"



tags = merge(local.common_tags, {

Name = "${local.name_prefix}-alerts"

})+}



+resource "aws_sns_topic_subscription" "alerts_email" {

topic_arn = aws_sns_topic.alerts.arn

protocol  = "email"

endpoint  = var.alert_email+}



+resource "aws_cloudwatch_metric_alarm" "lambda_error_alarm" {

alarm_name          = "${local.name_prefix}-lambda-error-alarm"

alarm_description   = "Triggers when total Lambda errors across task functions exceed 10 in 5 minutes."

comparison_operator = "GreaterThanThreshold"

evaluation_periods  = 1

threshold           = 10

treat_missing_data  = "notBreaching"



metric_query {

id          = "e1"

label       = "GetTasksErrors"

return_data = false



metric {



 namespace   = "AWS/Lambda"



 metric_name = "Errors"



 period      = 300



 stat        = "Sum"



 dimensions = {



   FunctionName = aws_lambda_function.get_tasks.function_name



 }

}

}



metric_query {

id          = "e2"

label       = "CreateTaskErrors"

return_data = false



metric {



 namespace   = "AWS/Lambda"



 metric_name = "Errors"



 period      = 300



 stat        = "Sum"



 dimensions = {



   FunctionName = aws_lambda_function.create_task.function_name



 }

}

}



metric_query {

id          = "e3"

label       = "UpdateTaskErrors"

return_data = false



metric {



 namespace   = "AWS/Lambda"



 metric_name = "Errors"



 period      = 300



 stat        = "Sum"



 dimensions = {



   FunctionName = aws_lambda_function.update_task.function_name



 }

}

}



metric_query {

id          = "e4"

label       = "DeleteTaskErrors"

return_data = false



metric {



 namespace   = "AWS/Lambda"



 metric_name = "Errors"



 period      = 300



 stat        = "Sum"



 dimensions = {



   FunctionName = aws_lambda_function.delete_task.function_name



 }

}

}



metric_query {

id          = "total_errors"

label       = "TotalLambdaErrors"

expression  = "e1+e2+e3+e4"

return_data = true

}



alarm_actions = [aws_sns_topic.alerts.arn]

ok_actions    = [aws_sns_topic.alerts.arn]



tags = merge(local.common_tags, {

Name = "${local.name_prefix}-lambda-error-alarm"

})+}



+resource "aws_cloudwatch_metric_alarm" "api_5xx_alarm" {

alarm_name          = "${local.name_prefix}-api-5xx-alarm"

alarm_description   = "Triggers when API Gateway 5XX errors exceed 5 in 5 minutes."

namespace           = "AWS/ApiGateway"

metric_name         = "5XXError"

statistic           = "Sum"

period              = 300

evaluation_periods  = 1

threshold           = 5

comparison_operator = "GreaterThanThreshold"

treat_missing_data  = "notBreaching"



dimensions = {

ApiName = aws_api_gateway_rest_api.main.name

Stage   = aws_api_gateway_stage.prod.stage_name

}



alarm_actions = [aws_sns_topic.alerts.arn]

ok_actions    = [aws_sns_topic.alerts.arn]



tags = merge(local.common_tags, {

Name = "${local.name_prefix}-api-5xx-alarm"

})+}



+resource "aws_cloudwatch_dashboard" "main" {

dashboard_name = "${local.name_prefix}-dashboard"



dashboard_body = jsonencode({

widgets = [



 {



   type   = "metric"



   x      = 0



   y      = 0



   width  = 12



   height = 6



   properties = {



     title   = "API Request Count (prod)"



     view    = "timeSeries"



     stacked = false



     region  = var.aws_region



     stat    = "Sum"



     period  = 300



     metrics = [



       [



         "AWS/ApiGateway",



         "Count",



         "ApiName",



         aws_api_gateway_rest_api.main.name,



         "Stage",



         aws_api_gateway_stage.prod.stage_name



       ]



     ]



   }



 },



 {



   type   = "metric"



   x      = 12



   y      = 0



   width  = 12



   height = 6



   properties = {



     title   = "API 4XX vs 5XX Errors (prod)"



     view    = "timeSeries"



     stacked = false



     region  = var.aws_region



     stat    = "Sum"



     period  = 300



     metrics = [



       [



         "AWS/ApiGateway",



         "4XXError",



         "ApiName",



         aws_api_gateway_rest_api.main.name,



         "Stage",



         aws_api_gateway_stage.prod.stage_name



       ],



       [



         ".",



         "5XXError",



         ".",



         ".",



         ".",



         "."



       ]



     ]



   }



 },



 {



   type   = "metric"



   x      = 0



   y      = 6



   width  = 12



   height = 6



   properties = {



     title   = "API Latency vs Integration Latency (prod)"



     view    = "timeSeries"



     stacked = false



     region  = var.aws_region



     stat    = "Average"



     period  = 300



     metrics = [



       [



         "AWS/ApiGateway",



         "Latency",



         "ApiName",



         aws_api_gateway_rest_api.main.name,



         "Stage",



         aws_api_gateway_stage.prod.stage_name



       ],



       [



         ".",



         "IntegrationLatency",



         ".",



         ".",



         ".",



         "."



       ]



     ]



   }



 },



 {



   type   = "metric"



   x      = 12



   y      = 6



   width  = 12



   height = 6



   properties = {



     title   = "Lambda Invocations (all task functions)"



     view    = "timeSeries"



     stacked = false



     region  = var.aws_region



     stat    = "Sum"



     period  = 300



     metrics = [



       [



         "AWS/Lambda",



         "Invocations",



         "FunctionName",



         aws_lambda_function.get_tasks.function_name



       ],



       [



         ".",



         "Invocations",



         "FunctionName",



         aws_lambda_function.create_task.function_name



       ],



       [



         ".",



         "Invocations",



         "FunctionName",



         aws_lambda_function.update_task.function_name



       ],



       [



         ".",



         "Invocations",



         "FunctionName",



         aws_lambda_function.delete_task.function_name



       ]



     ]



   }



 },



 {



   type   = "metric"



   x      = 0



   y      = 12



   width  = 12



   height = 6



   properties = {



     title   = "Lambda Errors (all task functions)"



     view    = "timeSeries"



     stacked = false



     region  = var.aws_region



     stat    = "Sum"



     period  = 300



     metrics = [



       [



         "AWS/Lambda",



         "Errors",



         "FunctionName",



         aws_lambda_function.get_tasks.function_name



       ],



       [



         ".",



         "Errors",



         "FunctionName",



         aws_lambda_function.create_task.function_name



       ],



       [



         ".",



         "Errors",



         "FunctionName",



         aws_lambda_function.update_task.function_name



       ],



       [



         ".",



         "Errors",



         "FunctionName",



         aws_lambda_function.delete_task.function_name



       ]



     ]



   }



 },



 {



   type   = "metric"



   x      = 12



   y      = 12



   width  = 12



   height = 6



   properties = {



     title   = "Lambda Duration p95 (all task functions)"



     view    = "timeSeries"



     stacked = false



     region  = var.aws_region



     stat    = "p95"



     period  = 300



     metrics = [



       [



         "AWS/Lambda",



         "Duration",



         "FunctionName",



         aws_lambda_function.get_tasks.function_name



       ],



       [



         ".",



         "Duration",



         "FunctionName",



         aws_lambda_function.create_task.function_name



       ],



       [



         ".",



         "Duration",



         "FunctionName",



         aws_lambda_function.update_task.function_name



       ],



       [



         ".",



         "Duration",



         "FunctionName",



         aws_lambda_function.delete_task.function_name



       ]



     ]



   }



 },



 {



   type   = "metric"



   x      = 0



   y      = 18



   width  = 12



   height = 6



   properties = {



     title   = "DynamoDB Consumed Capacity (Read/Write)"



     view    = "timeSeries"



     stacked = false



     region  = var.aws_region



     stat    = "Sum"



     period  = 300



     metrics = [



       [



         "AWS/DynamoDB",



         "ConsumedReadCapacityUnits",



         "TableName",



         aws_dynamodb_table.tasks.name



       ],



       [



         ".",



         "ConsumedWriteCapacityUnits",



         "TableName",



         aws_dynamodb_table.tasks.name



       ]



     ]



   }



 },



 {



   type   = "metric"



   x      = 12



   y      = 18



   width  = 12



   height = 6



   properties = {



     title   = "CloudFront Requests and Error Rate"



     view    = "timeSeries"



     stacked = false



     region  = "us-east-1"



     stat    = "Sum"



     period  = 300



     metrics = [



       [



         "AWS/CloudFront",



         "Requests",



         "DistributionId",



         aws_cloudfront_distribution.frontend.id,



         "Region",



         "Global"



       ],



       [



         ".",



         "4xxErrorRate",



         ".",



         ".",



         ".",



         "."



       ],



       [



         ".",



         "5xxErrorRate",



         ".",



         ".",



         ".",



         "."



       ]



     ]



   }



 }

]

})+}diff --git a/terraform/outputs.tf b/terraform/outputs.tfindex d04541b..4a3afe5 100644--- a/terraform/outputs.tf+++ b/terraform/outputs.tf@@ -192,3 +192,28 @@ output "cognito_authorizer_id" {description = "ID of the API Gateway Cognito Authorizer."value       = aws_api_gateway_authorizer.cognito.id}



+output "sns_topic_arn" {

description = "SNS topic ARN used for operational alerts."

value       = aws_sns_topic.alerts.arn+}



+output "sns_subscription_email" {

description = "Email endpoint subscribed to the alerts SNS topic."

value       = var.alert_email+}



+output "lambda_error_alarm_name" {

description = "CloudWatch alarm name for aggregated Lambda errors."

value       = aws_cloudwatch_metric_alarm.lambda_error_alarm.alarm_name+}



+output "api_5xx_alarm_name" {

description = "CloudWatch alarm name for API Gateway 5XX errors."

value       = aws_cloudwatch_metric_alarm.api_5xx_alarm.alarm_name+}



+output "cloudwatch_dashboard_name" {

description = "CloudWatch dashboard name for project observability."

value       = aws_cloudwatch_dashboard.main.dashboard_name+}

name = "${local.name_prefix}-alerts"
```

</details>

<details>
<summary>Prompt 6</summary>

```text
Plan: 5 to add, 0 to change, 0 to destroy.
```

</details>

<details>
<summary>Prompt 7</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> terraform show -no-color tfplan | Select-String -Pattern "# .* will be created|Plan:|aws_sns_topic|aws_sns_topic_subscription|aws_cloudwatch_metric_alarm|aws_cloudwatch_dashboard|aws_instance|aws_nat_gateway|threshold|metric_name|namespace|dashboard_name|endpoint"

  # aws_cloudwatch_dashboard.main will be created
  + resource "aws_cloudwatch_dashboard" "main" {
      + dashboard_name = "task-manager-dev-dashboard"
  # aws_cloudwatch_metric_alarm.api_5xx_alarm will be created
  + resource "aws_cloudwatch_metric_alarm" "api_5xx_alarm" {
      + comparison_operator                   = "GreaterThanThreshold"
      + metric_name                           = "5XXError"
      + namespace                             = "AWS/ApiGateway"
      + threshold                             = 5
  # aws_cloudwatch_metric_alarm.lambda_error_alarm will be created
  + resource "aws_cloudwatch_metric_alarm" "lambda_error_alarm" {
      + comparison_operator                   = "GreaterThanThreshold"
      + threshold                             = 10
              + metric_name = "Errors"
              + namespace   = "AWS/Lambda"
              + metric_name = "Errors"
              + namespace   = "AWS/Lambda"
              + metric_name = "Errors"
              + namespace   = "AWS/Lambda"
              + metric_name = "Errors"
              + namespace   = "AWS/Lambda"
  # aws_sns_topic.alerts will be created
  + resource "aws_sns_topic" "alerts" {
  # aws_sns_topic_subscription.alerts_email will be created
  + resource "aws_sns_topic_subscription" "alerts_email" {
      + endpoint                        = "tdthoa.hry@gmail.com"
      + endpoint_auto_confirms          = false
Plan: 5 to add, 0 to change, 0 to destroy.
  + cloudwatch_dashboard_name    = "task-manager-dev-dashboard"
```

</details>

<details>
<summary>Prompt 8</summary>

```text
Apply complete! Resources: 5 added, 0 changed, 0 destroyed.

Outputs:

api_5xx_alarm_name = "task-manager-dev-api-5xx-alarm"
api_base_url = "https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod"
cloudfront_distribution_id = "E19M3BP8BMJQCN"
cloudfront_domain = "d3cd0xthfrm01r.cloudfront.net"
cloudfront_oac_id = "EPWPR04S21A6O"
cloudwatch_dashboard_name = "task-manager-dev-dashboard"
cognito_authorizer_id = "6ggwvf"
cognito_client_id = "6fohbe6sua1bjbne206igbre95"
cognito_region = "ap-southeast-1"
cognito_user_pool_arn = "arn:aws:cognito-idp:ap-southeast-1:260932760865:userpool/ap-southeast-1_qoclAUXWr"
cognito_user_pool_id = "ap-southeast-1_qoclAUXWr"
create_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-create-task"
create_task_function_name = "task-manager-dev-create-task"
create_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-CreateTaskRole"
create_task_lambda_role_name = "TaskManager-Lambda-CreateTaskRole"
delete_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-delete-task"
delete_task_function_name = "task-manager-dev-delete-task"
delete_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-DeleteTaskRole"
delete_task_lambda_role_name = "TaskManager-Lambda-DeleteTaskRole"
dynamodb_table_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks"
dynamodb_table_name = "task-manager-dev-tasks"
dynamodb_user_id_index_arn = "arn:aws:dynamodb:ap-southeast-1:260932760865:table/task-manager-dev-tasks/index/userId-index"
dynamodb_user_id_index_name = "userId-index"
dynamodb_vpc_endpoint_id = "vpce-0d27a18a0a27b18f8"
get_tasks_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-get-tasks"
get_tasks_function_name = "task-manager-dev-get-tasks"
get_tasks_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-GetTasksRole"
get_tasks_lambda_role_name = "TaskManager-Lambda-GetTasksRole"
lambda_error_alarm_name = "task-manager-dev-lambda-error-alarm"
lambda_security_group_id = "sg-03e0f293955518933"
name_prefix = "task-manager-dev"
private_route_table_id = "rtb-0819cfbef4fd7f6ab"
private_subnet_a_id = "subnet-04698a728ebd6b03e"
private_subnet_b_id = "subnet-0658b6b3aaefc23e4"
private_subnet_ids = [
  "subnet-04698a728ebd6b03e",
  "subnet-0658b6b3aaefc23e4",
]
s3_bucket_name = "task-manager-dev-frontend-260932760865"
sns_subscription_email = "tdthoa.hry@gmail.com"
sns_topic_arn = "arn:aws:sns:ap-southeast-1:260932760865:task-manager-dev-alerts"
update_task_function_arn = "arn:aws:lambda:ap-southeast-1:260932760865:function:task-manager-dev-update-task"
update_task_function_name = "task-manager-dev-update-task"
update_task_lambda_role_arn = "arn:aws:iam::260932760865:role/TaskManager-Lambda-UpdateTaskRole"
update_task_lambda_role_name = "TaskManager-Lambda-UpdateTaskRole"
vpc_id = "vpc-0fb2fde0cc741957e"
---
Vậy giờ báo tdthoa.hry@gmail.com ấn confirm nhỉ
```

</details>

<details>
<summary>Prompt 9</summary>

```text
Hmm, có vẻ không cần nữa, cậu ấy vừa confirm rồi:
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\terraform> aws sns list-subscriptions-by-topic `
>>   --topic-arn "arn:aws:sns:ap-southeast-1:260932760865:task-manager-dev-alerts" `
>>   --profile project2
{                                                                                                           
    "Subscriptions": [
        {
            "SubscriptionArn": "arn:aws:sns:ap-southeast-1:260932760865:task-manager-dev-alerts:ed986b81-76c3-406d-8874-497de4fb4d98",
            "Owner": "260932760865",
            "Protocol": "email",
            "Endpoint": "tdthoa.hry@gmail.com",
            "TopicArn": "arn:aws:sns:ap-southeast-1:260932760865:task-manager-dev-alerts"
        }
    ]
}
```

</details>

<details>
<summary>Prompt 10</summary>

```text
Hướng dẫn tôi chụp các evidence nhé
```

</details>

<details>
<summary>Prompt 11</summary>

```text
1 với 2 thì tôi lấy rồi. Nhưng vào 3 thì không thấy alarms nào cả
```

</details>

<details>
<summary>Prompt 12</summary>

```text
nhưng mà trong ảnh không có SNS action: task-manager-dev-alerts
```

</details>

<details>
<summary>Prompt 13</summary>

```text
Oke, viết handoff giúp mình nhé
```

</details>

**ChatGPT output / assistance**

- Xác nhận đúng task C10 là Monitoring dù trước đó có lệch số.
- Viết prompt Codex cho `monitoring.tf`.
- Review diff lớn của `monitoring.tf`/`outputs.tf`.
- Hướng dẫn xử lý lỗi provider cache, plan/apply monitoring.
- Hướng dẫn SNS confirmation, chụp dashboard/alarm/SNS evidence.
- Hướng dẫn đổi region AWS Console từ Sydney sang Singapore khi không thấy alarms.
- Hướng dẫn dọn workspace, commit và handoff C10.

**Human verification**

- Người dùng chạy Terraform validate/plan/apply.
- Người dùng xác nhận SNS subscription có ARN thật.
- Người dùng chụp dashboard 8 widgets có data.
- Người dùng chụp Lambda/API alarms details và SNS action.
- Người dùng commit `feat(c10): add cloudwatch monitoring and alerts`.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `terraform/monitoring.tf` | File chính triển khai SNS, alarms và dashboard. |
| `docs/evidence/C11/MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png` | Chứng minh dashboard có data phần 1. |
| `docs/evidence/C11/MON-1_cloudwatch_dashboard_5_widgets_real_data_part2.png` | Chứng minh dashboard có data phần 2. |
| `docs/evidence/C11/MON-2_lambda_error_alarm_details.png` | Chứng minh Lambda alarm details. |
| `docs/evidence/C11/MON-2_lambda_error_alarm_sns_action.png` | Chứng minh Lambda alarm gửi SNS. |
| `docs/evidence/C11/MON-3_api_5xx_alarm_details.png` | Chứng minh API 5XX alarm details. |
| `docs/evidence/C11/MON-3_api_5xx_alarm_sns_action.png` | Chứng minh API 5XX alarm gửi SNS. |
| `docs/evidence/C11/MON-4_sns_email_confirmed.png` | Chứng minh SNS email confirmed. |

---

### C11 — CO/MON/APP evidence collection

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Vậy là Done hết C1-C10 rồi nhỉ. Kiểm tra lại giúp tôi nhé.
Nếu dúng rồi thì giúp tôi làm C11 nhé:
C11	Collect evidence CO-3/4 and MON-1→4	Hiệp	3	Evidence	In Progress	29/05/2026	29/05/2026	Tuần 2	C10,B09	curl 401/200, dashboard, alarms, SNS confirmed	Evidence files named correctly
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Trước khi vào làm, để mình gửi chi tiết trong For Hiệp nhé (trong đó ghi là C10):
C10 — Collect CO/MON/App evidence
Field
Detail
Owner
Hiệp — Frontend + Hosting + Monitoring
Phase
Evidence
Start / Due
2026-05-29 → 2026-05-29
Effort estimate
~3h
Priority
Critical
Dependencies
C08, C09, B08
Evidence IDs affected
CO-3, CO-4, MON-1, MON-2, MON-3, MON-4, APP

Mục tiêu
Capture no-token/valid-token API auth proof, dashboard/alarms/SNS evidence, frontend CRUD/filter screenshots.
Input cần có trước khi làm
Working API
ID token
dashboard with data
Output bắt buộc
CO-3
CO-4
MON-1..4
APP screenshots
Các bước làm đề xuất
Đọc lại requirement liên quan trong docs/ hoặc file đề trước khi sửa code/Terraform.
Kiểm tra dependency đã xong chưa. Nếu dependency chưa xong thì tạo stub/mock rõ ràng, không hardcode bừa.
Làm trên branch riêng hoặc commit nhỏ, không sửa lan sang phần người khác.
Chạy kiểm tra tối thiểu: format/validate/test/curl tùy loại task.
Ghi lại output, lỗi gặp phải, command đã chạy, và ảnh evidence nếu có.
Gửi handoff theo format cuối file.
Acceptance criteria
Dashboard widgets have real data; auth curl outputs readable
Không vi phạm hard constraints: no EC2, no NAT Gateway, no public S3, no CORS *, no merged Lambda.
Nếu task tạo/sửa Terraform: phải có terraform fmt và terraform validate; gửi plan hoặc mô tả plan cho A review.
Nếu task tạo/sửa code: phải có test/curl/local verification tương ứng.
Nếu task tạo evidence: file ảnh/output phải rõ, đúng tên, đúng folder docs/evidence/....
Handoff cần gửi cho leader
Task: C10 — Collect CO/MON/App evidence

Branch/commit:

Files changed:

Commands run:

Result:

Evidence files:

Remaining issues:

Need review on:
```

</details>

<details>
<summary>Prompt 3</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> Get-ChildItem .\docs\evidence\C11 | Select-Object Name, Length

Name                                                     Length
----                                                     ------
APP-1_cloudfront_crud_create_201.png                     212517
APP-1_cloudfront_crud_delete_200.png                     216612
APP-1_cloudfront_crud_get_200.png                        210317
APP-1_cloudfront_crud_update_200.png                     213967
APP-2_cloudfront_filter_clear.png                         73850
APP-2_cloudfront_filter_combined.png                      84592
APP-2_cloudfront_filter_due_date.png                      73588
APP-2_cloudfront_filter_priority.png                      89934
CO-3_api_without_token_401.png                            36396
CO-4_api_with_valid_token_200.png                        114232
MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png 161160
MON-1_cloudwatch_dashboard_5_widgets_real_data_part2.png 147572
MON-2_lambda_error_alarm_details.png                     241695
MON-2_lambda_error_alarm_sns_action.png                   40461
MON-3_api_5xx_alarm_details.png                          251226
MON-3_api_5xx_alarm_sns_action.png                       208437
MON-4_sns_email_confirmed.png                             34763
---
xem giúp mình nhé
```

</details>

<details>
<summary>Prompt 4</summary>

```text
5cd8d4d (HEAD -> feature/hiep-frontend-api) docs(c11): collect auth monitoring and app evidence
---
Giúp mình viết handoff nhé
```

</details>

**ChatGPT output / assistance**

- Giải thích C11 tracker tương ứng For Hiệp C10.
- Hướng dẫn tạo `docs/evidence/C11`.
- Hướng dẫn chụp CO-3 no-token 401 và CO-4 valid-token 200.
- Hướng dẫn gom MON-1..4 và APP CRUD/filter screenshots.
- Review danh sách file evidence và xác nhận đủ acceptance.
- Hướng dẫn commit và viết handoff C11.

**Human verification**

- Người dùng tự chạy API checks và lấy ID token từ browser sessionStorage.
- Người dùng tự chụp Browser DevTools, AWS Console và terminal.
- Người dùng lưu file đúng tên/folder.
- Người dùng commit `docs(c11): collect auth monitoring and app evidence`.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `docs/evidence/C11/CO-3_api_without_token_401.png` | Chứng minh request không token bị API từ chối. |
| `docs/evidence/C11/CO-4_api_with_valid_token_200.png` | Chứng minh request có token hợp lệ được API chấp nhận. |
| `docs/evidence/C11/MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png` | Chứng minh dashboard có real data. |
| `docs/evidence/C11/MON-4_sns_email_confirmed.png` | Chứng minh SNS confirmed. |
| `docs/evidence/C11/APP-1_cloudfront_crud_create_201.png` | Chứng minh create task qua CloudFront. |
| `docs/evidence/C11/APP-2_cloudfront_filter_combined.png` | Chứng minh filter kết hợp hoạt động. |

---

### C12 — Report request flow + CDN/OAC

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Vậy là mình đã xong từ C1 đến C11 rồi nhỉ, nếu đúng thì giúp mình thực hiện tiếp C12 nhé:
C12	Report: Request flow + CDN/OAC sections	Hiệp	2	Report	Not Started	30/05/2026	30/05/2026	Tuần 2	C11	Write request flow and CDN/OAC/cache HIT-MISS/private S3 explanation	Report section merged, reviewed by Hòa
---
Còn trong For Hiệp thì lại là C11:
C11 — Report sections: request flow + CDN/OAC
Field
Detail
Owner
Hiệp — Frontend + Hosting + Monitoring
Phase
Report
Start / Due
2026-05-30 → 2026-05-30
Effort estimate
~2h
Priority
High
Dependencies
C10
Evidence IDs affected
DOC

Mục tiêu
Write report sections explaining request flow, CloudFront cache HIT/MISS, OAC, why S3 private, CORS origin.
Input cần có trước khi làm
Architecture docs
evidence
working app
Output bắt buộc
Markdown/report draft sections
Các bước làm đề xuất
Đọc lại requirement liên quan trong docs/ hoặc file đề trước khi sửa code/Terraform.
Kiểm tra dependency đã xong chưa. Nếu dependency chưa xong thì tạo stub/mock rõ ràng, không hardcode bừa.
Làm trên branch riêng hoặc commit nhỏ, không sửa lan sang phần người khác.
Chạy kiểm tra tối thiểu: format/validate/test/curl tùy loại task.
Ghi lại output, lỗi gặp phải, command đã chạy, và ảnh evidence nếu có.
Gửi handoff theo format cuối file.
Acceptance criteria
Sections answer defense questions clearly
Không vi phạm hard constraints: no EC2, no NAT Gateway, no public S3, no CORS *, no merged Lambda.
Nếu task tạo/sửa Terraform: phải có terraform fmt và terraform validate; gửi plan hoặc mô tả plan cho A review.
Nếu task tạo/sửa code: phải có test/curl/local verification tương ứng.
Nếu task tạo evidence: file ảnh/output phải rõ, đúng tên, đúng folder docs/evidence/....
Handoff cần gửi cho leader
Task: C11 — Report sections: request flow + CDN/OAC

Branch/commit:

Files changed:

Commands run:

Result:

Evidence files:

Remaining issues:

Need review on:
```

</details>

<details>
<summary>Prompt 2</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> cd D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager
>> 
>> git status --short
>> Get-ChildItem .\docs -Recurse | Select-Object FullName

FullName
--------
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\architecture
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\SETUP.md
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\architecture\ARCHITECTURE.md
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\architecture\README.md
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\EVIDENCE.md
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-1_cloudfront_crud_creat…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-1_cloudfront_crud_delet…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-1_cloudfront_crud_get_2…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-1_cloudfront_crud_updat…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-2_cloudfront_filter_cle…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-2_cloudfront_filter_com…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-2_cloudfront_filter_due…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\APP-2_cloudfront_filter_pri…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\CO-3_api_without_token_401.…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\CO-4_api_with_valid_token_2…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\MON-1_cloudwatch_dashboard_…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\MON-1_cloudwatch_dashboard_…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\MON-2_lambda_error_alarm_de…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\MON-2_lambda_error_alarm_sn…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\MON-3_api_5xx_alarm_details…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\MON-3_api_5xx_alarm_sns_act…
D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager\docs\evidence\C11\MON-4_sns_email_confirmed.p…
---
Xem giúp mình nhé, mình chưa sử dụng prompt cho Codex đâu nhé. Mình muốn đưa bạn để bạn viết prompt chuẩn hơn
```

</details>

<details>
<summary>Prompt 3</summary>

```text
PS D:\HK6\Cloud\Project\Project2\cloud-serverless-task-manager> git status --short
>> git diff --stat
>> git diff -- docs/report/request-flow-cdn-oac.md
?? docs/report/
---
xem lại giúp mình nhé
```

</details>

<details>
<summary>Prompt 4</summary>

```text
Đây nhé:
0ff3261 (HEAD -> feature/hiep-frontend-api) docs(c12): add request flow and cdn oac report sections
```

</details>

**ChatGPT output / assistance**

- Xác nhận C12 tracker tương ứng For Hiệp C11.
- Đề xuất tạo `docs/report/request-flow-cdn-oac.md` vì repo chưa có `docs/report`.
- Viết prompt Codex để tạo report section.
- Review report draft và yêu cầu polish tiếng Việt.
- Kiểm tra report cover request flow, CloudFront/S3/OAC, Cache HIT/MISS, CORS, auth flow, evidence và constraints.
- Viết handoff C12.

**Human verification**

- Người dùng dùng Codex tạo report.
- Người dùng review và polish tiếng Việt.
- Người dùng commit `docs(c12): add request flow and cdn oac report sections`.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `docs/report/request-flow-cdn-oac.md` | File report cuối của C12. |
| `docs/evidence/C11/CO-3_api_without_token_401.png` | Report dùng để chứng minh no-token 401. |
| `docs/evidence/C11/CO-4_api_with_valid_token_200.png` | Report dùng để chứng minh valid-token 200. |
| `C08_direct_s3_403_access_denied.png` | Report dùng để chứng minh S3 private/direct access denied. |
| `C08_cloudfront_oac_attached.png` | Report dùng để chứng minh OAC attached. |

---

### C13 — GenAI prompt history

**Prompt used**

<details>
<summary>Prompt 1</summary>

```text
Giờ hướng dẫn mình thực hiện task này nhé:
C13	GenAI prompt log export	Hiệp	1	Submission	Not Started	30/05/2026	30/05/2026	Tuần 2	—	Export/paste prompts if any team member used GenAI	docs/evidence/genai-prompt-history.pdf or md exists
---
Còn đây là trong For Hiệp:
C12 — Prompt history if AI used
Field
Detail
Owner
Hiệp — Frontend + Hosting + Monitoring
Phase
GenAI Log
Start / Due
2026-05-30 → 2026-05-30
Effort estimate
~1h
Priority
Medium
Dependencies
None
Evidence IDs affected
DOC

Mục tiêu
Export AI prompt history used for frontend/API/Terraform/report support and place in evidence/report appendix.
Input cần có trước khi làm
Chat logs/prompts
Output bắt buộc
docs/evidence/genai-prompt-history.pdf or .md
Các bước làm đề xuất
Đọc lại requirement liên quan trong docs/ hoặc file đề trước khi sửa code/Terraform.
Kiểm tra dependency đã xong chưa. Nếu dependency chưa xong thì tạo stub/mock rõ ràng, không hardcode bừa.
Làm trên branch riêng hoặc commit nhỏ, không sửa lan sang phần người khác.
Chạy kiểm tra tối thiểu: format/validate/test/curl tùy loại task.
Ghi lại output, lỗi gặp phải, command đã chạy, và ảnh evidence nếu có.
Gửi handoff theo format cuối file.
Acceptance criteria
Prompts include what was generated and human verification notes
Không vi phạm hard constraints: no EC2, no NAT Gateway, no public S3, no CORS *, no merged Lambda.
Nếu task tạo/sửa Terraform: phải có terraform fmt và terraform validate; gửi plan hoặc mô tả plan cho A review.
Nếu task tạo/sửa code: phải có test/curl/local verification tương ứng.
Nếu task tạo evidence: file ảnh/output phải rõ, đúng tên, đúng folder docs/evidence/....
Handoff cần gửi cho leader
Task: C12 — Prompt history if AI used

Branch/commit:

Files changed:

Commands run:

Result:

Evidence files:

Remaining issues:

Need review on:
```

</details>

<details>
<summary>Prompt 2</summary>

```text
Giúp tôi format lại các file này nhé
```

</details>

**ChatGPT output / assistance**

- Giải thích yêu cầu prompt history và ý cô: nên copy prompt thật, không chỉ ghi chung chung.
- Đề xuất tách Codex log và ChatGPT log.
- Hướng dẫn format prompt history: Prompt used, AI output/assistance, Human verification, References/evidence used and why.
- Hỗ trợ format file prompt history theo Markdown.

**Human verification**

- Người dùng tự copy prompt thật từ lịch sử chat.
- Người dùng tự review file trước khi commit.
- Người dùng đảm bảo không có secrets/full JWT.

**References/evidence used and why**

| Reference | Used for |
|---|---|
| `docs/evidence/genai-prompt-history-codex.md` | Ghi nhận prompt dùng với Codex. |
| `docs/evidence/genai-prompt-history-chatgpt.md` | Ghi nhận prompt dùng với ChatGPT. |
| `docs/evidence/C11/` | Nguồn evidence được tham chiếu trong prompt history. |

---

## 4. Kết luận

Các prompt trong tài liệu cho thấy ChatGPT được dùng như công cụ hỗ trợ có kiểm soát: người dùng đưa context, output terminal, constraint và evidence; ChatGPT hỗ trợ hướng dẫn bước tiếp theo, giải thích lỗi, review output, chuẩn hóa evidence và viết handoff. Kết quả không được chấp nhận tự động; người dùng/nhóm thực hiện kiểm chứng bằng terminal output, Terraform plan/apply, AWS CLI, AWS Console, Browser DevTools, manual testing và evidence trước khi commit.

## 5. Ghi chú bảo mật

- Tài liệu không chứa password, access key hoặc full JWT token.
- Các ARN, resource ID, domain và bucket name được giữ lại vì chúng là thông tin triển khai/evidence của đồ án, không phải secret.
- Nếu nhóm muốn public repo rộng rãi, có thể cân nhắc redact account-specific IDs trước khi công khai ngoài phạm vi môn học.

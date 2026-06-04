# Luồng request và thiết kế CDN/OAC

## 1. Tổng quan luồng request

Hệ thống được thiết kế theo hướng tách rõ frontend tĩnh và backend serverless, giúp giảm chi phí vận hành và tăng mức độ an toàn khi public Internet.

Luồng end-to-end:

```text
Browser
  -> GET https://d3cd0xthfrm01r.cloudfront.net
  -> CloudFront
  -> S3 private bucket (task-manager-dev-frontend-260932760865) qua OAC
  -> tải HTML/CSS/JS

User login
  -> Cognito (frontend gọi Cognito API)
  -> nhận ID token
  -> lưu sessionStorage: csc11006.auth.idToken

Browser gọi API
  -> https://07nyhqpx41.execute-api.ap-southeast-1.amazonaws.com/prod
  -> Authorization: Bearer <idToken>
  -> API Gateway REST API (stage prod)
  -> Cognito Authorizer validate token
  -> Lambda CRUD tương ứng
  -> DynamoDB (task-manager-dev-tasks)
  -> response JSON về Browser
```

Điểm quan trọng của flow này là frontend public qua CloudFront, nhưng dữ liệu và logic xử lý chỉ đi qua API có xác thực JWT, không truy cập trực tiếp tài nguyên backend.

## 2. Host frontend tĩnh với CloudFront và S3 private

Phần frontend tĩnh (HTML/CSS/JS) được lưu trong S3 bucket `task-manager-dev-frontend-260932760865`, nhưng bucket không public:

- S3 Block Public Access bật đầy đủ.
- Không dùng S3 Static Website Hosting.
- Không mở public object URL để phục vụ ứng dụng trực tiếp.

CloudFront (`https://d3cd0xthfrm01r.cloudfront.net`) là điểm vào public duy nhất cho frontend. Cách làm này đáp ứng đồng thời yêu cầu bảo mật (không public S3 trực tiếp) và hiệu năng (CDN cache ở edge location).

## 3. Origin Access Control và vì sao truy cập trực tiếp S3 bị 403

Thiết kế dùng CloudFront Origin Access Control (OAC), không dùng public bucket và không dùng cơ chế website endpoint của S3.

Cơ chế hoạt động:

- CloudFront ký request origin bằng SigV4 khi truy cập S3.
- Bucket policy chỉ cho phép principal `cloudfront.amazonaws.com` đọc object.
- Policy còn ràng buộc `AWS:SourceArn` phải khớp đúng CloudFront distribution.

Vì vậy, khi mở direct S3 object URL từ browser:

- Request không có ngữ cảnh OAC hợp lệ.
- Không khớp điều kiện policy.
- S3 trả về `403 AccessDenied`.

Đây là lý do cốt lõi giúp thỏa điều kiện “S3 private, CloudFront là public entry point”.

## 4. Cache HIT/MISS của CloudFront

CloudFront cache hoạt động theo 2 trạng thái chính:

- Cache MISS: object chưa có ở edge hoặc đã hết hạn, CloudFront phải lấy từ S3 origin.
- Cache HIT: object còn hiệu lực ở edge, CloudFront trả trực tiếp cho người dùng.

Ý nghĩa thực tế:

- Giảm độ trễ cho người dùng.
- Giảm số request đi về S3 origin.
- Cải thiện trải nghiệm khi tải asset tĩnh.

Sau khi cập nhật frontend (ví dụ `aws s3 sync`), phiên bản mới được phân phối thông qua cache expiration hoặc invalidation tùy quy trình triển khai. Trong project này, hành vi/khối lượng request của CloudFront có thể quan sát qua metrics trên CloudWatch dashboard.

## 5. Luồng xác thực và gọi API

Frontend thực hiện đăng nhập qua Cognito, sau đó lưu token trong sessionStorage (`csc11006.auth.idToken`).

Mọi request CRUD gửi lên API đều kèm header:

- `Authorization: Bearer <idToken>`

Tại API layer:

- API Gateway REST API stage `prod` nhận request.
- Cognito Authorizer kiểm tra token.
- Không có token hoặc token không hợp lệ -> trả `401`.
- Token hợp lệ -> cho phép invoke Lambda tương ứng.

CRUD endpoints:

- `GET /tasks`
- `POST /tasks`
- `PUT /tasks/{id}`
- `DELETE /tasks/{id}`

Mỗi endpoint map vào Lambda riêng (không gộp một Lambda), sau đó đọc/ghi DynamoDB table `task-manager-dev-tasks`.

## 6. Thiết kế CORS

Origin frontend chính thức là:

- `https://d3cd0xthfrm01r.cloudfront.net`

Thiết kế CORS chỉ cho phép origin cụ thể này (không dùng wildcard `*`). Điều này giảm rủi ro bị website lạ gọi API trực tiếp từ browser context hợp lệ.

Do request có `Authorization` header và JSON payload, preflight `OPTIONS` là bắt buộc:

- `/tasks`: cho GET/POST (+ OPTIONS)
- `/tasks/{id}`: cho PUT/DELETE (+ OPTIONS)

Thiết kế này giữ đúng nguyên tắc least privilege cho browser origin.

## 7. Observability và liên kết evidence

Observability được cấu hình để theo dõi toàn luồng vận hành:

- CloudWatch dashboard: `task-manager-dev-dashboard` (API, Lambda, DynamoDB, CloudFront metrics).
- Lambda error alarm tổng hợp: theo dõi lỗi từ 4 Lambda CRUD.
- API 5XX alarm: theo dõi lỗi phía API Gateway.
- SNS topic cảnh báo: `task-manager-dev-alerts`.
- Email subscription SNS đã confirm.

Bằng chứng tham chiếu trong `docs/evidence/C11/`:

- Hành vi Auth/API:
  - `CO-3_api_without_token_401.png`
  - `CO-4_api_with_valid_token_200.png`
- CRUD qua CloudFront:
  - `APP-1_cloudfront_crud_get_200.png`
  - `APP-1_cloudfront_crud_create_201.png`
  - `APP-1_cloudfront_crud_update_200.png`
  - `APP-1_cloudfront_crud_delete_200.png`
- Hành vi filter:
  - `APP-2_cloudfront_filter_priority.png`
  - `APP-2_cloudfront_filter_due_date.png`
  - `APP-2_cloudfront_filter_combined.png`
  - `APP-2_cloudfront_filter_clear.png`
- Monitoring:
  - `MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png`
  - `MON-1_cloudwatch_dashboard_5_widgets_real_data_part2.png`
  - `MON-2_lambda_error_alarm_details.png`
  - `MON-2_lambda_error_alarm_sns_action.png`
  - `MON-3_api_5xx_alarm_details.png`
  - `MON-3_api_5xx_alarm_sns_action.png`
  - `MON-4_sns_email_confirmed.png`

### Bằng chứng CDN/OAC (C08)

- `C08_cloudfront_200_app_loads.png`: truy cập ứng dụng qua CloudFront trả về 200 và tải frontend bình thường.
- `C08_direct_s3_403_access_denied.png`: truy cập trực tiếp S3 object URL bị 403 AccessDenied đúng theo thiết kế private S3.
- `C08_cloudfront_oac_attached.png`: xác nhận CloudFront distribution đã gắn OAC để truy cập origin S3 bằng SigV4.

## 8. Tóm tắt mức độ đáp ứng ràng buộc

| Yêu cầu | Cách triển khai | Bằng chứng / kiểm chứng |
|---|---|---|
| No EC2 | Không tạo compute dạng EC2 trong kiến trúc | Terraform plan/resources của project |
| No NAT Gateway | Không dùng NAT Gateway, ưu tiên serverless + endpoint | Terraform network design |
| Private S3 | Bucket frontend để private, không public object trực tiếp | Terraform S3 config + kiểm thử truy cập trực tiếp |
| No S3 static website hosting | Không cấu hình website endpoint cho S3 | Terraform `s3-cloudfront.tf` |
| OAC attached | CloudFront dùng OAC (SigV4) để truy cập S3 | Terraform OAC + bucket policy |
| Direct S3 403 | Truy cập object URL trực tiếp bị AccessDenied | Kiểm thử thủ công theo policy behavior |
| CloudFront 200 | Ứng dụng truy cập qua CloudFront domain hoạt động | `APP-1_*`, `APP-2_*` |
| No CORS wildcard | CORS allow origin cụ thể, không dùng `*` | Terraform API Gateway/CORS config |
| No token 401 | API từ chối request không token | `CO-3_api_without_token_401.png` |
| Valid token 200 | API chấp nhận request với token hợp lệ | `CO-4_api_with_valid_token_200.png` |
| Dashboard 5+ widgets with data | Dashboard có nhiều widget thực tế (API/Lambda/DDB/CF) | `MON-1_cloudwatch_dashboard_5_widgets_real_data_part1.png`, `MON-1_cloudwatch_dashboard_5_widgets_real_data_part2.png` |

---

Ghi chú cho phần bảo vệ: trọng tâm của thiết kế là tách bề mặt public (CloudFront + API Gateway) khỏi tài nguyên private (S3 private bucket, Lambda private subnet, DynamoDB), đồng thời cưỡng bức xác thực bằng Cognito token ở mọi request CRUD.

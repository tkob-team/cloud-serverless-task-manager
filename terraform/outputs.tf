output "name_prefix" {
  description = "Resource name prefix used by this stack."
  value       = local.name_prefix
}

output "api_base_url" {
  description = "API Gateway invoke URL (prod stage)."
  value       = "https://${aws_api_gateway_rest_api.main.id}.execute-api.${var.aws_region}.amazonaws.com/prod"
}

output "cloudfront_domain" {
  description = "CloudFront distribution domain name for frontend hosting."
  value       = aws_cloudfront_distribution.frontend.domain_name
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID for frontend hosting."
  value       = aws_cloudfront_distribution.frontend.id
}

output "cloudfront_oac_id" {
  description = "CloudFront Origin Access Control ID used for S3 origin requests."
  value       = aws_cloudfront_origin_access_control.frontend.id
}

output "s3_bucket_name" {
  description = "Private S3 bucket name used for frontend static assets."
  value       = aws_s3_bucket.frontend.bucket
}

output "vpc_id" {
  description = "ID of the custom VPC used by backend Lambdas."
  value       = aws_vpc.main.id
}

output "private_subnet_ids" {
  description = "Private subnet IDs for Lambda VpcConfig."
  value = [
    aws_subnet.private_a.id,
    aws_subnet.private_b.id
  ]
}

output "private_subnet_a_id" {
  description = "ID of private subnet A."
  value       = aws_subnet.private_a.id
}

output "private_subnet_b_id" {
  description = "ID of private subnet B."
  value       = aws_subnet.private_b.id
}

output "private_route_table_id" {
  description = "ID of the private route table associated with Lambda subnets."
  value       = aws_route_table.private.id
}

output "lambda_security_group_id" {
  description = "Security group ID attached to backend Lambda functions."
  value       = aws_security_group.lambda.id
}

output "dynamodb_vpc_endpoint_id" {
  description = "ID of the DynamoDB Gateway VPC Endpoint."
  value       = aws_vpc_endpoint.dynamodb.id
}

output "dynamodb_table_name" {
  description = "Name of the DynamoDB table used to store tasks."
  value       = aws_dynamodb_table.tasks.name
}

output "dynamodb_table_arn" {
  description = "ARN of the DynamoDB table used to store tasks."
  value       = aws_dynamodb_table.tasks.arn
}

output "dynamodb_user_id_index_name" {
  description = "Name of the DynamoDB GSI used to query tasks by userId."
  value       = "userId-index"
}

output "dynamodb_user_id_index_arn" {
  description = "ARN of the DynamoDB GSI used to query tasks by userId."
  value       = "${aws_dynamodb_table.tasks.arn}/index/userId-index"
}

output "get_tasks_lambda_role_name" {
  description = "Name of the IAM role used by the GetTasks Lambda function."
  value       = aws_iam_role.get_tasks_lambda.name
}

output "get_tasks_lambda_role_arn" {
  description = "ARN of the IAM role used by the GetTasks Lambda function."
  value       = aws_iam_role.get_tasks_lambda.arn
}

output "create_task_lambda_role_name" {
  description = "Name of the IAM role used by the CreateTask Lambda function."
  value       = aws_iam_role.create_task_lambda.name
}

output "create_task_lambda_role_arn" {
  description = "ARN of the IAM role used by the CreateTask Lambda function."
  value       = aws_iam_role.create_task_lambda.arn
}

output "update_task_lambda_role_name" {
  description = "Name of the IAM role used by the UpdateTask Lambda function."
  value       = aws_iam_role.update_task_lambda.name
}

output "update_task_lambda_role_arn" {
  description = "ARN of the IAM role used by the UpdateTask Lambda function."
  value       = aws_iam_role.update_task_lambda.arn
}

output "delete_task_lambda_role_name" {
  description = "Name of the IAM role used by the DeleteTask Lambda function."
  value       = aws_iam_role.delete_task_lambda.name
}

output "delete_task_lambda_role_arn" {
  description = "ARN of the IAM role used by the DeleteTask Lambda function."
  value       = aws_iam_role.delete_task_lambda.arn
}

output "get_tasks_function_name" {
  description = "Name of the GetTasks Lambda function."
  value       = aws_lambda_function.get_tasks.function_name
}

output "get_tasks_function_arn" {
  description = "ARN of the GetTasks Lambda function."
  value       = aws_lambda_function.get_tasks.arn
}

output "create_task_function_name" {
  description = "Name of the CreateTask Lambda function."
  value       = aws_lambda_function.create_task.function_name
}

output "create_task_function_arn" {
  description = "ARN of the CreateTask Lambda function."
  value       = aws_lambda_function.create_task.arn
}

output "update_task_function_name" {
  description = "Name of the UpdateTask Lambda function."
  value       = aws_lambda_function.update_task.function_name
}

output "update_task_function_arn" {
  description = "ARN of the UpdateTask Lambda function."
  value       = aws_lambda_function.update_task.arn
}

output "delete_task_function_name" {
  description = "Name of the DeleteTask Lambda function."
  value       = aws_lambda_function.delete_task.function_name
}

output "delete_task_function_arn" {
  description = "ARN of the DeleteTask Lambda function."
  value       = aws_lambda_function.delete_task.arn
}

# ── Cognito (A05) ──────────────────────────────────────────

output "cognito_user_pool_id" {
  description = "ID of the Cognito User Pool."
  value       = aws_cognito_user_pool.main.id
}

output "cognito_user_pool_arn" {
  description = "ARN of the Cognito User Pool."
  value       = aws_cognito_user_pool.main.arn
}

output "cognito_client_id" {
  description = "App Client ID for the frontend (no secret)."
  value       = aws_cognito_user_pool_client.frontend.id
}

output "cognito_region" {
  description = "AWS region where the Cognito User Pool is deployed."
  value       = var.aws_region
}

output "cognito_authorizer_id" {
  description = "ID of the API Gateway Cognito Authorizer."
  value       = aws_api_gateway_authorizer.cognito.id
}

output "sns_topic_arn" {
  description = "SNS topic ARN used for operational alerts."
  value       = aws_sns_topic.alerts.arn
}

output "sns_subscription_email" {
  description = "Email endpoint subscribed to the alerts SNS topic."
  value       = var.alert_email
}

output "lambda_error_alarm_name" {
  description = "CloudWatch alarm name for aggregated Lambda errors."
  value       = aws_cloudwatch_metric_alarm.lambda_error_alarm.alarm_name
}

output "api_5xx_alarm_name" {
  description = "CloudWatch alarm name for API Gateway 5XX errors."
  value       = aws_cloudwatch_metric_alarm.api_5xx_alarm.alarm_name
}

output "cloudwatch_dashboard_name" {
  description = "CloudWatch dashboard name for project observability."
  value       = aws_cloudwatch_dashboard.main.dashboard_name
}

output "monthly_budget_name" {
  description = "AWS Budget name for monthly cost control."
  value       = aws_budgets_budget.monthly.name
}

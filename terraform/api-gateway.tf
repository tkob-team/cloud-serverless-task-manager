# ============================================================
# API Gateway — REST API + CORS + Cognito Authorizer + Deploy
# ============================================================
# Person C owns the route/method/integration/deployment blocks.
# The aws_api_gateway_rest_api resource is defined here because
# cognito.tf (A05) needs its ID for the Cognito Authorizer.
# ============================================================

# REST API — Cognito authorizer (cognito.tf) references this
resource "aws_api_gateway_rest_api" "main" {
  name        = "${local.name_prefix}-api"
  description = "Serverless Task Manager REST API"

  endpoint_configuration {
    types = ["REGIONAL"]
  }

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-api"
  })
}

# ── /tasks resource ──────────────────────────────────────────
# TODO (Person C): complete routes below
# - GET    /tasks              → get_tasks Lambda
# - POST   /tasks              → create_task Lambda
# - OPTIONS /tasks             → CORS preflight
# - PUT    /tasks/{id}        → update_task Lambda
# - DELETE /tasks/{id}        → delete_task Lambda
# - OPTIONS /tasks/{id}       → CORS preflight
# - aws_api_gateway_method (authorization = "COGNITO_USER_POOLS", authorizer_id)
# - aws_api_gateway_integration (AWS_PROXY → Lambda)
# - aws_api_gateway_deployment + aws_api_gateway_stage "prod"
# - aws_lambda_permission × 4 (allow API GW to invoke each Lambda)

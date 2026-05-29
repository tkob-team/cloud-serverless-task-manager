# ============================================================
# A05 — Cognito User Pool, App Client, API Gateway Authorizer
# ============================================================

resource "aws_cognito_user_pool" "main" {
  name = "${local.name_prefix}-user-pool"

  # Password policy
  password_policy {
    minimum_length                   = 8
    require_uppercase                = true
    require_lowercase                = true
    require_numbers                  = true
    require_symbols                  = false
    temporary_password_validity_days = 7
  }

  # Auto-verify email so admin-created users don't need email confirmation
  auto_verified_attributes = ["email"]

  # Allow users to sign in with email
  username_attributes = ["email"]

  username_configuration {
    case_sensitive = false
  }

  # Schema: email is required
  schema {
    name                = "email"
    attribute_data_type = "String"
    required            = true
    mutable             = true

    string_attribute_constraints {
      min_length = 5
      max_length = 254
    }
  }

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-user-pool"
  })
}

# App Client — no client secret (JavaScript frontend cannot keep secrets safely)
resource "aws_cognito_user_pool_client" "frontend" {
  name         = "${local.name_prefix}-frontend-client"
  user_pool_id = aws_cognito_user_pool.main.id

  # Must be false: browser JS cannot securely hold a client secret
  generate_secret = false

  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
    "ALLOW_USER_SRP_AUTH",
  ]

  # Token validity
  id_token_validity      = 1  # hours
  access_token_validity  = 1  # hours
  refresh_token_validity = 30 # days

  token_validity_units {
    id_token      = "hours"
    access_token  = "hours"
    refresh_token = "days"
  }

  # Prevent user existence errors from leaking via auth responses
  prevent_user_existence_errors = "ENABLED"
}

# API Gateway Cognito Authorizer
# NOTE: depends on api-gateway.tf defining aws_api_gateway_rest_api.main
resource "aws_api_gateway_authorizer" "cognito" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  name        = "${local.name_prefix}-cognito-authorizer"
  type        = "COGNITO_USER_POOLS"

  provider_arns = [aws_cognito_user_pool.main.arn]

  # Token is expected in the Authorization header
  identity_source = "method.request.header.Authorization"

  # Cache authorisation result for 5 minutes to reduce latency
  authorizer_result_ttl_in_seconds = 300
}

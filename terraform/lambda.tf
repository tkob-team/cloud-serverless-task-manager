locals {
  lambda_runtime              = "python3.12"
  lambda_handler              = "handler.lambda_handler"
  lambda_memory_size          = 128
  lambda_timeout              = 10
  lambda_reserved_concurrency = 2

  lambda_environment = {
    TABLE_NAME     = aws_dynamodb_table.tasks.name
    USER_ID_INDEX  = "userId-index"
    ALLOWED_ORIGIN = var.allowed_origin
  }
}

resource "aws_cloudwatch_log_group" "get_tasks" {
  name              = "/aws/lambda/${local.name_prefix}-get-tasks"
  retention_in_days = 7

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-get-tasks-log-group"
  })
}

resource "aws_cloudwatch_log_group" "create_task" {
  name              = "/aws/lambda/${local.name_prefix}-create-task"
  retention_in_days = 7

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-create-task-log-group"
  })
}

resource "aws_cloudwatch_log_group" "update_task" {
  name              = "/aws/lambda/${local.name_prefix}-update-task"
  retention_in_days = 7

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-update-task-log-group"
  })
}

resource "aws_cloudwatch_log_group" "delete_task" {
  name              = "/aws/lambda/${local.name_prefix}-delete-task"
  retention_in_days = 7

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-delete-task-log-group"
  })
}

resource "aws_lambda_function" "get_tasks" {
  function_name = "${local.name_prefix}-get-tasks"
  description   = "Get tasks for the authenticated user."
  role          = aws_iam_role.get_tasks_lambda.arn
  runtime       = local.lambda_runtime
  handler       = local.lambda_handler

  filename         = "${path.module}/../build/lambdas/get-tasks.zip"
  source_code_hash = filebase64sha256("${path.module}/../build/lambdas/get-tasks.zip")

  memory_size                    = local.lambda_memory_size
  timeout                        = local.lambda_timeout
  reserved_concurrent_executions = local.lambda_reserved_concurrency

  environment {
    variables = local.lambda_environment
  }

  vpc_config {
    subnet_ids = [
      aws_subnet.private_a.id,
      aws_subnet.private_b.id
    ]

    security_group_ids = [
      aws_security_group.lambda.id
    ]
  }

  depends_on = [
    aws_cloudwatch_log_group.get_tasks,
    aws_iam_role_policy_attachment.get_tasks_vpc_access,
    aws_iam_role_policy.get_tasks_dynamodb
  ]

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-get-tasks"
  })
}

resource "aws_lambda_function" "create_task" {
  function_name = "${local.name_prefix}-create-task"
  description   = "Create a new task for the authenticated user."
  role          = aws_iam_role.create_task_lambda.arn
  runtime       = local.lambda_runtime
  handler       = local.lambda_handler

  filename         = "${path.module}/../build/lambdas/create-task.zip"
  source_code_hash = filebase64sha256("${path.module}/../build/lambdas/create-task.zip")

  memory_size                    = local.lambda_memory_size
  timeout                        = local.lambda_timeout
  reserved_concurrent_executions = local.lambda_reserved_concurrency

  environment {
    variables = local.lambda_environment
  }

  vpc_config {
    subnet_ids = [
      aws_subnet.private_a.id,
      aws_subnet.private_b.id
    ]

    security_group_ids = [
      aws_security_group.lambda.id
    ]
  }

  depends_on = [
    aws_cloudwatch_log_group.create_task,
    aws_iam_role_policy_attachment.create_task_vpc_access,
    aws_iam_role_policy.create_task_dynamodb
  ]

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-create-task"
  })
}

resource "aws_lambda_function" "update_task" {
  function_name = "${local.name_prefix}-update-task"
  description   = "Update an existing task owned by the authenticated user."
  role          = aws_iam_role.update_task_lambda.arn
  runtime       = local.lambda_runtime
  handler       = local.lambda_handler

  filename         = "${path.module}/../build/lambdas/update-task.zip"
  source_code_hash = filebase64sha256("${path.module}/../build/lambdas/update-task.zip")

  memory_size                    = local.lambda_memory_size
  timeout                        = local.lambda_timeout
  reserved_concurrent_executions = local.lambda_reserved_concurrency

  environment {
    variables = local.lambda_environment
  }

  vpc_config {
    subnet_ids = [
      aws_subnet.private_a.id,
      aws_subnet.private_b.id
    ]

    security_group_ids = [
      aws_security_group.lambda.id
    ]
  }

  depends_on = [
    aws_cloudwatch_log_group.update_task,
    aws_iam_role_policy_attachment.update_task_vpc_access,
    aws_iam_role_policy.update_task_dynamodb
  ]

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-update-task"
  })
}

resource "aws_lambda_function" "delete_task" {
  function_name = "${local.name_prefix}-delete-task"
  description   = "Delete an existing task owned by the authenticated user."
  role          = aws_iam_role.delete_task_lambda.arn
  runtime       = local.lambda_runtime
  handler       = local.lambda_handler

  filename         = "${path.module}/../build/lambdas/delete-task.zip"
  source_code_hash = filebase64sha256("${path.module}/../build/lambdas/delete-task.zip")

  memory_size                    = local.lambda_memory_size
  timeout                        = local.lambda_timeout
  reserved_concurrent_executions = local.lambda_reserved_concurrency

  environment {
    variables = local.lambda_environment
  }

  vpc_config {
    subnet_ids = [
      aws_subnet.private_a.id,
      aws_subnet.private_b.id
    ]

    security_group_ids = [
      aws_security_group.lambda.id
    ]
  }

  depends_on = [
    aws_cloudwatch_log_group.delete_task,
    aws_iam_role_policy_attachment.delete_task_vpc_access,
    aws_iam_role_policy.delete_task_dynamodb
  ]

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-delete-task"
  })
}
data "aws_caller_identity" "current" {}

locals {
  lambda_permissions_boundary_arn = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/TaskManagerLambdaBoundary"

  lambda_base_policy_statements = [
    {
      Sid    = "WriteCloudWatchLogs"
      Effect = "Allow"
      Action = [
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ]
      Resource = [
        "arn:aws:logs:${var.aws_region}:${data.aws_caller_identity.current.account_id}:log-group:/aws/lambda/task-manager-dev-*:*"
      ]
    },
    {
      Sid    = "ManageVpcNetworkInterfaces"
      Effect = "Allow"
      Action = [
        "ec2:CreateNetworkInterface",
        "ec2:DescribeNetworkInterfaces",
        "ec2:DeleteNetworkInterface",
        "ec2:AssignPrivateIpAddresses",
        "ec2:UnassignPrivateIpAddresses"
      ]
      Resource = "*"
    }
  ]
}

data "aws_iam_policy_document" "lambda_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "get_tasks_lambda" {
  name                 = "TaskManager-Lambda-GetTasksRole"
  assume_role_policy   = data.aws_iam_policy_document.lambda_assume_role.json
  permissions_boundary = local.lambda_permissions_boundary_arn

  tags = merge(local.common_tags, {
    Name = "TaskManager-Lambda-GetTasksRole"
  })
}

resource "aws_iam_role" "create_task_lambda" {
  name                 = "TaskManager-Lambda-CreateTaskRole"
  assume_role_policy   = data.aws_iam_policy_document.lambda_assume_role.json
  permissions_boundary = local.lambda_permissions_boundary_arn

  tags = merge(local.common_tags, {
    Name = "TaskManager-Lambda-CreateTaskRole"
  })
}

resource "aws_iam_role" "update_task_lambda" {
  name                 = "TaskManager-Lambda-UpdateTaskRole"
  assume_role_policy   = data.aws_iam_policy_document.lambda_assume_role.json
  permissions_boundary = local.lambda_permissions_boundary_arn

  tags = merge(local.common_tags, {
    Name = "TaskManager-Lambda-UpdateTaskRole"
  })
}

resource "aws_iam_role" "delete_task_lambda" {
  name                 = "TaskManager-Lambda-DeleteTaskRole"
  assume_role_policy   = data.aws_iam_policy_document.lambda_assume_role.json
  permissions_boundary = local.lambda_permissions_boundary_arn

  tags = merge(local.common_tags, {
    Name = "TaskManager-Lambda-DeleteTaskRole"
  })
}

resource "aws_iam_role_policy" "get_tasks_dynamodb" {
  name = "TaskManager-Lambda-GetTasksPolicy"
  role = aws_iam_role.get_tasks_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat(
      local.lambda_base_policy_statements,
      [
        {
          Sid      = "QueryTasksByUserId"
          Effect   = "Allow"
          Action   = ["dynamodb:Query"]
          Resource = "${aws_dynamodb_table.tasks.arn}/index/userId-index"
        }
      ]
    )
  })
}

resource "aws_iam_role_policy" "create_task_dynamodb" {
  name = "TaskManager-Lambda-CreateTaskPolicy"
  role = aws_iam_role.create_task_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat(
      local.lambda_base_policy_statements,
      [
        {
          Sid      = "CreateTask"
          Effect   = "Allow"
          Action   = ["dynamodb:PutItem"]
          Resource = aws_dynamodb_table.tasks.arn
        }
      ]
    )
  })
}

resource "aws_iam_role_policy" "update_task_dynamodb" {
  name = "TaskManager-Lambda-UpdateTaskPolicy"
  role = aws_iam_role.update_task_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat(
      local.lambda_base_policy_statements,
      [
        {
          Sid    = "ReadAndUpdateTask"
          Effect = "Allow"
          Action = [
            "dynamodb:GetItem",
            "dynamodb:UpdateItem"
          ]
          Resource = aws_dynamodb_table.tasks.arn
        }
      ]
    )
  })
}

resource "aws_iam_role_policy" "delete_task_dynamodb" {
  name = "TaskManager-Lambda-DeleteTaskPolicy"
  role = aws_iam_role.delete_task_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat(
      local.lambda_base_policy_statements,
      [
        {
          Sid    = "ReadAndDeleteTask"
          Effect = "Allow"
          Action = [
            "dynamodb:GetItem",
            "dynamodb:DeleteItem"
          ]
          Resource = aws_dynamodb_table.tasks.arn
        }
      ]
    )
  })
}
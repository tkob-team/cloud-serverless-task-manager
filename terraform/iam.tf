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
  name               = "${local.name_prefix}-get-tasks-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-get-tasks-role"
  })
}

resource "aws_iam_role" "create_task_lambda" {
  name               = "${local.name_prefix}-create-task-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-create-task-role"
  })
}

resource "aws_iam_role" "update_task_lambda" {
  name               = "${local.name_prefix}-update-task-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-update-task-role"
  })
}

resource "aws_iam_role" "delete_task_lambda" {
  name               = "${local.name_prefix}-delete-task-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-delete-task-role"
  })
}

resource "aws_iam_role_policy_attachment" "get_tasks_vpc_access" {
  role       = aws_iam_role.get_tasks_lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

resource "aws_iam_role_policy_attachment" "create_task_vpc_access" {
  role       = aws_iam_role.create_task_lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

resource "aws_iam_role_policy_attachment" "update_task_vpc_access" {
  role       = aws_iam_role.update_task_lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

resource "aws_iam_role_policy_attachment" "delete_task_vpc_access" {
  role       = aws_iam_role.delete_task_lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

resource "aws_iam_role_policy" "get_tasks_dynamodb" {
  name = "${local.name_prefix}-get-tasks-dynamodb-policy"
  role = aws_iam_role.get_tasks_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "QueryTasksByUserId"
        Effect   = "Allow"
        Action   = ["dynamodb:Query"]
        Resource = "${aws_dynamodb_table.tasks.arn}/index/userId-index"
      }
    ]
  })
}

resource "aws_iam_role_policy" "create_task_dynamodb" {
  name = "${local.name_prefix}-create-task-dynamodb-policy"
  role = aws_iam_role.create_task_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "CreateTask"
        Effect   = "Allow"
        Action   = ["dynamodb:PutItem"]
        Resource = aws_dynamodb_table.tasks.arn
      }
    ]
  })
}

resource "aws_iam_role_policy" "update_task_dynamodb" {
  name = "${local.name_prefix}-update-task-dynamodb-policy"
  role = aws_iam_role.update_task_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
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
  })
}

resource "aws_iam_role_policy" "delete_task_dynamodb" {
  name = "${local.name_prefix}-delete-task-dynamodb-policy"
  role = aws_iam_role.delete_task_lambda.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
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
  })
}
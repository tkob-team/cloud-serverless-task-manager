resource "aws_sns_topic" "alerts" {
  name = "${local.name_prefix}-alerts"

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-alerts"
  })
}

resource "aws_sns_topic_subscription" "alerts_email" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

resource "aws_cloudwatch_metric_alarm" "lambda_error_alarm" {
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
  })
}

resource "aws_cloudwatch_metric_alarm" "api_5xx_alarm" {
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
  })
}

resource "aws_cloudwatch_dashboard" "main" {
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
  })
}

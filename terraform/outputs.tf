output "name_prefix" {
  description = "Resource name prefix used by this stack."
  value       = local.name_prefix
}

output "api_base_url" {
  description = "API Gateway invoke URL. Replace after api-gateway.tf is implemented."
  value       = "https://<api-id>.execute-api.${var.aws_region}.amazonaws.com/prod"
}

output "cloudfront_domain" {
  description = "CloudFront domain. Replace after s3-cloudfront.tf is implemented."
  value       = "<distribution-id>.cloudfront.net"
}

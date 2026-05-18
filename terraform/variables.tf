variable "aws_region" {
  description = "AWS region for all project resources."
  type        = string
  default     = "ap-southeast-1"
}

variable "aws_profile" {
  description = "AWS CLI profile used by Terraform."
  type        = string
  default     = "project2"
}

variable "project_name" {
  description = "Project prefix for resource names."
  type        = string
  default     = "task-manager"
}

variable "environment" {
  description = "Deployment environment name."
  type        = string
  default     = "dev"
}

variable "allowed_origin" {
  description = "Exact CloudFront origin allowed by CORS."
  type        = string
  default     = "https://<cloudfront-domain>.cloudfront.net"
}

variable "alert_email" {
  description = "Email address for budget and alarm notifications."
  type        = string
  default     = "student@example.com"
}

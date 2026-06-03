terraform {
  required_version = ">= 1.6.0"

  # Remote backend — shared state for all team members.
  # State is stored in S3 and locked via DynamoDB to prevent concurrent applies.
  # After cloning the repo, run: terraform init  (no extra flags needed)
  backend "s3" {
    bucket         = "task-manager-tfstate-260932760865"
    key            = "dev/terraform.tfstate"
    region         = "ap-southeast-1"
    use_lockfile   = true   # replaces deprecated dynamodb_table
    encrypt        = true
    profile        = "project2"
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}


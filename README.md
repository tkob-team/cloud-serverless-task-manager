# Cloud Serverless Task Manager

Serverless task manager scaffold for the Cloud Computing Project 2 submission.

## Architecture

- Static frontend served from private S3 through CloudFront OAC.
- API Gateway REST API protected by Cognito User Pool authorizer.
- Four Node.js 20 Lambda handlers for task CRUD operations.
- DynamoDB table with `taskId` primary key and `userId-index` GSI.
- Terraform manages AWS infrastructure in `ap-southeast-1`.

## Local Setup

```bash
nvm use
cp .env.example .env
```

Fill `.env` with values from Terraform outputs after deployment.

## Repository Layout

```text
frontend/    Static HTML, CSS, and browser JavaScript.
backend/     Lambda handlers and shared Node.js helpers.
terraform/   Infrastructure as Code scaffold.
scripts/     Packaging, seed, and smoke-test helpers.
docs/        Architecture notes and evidence placeholders.
```

## Validation Commands

```bash
terraform -chdir=terraform fmt -recursive
terraform -chdir=terraform validate
terraform -chdir=terraform plan -var-file=env/dev.tfvars
```

Do not run `terraform apply` without team agreement.

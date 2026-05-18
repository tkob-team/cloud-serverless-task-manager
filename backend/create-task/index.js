// TODO: Implement CreateTaskFunction
//
// Guide: notes/04-backend-api-4-lambda-crud-handlers.md
//
// Inputs (from API Gateway proxy event):
//   event.requestContext.authorizer.claims.sub  → userId (from Cognito JWT)
//   event.body (JSON string)                    → { title, description, priority, dueDate, status }
//
// Logic:
//   1. Extract userId from JWT claims
//   2. Parse and validate request body (use shared/validation.js)
//   3. Generate taskId with crypto.randomUUID()
//   4. PutItem into DynamoDB with createdAt timestamp
//   5. Return 201 with the created task object
//
// Required env vars (set by Terraform):
//   TABLE_NAME     → DynamoDB table name
//   ALLOWED_ORIGIN → CloudFront domain for CORS

const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { documentClient, getTableName } = require("./shared/dynamodb");
const { jsonResponse, parseJsonBody } = require("./shared/response");
const { validateTaskInput } = require("./shared/validation");

exports.handler = async (event) => {
  // TODO: implement
  throw new Error("CreateTaskFunction not implemented");
};

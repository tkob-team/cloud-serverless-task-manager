// TODO: Implement DeleteTaskFunction
//
// Guide: notes/04-backend-api-4-lambda-crud-handlers.md
//
// Inputs (from API Gateway proxy event):
//   event.pathParameters.id                     → taskId from URL path /tasks/{id}
//   event.requestContext.authorizer.claims.sub  → userId (from Cognito JWT)
//
// Logic:
//   1. Extract taskId from path parameters
//   2. Extract userId from JWT claims
//   3. GetItem by taskId — if not found, return 404
//   4. Check task.userId === requestUserId — if mismatch, return 403 (ownership check)
//   5. DeleteItem by taskId
//   6. Return 200 with { message: "Task deleted", taskId }
//
// Required env vars (set by Terraform):
//   TABLE_NAME     → DynamoDB table name
//   ALLOWED_ORIGIN → CloudFront domain for CORS

const { GetCommand, DeleteCommand } = require("@aws-sdk/lib-dynamodb");
const { documentClient, getTableName } = require("./shared/dynamodb");
const { jsonResponse } = require("./shared/response");

exports.handler = async (event) => {
  // TODO: implement
  throw new Error("DeleteTaskFunction not implemented");
};

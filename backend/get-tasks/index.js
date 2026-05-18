// TODO: Implement GetTasksFunction
//
// Guide: notes/04-backend-api-4-lambda-crud-handlers.md
//
// Inputs (from API Gateway proxy event):
//   event.requestContext.authorizer.claims.sub  → userId (from Cognito JWT)
//
// Logic:
//   1. Extract userId from JWT claims (NOT from request body)
//   2. Query DynamoDB using userId-index GSI (KeyConditionExpression: userId = :userId)
//   3. Return 200 with { tasks: [...] }
//
// Required env vars (set by Terraform):
//   TABLE_NAME     → DynamoDB table name
//   USER_ID_INDEX  → GSI name (default: "userId-index")
//   ALLOWED_ORIGIN → CloudFront domain for CORS

const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { documentClient, getTableName } = require("./shared/dynamodb");
const { jsonResponse } = require("./shared/response");

exports.handler = async (event) => {
  // TODO: implement
  throw new Error("GetTasksFunction not implemented");
};

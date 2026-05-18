const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const documentClient = DynamoDBDocumentClient.from(client);

function getTableName() {
  if (!process.env.TABLE_NAME) {
    throw new Error("TABLE_NAME environment variable is not set");
  }

  return process.env.TABLE_NAME;
}

module.exports = {
  documentClient,
  getTableName,
};

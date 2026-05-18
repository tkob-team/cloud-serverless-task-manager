const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const crypto = require("crypto");

const tableName = process.env.TABLE_NAME;

if (!tableName) {
  throw new Error("Set TABLE_NAME before running seed-dynamodb.js");
}

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const seedTasks = [
  { userId: "<alice-sub>", title: "Prepare architecture diagram", priority: "high", dueDate: "2026-05-25", status: "pending" },
  { userId: "<alice-sub>", title: "Write technical report", priority: "medium", dueDate: "2026-05-28", status: "pending" },
  { userId: "<alice-sub>", title: "Record demo video", priority: "low", dueDate: "2026-05-30", status: "done" },
  { userId: "<bob-sub>", title: "Deploy Lambda functions", priority: "high", dueDate: "2026-05-22", status: "done" },
  { userId: "<bob-sub>", title: "Setup CloudWatch dashboard", priority: "medium", dueDate: "2026-05-24", status: "pending" },
  { userId: "<bob-sub>", title: "Collect evidence screenshots", priority: "high", dueDate: "2026-05-26", status: "pending" },
];

async function main() {
  for (const task of seedTasks) {
    await client.send(
      new PutCommand({
        TableName: tableName,
        Item: {
          taskId: crypto.randomUUID(),
          description: "",
          createdAt: new Date().toISOString(),
          ...task,
        },
      }),
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

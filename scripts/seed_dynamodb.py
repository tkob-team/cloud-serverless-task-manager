#!/usr/bin/env python3

import os
import sys
from datetime import datetime, timezone

import boto3
from mypy_boto3_dynamodb.service_resource import Table


def require_env(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        print(f"Missing required environment variable: {name}", file=sys.stderr)
        sys.exit(1)
    return value


def make_task(
    task_id: str,
    user_id: str,
    title: str,
    description: str,
    priority: str,
    due_date: str,
    status: str = "pending",
) -> dict:
    now = datetime.now(timezone.utc).isoformat()

    return {
        "taskId": task_id,
        "userId": user_id,
        "title": title,
        "description": description,
        "priority": priority,
        "dueDate": due_date,
        "status": status,
        "createdAt": now,
        "updatedAt": now,
    }


def main() -> None:
    region = os.environ.get("AWS_REGION", "ap-southeast-1")
    table_name = os.environ.get("DYNAMODB_TABLE_NAME", "task-manager-dev-tasks")

    alice_sub = require_env("ALICE_SUB")
    bob_sub = require_env("BOB_SUB")

    dynamodb = boto3.resource("dynamodb", region_name=region)
    table = dynamodb.Table(table_name)

    tasks = [
        make_task(
            "seed-alice-demo-1",
            alice_sub,
            "Prepare cloud project demo",
            "Verify Cognito login, CRUD APIs, and CloudWatch evidence.",
            "high",
            "2026-06-05",
        ),
        make_task(
            "seed-alice-demo-2",
            alice_sub,
            "Capture backend evidence",
            "Collect CO-4, NE-5, MON-5, and MON-6 screenshots.",
            "medium",
            "2026-06-06",
        ),
        make_task(
            "seed-bob-demo-1",
            bob_sub,
            "Review frontend filters",
            "Check priority and due date filtering from CloudFront UI.",
            "medium",
            "2026-06-07",
        ),
        make_task(
            "seed-bob-demo-2",
            bob_sub,
            "Test delete task flow",
            "Create and delete a task to verify DELETE /tasks/{id}.",
            "low",
            "2026-06-08",
        ),
    ]

    with table.batch_writer() as batch:
        for task in tasks:
            batch.put_item(Item=task)

    print(f"Seeded {len(tasks)} tasks into {table_name}")
    for task in tasks:
        print(
            {
                "taskId": task["taskId"],
                "userId": task["userId"],
                "title": task["title"],
                "priority": task["priority"],
                "dueDate": task["dueDate"],
                "status": task["status"],
            }
        )


if __name__ == "__main__":
    main()
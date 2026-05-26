from typing import Any

from boto3.dynamodb.conditions import Key

from shared.auth import AuthError, get_user_id
from shared.dynamodb import get_tasks_table, get_user_id_index_name
from shared.response import error_response, json_response


def lambda_handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    try:
        user_id = get_user_id(event)
        table = get_tasks_table()
        index_name = get_user_id_index_name()

        response = table.query(
            IndexName=index_name,
            KeyConditionExpression=Key("userId").eq(user_id),
        )

        items = response.get("Items", [])

        print({
            "level": "INFO",
            "message": "Tasks fetched successfully",
            "userId": user_id,
            "count": len(items),
        })

        return json_response(
            200,
            {
                "tasks": items,
            },
        )

    except AuthError as exc:
        return error_response(401, "UNAUTHORIZED", str(exc))

    except Exception as exc:
        print({
            "level": "ERROR",
            "message": "Failed to fetch tasks",
            "error": str(exc),
        })
        return error_response(
            500,
            "INTERNAL_ERROR",
            "Failed to fetch tasks",
        )
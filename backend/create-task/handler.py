from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from shared.auth import AuthError, get_user_id
from shared.dynamodb import get_tasks_table
from shared.response import error_response, json_response
from shared.validation import InvalidJsonError, ValidationError, parse_json_body, validate_task_input


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def lambda_handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    try:
        user_id = get_user_id(event)

        body = parse_json_body(event)
        task_input = validate_task_input(body)

        now = _utc_now_iso()

        item = {
            "taskId": str(uuid4()),
            "userId": user_id,
            "createdAt": now,
            **task_input,
        }

        table = get_tasks_table()
        table.put_item(Item=item)

        print({
            "level": "INFO",
            "message": "Task created successfully",
            "taskId": item["taskId"],
            "userId": user_id,
        })

        return json_response(
            201,
            {
                "task": item,
            },
        )

    except AuthError as exc:
        return error_response(401, "UNAUTHORIZED", str(exc))

    except InvalidJsonError as exc:
        return error_response(400, "INVALID_JSON", str(exc))

    except ValidationError as exc:
        return error_response(400, "VALIDATION_ERROR", str(exc))

    except Exception as exc:
        print({
            "level": "ERROR",
            "message": "Failed to create task",
            "error": str(exc),
        })
        return error_response(
            500,
            "INTERNAL_ERROR",
            "Failed to create task",
        )
from typing import Any

from shared.auth import AuthError, get_user_id
from shared.dynamodb import get_tasks_table
from shared.response import error_response, json_response
from shared.validation import ValidationError


def _get_task_id(event: dict[str, Any]) -> str:
    path_parameters = event.get("pathParameters") or {}
    task_id = path_parameters.get("id")

    if not isinstance(task_id, str) or not task_id.strip():
        raise ValidationError("task id path parameter is required")

    return task_id.strip()


def lambda_handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    try:
        task_id = _get_task_id(event)
        user_id = get_user_id(event)

        table = get_tasks_table()

        existing_response = table.get_item(
            Key={
                "taskId": task_id,
            }
        )
        existing_item = existing_response.get("Item")

        if not existing_item:
            return error_response(
                404,
                "NOT_FOUND",
                "Task not found",
            )

        if existing_item.get("userId") != user_id:
            return error_response(
                403,
                "OWNERSHIP_ERROR",
                "You do not have permission to delete this task",
            )

        table.delete_item(
            Key={
                "taskId": task_id,
            }
        )

        print({
            "level": "INFO",
            "message": "Task deleted successfully",
            "taskId": task_id,
            "userId": user_id,
        })

        return json_response(
            200,
            {
                "deletedTaskId": task_id,
            },
        )

    except AuthError as exc:
        return error_response(401, "UNAUTHORIZED", str(exc))

    except ValidationError as exc:
        return error_response(400, "VALIDATION_ERROR", str(exc))

    except Exception as exc:
        print({
            "level": "ERROR",
            "message": "Failed to delete task",
            "error": str(exc),
        })
        return error_response(
            500,
            "INTERNAL_ERROR",
            "Failed to delete task",
        )
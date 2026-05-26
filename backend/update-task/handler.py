from datetime import datetime, timezone
from typing import Any

from shared.auth import AuthError, get_user_id
from shared.dynamodb import get_tasks_table
from shared.response import error_response, json_response
from shared.validation import InvalidJsonError, ValidationError, parse_json_body, validate_task_input


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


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
                "You do not have permission to update this task",
            )

        body = parse_json_body(event)
        task_input = validate_task_input(body)
        updated_at = _utc_now_iso()

        update_expression = (
            "SET title = :title, "
            "description = :description, "
            "priority = :priority, "
            "dueDate = :dueDate, "
            "#status = :status, "
            "updatedAt = :updatedAt"
        )

        expression_attribute_names = {
            "#status": "status",
        }

        expression_attribute_values = {
            ":title": task_input["title"],
            ":description": task_input.get("description", ""),
            ":priority": task_input["priority"],
            ":dueDate": task_input["dueDate"],
            ":status": task_input["status"],
            ":updatedAt": updated_at,
        }

        update_response = table.update_item(
            Key={
                "taskId": task_id,
            },
            UpdateExpression=update_expression,
            ExpressionAttributeNames=expression_attribute_names,
            ExpressionAttributeValues=expression_attribute_values,
            ReturnValues="ALL_NEW",
        )

        updated_item = update_response["Attributes"]

        print({
            "level": "INFO",
            "message": "Task updated successfully",
            "taskId": task_id,
            "userId": user_id,
        })

        return json_response(
            200,
            {
                "task": updated_item,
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
            "message": "Failed to update task",
            "error": str(exc),
        })
        return error_response(
            500,
            "INTERNAL_ERROR",
            "Failed to update task",
        )
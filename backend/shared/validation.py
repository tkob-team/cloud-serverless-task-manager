import json
import re
from typing import Any


class InvalidJsonError(Exception):
    pass


class ValidationError(Exception):
    pass


VALID_PRIORITIES = {"high", "medium", "low"}
VALID_STATUSES = {"pending", "done"}
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def parse_json_body(event: dict[str, Any]) -> dict[str, Any]:
    raw_body = event.get("body")

    if raw_body is None or raw_body == "":
        raise InvalidJsonError("Request body is required")

    try:
        body = json.loads(raw_body)
    except json.JSONDecodeError as exc:
        raise InvalidJsonError("Request body must be valid JSON") from exc

    if not isinstance(body, dict):
        raise ValidationError("Request body must be a JSON object")

    return body


def _validate_string(
    body: dict[str, Any],
    field: str,
    *,
    required: bool,
    max_length: int,
) -> str | None:
    value = body.get(field)

    if value is None:
        if required:
            raise ValidationError(f"{field} is required")
        return None

    if not isinstance(value, str):
        raise ValidationError(f"{field} must be a string")

    value = value.strip()

    if required and not value:
        raise ValidationError(f"{field} must not be empty")

    if len(value) > max_length:
        raise ValidationError(f"{field} must be at most {max_length} characters")

    return value


def validate_task_input(body: dict[str, Any]) -> dict[str, Any]:
    title = _validate_string(
        body,
        "title",
        required=True,
        max_length=200,
    )

    description = _validate_string(
        body,
        "description",
        required=False,
        max_length=1000,
    )

    priority = body.get("priority")
    if priority not in VALID_PRIORITIES:
        raise ValidationError("priority must be one of: high, medium, low")

    due_date = body.get("dueDate")
    if not isinstance(due_date, str) or not DATE_PATTERN.match(due_date):
        raise ValidationError("dueDate must use YYYY-MM-DD format")

    status = body.get("status")
    if status not in VALID_STATUSES:
        raise ValidationError("status must be one of: pending, done")

    task = {
        "title": title,
        "priority": priority,
        "dueDate": due_date,
        "status": status,
    }

    if description:
        task["description"] = description

    return task
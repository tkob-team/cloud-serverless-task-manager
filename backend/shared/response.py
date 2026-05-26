import json
import os
from typing import Any


DEFAULT_ALLOWED_ORIGIN = "https://placeholder.cloudfront.net"


def get_cors_headers() -> dict[str, str]:
    allowed_origin = os.environ.get("ALLOWED_ORIGIN", DEFAULT_ALLOWED_ORIGIN)

    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": allowed_origin,
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    }


def json_response(status_code: int, body: Any) -> dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": get_cors_headers(),
        "body": json.dumps(body, ensure_ascii=False, default=str),
    }


def error_response(status_code: int, code: str, message: str) -> dict[str, Any]:
    print({
        "level": "ERROR",
        "code": code,
        "message": message,
    })

    return json_response(
        status_code,
        {
            "error": {
                "code": code,
                "message": message,
            }
        },
    )
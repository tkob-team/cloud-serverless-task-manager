from typing import Any


class AuthError(Exception):
    pass


def get_user_id(event: dict[str, Any]) -> str:
    """
    Extract the authenticated Cognito user id from API Gateway event.

    Expected REST API + Cognito Authorizer shape:
      event["requestContext"]["authorizer"]["claims"]["sub"]

    We intentionally do not read userId from request body.
    """
    try:
        claims = event["requestContext"]["authorizer"]["claims"]
        user_id = claims["sub"]
    except KeyError as exc:
        raise AuthError("Missing Cognito user claim: sub") from exc

    if not isinstance(user_id, str) or not user_id.strip():
        raise AuthError("Invalid Cognito user claim: sub")

    return user_id
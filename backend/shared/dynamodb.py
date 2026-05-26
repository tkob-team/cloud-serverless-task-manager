import os
from functools import lru_cache
from typing import Any

import boto3


DEFAULT_TABLE_NAME = "task-manager-dev-tasks"
DEFAULT_USER_ID_INDEX = "userId-index"


def get_table_name() -> str:
    return os.environ.get("TABLE_NAME", DEFAULT_TABLE_NAME)


def get_user_id_index_name() -> str:
    return os.environ.get("USER_ID_INDEX", DEFAULT_USER_ID_INDEX)


@lru_cache(maxsize=1)
def get_dynamodb_resource() -> Any:
    return boto3.resource("dynamodb")


@lru_cache(maxsize=1)
def get_tasks_table() -> Any:
    table_name = get_table_name()
    return get_dynamodb_resource().Table(table_name)
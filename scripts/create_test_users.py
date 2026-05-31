#!/usr/bin/env python3
"""
A06 — Create 2 Cognito test users (alice + bob) after terraform apply.

Usage:
    python scripts/create_test_users.py

Prerequisites:
    - terraform apply round 1 must have completed (Cognito User Pool exists)
    - AWS CLI profile "project2" must be configured
    - Run from cloud-serverless-task-manager/ root

What this script does:
    1. Reads USER_POOL_ID from terraform output (or .env)
    2. Creates alice@example.com and bob@example.com
    3. Sets permanent passwords (bypasses force-change-password)
    4. Prints each user's Cognito sub UUID (send to B for seed data)
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path


AWS_PROFILE = "project2"
ALICE_EMAIL = "alice@example.com"
ALICE_PASSWORD = "Alice@2026!"
BOB_EMAIL = "bob@example.com"
BOB_PASSWORD = "Bob@2026!"


def run(cmd: list[str]) -> dict:
    """Run an AWS CLI command and return parsed JSON output."""
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"ERROR: {result.stderr.strip()}", file=sys.stderr)
        sys.exit(1)
    return json.loads(result.stdout) if result.stdout.strip() else {}


def get_user_pool_id() -> str:
    """Get User Pool ID from terraform output."""
    tf_dir = Path(__file__).resolve().parents[1] / "terraform"
    result = subprocess.run(
        ["terraform", f"-chdir={tf_dir}", "output", "-json", "cognito_user_pool_id"],
        capture_output=True,
        text=True,
    )
    if result.returncode == 0 and result.stdout.strip():
        pool_id = json.loads(result.stdout.strip())
        if pool_id and not pool_id.startswith("<"):
            return pool_id

    # Fallback: read from .env
    env_file = Path(__file__).resolve().parents[1] / ".env"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            if line.startswith("COGNITO_USER_POOL_ID="):
                value = line.split("=", 1)[1].strip().strip('"')
                if value and not value.startswith("<"):
                    return value

    print("ERROR: Could not determine Cognito User Pool ID.", file=sys.stderr)
    print("  Run 'terraform output cognito_user_pool_id' after terraform apply,", file=sys.stderr)
    print("  or set COGNITO_USER_POOL_ID in .env", file=sys.stderr)
    sys.exit(1)


def get_user_sub(pool_id: str, username: str) -> str:
    """Return the 'sub' UUID of an existing Cognito user."""
    data = run([
        "aws", "cognito-idp", "admin-get-user",
        "--user-pool-id", pool_id,
        "--username", username,
        "--profile", AWS_PROFILE,
    ])
    for attr in data.get("UserAttributes", []):
        if attr["Name"] == "sub":
            return attr["Value"]
    return "<sub-not-found>"


def create_user(pool_id: str, email: str, password: str) -> None:
    """Create a Cognito user and set a permanent password."""
    print(f"\n→ Creating user: {email}")

    # Step 1: admin-create-user (FORCE_CHANGE_PASSWORD status)
    run([
        "aws", "cognito-idp", "admin-create-user",
        "--user-pool-id", pool_id,
        "--username", email,
        "--user-attributes", f"Name=email,Value={email}", "Name=email_verified,Value=true",
        "--temporary-password", "Temp1234!",
        "--message-action", "SUPPRESS",  # don't send welcome email
        "--profile", AWS_PROFILE,
    ])
    print(f"  ✓ User created")

    # Step 2: set permanent password (skip force-change-password flow)
    run([
        "aws", "cognito-idp", "admin-set-user-password",
        "--user-pool-id", pool_id,
        "--username", email,
        "--password", password,
        "--permanent",
        "--profile", AWS_PROFILE,
    ])
    print(f"  ✓ Permanent password set")

    sub = get_user_sub(pool_id, email)
    print(f"  ✓ sub (userId): {sub}")
    return sub


def main() -> None:
    print("A06 — Cognito test user setup")
    print("=" * 40)

    pool_id = get_user_pool_id()
    print(f"User Pool ID: {pool_id}")

    alice_sub = create_user(pool_id, ALICE_EMAIL, ALICE_PASSWORD)
    bob_sub = create_user(pool_id, BOB_EMAIL, BOB_PASSWORD)

    print("\n" + "=" * 40)
    print("✅ Done! Send these sub UUIDs to B for DynamoDB seed data:")
    print(f"  alice sub: {alice_sub}")
    print(f"  bob   sub: {bob_sub}")
    print("\nCredentials (share via secure channel only):")
    print(f"  alice: {ALICE_EMAIL} / {ALICE_PASSWORD}")
    print(f"  bob:   {BOB_EMAIL} / {BOB_PASSWORD}")


if __name__ == "__main__":
    main()

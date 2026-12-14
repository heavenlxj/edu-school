#!/usr/bin/env python3
"""Upload the Future Campus static assets to Cloudflare R2.

Reuses the conut.ai R2 configuration (bucket `conut`, public domain
`https://storage.conut.ai`). Secrets are read from the environment or a
local env file and are never printed.
"""

import argparse
import mimetypes
import os
from pathlib import Path

import boto3

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_ENV_FILE = ROOT.parent / "kinkora" / ".env.kinkora"
ASSET_DIRS = ("images", "models", "audio")
CONTENT_TYPES = {
    ".glb": "model/gltf-binary",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".mp3": "audio/mpeg",
    ".png": "image/png",
}


def load_env(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.exists():
        return values
    for raw_line in path.read_text().splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--prefix",
        default="public_assets/future_campus",
        help="R2 key prefix under the configured bucket",
    )
    parser.add_argument(
        "--env-file",
        default=str(DEFAULT_ENV_FILE),
        help="Path to the env file containing R2_* variables",
    )
    args = parser.parse_args()

    env = load_env(Path(args.env_file))
    for key in ("R2_ENDPOINT_URL", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME"):
        if not env.get(key) and os.environ.get(key):
            env[key] = os.environ[key]

    missing = [
        key
        for key in ("R2_ENDPOINT_URL", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME")
        if not env.get(key)
    ]
    if missing:
        raise SystemExit(f"Missing R2 configuration: {', '.join(missing)}")

    public_url = (env.get("R2_PUBLIC_URL") or "").rstrip("/")
    if not public_url:
        raise SystemExit("R2_PUBLIC_URL is required for public asset URLs")

    client = boto3.client(
        "s3",
        endpoint_url=env["R2_ENDPOINT_URL"],
        aws_access_key_id=env["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=env["R2_SECRET_ACCESS_KEY"],
        region_name="auto",
    )

    prefix = args.prefix.strip("/")
    files: list[Path] = []
    for directory in ASSET_DIRS:
        base = ROOT / "public" / directory
        if base.exists():
            files.extend(sorted(path for path in base.rglob("*") if path.is_file()))

    if not files:
        raise SystemExit("No files found under public/images, public/models, public/audio")

    for file in files:
        relative = file.relative_to(ROOT / "public").as_posix()
        key = f"{prefix}/{relative}"
        content_type = CONTENT_TYPES.get(file.suffix.lower()) or mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        size = file.stat().st_size
        client.put_object(
            Bucket=env["R2_BUCKET_NAME"],
            Key=key,
            Body=file.read_bytes(),
            ContentType=content_type,
            CacheControl="public, max-age=604800",
        )
        print(f"uploaded {relative} ({size / 1024:.0f} KB) -> {public_url}/{key}")


if __name__ == "__main__":
    main()

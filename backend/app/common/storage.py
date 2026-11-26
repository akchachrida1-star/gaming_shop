# app/common/storage.py
"""Local file storage for uploaded product images.

Files live in  backend/uploads/products/  and are served by the static mount in main.py
at  /uploads/...  . The database only stores that URL path.

For production, replace these functions with an object-storage client (S3, R2...):
the rest of the app only calls `save_product_image` and `delete_stored_file`.
"""
import uuid
from pathlib import Path

from fastapi import UploadFile

from app.core.exceptions import BadRequestError

UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"
PRODUCT_DIR = UPLOAD_ROOT / "products"
PUBLIC_PREFIX = "/uploads/products/"

MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def detect_image_extension(head: bytes) -> str | None:
    """Look at the file's first bytes, not at its name or declared type (both can lie)."""
    if head.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return ".webp"
    return None


def save_product_image(upload: UploadFile) -> str:
    """Validate and store an uploaded image. Returns its public URL path."""
    data = upload.file.read(MAX_IMAGE_BYTES + 1)
    if not data:
        raise BadRequestError("The file is empty")
    if len(data) > MAX_IMAGE_BYTES:
        raise BadRequestError(f"Image too large (max {MAX_IMAGE_BYTES // (1024 * 1024)} MB)")
    extension = detect_image_extension(data[:12])
    if extension is None:
        raise BadRequestError("Only JPEG, PNG and WebP images are accepted")

    PRODUCT_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex}{extension}"  # random name: no clashes, no user-controlled path
    (PRODUCT_DIR / name).write_bytes(data)
    return f"{PUBLIC_PREFIX}{name}"


def delete_stored_file(url: str | None) -> None:
    """Remove a file we stored. Anything else (external URLs, odd paths) is left alone."""
    if not url or not url.startswith(PUBLIC_PREFIX):
        return
    path = (PRODUCT_DIR / url.removeprefix(PUBLIC_PREFIX)).resolve()
    if path.parent == PRODUCT_DIR.resolve():  # never leave the uploads folder
        path.unlink(missing_ok=True)

"""Local upload storage. Keys use the upload category and the stored filename."""

import logging
from pathlib import Path
import shutil
import uuid

from flask import send_from_directory
from werkzeug.security import safe_join

from app.core.config import UPLOADS_PATH
from app.core.http import RequestError

logger = logging.getLogger(__name__)


def save_photo(uploaded_file, category, prefix):
    return _save(
        uploaded_file, category, prefix, {".jpg", ".jpeg", ".png", ".webp"},
        "Επιτρέπονται μόνο JPG, JPEG, PNG και WEBP.",
    )


def save_pdf(uploaded_file, prefix):
    return _save(uploaded_file, "documents", prefix, {".pdf"}, "Επιτρέπονται μόνο αρχεία PDF.")


def _save(uploaded_file, category, prefix, extensions, error_message):
    if uploaded_file is None or not uploaded_file.filename:
        return None
    extension = Path(uploaded_file.filename).suffix.lower()
    if extension not in extensions:
        raise RequestError(400, error_message)
    filename = f"{prefix}_{uuid.uuid4().hex}{extension}"
    path = UPLOADS_PATH / category / filename
    try:
        with path.open("wb") as buffer:
            shutil.copyfileobj(uploaded_file.stream, buffer)
    except OSError:
        delete_upload(category, filename)
        raise
    return filename


def delete_upload(category, filename):
    if not filename:
        return
    path = safe_join(str(UPLOADS_PATH / category), filename)
    if path is None:
        return
    try:
        Path(path).unlink(missing_ok=True)
    except OSError:
        logger.warning("Could not remove an uploaded file", exc_info=True)


def serve_upload(key):
    return send_from_directory(UPLOADS_PATH, key, as_attachment=key.startswith("documents/"))

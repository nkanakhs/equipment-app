"""Resolve the local identity and apply the application roles at the API boundary."""

import logging
import re
from urllib.parse import urlencode, urlsplit

from flask import g, request

from app.core.http import json_response, page_data, redirect_to
from app.services.sessions import audit_action, get_user_from_request
from app.services.settings import get_settings

logger = logging.getLogger(__name__)
WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def local_return_path(value):
    try:
        if not value.startswith("/") or value.startswith("//") or "\\" in value:
            return "/"
        if any(ord(character) < 32 for character in value):
            return "/"
        parsed = urlsplit(value)
        if not parsed.scheme and not parsed.netloc:
            return value
    except ValueError:
        pass
    return "/"


def user_can_access(user, path, method):
    if user["role"] == "ADMIN":
        return True
    if method in {"GET", "HEAD"}:
        blocked = ("/settings", "/checkout-return", "/exports/", "/equipment/new")
        return not path.startswith(blocked) and not re.match(r"^/equipment/\d+/(edit|delete)", path)
    if method == "POST":
        return (
            path.startswith(("/picking-lists/", "/api/picking-lists/"))
            or path in {"/account/password", "/logout"}
        )
    return False


def authenticate_request():
    path = request.path
    if request.method in WRITE_METHODS:
        origin = request.headers.get("Origin")
        if origin and origin != request.host_url.rstrip("/"):
            return json_response({"detail": "Μη επιτρεπτή προέλευση αιτήματος."}, 403)
        if request.headers.get("Sec-Fetch-Site") == "cross-site":
            return json_response({"detail": "Μη επιτρεπτή προέλευση αιτήματος."}, 403)
    if path == "/healthz":
        return None

    user = get_user_from_request(request)
    g.current_user = user
    if path == "/login":
        return None
    if user is None:
        if path.startswith("/api/"):
            return json_response({"detail": "Απαιτείται σύνδεση."}, 401)
        target = request.full_path if request.query_string else path
        return redirect_to("/login?" + urlencode({"next": target}))
    if not user_can_access(user, path, request.method):
        if request.method == "GET" and request.headers.get("X-ELM-Navigation") == "json":
            return page_data("403", {"settings": get_settings()}, 403)
        return json_response({"detail": "Δεν έχετε δικαίωμα πρόσβασης σε αυτή τη λειτουργία."}, 403)
    return None


def audit_response(response):
    path = request.path
    user = g.get("current_user")
    if (
        user is not None
        and request.method in WRITE_METHODS
        and response.status_code < 400
        and path not in {"/login", "/logout", "/account/password"}
    ):
        try:
            audit_action(user, request.method, path)
        except Exception:
            logger.exception("Could not record audit action")
    response.headers["Cache-Control"] = "no-store"
    return response

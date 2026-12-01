"""Bind Flask request data to the typed parameters declared by route handlers."""

import inspect
from collections.abc import Mapping
from dataclasses import dataclass
from decimal import Decimal
from functools import wraps
from http import HTTPStatus
from typing import get_origin

from flask import Response, g, jsonify, redirect, request, send_file


@dataclass(frozen=True)
class Input:
    default: object
    upload: bool = False


def form(default=...):
    return Input(default)


def upload(default=...):
    return Input(default, upload=True)


class RequestError(Exception):
    def __init__(self, status_code, detail=None):
        detail = detail or HTTPStatus(status_code).phrase
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail


def bind(handler):
    parameters = inspect.signature(handler).parameters

    @wraps(handler)
    def view(**path_values):
        values = {}
        for name, parameter in parameters.items():
            if name == "request":
                values[name] = request
                continue
            if name in path_values:
                values[name] = path_values[name]
                continue

            default = parameter.default
            field = default if isinstance(default, Input) else None
            source = request.args
            if field:
                source = request.files if field.upload else request.form
                default = field.default
            repeated = get_origin(parameter.annotation) is list
            if name not in source:
                if default is ... or default is inspect.Parameter.empty:
                    raise RequestError(422, f"Λείπει το πεδίο {name}.")
                values[name] = default
                continue

            result = source.getlist(name) if repeated else source[name]
            if field and field.upload and not result.filename and default is ...:
                raise RequestError(422, f"Λείπει το πεδίο {name}.")
            integer = parameter.annotation in (int, int | None, list[int])
            try:
                if integer:
                    result = [int(item) for item in result] if repeated else int(result)
            except ValueError as error:
                raise RequestError(422, f"Μη έγκυρη τιμή για το πεδίο {name}.") from error
            values[name] = result
        return handler(**values)

    return view


def redirect_to(url, status_code=303):
    return redirect(url, code=status_code)


def json_response(content, status_code=200):
    return jsonify(content), status_code


def download_file(path, media_type, filename):
    return send_file(path, mimetype=media_type, as_attachment=True, download_name=filename)


def download_response(content, media_type, headers):
    return Response(content, content_type=media_type, headers=headers)


def public_identity(user):
    if user is None:
        return None
    return {field: user[field] for field in ("id", "username", "full_name", "role")}


def json_value(value):
    if isinstance(value, Mapping):
        return {key: json_value(item) for key, item in value.items()}
    if isinstance(value, (tuple, list)):
        return [json_value(item) for item in value]
    if isinstance(value, Decimal):
        return float(value)
    return value


def page_data(view, context, status_code=200):
    identity = public_identity(g.get("current_user"))
    if "current_user" in context:
        context = {**context, "current_user": identity}
    return json_response({"view": view, "data": json_value(context), "user": identity}, status_code)

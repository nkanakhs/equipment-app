"""Flask composition. Angular is built and served by the Nginx container."""

import logging

from flask import Flask, g, jsonify, request
from sqlalchemy import text
from werkzeug.exceptions import HTTPException
from werkzeug.middleware.proxy_fix import ProxyFix

from app.core.authorization import audit_response, authenticate_request
from app.core.config import ensure_storage, settings
from app.core.http import RequestError, json_response
from app.db.migrations import expected_revision
from app.db.session import connections, engine
from app.routers import (
    auth, categories, dashboard, equipment, history, locations, missions,
    picking_lists, settings as settings_routes, teams,
)
from app.services.files import serve_upload


def create_app():
    app = Flask(__name__, static_folder=None)
    app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1)
    app.config["MAX_CONTENT_LENGTH"] = settings.max_upload_bytes
    logging.basicConfig(level=settings.log_level.upper())
    ensure_storage()

    for module in (
        auth, categories, dashboard, equipment, history, locations,
        missions, picking_lists, settings_routes, teams,
    ):
        app.register_blueprint(module.router)

    @app.before_request
    def open_request():
        g.connection_scope = connections.set([])
        return authenticate_request()

    @app.teardown_request
    def close_request(_error):
        scope = g.pop("connection_scope", None)
        if scope is not None:
            try:
                for connection in reversed(connections.get()):
                    connection.close()
            finally:
                connections.reset(scope)

    @app.after_request
    def finish_request(response):
        response = audit_response(response)
        response.headers["X-Content-Type-Options"] = "nosniff"
        if response.status_code == 303 and request.headers.get("X-ELM-Navigation") == "json":
            location = response.headers.pop("Location")
            response.set_data(app.json.dumps({"redirect": location}))
            response.mimetype = "application/json"
            response.status_code = 200
        return response

    @app.errorhandler(RequestError)
    def request_error(error):
        return json_response({"detail": error.detail}, error.status_code)

    @app.errorhandler(HTTPException)
    def http_error(error):
        return json_response({"detail": error.description}, error.code)

    @app.get("/uploads/<path:key>")
    def uploaded_file(key):
        return serve_upload(key)

    @app.get("/healthz")
    def healthz():
        with engine.connect() as connection:
            revision = connection.execute(text("SELECT version_num FROM alembic_version")).scalar_one()
        if revision != expected_revision():
            return jsonify(status="schema_outdated"), 503
        return jsonify(status="ok")

    return app


app = create_app()

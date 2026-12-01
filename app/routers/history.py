from flask import Blueprint
from app.routers import add_route
from app.services import history as handlers

router = Blueprint('history', __name__)

add_route(router, "/history/export-selected", handlers.export_selected_history, methods=["POST"])
add_route(router, "/history", handlers.history_redirect, methods=["GET"])
add_route(
    router, "/history/missions", handlers.mission_history_page, methods=["GET"]
)
add_route(
    router, "/history/individual",
    handlers.individual_history_page,
    methods=["GET"],
)

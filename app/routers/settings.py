from flask import Blueprint
from app.routers import add_route
from app.services import settings as handlers

router = Blueprint('settings', __name__)

add_route(router, "/settings/headquarters/edit", handlers.edit_headquarters, methods=["POST"])
add_route(
    router, "/settings", handlers.settings_page, methods=["GET"]
)
add_route(router, "/settings", handlers.update_settings, methods=["POST"])
add_route(router, "/settings/backup", handlers.download_backup, methods=["GET"])
add_route(
    router, "/exports/equipment-filtered", handlers.export_equipment_filtered, methods=["GET"]
)

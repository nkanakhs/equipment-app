from flask import Blueprint
from app.routers import add_route
from app.services import equipment as handlers

router = Blueprint('equipment', __name__)

add_route(
    router, "/equipment", handlers.equipment_list, methods=["GET"]
)
add_route(
    router, "/api/equipment/{equipment_id}", handlers.equipment_panel_data, methods=["GET"]
)
add_route(
    router, "/equipment/{equipment_id}/documents", handlers.upload_equipment_document, methods=["POST"]
)
add_route(
    router, "/equipment/{equipment_id}/documents/{document_id}/delete",
    handlers.delete_equipment_document,
    methods=["POST"],
)
add_route(
    router, "/equipment/new", handlers.new_equipment_page, methods=["GET"]
)
add_route(router, "/equipment/new", handlers.create_equipment, methods=["POST"])
add_route(
    router, "/equipment/{equipment_id}/checkout", handlers.checkout_equipment, methods=["POST"]
)
add_route(
    router, "/equipment/{equipment_id}/delete", handlers.delete_equipment, methods=["POST"]
)
add_route(
    router, "/equipment/{equipment_id}/alternatives/add",
    handlers.add_equipment_alternative,
    methods=["POST"],
)
add_route(
    router, "/equipment/{equipment_id}/alternatives/{relation_id}/delete",
    handlers.delete_equipment_alternative,
    methods=["POST"],
)
add_route(
    router, "/equipment/{equipment_id}",
    handlers.equipment_detail,
    methods=["GET"],
)
add_route(
    router, "/equipment/{equipment_id}/edit",
    handlers.equipment_edit_page,
    methods=["GET"],
)
add_route(router, "/equipment/{equipment_id}/edit", handlers.update_equipment, methods=["POST"])

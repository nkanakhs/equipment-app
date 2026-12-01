from flask import Blueprint
from app.routers import add_route
from app.services import picking_lists as handlers

router = Blueprint('picking_lists', __name__)

add_route(
    router, "/picking-lists", handlers.picking_lists_page, methods=["GET"]
)
add_route(router, "/picking-lists/new", handlers.create_picking_list, methods=["POST"])
add_route(
    router, "/picking-lists/{list_id}/update", handlers.update_picking_list, methods=["POST"]
)
add_route(
    router, "/api/picking-lists/{list_id}/items/{equipment_id}",
    handlers.api_add_picking_item,
    methods=["POST"],
)
add_route(
    router, "/picking-lists/{list_id}/items/{item_id}/delete",
    handlers.delete_picking_item,
    methods=["POST"],
)
add_route(
    router, "/picking-lists/{list_id}/replace/{item_id}/{alternative_id}",
    handlers.replace_picking_item,
    methods=["POST"],
)
add_route(
    router, "/picking-lists/{list_id}/checkout", handlers.checkout_picking_list, methods=["POST"]
)

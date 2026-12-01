from flask import Blueprint
from app.routers import add_route
from app.services import locations as handlers

router = Blueprint('locations', __name__)

add_route(
    router, "/locations", handlers.locations_page, methods=["GET"]
)
add_route(router, "/locations/new", handlers.create_location, methods=["POST"])
add_route(router, "/locations/{location_id}/edit", handlers.edit_location, methods=["POST"])
add_route(router, "/locations/{location_id}/delete", handlers.delete_location, methods=["POST"])

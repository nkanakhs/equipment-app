from flask import Blueprint
from app.routers import add_route
from app.services import teams as handlers

router = Blueprint('teams', __name__)

add_route(router, "/teams", handlers.teams_page, methods=["GET"])
add_route(router, "/teams/new", handlers.create_team, methods=["POST"])
add_route(router, "/teams/{team_id}/edit", handlers.edit_team, methods=["POST"])
add_route(router, "/teams/{team_id}/delete", handlers.delete_team, methods=["POST"])
add_route(router, "/teams/vehicles/new", handlers.create_mission_vehicle, methods=["POST"])
add_route(
    router, "/teams/vehicles/{vehicle_id}/delete", handlers.delete_mission_vehicle, methods=["POST"]
)
add_route(
    router, "/teams/destinations/new", handlers.create_mission_destination, methods=["POST"]
)
add_route(
    router, "/teams/destinations/{destination_id}/edit", handlers.edit_mission_destination, methods=["POST"]
)
add_route(
    router, "/teams/destinations/{destination_id}/delete",
    handlers.delete_mission_destination,
    methods=["POST"],
)

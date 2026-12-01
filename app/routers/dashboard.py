from flask import Blueprint
from app.routers import add_route
from app.services import dashboard as handlers

router = Blueprint('dashboard', __name__)

add_route(router, "/", handlers.home, methods=["GET"])

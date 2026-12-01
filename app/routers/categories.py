from flask import Blueprint
from app.routers import add_route
from app.services import categories as handlers

router = Blueprint('categories', __name__)

add_route(
    router, "/categories", handlers.categories_page, methods=["GET"]
)
add_route(router, "/categories/new", handlers.create_category, methods=["POST"])
add_route(router, "/categories/{category_id}/edit", handlers.edit_category, methods=["POST"])
add_route(router, "/categories/{category_id}/delete", handlers.delete_category, methods=["POST"])

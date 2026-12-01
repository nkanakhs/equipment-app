from flask import Blueprint
from app.routers import add_route
from app.services import auth as handlers

router = Blueprint('auth', __name__)

add_route(router, "/login", handlers.login_page, methods=["GET"])
add_route(router, "/login", handlers.login, methods=["POST"])
add_route(router, "/logout", handlers.logout, methods=["POST"])
add_route(
    router, "/account", handlers.account_page, methods=["GET"]
)
add_route(router, "/account/password", handlers.account_change_password, methods=["POST"])
add_route(router, "/settings/users/new", handlers.admin_create_user, methods=["POST"])
add_route(
    router, "/settings/users/{user_id}/update", handlers.admin_update_user, methods=["POST"]
)
add_route(
    router, "/settings/users/{user_id}/reset-password", handlers.admin_reset_user_password, methods=["POST"]
)

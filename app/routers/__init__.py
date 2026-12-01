import re

from flask import Blueprint
from app.core.http import bind


def add_route(blueprint: Blueprint, path, handler, *, methods):
    rule = re.sub(r"\{(\w+)\}", r"<int:\1>", path)
    blueprint.add_url_rule(rule, view_func=bind(handler), methods=methods)

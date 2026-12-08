import json

from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_POST


@ensure_csrf_cookie
def csrf_token(request):
    return JsonResponse({"csrfToken": get_token(request)})


def admin_session_status(request):
    return JsonResponse({
        "is_staff": bool(request.user.is_authenticated and request.user.is_staff),
    })


@require_POST
@csrf_protect
def admin_session_login(request):
    try:
        credentials = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"detail": "La solicitud de acceso no es válida."}, status=400)

    if not isinstance(credentials, dict):
        return JsonResponse({"detail": "La solicitud de acceso no es válida."}, status=400)

    username = credentials.get("username")
    password = credentials.get("password")
    if not isinstance(username, str) or not isinstance(password, str):
        return JsonResponse({"detail": "Ingresa usuario y contraseña."}, status=400)

    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse({"detail": "Usuario o contraseña incorrectos."}, status=401)
    if not user.is_staff:
        return JsonResponse({"detail": "Esta cuenta no tiene autorización para acceder a la oficina."}, status=403)

    login(request, user)
    return JsonResponse({"detail": "Sesión de administración iniciada."})


@require_POST
@csrf_protect
def admin_session_logout(request):
    logout(request)
    return JsonResponse({"detail": "Sesión de administración cerrada."})

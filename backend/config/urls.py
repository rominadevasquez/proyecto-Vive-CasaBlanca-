from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .auth_views import admin_session_login, admin_session_logout, admin_session_status, csrf_token

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("turismo.urls")),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/csrf/", csrf_token, name="csrf_token"),
    path("api/auth/session/status/", admin_session_status, name="admin_session_status"),
    path("api/auth/session/login/", admin_session_login, name="admin_session_login"),
    path("api/auth/session/logout/", admin_session_logout, name="admin_session_logout"),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

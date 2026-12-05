from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import CategoriaViewSet, AtractivoViewSet, RutaViewSet, EventoViewSet, crear_encuesta, estadisticas

router = DefaultRouter()
router.register("categorias", CategoriaViewSet)
router.register("atractivos", AtractivoViewSet, basename="atractivo")
router.register("rutas", RutaViewSet, basename="ruta")
router.register("eventos", EventoViewSet, basename="evento")

urlpatterns = [
    path("", include(router.urls)),
    path("encuestas/", crear_encuesta),
    path("estadisticas/", estadisticas),
]

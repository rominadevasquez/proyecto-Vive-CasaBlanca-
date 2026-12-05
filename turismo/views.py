from django.utils import timezone
from django.db.models import Count
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Categoria, Atractivo, Ruta, Evento
from .serializers import CategoriaSerializer, AtractivoSerializer, RutaSerializer, EventoSerializer
from .mongo import get_db

class ReadPublicWriteStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all().order_by("nombre")
    serializer_class = CategoriaSerializer
    permission_classes = [ReadPublicWriteStaff]

class AtractivoViewSet(viewsets.ModelViewSet):
    serializer_class = AtractivoSerializer
    permission_classes = [ReadPublicWriteStaff]
    def get_queryset(self):
        qs = Atractivo.objects.select_related("categoria").order_by("titulo")
        if not (self.request.user and self.request.user.is_staff):
            qs = qs.filter(estado="publicado")
        categoria = self.request.query_params.get("categoria")
        if categoria: qs = qs.filter(categoria_id=categoria)
        return qs
    def _auditar(self, accion, atractivo):
        try:
            get_db().auditoria.insert_one({
                "usuario": self.request.user.username,
                "accion": accion,
                "entidad": "Atractivo",
                "entidad_id": atractivo.pk,
                "titulo": atractivo.titulo,
                "fecha": timezone.now(),
            })
        except Exception:
            # La auditoría no debe exponer detalles internos al visitante.
            pass

    def perform_create(self, serializer):
        obj = serializer.save(creado_por=self.request.user)
        self._auditar("crear", obj)

    def perform_update(self, serializer):
        obj = serializer.save()
        self._auditar("actualizar", obj)

    def perform_destroy(self, instance):
        self._auditar("eliminar", instance)
        instance.delete()

class RutaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = RutaSerializer
    permission_classes = [permissions.AllowAny]
    def get_queryset(self):
        return Ruta.objects.filter(publicada=True).prefetch_related("puntos__atractivo").order_by("nombre")

class EventoViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EventoSerializer
    permission_classes = [permissions.AllowAny]
    def get_queryset(self):
        return Evento.objects.filter(publicado=True, fecha_inicio__gte=timezone.now()).order_by("fecha_inicio")

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def crear_encuesta(request):
    required = ["valoracion", "comentario"]
    if any(k not in request.data for k in required):
        return Response({"detail": "Completa los campos obligatorios."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        valoracion = int(request.data["valoracion"])
        if valoracion < 1 or valoracion > 5: raise ValueError()
        doc = {
            "valoracion": valoracion,
            "comentario": str(request.data["comentario"])[:1500],
            "tipo_visita": str(request.data.get("tipo_visita", "No informado"))[:80],
            "creado_en": timezone.now(),
        }
        get_db().encuestas.insert_one(doc)
        return Response({"detail": "Gracias por compartir tu opinión."}, status=status.HTTP_201_CREATED)
    except ValueError:
        return Response({"detail": "La valoración debe estar entre 1 y 5."}, status=status.HTTP_400_BAD_REQUEST)
    except Exception:
        return Response({"detail": "No fue posible guardar la encuesta. Intenta más tarde."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

@api_view(["GET"])
@permission_classes([permissions.IsAdminUser])
def estadisticas(request):
    try:
        total_encuestas = get_db().encuestas.count_documents({})
    except Exception:
        total_encuestas = None
    return Response({
        "atractivos_publicados": Atractivo.objects.filter(estado="publicado").count(),
        "rutas_publicadas": Ruta.objects.filter(publicada=True).count(),
        "eventos_publicados": Evento.objects.filter(publicado=True).count(),
        "encuestas_recibidas": total_encuestas,
        "atractivos_por_categoria": list(Atractivo.objects.filter(estado="publicado").values("categoria__nombre").annotate(total=Count("id")).order_by("categoria__nombre"))
    })

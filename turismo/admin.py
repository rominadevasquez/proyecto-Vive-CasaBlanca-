from django.contrib import admin
from .models import Categoria, Atractivo, Ruta, PuntoRuta, Evento

class PuntoRutaInline(admin.TabularInline):
    model = PuntoRuta
    extra = 1
    fields = ("orden", "atractivo", "nombre_hito", "nombre_hito_en", "instrucciones", "instrucciones_en")

@admin.register(Ruta)
class RutaAdmin(admin.ModelAdmin):
    list_display = ("nombre", "duracion_minutos", "publicada")
    list_filter = ("publicada",)
    search_fields = ("nombre", "nombre_en", "descripcion")
    inlines = [PuntoRutaInline]

@admin.register(Atractivo)
class AtractivoAdmin(admin.ModelAdmin):
    list_display = ("titulo", "categoria", "estado", "ciudad")
    list_filter = ("estado", "categoria")
    search_fields = ("titulo", "descripcion", "direccion")
    fields = (
        "titulo", "categoria", "descripcion", "direccion", "ciudad",
        "latitud", "longitud", "telefono", "sitio_web", "como_llegar_url",
        "imagen", "imagen_url", "estado",
    )

@admin.register(Evento)
class EventoAdmin(admin.ModelAdmin):
    list_display = ("titulo", "temporada", "fecha_inicio", "publicado")
    list_filter = ("temporada", "publicado")
    search_fields = ("titulo", "descripcion", "ubicacion")
    fields = (
        "titulo", "descripcion", "fecha_inicio", "fecha_termino",
        "ubicacion", "temporada", "como_llegar_url", "imagen",
        "atractivo", "publicado",
    )

admin.site.register(Categoria)

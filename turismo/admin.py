from django.contrib import admin
from .models import Categoria, Atractivo, Ruta, PuntoRuta, Evento

class PuntoRutaInline(admin.TabularInline):
    model = PuntoRuta
    extra = 1
    fields = ("orden", "atractivo", "nombre_hito", "instrucciones", "instrucciones_en")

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

@admin.register(Evento)
class EventoAdmin(admin.ModelAdmin):
    list_display = ("titulo", "temporada", "fecha_inicio", "publicado")
    list_filter = ("temporada", "publicado")
    search_fields = ("titulo", "descripcion", "ubicacion")

admin.site.register(Categoria)

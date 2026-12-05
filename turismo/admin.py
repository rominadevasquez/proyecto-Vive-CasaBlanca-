from django.contrib import admin
from .models import Categoria, Atractivo, Ruta, PuntoRuta, Evento

class PuntoRutaInline(admin.TabularInline):
    model = PuntoRuta
    extra = 1

@admin.register(Ruta)
class RutaAdmin(admin.ModelAdmin):
    list_display = ("nombre", "duracion_minutos", "publicada")
    inlines = [PuntoRutaInline]

@admin.register(Atractivo)
class AtractivoAdmin(admin.ModelAdmin):
    list_display = ("titulo", "categoria", "estado", "ciudad")
    list_filter = ("estado", "categoria")
    search_fields = ("titulo", "descripcion", "direccion")

admin.site.register(Categoria)
admin.site.register(Evento)

from django.core.management.base import BaseCommand
from turismo.models import Categoria, Atractivo, Ruta, PuntoRuta

class Command(BaseCommand):
    help = "Carga categorías y atractivos de ejemplo para pruebas locales."
    def handle(self, *args, **kwargs):
        data = {
            "Viñas": ("Viñas y enoturismo", -33.32, -71.41),
            "Gastronomía": ("Restaurantes y gastronomía local", -33.31, -71.42),
            "Patrimonio": ("Museos y patrimonio", -33.31, -71.40),
            "Naturaleza": ("Paisajes y actividades al aire libre", -33.30, -71.43),
        }
        cats = {}
        for nombre, (desc, lat, lon) in data.items():
            cats[nombre], _ = Categoria.objects.get_or_create(nombre=nombre, defaults={"descripcion": desc})
        atractivos = [
            ("Viña de demostración", "Ejemplo académico de atractivo enoturístico. Reemplazar por información verificada.", "Viñas", -33.32, -71.41),
            ("Museo de Casablanca", "Hito patrimonial de referencia para construir la ruta autoguiada.", "Patrimonio", -33.31, -71.40),
            ("Centro de Casablanca", "Sector céntrico de referencia para el recorrido histórico.", "Patrimonio", -33.31, -71.42),
            ("Gastronomía local", "Ficha de ejemplo para establecimientos gastronómicos.", "Gastronomía", -33.30, -71.42),
        ]
        objs = []
        for title, desc, cat, lat, lon in atractivos:
            obj, _ = Atractivo.objects.get_or_create(titulo=title, defaults={
                "descripcion": desc, "categoria": cats[cat], "latitud": lat,
                "longitud": lon, "estado": "publicado", "direccion": "Casablanca, Región de Valparaíso"
            })
            objs.append(obj)
        ruta, _ = Ruta.objects.get_or_create(nombre="Casco Histórico y Museo", defaults={
            "descripcion": "Recorrido autoguiado de demostración. Confirmar hitos y distancias en terreno.",
            "duracion_minutos": 90, "publicada": True
        })
        if not ruta.puntos.exists():
            for i, obj in enumerate([objs[1], objs[2]], start=1):
                PuntoRuta.objects.create(ruta=ruta, atractivo=obj, orden=i, nombre_hito=obj.titulo)
        self.stdout.write(self.style.SUCCESS("Datos de demostración creados. Verifica coordenadas y contenidos antes de publicar."))

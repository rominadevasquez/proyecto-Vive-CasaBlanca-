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
        route_examples = [
            {
                "nombre": "Casco Histórico y Museo",
                "nombre_en": "Historic Center and Museum",
                "descripcion": "Conoce dos hitos de referencia del centro de Casablanca.",
                "descripcion_en": "Discover two reference landmarks in Casablanca's town center.",
                "duracion_minutos": 90,
                "stops": [
                    (objs[1], "Museo de Casablanca", "Casablanca Museum", "Comienza aquí y revisa la información y horarios antes de tu visita.", "Start here and check visitor information and opening hours before your visit."),
                    (objs[2], "Centro de Casablanca", "Casablanca Town Center", "Continúa al centro de Casablanca. Abre la navegación para consultar el trayecto actualizado.", "Continue to Casablanca town center. Open navigation for an up-to-date route."),
                ],
            },
            {
                "nombre": "Sabores y Viñas",
                "nombre_en": "Flavours and Vineyards",
                "descripcion": "Una propuesta de demostración que conecta una viña de referencia con la gastronomía local.",
                "descripcion_en": "A sample itinerary connecting a reference vineyard with local gastronomy.",
                "duracion_minutos": 150,
                "stops": [
                    (objs[0], "Viña de demostración", "Sample Vineyard", "Confirma ubicación, disponibilidad y horarios con el establecimiento antes de salir.", "Confirm the venue's location, availability and opening hours before setting off."),
                    (objs[3], "Gastronomía local", "Local Gastronomy", "Termina el recorrido con una parada gastronómica. Consulta la navegación para llegar.", "Finish with a local food stop. Check navigation for directions."),
                ],
            },
        ]
        for example in route_examples:
            stops = example["stops"]
            route_fields = {key: value for key, value in example.items() if key != "stops"}
            ruta, _ = Ruta.objects.get_or_create(nombre=example["nombre"], defaults={
                **route_fields,
                "publicada": True,
            })
            if not ruta.puntos.exists():
                for order, (attraction, stop_name, stop_name_en, instruction, instruction_en) in enumerate(stops, start=1):
                    PuntoRuta.objects.create(
                        ruta=ruta,
                        atractivo=attraction,
                        orden=order,
                        nombre_hito=stop_name,
                        nombre_hito_en=stop_name_en,
                        instrucciones=instruction,
                        instrucciones_en=instruction_en,
                    )
        self.stdout.write(self.style.SUCCESS("Datos de demostración creados. Verifica coordenadas y contenidos antes de publicar."))

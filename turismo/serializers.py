from rest_framework import serializers
from .models import Categoria, Atractivo, Ruta, PuntoRuta, Evento

class CategoriaSerializer(serializers.ModelSerializer):
    class Meta: model = Categoria; fields = "__all__"

class AtractivoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source="categoria.nombre", read_only=True)
    class Meta:
        model = Atractivo
        fields = "__all__"
        read_only_fields = ["creado_por", "creado_en", "actualizado_en"]
    def validate(self, data):
        lat, lon = data.get("latitud"), data.get("longitud")
        if lat is not None and not (-90 <= float(lat) <= 90):
            raise serializers.ValidationError({"latitud": "La latitud debe estar entre -90 y 90."})
        if lon is not None and not (-180 <= float(lon) <= 180):
            raise serializers.ValidationError({"longitud": "La longitud debe estar entre -180 y 180."})
        return data

class PuntoRutaSerializer(serializers.ModelSerializer):
    atractivo_titulo = serializers.CharField(source="atractivo.titulo", read_only=True)
    class Meta: model = PuntoRuta; fields = "__all__"

class RutaSerializer(serializers.ModelSerializer):
    puntos = PuntoRutaSerializer(many=True, read_only=True)
    class Meta: model = Ruta; fields = "__all__"

class EventoSerializer(serializers.ModelSerializer):
    class Meta: model = Evento; fields = "__all__"

from django.db import models
from django.contrib.auth.models import User

class Categoria(models.Model):
    nombre = models.CharField(max_length=80, unique=True)
    descripcion = models.TextField(blank=True)
    def __str__(self): return self.nombre

class Atractivo(models.Model):
    ESTADOS = [("borrador", "Borrador"), ("publicado", "Publicado"), ("desactivado", "Desactivado")]
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT, related_name="atractivos")
    titulo = models.CharField(max_length=150)
    descripcion = models.TextField()
    direccion = models.CharField(max_length=220, blank=True)
    ciudad = models.CharField(max_length=100, default="Casablanca")
    latitud = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitud = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    telefono = models.CharField(max_length=40, blank=True)
    sitio_web = models.URLField(blank=True)
    imagen_url = models.URLField(blank=True)
    estado = models.CharField(max_length=15, choices=ESTADOS, default="borrador")
    creado_por = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)
    def __str__(self): return self.titulo

class Ruta(models.Model):
    nombre = models.CharField(max_length=150)
    descripcion = models.TextField()
    duracion_minutos = models.PositiveIntegerField(default=60)
    publicada = models.BooleanField(default=False)
    def __str__(self): return self.nombre

class PuntoRuta(models.Model):
    ruta = models.ForeignKey(Ruta, on_delete=models.CASCADE, related_name="puntos")
    atractivo = models.ForeignKey(Atractivo, on_delete=models.PROTECT, related_name="rutas")
    orden = models.PositiveIntegerField()
    nombre_hito = models.CharField(max_length=150, blank=True)
    class Meta:
        ordering = ["orden"]
        constraints = [models.UniqueConstraint(fields=["ruta", "orden"], name="uq_ruta_orden")]

class Evento(models.Model):
    titulo = models.CharField(max_length=150)
    descripcion = models.TextField(blank=True)
    fecha_inicio = models.DateTimeField()
    fecha_termino = models.DateTimeField(null=True, blank=True)
    ubicacion = models.CharField(max_length=200, blank=True)
    atractivo = models.ForeignKey(Atractivo, null=True, blank=True, on_delete=models.SET_NULL)
    publicado = models.BooleanField(default=False)
    def __str__(self): return self.titulo

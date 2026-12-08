# Plataforma Digital Turística Casablanca

MVP académico basado en el documento Eva 2. Arquitectura:
- Frontend: React + Vite + Leaflet
- Backend: Django + Django REST Framework
- PostgreSQL: usuarios, roles, categorías, atractivos, rutas, puntos de ruta y eventos
- MongoDB: encuestas y auditoría
- Docker Compose: PostgreSQL y MongoDB locales

## Requisitos
- Visual Studio Code
- Python 3.11+
- Node.js LTS y npm
- Docker Desktop (iniciar Docker antes de levantar las bases)
- Git (opcional)

## 1. Bases de datos
Desde la carpeta raíz:

```bash
docker compose up -d
```

Esto crea PostgreSQL en localhost:5432 y MongoDB en localhost:27017.

## 2. Backend
Abrir una terminal en VS Code:

```bash
cd backend
python -m venv .venv
```

Windows PowerShell:
```powershell
.\.venv\Scripts\Activate.ps1
```

Si PowerShell bloquea la activación, ejecutar:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Instalar e iniciar:
```bash
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py seed_demo
python manage.py createsuperuser
python manage.py runserver
```

API: http://127.0.0.1:8000/api/
Administración Django: http://127.0.0.1:8000/admin/

El comando `seed_demo` crea categorías y atractivos de demostración. Las coordenadas son referenciales: deben verificarse antes de publicar.

## 3. Frontend
Abrir otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abrir la URL que muestre Vite (normalmente http://localhost:5173).
Para indicar otra URL de Django, configura `VITE_API_ORIGIN` antes de iniciar Vite.

## 4. Administración
Crea el usuario con `python manage.py createsuperuser`. Solo cuentas marcadas como personal (`is_staff`) pueden entrar a Oficina de turismo; allí se muestran estadísticas y un enlace al panel Django `/admin/`. Desde Django Admin se gestionan atractivos, su página web, enlace para llegar e imagen; eventos por temporada con imagen; y rutas e indicaciones de cada hito en español e inglés. Las imágenes se sirven desde `backend/media/`. El contenido nuevo se publica por defecto al guardar; puedes cambiar su estado a borrador antes de guardar si aún no debe aparecer en la web.

Para cargar contenido demostrativo (incluye dos rutas con dos paradas cada una), ejecuta:
```bash
python manage.py seed_demo
```
Las ubicaciones son referenciales: verifica las coordenadas e información antes de publicar.

## Endpoints principales
- GET/POST `/api/categorias/`
- GET/POST `/api/atractivos/`
- GET/PUT/PATCH/DELETE `/api/atractivos/<id>/`
- GET/POST `/api/rutas/`
- GET/POST `/api/eventos/`
- GET `/api/eventos/?temporada=verano` (también `otoño`, `invierno`, `primavera` y `todo_ano`)
- POST `/api/encuestas/` (MongoDB; seis respuestas anónimas y consentimiento obligatorio)
- POST `/api/auth/token/` (JWT)
- GET `/api/auth/csrf/` y `/api/auth/session/status/`; POST `/api/auth/session/login/` (inicia la sesión que utiliza Django Admin)
- POST `/api/auth/session/logout/` (cierra la sesión de Django Admin)
- GET `/api/estadisticas/` (requiere autenticación)

## Seguridad y siguientes pasos
- Cambiar `SECRET_KEY`, contraseñas y credenciales antes de cualquier despliegue.
- Configurar `DEBUG=False`, dominios permitidos, HTTPS, CORS y cookies seguras en producción.
- Crear usuarios/grupos con permisos mínimos.
- Validar y moderar imágenes; para producción usar almacenamiento multimedia dedicado.
- La encuesta solicita origen (ciudad/región/país), rango de edad, género, motivo del viaje, alojamiento y gasto estimado; exige consentimiento para uso anónimo y agregado.
- React obtiene de Django el catálogo, eventos y rutas publicados. Las rutas cuentan con interfaz en español e inglés y abren navegación por hito.
- El proyecto es un MVP local de aprendizaje, no una instalación lista para producción.

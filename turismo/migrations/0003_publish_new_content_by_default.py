from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("turismo", "0002_atractivo_como_llegar_url_evento_como_llegar_url_and_more"),
    ]

    operations = [
        migrations.AlterField(
            model_name="atractivo",
            name="estado",
            field=models.CharField(
                choices=[
                    ("borrador", "Borrador"),
                    ("publicado", "Publicado"),
                    ("desactivado", "Desactivado"),
                ],
                default="publicado",
                max_length=15,
            ),
        ),
        migrations.AlterField(
            model_name="ruta",
            name="publicada",
            field=models.BooleanField(default=True),
        ),
        migrations.AlterField(
            model_name="evento",
            name="publicado",
            field=models.BooleanField(default=True),
        ),
    ]

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("turismo", "0003_publish_new_content_by_default"),
    ]

    operations = [
        migrations.AddField(
            model_name="atractivo",
            name="imagen",
            field=models.ImageField(
                blank=True,
                upload_to="atractivos/",
                verbose_name="Imagen",
            ),
        ),
        migrations.AddField(
            model_name="evento",
            name="imagen",
            field=models.ImageField(
                blank=True,
                upload_to="eventos/",
                verbose_name="Imagen",
            ),
        ),
    ]

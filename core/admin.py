from django.contrib import admin
#Importamos los modelos que vamos a administrar desde aca
from .models import Categoria, passwordEntry

# Register your models here.
admin.site.register(Categoria)
admin.site.register(passwordEntry)
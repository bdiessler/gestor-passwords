# Mi codigo de models.py
from django.db import models
from django.contrib.auth.models import User     #Usuarios
from .cifrado import cifrar_password            #Cifrar password automaticamente

# Create your models here.

#Clase de Categoria
class Categoria(models.Model):    
    #(on_delete=models.CASCADE) Aca decimos que al borrarse el usuario se borran sus categorias tambien
    user= models.ForeignKey(User, on_delete=models.CASCADE, related_name='categorias')
    name= models.CharField(max_length=100)

    #Define como va a ser representado cuando se hable de la clase
    def __str__(self):
        return self.name
    
    #Para que este bien definido el plural
    class Meta:
        verbose_name_plural= 'Categorias'

#Clase de passwords
class passwordEntry(models.Model):
    user= models.ForeignKey(User, on_delete=models.CASCADE)
    categoria= models.ForeignKey(Categoria, on_delete=models.SET_NULL, null=True, blank=True, related_name= 'Cuentas')
    plataforma= models.CharField(max_length= 200, verbose_name= 'Plataforma o sitio')
    username= models.CharField(max_length=200, verbose_name= 'Usuario o e-mail')
    password_encriptada= models.CharField(max_length=255, verbose_name= 'Contraseña (se guarda cifrada)')
    #auto_now_add solo se asigna al crear, no se modifica mas
    fecha_creacion= models.DateTimeField(auto_now_add=True)
    #auto_now se modifica cada vez que se guarda el objeto
    fecha_modificacion= models.DateTimeField(auto_now=True)


    #Sobre-escribimos save
    def save(self, *args, **kwargs):
        '''Sobre-escribe el metodo save para que antes de guardar la contraseña sea cifrada automaticamente'''
        #Hacemos que el form enviado mande la password encriptada
        self.password_encriptada= cifrar_password(self.password_encriptada)

        #Llamamos al metodo save original para que lo guarde normalmente
        #Con super() podemos acceder a todos los metodos de la clase padre (models.Model)
        super().save(*args, **kwargs)

        

    def __str__(self):
        return f'{self.plataforma} ({self.user.username})'
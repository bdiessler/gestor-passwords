# Mi codigo de serializers.py
from rest_framework import serializers
from .models import passwordEntry, Categoria
from .cifrado import descifrar_password
from django.contrib.auth.models import User


class CredencialListaSerializer(serializers.ModelSerializer):
    '''Serializar para listar credenciales existentes. No expone datos sensibles.'''
    class Meta:
        model= passwordEntry
        #Fields que queremos en la traduccion a JSON
        fields= ['id', 'plataforma', 'username', 'fecha_modificacion']



class CredencialCrearSerializer(serializers.ModelSerializer):
    password_encriptada = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
        label='Contraseña'
    )

    # --- AÑADIR ESTA DEFINICIÓN EXPLÍCITA ---
    # Le decimos a DRF cómo debe comportarse el campo 'categoria'.
    categoria = serializers.PrimaryKeyRelatedField(
        label="Categoría",
        # El queryset inicial puede estar vacío, lo llenaremos dinámicamente.
        queryset=Categoria.objects.none(),
        required=False # Es opcional
    )
    
    class Meta:
        model = passwordEntry
        fields = ['plataforma', 'username', 'password_encriptada', 'categoria']

    # --- AÑADIR EL MÉTODO __init__ ---
    def __init__(self, *args, **kwargs):
        # Llama al constructor original primero.
        super().__init__(*args, **kwargs)
        
        # Obtiene el request del contexto que le pasamos desde la vista.
        request = self.context.get('request')
        
        # Si el request existe y tiene un usuario, filtramos el queryset.
        if request and hasattr(request, "user"):
            self.fields['categoria'].queryset = Categoria.objects.filter(user=request.user)


class CredencialDetalleSerializer(serializers.ModelSerializer):
    #Donde vamos a mostrar la pw descifrada
    password_encriptada= serializers.SerializerMethodField()

    class Meta:
        model= passwordEntry

        fields=[
            'id',
            'plataforma',
            'username',
            'password_encriptada', #esto es lo que creamos antes
            'categoria',
            'fecha_creacion',
            'fecha_modificacion'
        ]

    #Por convencion DRF busca get_<nombre_del_campo>()
    def get_password_encriptada(self, obj):
        '''Metodo con llamada automatica para obtener el valor del campo "password".
           Obj es la instancia de passwordEntry que se esta serializando'''

        password_cifrado= obj.password_encriptada
        return descifrar_password(password_cifrado)
    

# ------------------------------------------------------------------------
# Serializers para categorias

class CategoriaSerializer(serializers.ModelSerializer):
    '''Serializer para leer y actualizar categorias'''
    class Meta:
        model= Categoria
        #Campos que vamos a mostrar al leer categorias
        fields=['id', 'name']

class CategoriaCrearSerializer(serializers.ModelSerializer):
    '''Serializer para crear categorias'''
    class Meta:
        model= Categoria
        #Campo necesario que el usuario debe enviar para crear la categoria
        fields= ['name']


# ------------------------------------------------------------------------
# Serializers para creacion de Usuarios

class UsuariosRegistroSerializer(serializers.ModelSerializer):
    '''Serializer para registrar nuevos usuarios'''

    #Aseguramos que sea write only para no mostrarlo
    password= serializers.CharField(write_only= True, required= True, style={'input_type': 'password'})

    class Meta:
        model= User
        #Campos de registro
        fields= ('username', 'password', 'email')
        #email obligatorio, por defecto usuario es obligatorio
        extra_kwargs={'email': {'required': True}}

    def create(self, validated_data):
        '''Sobreescribo create para usar el gesto de usuarios de Django, hashea la contraseña'''
        user= User.objects.create_user(
            username= validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user
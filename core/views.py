# Mi codigo de views.py
from django.shortcuts import render

from rest_framework import status, filters, generics #codigos de estado HTTP
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.models import User
from django_filters.rest_framework import DjangoFilterBackend


from .serializers import CredencialListaSerializer, CredencialCrearSerializer, CredencialDetalleSerializer, CategoriaCrearSerializer, CategoriaSerializer, UsuariosRegistroSerializer

from .models import passwordEntry, Categoria

from .filters import CredencialFilter




# Create your views here.
def pagina_inicio(request):
    '''Vista de la pagina de inicio'''
    return render(request, 'home.html')

# # ------------------------------------------------------------------------------------------------------
# # Deprecated, la modificamos para soportar filtros.
# class CredencialListAPIView(APIView):
#     '''Vista de API para listar las credenciales del usuario logeado'''

#     #Establecemos que para acceder a esta view el usuario debe estar loggeado
#     permission_classes=[IsAuthenticated] 

#     #Las peticiones GET vienen a parar aca
#     def get(self, request): 
#         #Filtramos las credenciales solo por el usuario que esta haciendo el request
#         credenciales= passwordEntry.objects.filter(user=request.user)
#         #Serializamos para traducir el query. Usamos many=true pq es una lista de objetos
#         serializer= CredencialListaSerializer(credenciales, many=True)
#         #Devolvemos los datos en JSON
#         return Response(serializer.data)
    
#     def post(self, request):
#         '''Request POST para crear nuevas credenciales'''
#         #Le pasamos los datos del request al serializer
#         serializer= CredencialCrearSerializer(data=request.data)
#         #Tenemos que checkear si los datos cumplen los requisistos del serializer
#         if serializer.is_valid():

#             #Agregamos las cosas que el usuario no manda en el form
#             serializer.save(
#                 #Usuario para que no se pueda crear credenciales a otros usuarios
#                 user=request.user,
#                 #Nos aseguramos de pasarle bien el nombre para que se cifre solo, ya que sobreeescribimos el metodo .save
#                 password_encriptada=request.data.get('password_encriptada')
#             )
        
#             return Response(serializer.data, status=status.HTTP_201_CREATED)
        

#         return Response(serializer.data, status=status.HTTP_400_BAD_REQUEST)
    
#     # Esto arregla el form
#     def get_serializer(self, *args, **kwargs):
#             """
#             Retorna el serializer apropiado para el método POST.
#             Esto ayuda a DRF a generar correctamente los metadatos para el formulario.
#             """
#             kwargs.setdefault('context', {'request': self.request})
#             return CredencialCrearSerializer(*args, **kwargs)
# # ------------------------------------------------------------------------------------------------------


class CredencialListAPIView(generics.ListCreateAPIView):
    '''
    Vista para mostrar y crear credenciales
    Soporta busqueda y filtrado
    '''
    #Nombres especificos para las vistas genericas
    serializer_class= CredencialListaSerializer
    permission_classes= [IsAuthenticated]

    #Confiuracion de filtros
    filter_backends= [DjangoFilterBackend, filters.SearchFilter]
    
    
    # #Campos que van a estar en el filtrado
    # filterset_fields= ['categoria'] #Esto me traia problemas. Las categorias se compartian entre usuarios

    filterset_class= CredencialFilter
    #Campos donde se va a buscar
    search_fields= ['plataforma']

    def get_queryset(self):
        '''Asegura que solo se ven las credenciales propias'''
        return passwordEntry.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        '''Asigna el usuario del request al crear una nueva credencial'''
        serializer.save(user= self.request.user)

    def get_serializer_class(self):
        '''Elige el serializer dependiendo el metodo'''
        if self.request.method == 'POST':
            return CredencialCrearSerializer
        return CredencialListaSerializer

    def get_filterset_kwargs(self):
        '''Pasa el request al filtro perosnalizado'''
        return{'request': self.request}
    
    def get_serializer_context(self):
        """
        Asegura que el serializer reciba el 'request' en su contexto.
        """
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

class CredencialDetalleAPIView(APIView):
    ''' Vista de API para ver, actualizar o eliminar una credencial'''
    permission_classes=[IsAuthenticated]

    #Obtener vista de una credencial
    #pk es la primary key (id) de la url
    def get(self, request, pk):
        '''Mangejamos las peticiones GET para devolver credenciales'''
        try:
            #Tenemos que checkear si la credencial solicitada es del usuario que hace el request
            credencial= passwordEntry.objects.get(pk=pk, user= request.user)
            
        #Si no encontramos la credencial
        except passwordEntry.DoesNotExist:
            #Devolvemos un 404
            return Response(
                {'error': 'La credencial no existe o no tenes permiso.'},
                status= status.HTTP_404_NOT_FOUND
            )
        
        serializer= CredencialDetalleSerializer(credencial)
        return Response(serializer.data)
    

    #Actualizar credencial
    def put(self, request, pk):
        ''' Maneja las peticiones PUT para actualizar una credencial'''
        try:
            #Obtenemos la credencial existente | Checkeamos que solo pueda editar sus propias credenciales
            credencial= passwordEntry.objects.get(pk=pk, user=request.user)

        #Si la credencial no existe
        except passwordEntry.DoesNotExist:
            return Response(
                {'error': 'La credencial no existe o no tienes permiso.'},
                status=status.HTTP_404_NOT_FOUND
            )

        #Creamos serializer con instancia para actualizar y los datos de la peticion
        serializer= CredencialCrearSerializer(credencial, data=request.data, context={'request': request})

        #Si los datos son validos
        if serializer.is_valid():
            #Guardamos los cambios
            serializer.save()

            #Devolvemos los datos actualizados
            return Response(serializer.data)
        
        #Falla la actualizacion
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

    #Eliminar credencial
    def delete(self, request, pk):
        ''' Maneja las peticiones PUT para eliminar una credencial'''

        try:
            #Obtenemos la credencial existente | Checkeamos que solo pueda borrar sus propias credenciales
            credencial= passwordEntry.objects.get(pk=pk, user=request.user)

        #Si la credencial no existe
        except passwordEntry.DoesNotExist:
            return Response(
                {'error': 'La credencial no existe o no tienes permiso.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        #Deleteamos la credencial
        credencial.delete()
        
        #Status default para borrado exitoso
        return Response(status=status.HTTP_204_NO_CONTENT)

    # Esto arregla el form
    def get_serializer(self, *args, **kwargs):
            """
            Retorna el serializer apropiado para el método POST.
            Esto ayuda a DRF a generar correctamente los metadatos para el formulario.
            """
            kwargs.setdefault('context', {'request': self.request})
            return CredencialCrearSerializer(*args, **kwargs)
    

# --------------------------------------------------------------------
# Views para categorias

class CategoriaListCreateAPIView(APIView):
    '''Vista para listar categorias del usuario y crear nuevas'''
    permission_classes=[IsAuthenticated]

    def get(self, request):
        #Agarramos las categorias del usuario del request
        categorias= Categoria.objects.filter(user=request.user)
        #Pueden devolver varias categorias
        serializer= CategoriaSerializer(categorias, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer= CategoriaCrearSerializer(data=request.data)

        #Si es valido el form
        if serializer.is_valid():
            #Guardamos el usuario de la categoria creada
            serializer.save(user=request.user)
            return Response(serializer.data, status= status.HTTP_201_CREATED)
        
        #Si no es valido
        return Response(serializer.errors, status= status.HTTP_400_BAD_REQUEST)
    

    # Esto arregla el form
    def get_serializer(self, *args, **kwargs):
            """
            Retorna el serializer apropiado para el método POST.
            Esto ayuda a DRF a generar correctamente los metadatos para el formulario.
            """
            kwargs.setdefault('context', {'request': self.request})
            return CategoriaCrearSerializer(*args, **kwargs)
    
class CategoriaDetailAPIView(APIView):
    '''Vista detallada de las categorias; para ver, actualizar y eliminar categorias'''
    permission_classes= [IsAuthenticated]

    #Definimos esta funcion evitar repetir codigo
    def get_object(self, pk, user):
        '''Funcion que obtiene el objeto o devuelve un 404'''
        #Buscamos la categoria con mismo id y usuario
        try:
            return Categoria.objects.get(pk=pk, user=user)
        #Si la categoria no existe
        except Categoria.DoesNotExist:
            return None
        
    #Encontrar categoria
    def get(self, request, pk):
        #Usamos la funcion de antes para buscar la categoria
        categoria= self.get_object(pk, request.user)
        #Si no esta la categoria
        if categoria is None:
            return Response(status= status.HTTP_404_NOT_FOUND)
        serializer= CategoriaSerializer(categoria)
        return Response(serializer.data)
    
    #Editar categoria
    def put(self, request, pk):
        #Usamos la funcion de antes para buscar la categoria
        categoria= self.get_object(pk, request.user)
        #Si no esta la categoria
        if categoria is None:
            return Response(status= status.HTTP_404_NOT_FOUND)
        
        #Si encontramos la categoria
        serializer= CategoriaSerializer(categoria, data=request.data)
        #Si la edicion es valida
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        #Si la edicion NO es valida
        return Response(serializer.errors, status= status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, pk):
        #Usamos la funcion de antes para buscar la categoria
        categoria= self.get_object(pk, request.user)
        #Si no esta la categoria
        if categoria is None:
            return Response(status= status.HTTP_404_NOT_FOUND)
        
        categoria.delete()
        return Response(status= status.HTTP_204_NO_CONTENT)
    

    # Esto arregla el form
    def get_serializer(self, *args, **kwargs):
            """
            Retorna el serializer apropiado para el método POST.
            Esto ayuda a DRF a generar correctamente los metadatos para el formulario.
            """
            kwargs.setdefault('context', {'request': self.request})
            return CategoriaCrearSerializer(*args, **kwargs)
    

    
# --------------------------------------------------------------------
# Views para registro de usuarios

class RegistroUsuarioAPIView(generics.CreateAPIView):
    '''View para que nuevos usuarios se registren'''

    queryset= User.objects.all()

    #Permitimos que aunque el usuario no este logeado pueda acceder a esta view
    permission_classes= [AllowAny]

    serializer_class= UsuariosRegistroSerializer


class CurrentUserAPIView(APIView):
    '''View para obtener los datos del usuario actual'''
    permission_classes = [IsAuthenticated]

    def get(self, request):
        '''Devuelve los datos del usuario autenticado'''
        user = request.user
        user_data = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
        }
        return Response(user_data)


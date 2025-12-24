# Mi codigo de urls.py
from django.urls import path
from . import views #Importamos vistas de la app actual

urlpatterns=[
    #URL raiz llamara a la vista 'pagina_inicio'
    path('', views.pagina_inicio, name='inicio'),

    #URL de registro
    path('register/', views.RegistroUsuarioAPIView.as_view(), name='user_register'),

    #URL para obtener datos del usuario actual
    path('auth/user/', views.CurrentUserAPIView.as_view(), name='current_user'),

    #URL API va a llamar a la vista de api
    #Como estamos usando una vista basada en clase, tenemos que llamar al método .as_view() para que Django pueda usarla como una función de vista normal.
    path('credenciales/', views.CredencialListAPIView.as_view(), name='api_credencial_list'),
    
    #Aca hacemos que al encontrar un numero entero lo nombre a la variable PK
    path('credenciales/<int:pk>/', views.CredencialDetalleAPIView.as_view(), name='api_credencial_detalle'),

    #Urls de categorias
    path('categorias/', views.CategoriaListCreateAPIView.as_view(), name='api_categoria_list'),
    path('categorias/<int:pk>/', views.CategoriaDetailAPIView.as_view(), name='api_categoria_detalle')
]
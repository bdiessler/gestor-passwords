# Gestor de Contraseñas

Este proyecto consiste en el desarrollo de una *API REST* para la gestión segura de contraseñas. El objetivo principal fue implementar un sistema de *backend* utilizando **Django** y **Django REST Framework**, priorizando la seguridad de los datos mediante cifrado simétrico y autenticación basada en *tokens*.

> **Nota:** El *frontend* incluido en este repositorio (carpeta `frontend/`) fue generado íntegramente por una inteligencia artificial. Su única función es servir como interfaz visual para demostrar el funcionamiento de los *endpoints* del *backend*, que es el foco real de este trabajo.

## Tecnologías Utilizadas

Para el desarrollo del servidor y la lógica de negocio usé:
*   **Python 3** como lenguaje base.
*   **Django 5.2.4** como *framework* web.
*   **Django REST Framework** para la construcción de la API.
*   **PostgreSQL** como motor de base de datos.
*   **Cryptography** para el cifrado de datos sensibles.
*   **Simple JWT** para la autenticación de usuarios.

## Detalles de Implementación

### Modelo de Datos
Se definieron dos modelos principales en `core/models.py`:
1.  `Categoria`: Permite agrupar las credenciales. Usé una `ForeignKey` para vincular cada categoría a un usuario específico (`User`), asegurando que cada usuario solo vea sus propios registros.
2.  `passwordEntry`: Almacena la información de la credencial.

### Lógica de Cifrado
Para el cifrado, implementé la clase `Fernet` de la librería `cryptography`.
En el modelo `passwordEntry`, sobrescribí el método `save()`. Esto fue muy útil porque permite que el cifrado ocurra de manera transparente: antes de que el objeto se guarde en la base de datos, la contraseña en texto plano es interceptada y cifrada automáticamente.

La lógica de cifrado y descifrado se aisló en el módulo `core/cifrado.py`. La clave de cifrado se lee desde un archivo `clave.key` (generado por `generador_key.py`), el cual se mantiene fuera del Git por seguridad.

### Autenticación
Se configuró `djangorestframework_simplejwt` para manejar la autenticación. Se debe solicitar un *access token* y un *refresh token* para interactuar con los *endpoints* protegidos.

## Screenshots

<p align="center">
  <img src="screenshots/login.png" alt="Login" width="700" />
  <br/>
  <img src="screenshots/dashboard.png" alt="Dashboard" width="700" />
  <br/>
  <img src="screenshots/categorias.png" alt="Categorías" width="700" />
  <br/>
  <img src="screenshots/detalle-credencial.png" alt="Detalle de Credencial" width="700" />
  <br/>
  <img src="screenshots/edicion-credencial.png" alt="Edición de Credencial" width="700" />
  <br/>
  <img src="screenshots/nueva-credencial.png" alt="Nueva Credencial" width="700" />
</p>

## Video demostrativo

[![Ver video en YouTube](screenshots/youtube.png)](https://youtu.be/8ru4hqQiAqs)

## Estructura del Proyecto

*   `config/`: Configuración global del proyecto Django (*settings*, *urls*).
*   `core/`: Aplicación principal con modelos, vistas y lógica de negocio.
*   `frontend/`: Cliente web (React + Vite) generado por IA para pruebas.
*   `templates/`: Plantillas HTML básicas (actualmente en desuso por la API).
*   `generador_key.py`: *Script* auxiliar para crear el archivo de clave de cifrado.
*   `requirements.txt`: Lista de dependencias del proyecto.

## Instrucciones de Ejecución

1.  **Configuración del entorno:**
    ```bash
    python -m venv venv
    source venv/bin/activate  # O venv\Scripts\activate en Windows
    pip install -r requirements.txt
    ```

2.  **Variables de entorno:**
    Crear un archivo `.env` basado en la configuración de base de datos local.

3.  **Generación de clave:**
    Es necesario ejecutar el *script* una única vez para generar la `clave.key`:
    ```bash
    python generador_key.py
    ```

4.  **Base de datos:**
    ```bash
    python manage.py migrate
    ```

5.  **Ejecución:**
    ```bash
    python manage.py runserver
    ```


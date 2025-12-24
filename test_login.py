import requests
import json

# Probar el endpoint de login
url = 'http://127.0.0.1:8000/api/token/'
data = {
    'username': 'admin',  # Cambia por tu usuario
    'password': 'admin'   # Cambia por tu contraseña
}

try:
    response = requests.post(url, data=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
    
    if response.status_code == 200:
        tokens = response.json()
        print("Login exitoso!")
        print(f"Access token: {tokens.get('access', 'No access token')}")
        print(f"Refresh token: {tokens.get('refresh', 'No refresh token')}")
    else:
        print("Error en login")
        
except Exception as e:
    print(f"Error de conexión: {e}")

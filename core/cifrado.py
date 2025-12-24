from django.conf import settings            #Vamos a usar settings.BASE_DIR para tener siempre la ruta a la carpeta del proyecto
from cryptography.fernet import Fernet
import os

#Path hacia la key creada
path_key= os.path.join(settings.BASE_DIR, 'clave.key')


def load_key():
    '''Lee la key desde el archivo "clave.key" '''
    return open(path_key, 'rb').read() #Leemos en binario, nuevamente

def cifrar_password(password):
    '''Cifra la password usando la key'''
    key= load_key()

    #Fernet no trabaja con strings (str) por lo que tenemos que codificarla a su representacion en bytes
    password_bytes= password.encode('utf-8')

    
    #Creamos la herramienta de cifrado con la key
    f= Fernet(key)

    #Encriptamos la password en bytes. Aca ya tendriamos la password encriptada
    password_cifrada= f.encrypt(password_bytes)

    #Como el Charfield de nuestro form espera un str, tenemos que pasarlo de utf-8 a str
    return password_cifrada.decode('utf-8')


def descifrar_password(password_cifrado):
    '''Descifra una password usando la key'''
    
    key= load_key()
    password_cifrado_bytes= password_cifrado.encode('utf-8')
    f= Fernet(key)

    try:
        password_descifrada_bytes= f.decrypt(password_cifrado_bytes)
        return password_descifrada_bytes.decode('utf-8')
    except Exception as e:
        print(f'Error al descifrar: {e}')
        return 'Error: No se pudo descifrar'
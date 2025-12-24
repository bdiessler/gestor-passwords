from cryptography.fernet import Fernet




# --- --- --- --- --- IMPORTANTE --- --- --- --- --- #
#El archivo generado por este script debe privado. 
#Cualquiera con accesos a este archivo puede descifrar 
#las contraseñas
# --- --- --- --- --- --- --- --- --- --- --- --- --- #

#Generamos una key segura (viene en bytes, no en texto)
key = Fernet.generate_key()

#creamos un archivo 'clave.key' con modo write binary (binary porque no viene en texto). Temporalmente el archvo abierto va a llamarse archivo_key
with open('clave.key', 'wb') as archivo_key:
    archivo_key.write(key)

#Avisamos que la operacion salio bien
print('Key generada y guardada en "clave.key".')

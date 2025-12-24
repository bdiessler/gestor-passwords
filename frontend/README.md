# ⚠️ Disclaimer ⚠️
Este front-end fue desarrollado integramente por inteligencia artificial. Yo solo me encargue de desarrollar el back-end.
---
# Gestor de Contraseñas - Frontend

Frontend elegante y minimalista para el gestor de contraseñas, construido con React, TypeScript y Tailwind CSS.



## 🚀 Características

- **Diseño Moderno**: Interfaz elegante y minimalista con Tailwind CSS
- **Seguridad**: Autenticación JWT con manejo automático de tokens
- **Gestión Completa**: CRUD completo para contraseñas y categorías
- **Búsqueda y Filtros**: Busca por plataforma y filtra por categorías
- **Generador de Contraseñas**: Genera contraseñas seguras automáticamente
- **Responsive**: Diseño adaptado para móviles y escritorio
- **TypeScript**: Tipado completo para mejor desarrollo

## 🛠️ Tecnologías

- **React 18** - Framework de UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool rápido
- **Tailwind CSS** - Framework de CSS utility-first
- **React Router** - Navegación SPA
- **Axios** - Cliente HTTP
- **Lucide React** - Iconos elegantes

## 📦 Instalación

1. **Instalar dependencias**:
   ```bash
   cd frontend
   npm install
   ```

2. **Configurar backend**:
   Asegúrate de que el backend Django esté ejecutándose en `http://localhost:8000`

3. **Instalar CORS en Django** (si no está instalado):
   ```bash
   pip install django-cors-headers
   ```

4. **Ejecutar en desarrollo**:
   ```bash
   npm run dev
   ```

   La aplicación estará disponible en `http://localhost:3000`

## 🏗️ Construcción para Producción

```bash
npm run build
npm run preview
```

## 📱 Funcionalidades

### Autenticación
- Registro de nuevos usuarios
- Inicio de sesión con JWT
- Manejo automático de renovación de tokens
- Rutas protegidas

### Gestión de Contraseñas
- ✅ Crear nuevas contraseñas
- ✅ Ver detalles (contraseña descifrada)
- ✅ Editar contraseñas existentes
- ✅ Eliminar contraseñas
- ✅ Buscar por nombre de plataforma
- ✅ Filtrar por categoría
- ✅ Copiar credenciales al portapapeles
- ✅ Generador de contraseñas seguras

### Gestión de Categorías
- ✅ Crear categorías personalizadas
- ✅ Editar categorías existentes
- ✅ Eliminar categorías
- ✅ Asignar contraseñas a categorías

## 🎨 Diseño

El frontend presenta un diseño **elegante y minimalista** con:

- **Colores**: Paleta de azules y grises para profesionalidad
- **Tipografía**: Inter font para legibilidad moderna
- **Componentes**: Cards con sombras suaves y bordes redondeados
- **Espaciado**: Generoso whitespace para claridad visual
- **Iconos**: Lucide icons para consistencia visual
- **Animaciones**: Transiciones suaves y micro-interacciones

## 🔧 Configuración de API

El frontend está configurado para conectarse automáticamente con el backend Django:

- **Base URL**: `http://localhost:8000`
- **Endpoints**: `/api/credenciales/`, `/api/categorias/`, etc.
- **Autenticación**: JWT Bearer tokens
- **CORS**: Configurado para desarrollo local

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── Layout.tsx       # Layout principal con navegación
│   │   ├── PasswordForm.tsx # Formulario de contraseñas
│   │   └── ProtectedRoute.tsx # Rutas protegidas
│   ├── pages/               # Páginas principales
│   │   ├── Dashboard.tsx    # Lista de contraseñas
│   │   ├── Categories.tsx   # Gestión de categorías
│   │   ├── Login.tsx        # Página de inicio de sesión
│   │   └── Register.tsx     # Página de registro
│   ├── context/             # Context de React
│   │   └── AuthContext.tsx  # Contexto de autenticación
│   ├── hooks/               # Custom hooks
│   │   └── useData.ts       # Hooks para datos
│   ├── services/            # Servicios de API
│   │   └── api.ts           # Cliente de API con Axios
│   ├── types/               # Tipos de TypeScript
│   │   └── index.ts         # Interfaces y tipos
│   ├── App.tsx              # Componente principal
│   ├── main.tsx             # Punto de entrada
│   └── index.css            # Estilos globales
├── public/                  # Archivos estáticos
├── index.html               # HTML base
├── package.json             # Dependencias
├── tailwind.config.js       # Configuración de Tailwind
├── tsconfig.json            # Configuración de TypeScript
└── vite.config.ts           # Configuración de Vite
```

## 🚀 Próximos Pasos

Para ejecutar la aplicación completa:

1. **Backend Django**:
   ```bash
   cd ../
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```

2. **Frontend React**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Acceder a la aplicación**: `http://localhost:3000`

## 💡 Características del Diseño

- **Minimalista**: Sin elementos innecesarios, enfoque en funcionalidad
- **Elegante**: Colores y tipografía cuidadosamente seleccionados
- **Responsive**: Funciona perfectamente en todos los dispositivos
- **Accesible**: Diseño pensado en usabilidad y accesibilidad
- **Moderno**: Utiliza las últimas tendencias en UI/UX

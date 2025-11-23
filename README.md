# 🏥 Sistema de Gestión de Laboratorios

Aplicación web para la administración de usuarios, laboratorios y resultados médicos. Desarrollada con Angular 19 y microservicios Spring Boot.

## 📋 Descripción

Sistema que permite gestionar usuarios, laboratorios y resultados de análisis clínicos mediante una arquitectura de microservicios. El frontend Angular se comunica con dos APIs REST independientes para usuarios y laboratorios.

## ✨ Funcionalidades

- 🔐 Sistema de autenticación con roles (ADMIN, TECH, VIEWER)
- 👥 Gestión completa de usuarios vía API REST
- 🧪 Administración de laboratorios (CRUD completo)
- 📊 Visualización de resultados de análisis
- 👤 Perfil de usuario editable
- 🔑 Recuperación de contraseña
- 📱 Diseño responsive

## 🛠️ Tecnologías Utilizadas

**Frontend:**
- Angular 19
- TypeScript
- RxJS
- Bootstrap 5.3.3
- Bootstrap Icons

**Backend:**
- Spring Boot 3
- Spring Data JPA
- SQLite
- RESTful API

**DevOps:**
- Docker
- Docker Compose
- Nginx

## 🚀 Instalación y Ejecución

### Prerrequisitos
- Node.js 20+
- npm
- Docker y Docker Compose

### Ejecución con Docker (Recomendado)

```bash
# Levantar todos los servicios
docker-compose up -d
```

**URLs de acceso:**
- Frontend: http://localhost:4200
- API Usuarios: http://localhost:8081/api/users
- API Laboratorios: http://localhost:8082/api/labs

### Ejecución Local (Desarrollo)

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm start
```

El frontend estará disponible en http://localhost:4200

## 👤 Usuarios de Prueba

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| admin   | admin123   | ADMIN |
| maria   | maria123   | TECH |

## 📁 Estructura del Proyecto

```
front-lab-usuarios/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   └── navbar/          # Navegación
│   │   ├── guards/
│   │   │   ├── auth.guard.ts    # Protección de rutas
│   │   │   └── admin.guard.ts   # Control de acceso admin
│   │   ├── models/              # Interfaces
│   │   ├── pages/               # Componentes de páginas
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── recover-password/
│   │   │   ├── dashboard/
│   │   │   ├── profile/
│   │   │   ├── labs/
│   │   │   └── results/
│   │   └── services/            # Servicios HTTP
│   └── assets/
│       └── results.json         # Datos estáticos de resultados
├── proxy.conf.json              # Configuración proxy Angular
├── nginx.conf                   # Configuración Nginx
└── docker-compose.yml           # Orquestación de servicios
```

## 🎯 Roles y Permisos

### ADMIN
- Gestión completa de usuarios
- Gestión de laboratorios (crear, editar, eliminar)
- Visualización de todos los resultados
- Acceso a todas las funcionalidades

### TECH
- Consulta de laboratorios
- Gestión de resultados
- Edición de perfil propio

### VIEWER
- Consulta de laboratorios
- Visualización de resultados propios
- Edición de perfil propio

## 📱 Responsive Design

El sistema está optimizado para **3+ tamaños de pantalla**:
- 📱 **Móvil**: < 576px (stack vertical)
- 💻 **Tablet**: 576px - 992px (2 columnas)
- 🖥️ **Desktop**: > 992px (12 columnas Bootstrap)

## 📱 Responsive Design

El sistema se adapta a diferentes dispositivos:
- 📱 Móviles: < 576px
- 💻 Tablets: 576px - 992px
- 🖥️ Desktop: > 992px

## ✅ Validaciones

- Campos obligatorios en todos los formularios
- Contraseña mínimo 6 caracteres
- Validación de nombres de usuario (mínimo 3 caracteres)
- Confirmación de contraseña
- Mensajes de error descriptivos

## 🏗️ Arquitectura

**Frontend:**
```
Angular App → Services → HTTP Client → Nginx Proxy → APIs REST
```

**Backend (Microservicios):**
```
Controller → Service → Repository → SQLite
```

## 📦 Build de Producción

```bash
ng build --configuration production
```

## 🐳 Docker

```bash
# Construir imagen
docker build -t lab-usuarios-frontend .

# Ejecutar
docker run -p 4200:80 lab-usuarios-frontend
```

## 🔧 Configuración

**Proxy Angular (`proxy.conf.json`):**
- `/api/users` → microservicio usuarios
- `/api/labs` → microservicio laboratorios

**Nginx:** Actúa como reverse proxy hacia los microservicios backend.

## 📝 Notas

- Los resultados se gestionan con archivo estático
- APIs de usuarios y laboratorios completamente funcionales
- Recuperación de contraseña muestra la password del usuario

## 👨‍💻 Desarrollo

```bash
npm start              # Servidor de desarrollo
npm test               # Tests
ng generate component  # Crear componente
ng build              # Build producción
```

---

**Proyecto desarrollado para Ing. Desarrollo de Software - Duoc UC**

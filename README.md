docker build -t lab-usuarios-frontend .
docker run -p 4200:80 lab-usuarios-frontend
# Sistema de Gestión de Laboratorios

Aplicación Angular para gestionar usuarios, laboratorios y resultados. Se conecta a dos microservicios Spring Boot (usuarios y laboratorios/resultados) y usa una base de datos autorizada distinta de Oracle.

## Requisitos

- Node.js 20+
- npm
- Docker y Docker Compose (opcional para contenedores)

## Uso rápido

### Desarrollo local

```bash
npm install
npm start
```

Frontend: http://localhost:4200

### Tests, cobertura y SonarQube

```bash
npm run test:coverage   # Genera coverage/front-lab-usuarios/lcov.info
npm run sonar           # Envía análisis a SonarQube
```

Cobertura local en coverage/front-lab-usuarios/index.html. SonarQube muestra cobertura ~90% tras el último análisis.

### Docker (si usas contenedores)

```bash
docker-compose up -d
# o solo frontend
docker build -t lab-usuarios-frontend .
docker run -p 4200:80 lab-usuarios-frontend
```

Endpoints esperados (ajusta según despliegue):
- Frontend: http://localhost:4200
- API Usuarios: http://localhost:8081/api/users
- API Laboratorios: http://localhost:8082/api/labs

## Usuarios de prueba

| usuario | contraseña | rol    |
|---------|------------|--------|
| admin   | admin123   | ADMIN  |
| maria   | maria123   | TECH   |

## Estructura

```
front-lab-usuarios/
├── src/
│   ├── app/
│   │   ├── components/navbar/
│   │   ├── guards/               # auth.guard, admin.guard
│   │   ├── models/
│   │   ├── pages/                # login, register, recover-password, profile, dashboard, labs, results, users
│   │   └── services/             # auth, user, lab, result
│   └── assets/results.json
├── proxy.conf.json               # proxy Angular a las APIs
├── nginx.conf                    # reverse proxy (build docker)
└── docker-compose.yml
```

## Scripts útiles

```bash
npm start            # Dev server
npm test             # Unit tests
npm run test:coverage
npm run sonar        # Análisis SonarQube
ng build --configuration production
```

## Notas

- Las URLs de API se configuran en proxy.conf.json (modo dev) y en nginx.conf (docker). Ajusta según los puertos de tus microservicios.
- Dos microservicios activos: usuarios y laboratorios/resultados. Asegúrate de levantarlos antes de probar el front.
- Cobertura de pruebas verificada con lcov y SonarQube (~90%).

---

Proyecto para Ing. Desarrollo de Software - Duoc UC

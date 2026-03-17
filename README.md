# Kionet Movil Web

Aplicacion web (React + Vite + MUI) para operacion movil de Kionet:
- Inicio de sesion y sesion con JWT.
- Consulta y registro de asistencias.
- Gestion de aclaraciones.
- Ordenes de trabajo (OT) con eventos de entrada/salida.
- Checadas operativas/administrativas.
- Prestamos de izaje.

## Stack

- React 19
- Vite 7
- Material UI 7
- React Router 7
- Axios

## Requisitos

- Node.js 20+
- npm 10+

## Instalacion

```bash
npm install
```

## Variables de entorno

Este proyecto usa `VITE_API_URL`.

Ejemplo (`.env.development` para entorno local):

```env
VITE_API_URL=/kionet
```

Ejemplo (`.env` para entorno remoto):

```env
VITE_API_URL=https://mobiwork.creixer.mx/kionet
```

## Scripts disponibles

```bash
npm run dev      # servidor de desarrollo
npm run build    # build de produccion
npm run preview  # previsualizar build local
npm run lint     # ejecutar eslint
```

## Ejecucion en desarrollo

```bash
npm run dev
```

Por defecto Vite levanta en `http://localhost:5173`.

## Arquitectura rapida

- `src/context/AuthContext.jsx`: estado de autenticacion (`token`, `usuario`).
- `src/services/api.js`: instancia Axios y servicios API.
- `src/services/interceptors.js`: inyeccion de `Authorization` y refresh token automatico ante `401`.
- `src/components/PrivateRoute.jsx`: proteccion de rutas y validacion por permisos.
- `src/auth/Validaciones.js`: reglas de permisos (`OPERATIVO`, `CHECADA_OP`, `CHECADA_ADMIN`).

## Rutas principales

- `/login`
- `/menu`
- `/asistencia`
- `/aclaraciones/:id`
- `/ots`
- `/ot/:numero_ot`
- `/checadaadministrativa`
- `/checadaoperativa`
- `/prestamos_izaje`
- `/prestamo/:id`
- `/403`

## Permisos y acceso

Las rutas protegidas usan `PrivateRoute` y validan permisos con `tienePermiso()`:

- `OPERATIVO`
- `CHECADA_OP`
- `CHECADA_ADMIN`

Si no hay sesion valida, redirige a `/login`.
Si no cumple permiso, redirige a `/403`.

## Consideraciones de navegador

Algunas funciones (checadas y eventos OT) requieren:
- Geolocalizacion (`navigator.geolocation`)
- Carga de imagenes (camara/galeria segun dispositivo)

Asegura permisos del navegador para pruebas funcionales.

## Build y despliegue

- El proyecto esta configurado con `base: '/Kionet-movil/'` en `vite.config.js`.
- El router usa `basename='Kionet-movil/'`.

Esto implica que en produccion debe publicarse bajo esa ruta base (no en raiz `/`), o ajustar ambas configuraciones.

Generar build:

```bash
npm run build
```

Salida en `dist/`.

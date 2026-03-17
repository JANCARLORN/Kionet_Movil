# Documentacion Completa del Proyecto (Pantalla por Pantalla)

Proyecto: `kionet-movil-web`  
Stack: React 19 + Vite 7 + MUI 7 + React Router 7 + Axios

## 1. Resumen funcional

La aplicacion permite a usuarios operativos y administrativos:
- Iniciar sesion con credenciales de empleado.
- Consultar historial de asistencia semanal.
- Enviar aclaraciones por dia de asistencia.
- Registrar checadas (administrativa u operativa).
- Consultar ordenes de trabajo (OT) y registrar eventos de entrada/salida.
- Consultar prestamos de izaje y aceptarlos (segun estatus).

## 2. Arquitectura y flujo general

## Frontend principal
- `src/main.jsx`: arranque de app con `BrowserRouter` y `AuthProvider`.
- `src/App.jsx`: define rutas publicas y privadas.
- `src/components/PrivateRoute.jsx`: protege rutas y valida permisos.
- `src/context/AuthContext.jsx`: guarda estado de sesion (`token`, `usuario`) y valida sesion al cargar con `/movil/me/`.
- `src/services/interceptors.js`: agrega header `Authorization` y realiza refresh de token ante `401`.
- `src/services/api.js`: funciones API por modulo.

## Configuracion relevante
- `vite.config.js`: `base: '/Kionet-movil/'`
- Router: `basename='Kionet-movil/'`
- Variable de entorno obligatoria: `VITE_API_URL`

## 3. Rutas y control de acceso

## Rutas publicas
- `/login`
- `/403`
- `/` redirige a `/login`

## Rutas privadas
- `/menu`
- `/asistencia`
- `/aclaraciones/:id`
- `/ots` (permiso `OPERATIVO`)
- `/ot/:numero_ot` (permiso `OPERATIVO`)
- `/checadaadministrativa` (permiso `CHECADA_ADMIN`)
- `/checadaoperativa` (permiso `CHECADA_OP`)
- `/prestamos_izaje` (permiso `OPERATIVO`)
- `/prestamo/:id` (permiso `OPERATIVO`)

## Reglas de permisos (`src/auth/Validaciones.js`)
- `OPERATIVO`: requiere alguno de estos flags en `usuario`:
  - `classification__esoperador`
  - `classification__esayudante`
  - `classification__essupervisor`
  - `classification__esmaniobrista`
- `CHECADA_OP`: `checadasenlineaop === 1`
- `CHECADA_ADMIN`: `checadasenlinea === 1`

## 4. Endpoints consumidos

## Autenticacion
- `POST /movil/login/`
- `GET /movil/me/`
- `POST /movil/logout/`
- `POST /movil/token/refresh/`

## Asistencia y aclaraciones
- `GET /movil/usuario/asistencias/`
- `POST /movil/usuario/asistencias/agregar/`
- `GET /movil/usuario/asistencias/hoy/`
- `POST /movil/asistencias/{idAsistencia}/aclaraciones/`

## Ordenes de trabajo
- `GET /movil/usuario/ots/`
- `GET /movil/usuario/eventos/existe/{id_ot}/`
- `POST /movil/usuario/eventos/agregar/{id_ot}/` (multipart/form-data para imagenes)

## Prestamos de izaje
- `GET /movil/usuario/prestamos-izaje/`
- `GET /movil/usuario/prestamos-izaje/estatus/{id_prestamo}/`
- `POST /movil/usuario/prestamos-izaje/{id_prestamo}/`

## 5. Documentacion por pantalla

## 5.1 Login (`src/pages/Login.jsx`)
- Ruta: `/login`
- Acceso: publico
- Objetivo: autenticar usuario por numero de empleado y contrasena.
- Datos de entrada:
  - `employeenumber`
  - `password`
- Validaciones:
  - empleado obligatorio
  - contrasena obligatoria
- Accion principal:
  - Llama `loginApi({ employeenumber, password })`.
  - Si exitoso: guarda `token` y `usuario` via `AuthContext.login()` y navega a `/menu`.
  - Si falla: muestra error.
- Estados UI:
  - `loading` con `CircularProgress` en boton.
  - `error` en `Alert`.

## 5.2 Menu principal (`src/pages/Menu.jsx`)
- Ruta: `/menu`
- Acceso: privado
- Objetivo: concentrar accesos a modulos segun permisos del usuario.
- Construccion dinamica:
  - Obtiene checada preferida con `checadaPreferida(usuario)`.
  - Muestra acceso a Checada Operativa o Administrativa segun bandera disponible.
  - Filtra tarjetas con `tienePermiso`.
- Acciones:
  - Navegar a modulo seleccionado.
  - Cerrar sesion (`logout`) y regresar a `/login`.

## 5.3 Error 403 (`src/pages/403.jsx`)
- Ruta: `/403`
- Acceso: publico
- Objetivo: informar falta de permisos.
- Accion:
  - Boton para volver a `/menu`.

## 5.4 Asistencia (`src/pages/Asistencia.jsx`)
- Ruta: `/asistencia`
- Acceso: privado
- Objetivo: mostrar historial semanal de asistencias con detalle diario.
- Carga inicial:
  - `getAsistenciaApi()`.
  - Estructura esperada: semanas con arreglo de dias en `data.data`.
- Funciones principales:
  - Selector de semana (la mas reciente se selecciona por defecto).
  - Lista diaria en acordeon.
  - Chips de estado: Falta, Retardo, Vacaciones, Incapacidad, OK.
  - Metricas por dia (horas extra/compo/triple, premios, compensacion, etc.).
  - Comentarios del portal.
  - Si ya existe aclaracion: muestra bloque "Aclaracion enviada".
  - Si no existe: boton para ir a `/aclaraciones/:id`.
- Estados UI:
  - `loading` global con `Backdrop`.
  - `error` al fallar carga.

## 5.5 Aclaraciones (`src/pages/Aclaraciones.jsx`)
- Ruta: `/aclaraciones/:id`
- Acceso: privado
- Objetivo: enviar aclaracion para una asistencia especifica.
- Parametro:
  - `id` (id de asistencia desde la ruta).
- Flujo:
  - Usuario selecciona hasta 10 etiquetas predefinidas.
  - Envia payload:
    - `aclaracion`: etiquetas concatenadas
    - `etiquetas`: etiquetas concatenadas
  - API: `crearAclaracionApi(id, payload)`.
  - Al finalizar: `navigate(-1)` para volver.
- Acciones:
  - `CANCELAR`: vuelve atras.
  - `ENVIAR`: manda aclaracion.

## 5.6 Ordenes de Trabajo (`src/pages/OTs.jsx`)
- Ruta: `/ots`
- Acceso: privado con permiso `OPERATIVO`
- Objetivo: listar OTs por estatus para consulta y captura de eventos.
- Carga:
  - `getOrdenesTrabajoApi()`
- Reglas de filtrado:
  - Solo estatus `Proceso` y `Programada`.
  - Tab activa define que subconjunto mostrar.
- Interaccion:
  - Tap en tarjeta navega a `/ot/:numero_ot` enviando el objeto OT en `location.state`.

## 5.7 Detalle de OT (`src/pages/OtDetalle.jsx`)
- Ruta: `/ot/:numero_ot`
- Acceso: privado con permiso `OPERATIVO`
- Objetivo: ver detalle de OT y registrar eventos operativos.
- Fuente de datos:
  - Usa `location.state.ot` (si se recarga pagina se pierde el objeto).
- Carga inicial de estatus de evento:
  - `existeEventoApi(ot.id)` para bloquear acciones ya capturadas.
- Funciones disponibles (si `ot.estatus === "Proceso"`):
  - Registrar entrada con foto:
    - Captura imagen (`input file` con `capture="environment"`).
    - Obtiene GPS.
    - Envio a `agregarEventoApi` con `hora_entrada`, coordenadas e imagen.
  - Registrar salida (solo hora + GPS):
    - Envio de `hora_salida`, `latitud_salida`, `longitud_salida`.
  - Registrar nota firmada (foto salida):
    - Envio de `imagen_salida`.
- Estados:
  - botones bloqueados segun evento existente.
  - `Backdrop` durante envios.
  - mensaje de error bajo acciones.

## 5.8 Checada Administrativa (`src/pages/ChecadaAdministrativa.jsx`)
- Ruta: `/checadaadministrativa`
- Acceso: privado con permiso `CHECADA_ADMIN`
- Implementacion: envoltorio de `ChecadaBase` con:
  - `tipo="CA"`
  - `requiereGPS={false}`

## 5.9 Checada Operativa (`src/pages/ChecadaOperativa.jsx`)
- Ruta: `/checadaoperativa`
- Acceso: privado con permiso `CHECADA_OP`
- Implementacion: envoltorio de `ChecadaBase` con:
  - `tipo="CO"`
  - `requiereGPS={true}`

## 5.10 Motor de checada (`src/components/ChecadaBase.jsx`)
- Objetivo: logica reutilizable para checadas administrativas y operativas.
- Carga inicial:
  - `getAsistenciaHoyApi()` para mostrar entrada/salida del dia.
- Registro:
  - Construye payload con `tipo`.
  - Si requiere GPS, agrega `latitud` y `longitud`.
  - API `agregarAsistenciaApi(payload)`.
- UI:
  - Estado de entrada/salida.
  - Boton `REGISTRAR`.
  - Mensajes de exito/error.
- Nota:
  - Checada operativa falla si usuario niega geolocalizacion.

## 5.11 Prestamos de Izaje (`src/pages/Izaje.jsx`)
- Ruta: `/prestamos_izaje`
- Acceso: privado con permiso `OPERATIVO`
- Objetivo: listar prestamos por estatus y navegar al detalle.
- Carga:
  - `getOrdenesIzajeApi()`
- Tabs:
  - `Abierto`
  - `En Proceso`
  - `Terminada`
- Interaccion:
  - Tap en tarjeta navega a `/prestamo/:id` con objeto en `location.state`.

## 5.12 Detalle de Prestamo (`src/pages/PrestamoDetalle.jsx`)
- Ruta: `/prestamo/:id`
- Acceso: privado con permiso `OPERATIVO`
- Objetivo: ver detalle y aceptar prestamo cuando esta abierto.
- Carga inicial:
  - `verificarEstatusApi(ot.id)` para bloquear boton si ya no corresponde accion.
- Accion principal:
  - Si estatus `Abierto`: boton `ACEPTAR PRESTAMO`.
  - Envia `AceptarPrestamoApi(ot.id, { estatus: 1 })`.
  - Al exito bloquea accion y muestra confirmacion.

## 6. Componentes de soporte

## Header (`src/components/Header.jsx`)
- Cabecera comun con:
  - titulo del modulo
  - fecha actual formateada
  - boton home
  - boton back opcional

## PrivateRoute (`src/components/PrivateRoute.jsx`)
- Muestra loader mientras `AuthContext.loading`.
- Redirige a `/login` si no hay sesion valida.
- Redirige a `/403` si no cumple permiso de ruta.

## 7. Flujo de sesion y tokens

1. Login exitoso guarda token en `localStorage`.
2. Cada request protegido agrega `Authorization: Bearer <token>`.
3. Si backend responde `401`, se intenta refresh con `/movil/token/refresh/`.
4. Si refresh funciona, se reintenta request original.
5. Si refresh falla, se limpia sesion local y usuario queda desautenticado.

## 8. Requisitos operativos para pruebas

- Navegador con soporte de geolocalizacion.
- Permitir permisos de ubicacion para checadas operativas y eventos OT.
- Dispositivo con camara o posibilidad de adjuntar imagen para evidencias.
- API disponible en `VITE_API_URL`.

## 9. Observaciones tecnicas detectadas

- `OtDetalle.jsx`: en preview de foto salida se usa `foto` en lugar de `fotoSalida`.
- `PrestamoDetalle.jsx`: en pantalla de fallback sin `state.ot` se usa `numero_ot` no definido.
- Varias pantallas dependen de `location.state`; al recargar la URL directa se pierde contexto.

Estas observaciones no impiden documentar el flujo, pero conviene corregirlas para robustez.

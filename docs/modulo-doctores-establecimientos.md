# SCORE 2.0 · Módulo de Establecimientos / Doctores

Documentación funcional y de diseño del módulo **Establecimientos** de SCORE 2.0 y sus submódulos **Administración**, **Doctores**, **Especialidades** y **Ubicación geográfica**.

SCORE es la plataforma núcleo que centraliza, integra y gestiona la información de salud. Este módulo administra la información base que usan los demás: Agendamiento, Referencias, Contrarreferencias, Emergencias y Reportes. Sin establecimientos, doctores y especialidades no se pueden crear cronogramas, asignar citas ni referir pacientes.

---

## 1. Alcance

| Submódulo | Qué gestiona | Se relaciona con |
|---|---|---|
| Administración | Establecimientos de salud: datos, ubicación, especialidades y estado | Doctores, Especialidades, Ubicación geográfica, Referencias |
| Doctores | Profesionales de salud, sus establecimientos y especialidades, su usuario en SCORE y el permiso para referir | Establecimientos, Especialidades, Gestión de usuarios, Agendamiento |
| Especialidades | Catálogo de especialidades y servicios | Establecimientos, Doctores, Agendamiento |
| Ubicación geográfica | Provincias, cantones, parroquias y circuitos (Zona 7) | Establecimientos |

## 2. Navegación

```
Establecimientos
├── Administración          → Listado de establecimientos
├── Doctores                → Listado de doctores
├── Especialidades          → Listado de especialidades
└── Ubicación geográfica    → Listado de parroquias
```

- El menú lateral marca el submenú activo con fondo `Azul/800` y un borde izquierdo de 4 px en `Azul/500`.
- La barra superior muestra la ruta (breadcrumb), por ejemplo: `Establecimientos / Doctores / Editar doctor`.

## 3. Sistema de diseño utilizado

Todas las pantallas usan el sistema de diseño de SCORE 2.0 (página *Design System* del archivo de Figma).

**Componentes**

| Componente | Variantes usadas |
|---|---|
| Botón | Primario, Secundario, Peligro · Default, Disabled |
| Input | Default, Focus, Error, Disabled |
| Select | Default, Focus, Error, Disabled |
| Switch | Activo, Inactivo |
| Toast | Éxito, Error |

**Tokens de color**

| Token | Valor | Uso |
|---|---|---|
| Azul/900 | `#011142` | Menú lateral, títulos |
| Azul/800 | `#011C6B` | Ítem de menú activo |
| Azul/700 | `#01258F` | Encabezados de tabla, etiquetas de especialidad |
| Azul/500 | `#023BE6` | Acción primaria, enlaces |
| Neutro/Fondo | `#F4F6FB` | Fondo de página |
| Neutro/Superficie | `#FFFFFF` | Tarjetas, modales |
| Neutro/Borde | `#D9DEEA` | Bordes y divisores |
| Neutro/Texto | `#0B1220` | Texto principal |
| Neutro/Secundario | `#5B6478` | Texto secundario |
| Estado/Éxito | `#12805C` | Estado *Activo*, avisos de éxito |
| Estado/Error | `#C62828` | Errores, acción *Eliminar* |
| Turno/Referencia | `#E6EDFF` | Fila recién creada, etiquetas |

**Tipografía:** Inter. Los estilos son `SCORE/H1` (28, Semi Bold), `SCORE/H2` (20, Semi Bold), `SCORE/H3` (16, Semi Bold), `SCORE/Body` (14, Regular), `SCORE/Botón` (14, Medium), `SCORE/Label` (12, Medium) y `SCORE/Caption` (12, Regular).

**Formas:** campos y botones con radio 8 px, tarjetas y modales con radio 12 px, etiquetas y estados con radio completo.

## 4. Inventario de pantallas (Figma)

### 4.1 Doctores (13)

| # | Pantalla | Tipo |
|---|---|---|
| 1 | Doctores · Listado y búsqueda | Listado |
| 2 | Doctores · Búsqueda sin resultados | Estado vacío |
| 3 | Doctor · Ficha | Detalle |
| 4 | Crear doctor | Formulario |
| 5 | Crear doctor · Datos incompletos | Validación |
| 6 | Crear doctor · Agregar establecimiento | Modal |
| 7 | Crear doctor · Asignar usuario | Modal |
| 8 | Editar doctor | Formulario |
| 9 | Editar doctor · Agregar especialidad | Modal |
| 10 | Doctores · Doctor creado | Confirmación |
| 11 | Doctores · Desactivar doctor | Modal |
| 12 | Doctores · Eliminar doctor | Modal |
| 13 | Doctores · Doctor eliminado | Confirmación |

### 4.2 Establecimientos · Administración (16)

| # | Pantalla | Tipo |
|---|---|---|
| 1 | Establecimientos · Listado y búsqueda | Listado |
| 2 | Establecimientos · Búsqueda sin resultados | Estado vacío |
| 3 | Establecimiento · Ficha | Detalle |
| 4 | Crear establecimiento | Formulario |
| 5 | Crear establecimiento · Datos incompletos | Validación |
| 6 | Crear establecimiento · Seleccionar parroquia | Modal |
| 7 | Editar establecimiento | Formulario |
| 8 | Editar establecimiento · Agregar especialidad | Modal |
| 9 | Establecimientos · Establecimiento creado | Confirmación |
| 10 | Establecimientos · Desactivar establecimiento | Modal |
| 11 | Establecimientos · Eliminar establecimiento | Modal |
| 12 | Establecimientos · Establecimiento eliminado | Confirmación |

La fila de Establecimientos del archivo de Figma también incluye las pantallas de navegación y estados de apoyo, que se cuentan en el total del módulo.

### 4.3 Especialidades (2) y Ubicación geográfica (2)

| Pantalla | Tipo |
|---|---|
| Especialidades · Listado y búsqueda | Listado |
| Especialidades · Crear especialidad | Modal |
| Ubicación geográfica · Listado y búsqueda | Listado |
| Ubicación geográfica · Crear parroquia | Modal |

## 5. Submódulo Doctores

### 5.1 Listado y búsqueda

- **Indicadores:** doctores registrados, activos, inactivos y sin establecimiento asignado.
- **Filtros:** *Buscar por* (Identificación, Apellidos, Nombres, Código doctor) y *Valor de búsqueda*. Botones **Limpiar** y **Buscar**.
- **Columnas:** Id · Apellidos · Nombres · Identificación · Código doctor · Estado · Acciones.
- **Acciones por fila:** Editar · Desactivar / Activar · Eliminar.
- **Paginación:** 5 registros por página, con el rango y el total.
- **Sin resultados:** mensaje *«No encontramos doctores con esa identificación»* con las acciones *Limpiar búsqueda* y *Crear doctor*.

### 5.2 Formulario (crear / editar)

**Datos generales**

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| Tipo de identificación | Select (Cédula, Pasaporte) | Sí | No editable en *Editar* |
| Identificación | Input + botón *Consultar* | Sí | Cédula de 10 dígitos; única en el sistema; no editable en *Editar* |
| Primer apellido | Input | Sí | |
| Segundo apellido | Input | No | |
| Primer nombre | Input | Sí | |
| Segundo nombre | Input | No | |
| Código doctor | Input | Sí | |
| Correo electrónico | Input | No | Formato de correo válido |
| Género | Select | Sí | |
| Estado civil | Select | No | |
| Nacionalidad | Select | Sí | |

**Información adicional**

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| Nivel de educación | Select (Tercer nivel, Cuarto nivel) | Sí | |
| Estado de educación | Select (Terminado, En curso) | Sí | |
| Celular | Input | No | 10 dígitos |
| Teléfono convencional | Input | No | |

**Panel derecho**

- **Establecimientos asignados:** se debe asignar al menos uno. Cada establecimiento lleva una o más especialidades. Las acciones son *+ Agregar* (modal con el establecimiento y casillas de especialidades), *+ Especialidad* y *Quitar*.
- **Vincular usuario:** el modal *Asignar usuario* busca cuentas de SCORE. Una cuenta que ya está vinculada a otro doctor aparece deshabilitada.
- **Referir a Hospital General:** un switch indica si el profesional puede referir pacientes a Hospitales Generales (Sí / No).

### 5.3 Ficha del doctor

Vista de solo lectura con los datos generales, la información adicional, los establecimientos y especialidades, el usuario vinculado y el permiso de referencia. Incluye **Actividad del mes** (citas atendidas, referencias emitidas y contrarreferencias recibidas) y las acciones *Desactivar* y *Editar doctor*.

### 5.4 Desactivar / Eliminar

- **Desactivar:** pide un *Motivo* obligatorio. El doctor no puede recibir citas ni referencias, y sus datos se conservan. Se puede volver a activar.
- **Eliminar:** pide confirmación con el nombre completo y la identificación. Quita al doctor del listado y de sus establecimientos. No se puede deshacer.

## 6. Submódulo Administración (establecimientos)

### 6.1 Listado y búsqueda

- **Indicadores:** establecimientos registrados, activos, inactivos y sin doctores asignados.
- **Filtros:** Provincia, Cantón, Circuito, Parroquia y Establecimiento (nombre o unicódigo).
- **Columnas:** Id · Establecimiento · Parroquia · Tipo · Entidad · Estado · Acciones.
- **Acciones por fila:** Editar · Desactivar / Activar · Eliminar.

### 6.2 Formulario (crear / editar)

**Datos del establecimiento**

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| Nombre | Input | Sí | |
| Entidad | Select | Sí | |
| Institución | Select | Sí | |
| Unicódigo | Input | Sí | Único; no editable en *Editar* |
| Ámbito | Select (Público, Privado) | Sí | |
| Nivel | Select (Nivel 1, 2, 3) | Sí | |
| Tipo | Select | Sí | |

**Ubicación y contacto**

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| Parroquia | Solo lectura + botón *Seleccionar parroquia* | Sí | Se elige en un modal: Provincia → Cantón → Parroquia |
| Barrio | Input | Sí | |
| Dirección | Input | Sí | |
| Referencia | Input | No | |
| Teléfono | Input | Sí | |
| Horario | Select | Sí | |

**Panel derecho:** *Especialidades que atiende* (al menos una), *Doctores asignados* (solo lectura; los doctores se asignan desde el submódulo Doctores) y *Estado del establecimiento* (switch Activo / Inactivo).

### 6.3 Ficha del establecimiento

Indicadores del establecimiento (doctores asignados, citas del mes, referencias enviadas y recibidas, contrarreferencias), datos, ubicación, especialidades y doctores asignados.

### 6.4 Desactivar / Eliminar

- **Desactivar:** pide un motivo y advierte cuántos doctores y citas programadas se ven afectados. No se pueden agendar nuevas citas ni recibir referencias.
- **Eliminar:** pide confirmación. Quita el establecimiento del listado y los doctores asignados pierden esa asignación.

## 7. Submódulo Especialidades

- **Indicadores:** especialidades registradas, activas, servicios y especialidades sin doctores.
- **Filtros:** Servicio y Especialidad.
- **Columnas:** Id · Especialidad · Servicio · Establecimientos · Doctores · Estado · Acciones.
- **Crear especialidad (modal):** Nombre\*, Servicio\*, Código\*.

## 8. Submódulo Ubicación geográfica

- **Indicadores:** provincias, cantones, parroquias y circuitos.
- **Filtros:** Provincia, Cantón, Circuito y Parroquia.
- **Columnas:** Código · Parroquia · Cantón · Provincia · Circuito · Estado · Acciones.
- **Crear parroquia (modal):** Provincia\*, Cantón\*, Nombre de la parroquia\*, Código\*, Circuito\*.

## 9. Flujos

### 9.1 Crear doctor

```mermaid
flowchart LR
  A[Listado de doctores] -->|Crear doctor| B[Formulario vacío]
  B -->|Agregar establecimiento| C[Modal: establecimiento + especialidades]
  C --> B
  B -->|Asignar usuario| D[Modal: buscar usuario]
  D --> B
  B -->|Guardar| E{¿Datos válidos?}
  E -->|No| F[Campos en rojo + aviso de error]
  F --> B
  E -->|Sí| G[Listado con el doctor nuevo resaltado + aviso de éxito]
```

### 9.2 Eliminar doctor o establecimiento

```mermaid
flowchart LR
  A[Listado] -->|Eliminar| B[Modal de confirmación]
  B -->|Cancelar| A
  B -->|Eliminar| C[Listado sin el registro + aviso de éxito]
```

### 9.3 Crear establecimiento

```mermaid
flowchart LR
  A[Listado de establecimientos] -->|Crear establecimiento| B[Formulario vacío]
  B -->|Seleccionar parroquia| C[Modal: provincia, cantón, parroquia]
  C --> B
  B -->|+ Agregar especialidad| D[Modal: especialidad y servicio]
  D --> B
  B -->|Guardar| E{¿Datos válidos?}
  E -->|No| F[Campos en rojo + aviso de error]
  F --> B
  E -->|Sí| G[Listado con el establecimiento nuevo + aviso de éxito]
```

## 10. Validaciones y mensajes

| Situación | Mensaje |
|---|---|
| Campo obligatorio vacío | «Este campo es obligatorio» (debajo del campo, en rojo) |
| Cédula con un número de dígitos distinto de 10 | «La cédula debe tener 10 dígitos.» |
| Identificación repetida | «Ya existe un doctor con esta identificación.» |
| Correo mal escrito | «El correo no tiene un formato válido.» |
| Celular con un número de dígitos distinto de 10 | «El celular debe tener 10 dígitos.» |
| Sin establecimientos (doctor) | «Agrega al menos un establecimiento para poder guardar.» |
| Sin especialidades (establecimiento) | «Agrega al menos una especialidad para poder guardar.» |
| Modal sin especialidad marcada | «Selecciona al menos una especialidad.» |
| Error al guardar | Toast de error: «No se pudo guardar · Revisa los campos en rojo.» |
| Guardado correcto | Toast de éxito: «Doctor creado · … ya aparece en el listado.» |
| Eliminación correcta | Toast de éxito: «Doctor eliminado · … se quitó del listado.» |

## 11. Reglas de negocio

1. Un doctor debe tener al menos un establecimiento, y cada asignación al menos una especialidad.
2. La identificación del doctor y el unicódigo del establecimiento son únicos y no se editan una vez creados.
3. Un usuario de SCORE solo puede estar vinculado a un doctor.
4. Desactivar conserva los datos y bloquea nuevas citas y referencias. Eliminar quita el registro del listado.
5. Solo los doctores con el permiso *Referir a Hospital General* pueden emitir referencias hacia Hospitales Generales.
6. Un establecimiento debe tener una parroquia válida del catálogo de Ubicación geográfica.
7. Las especialidades que se asignan a un doctor en un establecimiento deben ser de las que atiende ese establecimiento.

## 12. Prototipo de frontend

La carpeta [`frontend/`](../frontend) tiene un prototipo navegable en **TypeScript + HTML** (Vite) con el mismo diseño. Implementa:

- Doctores y Establecimientos: listado, búsqueda, paginación, crear, editar, activar/desactivar y eliminar con confirmación.
- Las validaciones de la sección 10, con mensajes debajo de cada campo y avisos (toasts).
- El modal de establecimientos y especialidades para doctores, y el de selección de parroquia para establecimientos.

Ver [`frontend/README.md`](../frontend/README.md) para ejecutarlo.

# Frontend · Establecimientos / Doctores

Prototipo navegable del módulo en **TypeScript + HTML** (Vite, sin frameworks). Usa los mismos tokens de color, la tipografía Inter y las formas del diseño de SCORE 2.0 en Figma.

## Ejecutar

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173/#doctores` o `http://localhost:5173/#establecimientos`.

Para generar la versión de producción en `dist/`:

```bash
npm run build
```

## Estructura

```
frontend/
├── index.html                 Layout: menú lateral, barra superior y contenedores de modal y toast
└── src/
    ├── main.ts                Enrutador por hash (#doctores, #establecimientos, /nuevo, /editar/:id)
    ├── styles.css             Tokens y componentes del sistema de diseño
    ├── types.ts               Modelos Doctor, Establecimiento y Asignacion
    ├── data.ts                Datos de ejemplo y catálogos (Zona 7, especialidades, opciones)
    ├── store.ts               Colecciones en memoria (reemplazables por el API)
    ├── validation.ts          Reglas de validación de los formularios
    ├── ui.ts                  Campos, modales, toasts, paginador e indicadores
    └── views/
        ├── doctores.ts        Listado, búsqueda, crear/editar, asignaciones, usuario, eliminar
        └── establecimientos.ts Listado con filtros, crear/editar, parroquia, especialidades, eliminar
```

## Qué se puede probar

- **Crear doctor:** al pulsar *Guardar* con el formulario vacío, los campos obligatorios se marcan en rojo. Al completarlos y agregar un establecimiento, el doctor aparece resaltado al inicio del listado.
- **Eliminar:** pide confirmación y quita el registro del listado.
- **Desactivar:** pide un motivo obligatorio.
- **Establecimientos:** filtros en cascada Provincia → Cantón → Parroquia, y el modal *Seleccionar parroquia*.

Los datos viven en memoria: al recargar la página se restauran los datos de ejemplo.

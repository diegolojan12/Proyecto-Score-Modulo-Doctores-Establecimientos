# Proyecto SCORE 2.0 · Módulo Establecimientos / Doctores

Diseño, documentación y prototipo de frontend del módulo **Establecimientos** de SCORE 2.0 (submódulos Administración, Doctores, Especialidades y Ubicación geográfica).

## Contenido

| Ruta | Descripción |
|---|---|
| [`docs/modulo-doctores-establecimientos.md`](docs/modulo-doctores-establecimientos.md) | Documentación del módulo: alcance, navegación, pantallas, campos, flujos, validaciones y reglas de negocio |
| [`frontend/`](frontend) | Prototipo en TypeScript + HTML con el diseño de SCORE |

## Pantallas en Figma

Las pantallas están en el archivo de diseño de SCORE 2.0 y siguen el sistema de diseño del proyecto: colores, tipografía Inter, componentes y radios.

- **Doctores:** listado, búsqueda sin resultados, ficha, crear, editar, datos incompletos, agregar establecimiento, asignar usuario, agregar especialidad, desactivar, eliminar y confirmaciones.
- **Establecimientos:** listado, búsqueda sin resultados, ficha, crear, editar, datos incompletos, seleccionar parroquia, agregar especialidad, desactivar, eliminar y confirmaciones.
- **Especialidades** y **Ubicación geográfica:** listado y crear.

## Prototipo rápido

```bash
cd frontend
npm install
npm run dev
```

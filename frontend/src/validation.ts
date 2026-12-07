import type { Doctor, Establecimiento, Errores } from './types';
import { doctores, establecimientos } from './store';

export const MSG_OBLIGATORIO = 'Este campo es obligatorio';
const reCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const soloDigitos = /^\d+$/;

function requeridos<T>(datos: T, campos: (keyof T)[], errores: Errores): void {
  for (const c of campos) {
    const v = datos[c];
    if (v === undefined || v === null || String(v).trim() === '') errores[c as string] = MSG_OBLIGATORIO;
  }
}

export function validarDoctor(d: Omit<Doctor, 'id'>, idActual?: number): Errores {
  const e: Errores = {};
  requeridos(d, ['tipoIdentificacion', 'identificacion', 'primerApellido', 'primerNombre', 'codigo',
    'genero', 'nacionalidad', 'nivelEducacion', 'estadoEducacion'], e);

  if (!e.identificacion) {
    if (d.tipoIdentificacion === 'Cédula' && !(soloDigitos.test(d.identificacion) && d.identificacion.length === 10)) {
      e.identificacion = 'La cédula debe tener 10 dígitos.';
    } else if (doctores.todos().some((x) => x.identificacion === d.identificacion && x.id !== idActual)) {
      e.identificacion = 'Ya existe un doctor con esta identificación.';
    }
  }
  if (d.correo && !reCorreo.test(d.correo)) e.correo = 'El correo no tiene un formato válido.';
  if (d.celular && !(soloDigitos.test(d.celular) && d.celular.length === 10)) e.celular = 'El celular debe tener 10 dígitos.';
  if (d.asignaciones.length === 0) e.asignaciones = 'Agrega al menos un establecimiento para poder guardar.';
  return e;
}

export function validarEstablecimiento(x: Omit<Establecimiento, 'id'>, idActual?: number): Errores {
  const e: Errores = {};
  requeridos(x, ['nombre', 'entidad', 'institucion', 'unicodigo', 'ambito', 'nivel', 'tipo',
    'parroquia', 'barrio', 'direccion', 'telefono', 'horario'], e);
  if (!e.unicodigo && establecimientos.todos().some((y) => y.unicodigo === x.unicodigo && y.id !== idActual)) {
    e.unicodigo = 'Ya existe un establecimiento con este unicódigo.';
  }
  if (!e.telefono && !(soloDigitos.test(x.telefono) && x.telefono.length >= 7 && x.telefono.length <= 10)) {
    e.telefono = 'Ingresa un teléfono válido.';
  }
  if (x.especialidades.length === 0) e.especialidades = 'Agrega al menos una especialidad para poder guardar.';
  return e;
}

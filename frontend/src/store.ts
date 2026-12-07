import type { Doctor, Establecimiento } from './types';
import { doctoresIniciales, establecimientosIniciales } from './data';

/** Colección en memoria. En producción se reemplaza por llamadas al API de SCORE. */
export class Coleccion<T extends { id: number }> {
  private items: T[];
  private seq: number;

  constructor(iniciales: T[]) {
    this.items = structuredClone(iniciales);
    this.seq = Math.max(0, ...iniciales.map((i) => i.id));
  }

  todos(): T[] { return this.items; }
  obtener(id: number): T | undefined { return this.items.find((i) => i.id === id); }

  crear(datos: Omit<T, 'id'>): T {
    const nuevo = { ...datos, id: ++this.seq } as T;
    this.items.unshift(nuevo);
    return nuevo;
  }

  actualizar(id: number, cambios: Partial<T>): void {
    const item = this.obtener(id);
    if (item) Object.assign(item, cambios);
  }

  eliminar(id: number): void {
    this.items = this.items.filter((i) => i.id !== id);
  }
}

export const doctores = new Coleccion<Doctor>(doctoresIniciales);
export const establecimientos = new Coleccion<Establecimiento>(establecimientosIniciales);

/** Al eliminar un establecimiento, los doctores pierden esa asignación. */
export function eliminarEstablecimiento(id: number): void {
  establecimientos.eliminar(id);
  for (const d of doctores.todos()) {
    d.asignaciones = d.asignaciones.filter((a) => a.establecimientoId !== id);
  }
}

export function doctoresDe(establecimientoId: number): Doctor[] {
  return doctores.todos().filter((d) => d.asignaciones.some((a) => a.establecimientoId === establecimientoId));
}

export function nombreCompleto(d: Doctor): string {
  return [d.primerNombre, d.segundoNombre, d.primerApellido, d.segundoApellido].filter(Boolean).join(' ');
}

export type Estado = 'Activo' | 'Inactivo';

export interface Asignacion {
  establecimientoId: number;
  especialidades: string[];
}

export interface Doctor {
  id: number;
  tipoIdentificacion: 'Cédula' | 'Pasaporte';
  identificacion: string;
  primerApellido: string;
  segundoApellido: string;
  primerNombre: string;
  segundoNombre: string;
  codigo: string;
  correo: string;
  genero: string;
  estadoCivil: string;
  nacionalidad: string;
  nivelEducacion: string;
  estadoEducacion: string;
  celular: string;
  telefono: string;
  asignaciones: Asignacion[];
  usuario: string | null;
  refiereHospitalGeneral: boolean;
  estado: Estado;
}

export interface Establecimiento {
  id: number;
  nombre: string;
  entidad: string;
  institucion: string;
  unicodigo: string;
  ambito: 'Público' | 'Privado';
  nivel: string;
  tipo: string;
  provincia: string;
  canton: string;
  parroquia: string;
  barrio: string;
  direccion: string;
  referencia: string;
  telefono: string;
  horario: string;
  especialidades: string[];
  estado: Estado;
}

export type Errores = Record<string, string>;

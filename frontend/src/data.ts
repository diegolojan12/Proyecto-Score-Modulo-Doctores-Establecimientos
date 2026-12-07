import type { Doctor, Establecimiento } from './types';

export const ESPECIALIDADES = [
  'Medicina general', 'Medicina familiar', 'Pediatría', 'Ginecología',
  'Odontología', 'Psicología', 'Cardiología', 'Traumatología',
];

/** Catálogo de Ubicación geográfica (Zona 7) usado por el modal de parroquia. */
export const UBICACION: Record<string, Record<string, string[]>> = {
  'Loja': {
    'Loja': ['El Sagrario', 'San Sebastián', 'Sucre', 'El Valle', 'Vilcabamba'],
    'Catamayo': ['Catamayo', 'San Pedro de la Bendita'],
    'Saraguro': ['Saraguro', 'San Lucas'],
  },
  'El Oro': {
    'Machala': ['Machala', 'Puerto Bolívar', 'El Cambio'],
    'Pasaje': ['Pasaje', 'Buenavista'],
  },
  'Zamora Chinchipe': {
    'Zamora': ['Zamora', 'Cumbaratza'],
    'Yantzaza': ['Yantzaza', 'Los Encuentros'],
  },
};

export const OPCIONES = {
  tipoIdentificacion: ['Cédula', 'Pasaporte'],
  genero: ['Femenino', 'Masculino'],
  estadoCivil: ['Soltero/a', 'Casado/a', 'Divorciado/a', 'Viudo/a', 'Unión de hecho'],
  nacionalidad: ['Ecuatoriana', 'Colombiana', 'Peruana', 'Venezolana', 'Otra'],
  nivelEducacion: ['Tercer nivel', 'Cuarto nivel'],
  estadoEducacion: ['Terminado', 'En curso'],
  entidad: ['Ministerio de Salud Pública', 'IESS', 'ISSFA', 'ISSPOL', 'Red privada'],
  institucion: ['MSP', 'IESS', 'Privada'],
  ambito: ['Público', 'Privado'],
  nivel: ['Nivel 1', 'Nivel 2', 'Nivel 3'],
  tipo: ['Centro de salud tipo A', 'Centro de salud tipo B', 'Centro de salud tipo C', 'Hospital básico', 'Hospital general'],
  horario: ['08:00 – 17:00', '08:00 – 20:00', '24 horas'],
};

export const establecimientosIniciales: Establecimiento[] = [
  { id: 1, nombre: 'Centro de Salud N.º 1 Loja', entidad: 'Ministerio de Salud Pública', institucion: 'MSP', unicodigo: '001234', ambito: 'Público', nivel: 'Nivel 1', tipo: 'Centro de salud tipo C', provincia: 'Loja', canton: 'Loja', parroquia: 'El Sagrario', barrio: 'Centro', direccion: 'Av. Universitaria y 10 de Agosto', referencia: 'Frente al parque central', telefono: '072570100', horario: '24 horas', especialidades: ['Medicina general', 'Pediatría', 'Ginecología', 'Odontología'], estado: 'Activo' },
  { id: 2, nombre: 'Hospital General Isidro Ayora', entidad: 'Ministerio de Salud Pública', institucion: 'MSP', unicodigo: '001301', ambito: 'Público', nivel: 'Nivel 2', tipo: 'Hospital general', provincia: 'Loja', canton: 'Loja', parroquia: 'Sucre', barrio: 'San Sebastián', direccion: 'Av. Manuel Agustín Aguirre', referencia: '', telefono: '072570540', horario: '24 horas', especialidades: ['Cardiología', 'Traumatología', 'Pediatría', 'Ginecología'], estado: 'Activo' },
  { id: 3, nombre: 'Centro de Salud Vilcabamba', entidad: 'Ministerio de Salud Pública', institucion: 'MSP', unicodigo: '001452', ambito: 'Público', nivel: 'Nivel 1', tipo: 'Centro de salud tipo A', provincia: 'Loja', canton: 'Loja', parroquia: 'Vilcabamba', barrio: 'Central', direccion: 'Calle Bolívar y Sucre', referencia: 'Junto a la iglesia', telefono: '072640188', horario: '08:00 – 17:00', especialidades: ['Medicina general', 'Odontología'], estado: 'Activo' },
  { id: 4, nombre: 'Centro de Salud Catamayo', entidad: 'Ministerio de Salud Pública', institucion: 'MSP', unicodigo: '001520', ambito: 'Público', nivel: 'Nivel 1', tipo: 'Centro de salud tipo B', provincia: 'Loja', canton: 'Catamayo', parroquia: 'Catamayo', barrio: 'La Vega', direccion: 'Av. Isidro Ayora', referencia: '', telefono: '072677022', horario: '08:00 – 20:00', especialidades: ['Medicina general', 'Medicina familiar', 'Psicología'], estado: 'Inactivo' },
  { id: 5, nombre: 'Centro de Salud Machala Norte', entidad: 'Ministerio de Salud Pública', institucion: 'MSP', unicodigo: '002110', ambito: 'Público', nivel: 'Nivel 1', tipo: 'Centro de salud tipo B', provincia: 'El Oro', canton: 'Machala', parroquia: 'Machala', barrio: 'Las Brisas', direccion: 'Av. 25 de Junio', referencia: '', telefono: '072930411', horario: '08:00 – 20:00', especialidades: ['Medicina general', 'Pediatría'], estado: 'Activo' },
  { id: 6, nombre: 'Centro de Salud Zamora', entidad: 'Ministerio de Salud Pública', institucion: 'MSP', unicodigo: '003005', ambito: 'Público', nivel: 'Nivel 1', tipo: 'Centro de salud tipo A', provincia: 'Zamora Chinchipe', canton: 'Zamora', parroquia: 'Zamora', barrio: 'Central', direccion: 'Calle Diego de Vaca', referencia: '', telefono: '072605133', horario: '08:00 – 17:00', especialidades: ['Medicina general'], estado: 'Activo' },
];

const base = {
  segundoApellido: '', segundoNombre: '', correo: '', estadoCivil: 'Soltero/a',
  nacionalidad: 'Ecuatoriana', nivelEducacion: 'Tercer nivel', estadoEducacion: 'Terminado',
  celular: '', telefono: '', usuario: null, refiereHospitalGeneral: false,
  tipoIdentificacion: 'Cédula' as const,
};

export const doctoresIniciales: Doctor[] = [
  { ...base, id: 1, identificacion: '1104587321', primerApellido: 'Jaramillo', segundoApellido: 'Ochoa', primerNombre: 'María', segundoNombre: 'Fernanda', codigo: 'MD-0412', correo: 'mjaramillo@salud.gob.ec', genero: 'Femenino', nivelEducacion: 'Cuarto nivel', celular: '0987451230', asignaciones: [{ establecimientoId: 1, especialidades: ['Pediatría'] }], usuario: 'mjaramillo', refiereHospitalGeneral: true, estado: 'Activo' },
  { ...base, id: 2, identificacion: '1103346587', primerApellido: 'Castillo', segundoApellido: 'Ruiz', primerNombre: 'Jorge', segundoNombre: 'Luis', codigo: 'MD-0388', genero: 'Masculino', asignaciones: [{ establecimientoId: 2, especialidades: ['Cardiología'] }], estado: 'Activo' },
  { ...base, id: 3, identificacion: '1105896324', primerApellido: 'Granda', primerNombre: 'Andrea', segundoNombre: 'Paola', codigo: 'MD-0501', genero: 'Femenino', asignaciones: [{ establecimientoId: 1, especialidades: ['Medicina general', 'Medicina familiar'] }], estado: 'Activo' },
  { ...base, id: 4, identificacion: '0702145896', primerApellido: 'Romero', segundoApellido: 'Aguilar', primerNombre: 'Carlos', codigo: 'MD-0277', genero: 'Masculino', asignaciones: [{ establecimientoId: 5, especialidades: ['Medicina general'] }], estado: 'Inactivo' },
  { ...base, id: 5, identificacion: '1104012587', primerApellido: 'Ordóñez', primerNombre: 'Lucía', codigo: 'MD-0455', genero: 'Femenino', asignaciones: [{ establecimientoId: 3, especialidades: ['Odontología'] }], estado: 'Activo' },
  { ...base, id: 6, identificacion: '1900458712', primerApellido: 'Paqui', segundoApellido: 'Tene', primerNombre: 'Diego', codigo: 'MD-0519', genero: 'Masculino', asignaciones: [{ establecimientoId: 6, especialidades: ['Medicina general'] }], estado: 'Activo' },
  { ...base, id: 7, identificacion: '1102598741', primerApellido: 'Valarezo', primerNombre: 'Sofía', codigo: 'MD-0233', genero: 'Femenino', asignaciones: [{ establecimientoId: 2, especialidades: ['Ginecología'] }], refiereHospitalGeneral: true, estado: 'Activo' },
];

export const USUARIOS = ['mjaramillo', 'jcastillo', 'agranda', 'cromero', 'lordonez', 'dpaqui', 'svalarezo', 'admin.loja'];

import { RolPersona, TipoDocumento } from '../personas/persona.model';

// ---------- Usuarios del sistema ----------
// Un usuario es una PERSONA del Registro Central (Módulo 6) con rol "Usuario Sistema"
// a la que se le habilitó un acceso (usuario + contraseña). Los datos personales
// (nombre, correo, documento, roles) se leen de ese registro: aquí no se vuelven a pedir.
export type EstadoUsuario = 'ACTIVO' | 'INACTIVO';

export interface Usuario {
  id: number;
  personaId: number;
  tipoDocumento: TipoDocumento;
  documento: string;
  nombre: string;
  email: string;
  roles: RolPersona[]; // roles de la persona en el Módulo 6 (solo lectura)
  username: string;
  estado: EstadoUsuario;
  fechaRegistro: string; // YYYY-MM-DD
}

// Habilitar el acceso de una persona (la contraseña viaja solo al crear / cambiar)
export interface DatosUsuarioNuevo {
  personaId: number;
  username: string;
  password: string;
  estado: EstadoUsuario;
}

export interface DatosUsuarioEdicion {
  estado: EstadoUsuario;
  password?: string; // vacío = no cambiar
}

// ---------- Catálogo de módulos y menús ----------
export interface MenuModulo {
  id: number;
  nombre: string;
  ruta: string;
}

export interface Modulo {
  id: number;
  nombre: string;
  icono: string; // nombre de icono, ej. "fa-cubes" (el backend lo guarda tal cual)
  descripcion: string;
  menus: MenuModulo[];
}

export type DatosModulo = Pick<Modulo, 'nombre' | 'icono' | 'descripcion'>;
export type DatosMenu = Pick<MenuModulo, 'nombre' | 'ruta'>;

// ---------- Permisos con vigencia temporal ----------
export type AccionPermiso = 'LECTURA' | 'ESCRITURA' | 'MODIFICAR' | 'ELIMINAR';
export type EstadoPermiso = 'VIGENTE' | 'EXPIRADO' | 'PROGRAMADO';

export interface Permiso {
  id: number;
  usuarioId: number;
  usuarioNombre: string;
  menuId: number;
  menuNombre: string;
  acciones: AccionPermiso[];
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string; // YYYY-MM-DD
}

export type DatosPermiso = Pick<
  Permiso,
  'usuarioId' | 'menuId' | 'acciones' | 'fechaInicio' | 'fechaFin'
>;

// ---------- Panel principal ----------
export type EstadoRegistro = 'EXITO' | 'PENDIENTE' | 'FALLIDO';

export interface RegistroBitacora {
  id: number;
  usuario: string;
  accion: string;
  menu: string;
  fecha: string; // ISO 8601
  estado: EstadoRegistro;
}

export interface DashboardAdministracion {
  totalUsuarios: number;
  variacionMes: number; // % respecto al mes anterior
  modulosActivos: number;
  permisosAsignados: number;
  accesosVigentes: number;
  bitacora: RegistroBitacora[];
}

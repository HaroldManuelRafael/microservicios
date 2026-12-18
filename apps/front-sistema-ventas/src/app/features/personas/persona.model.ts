export type TipoPersona = 'NATURAL' | 'JURIDICA';
export type TipoDocumento = 'DNI' | 'CE' | 'RUC';
// Código de un rol del catálogo (ver rol.model.ts). Ya no es una lista fija.
export type RolPersona = string;
export type EstadoPersona = 'ACTIVO' | 'INACTIVO';

export interface Persona {
  id: number;
  tipoDocumento: TipoDocumento;
  documento: string;
  nombre: string; // texto para mostrar: nombre completo o razón social
  nombres?: string; // solo personas naturales
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  tipo: TipoPersona;
  email: string;
  telefono: string;
  direccion?: string;
  roles: RolPersona[];
  estado: EstadoPersona;
}

// Lo que envían los formularios: el backend asigna `id` y `estado`
export type NuevaPersona = Omit<Persona, 'id' | 'estado'>;

// Respuesta de la consulta a RENIEC / SUNAT
export interface ConsultaDocumento {
  nombre: string;
  direccion?: string;
}

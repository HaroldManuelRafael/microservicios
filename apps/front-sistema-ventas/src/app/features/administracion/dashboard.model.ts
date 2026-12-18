export type EstadoRegistro = 'EXITO' | 'PENDIENTE' | 'FALLIDO';

export interface RegistroBitacora {
  id: number;
  usuario: string;
  accion: string;
  menu: string;
  fecha: string; // ISO 8601
  estado: EstadoRegistro;
}

export interface KpisPersonas {
  totalPersonas: number;
  variacionMes: number;
  naturales: number;
  juridicas: number;
  previosPendientes: number;
}

export interface DashboardPersonas {
  kpis: KpisPersonas;
  bitacora: RegistroBitacora[];
}
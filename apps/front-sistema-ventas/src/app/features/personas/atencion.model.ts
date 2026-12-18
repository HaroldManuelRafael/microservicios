import { TipoDocumento } from './persona.model';

export type TipoAtencion = 'VENTA' | 'NOTA_CREDITO' | 'NOTA_DEBITO' | 'CONSULTA' | 'RECLAMO';
export type CanalAtencion = 'PRESENCIAL' | 'TELEFONICO' | 'VIRTUAL';

// Una atención realizada a una persona ya registrada en el Registro Central
export interface Atencion {
  id: number;
  personaId: number;
  tipoDocumento: TipoDocumento;
  documento: string;
  nombre: string;
  tipo: TipoAtencion;
  canal: CanalAtencion;
  referencia?: string; // N.º de comprobante o expediente (opcional)
  monto?: number; // importe asociado, si aplica
  detalle?: string;
  fecha: string; // ISO 8601
  atendidoPor: string;
}

// Lo que envía el formulario: el backend asigna id, fecha y quién atendió
export type NuevaAtencion = Pick<Atencion, 'personaId' | 'tipo' | 'canal'> &
  Partial<Pick<Atencion, 'referencia' | 'monto' | 'detalle'>>;

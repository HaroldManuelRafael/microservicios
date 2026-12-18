import { CanalAtencion, TipoAtencion } from './atencion.model';

// Clases completas (para que Tailwind las detecte)
export const TIPOS_ATENCION: { valor: TipoAtencion; texto: string; clases: string }[] = [
  { valor: 'VENTA', texto: 'Venta', clases: 'bg-emerald-100 text-emerald-800' },
  { valor: 'NOTA_CREDITO', texto: 'Nota de Crédito', clases: 'bg-amber-100 text-amber-800' },
  { valor: 'NOTA_DEBITO', texto: 'Nota de Débito', clases: 'bg-rose-100 text-rose-800' },
  { valor: 'CONSULTA', texto: 'Consulta', clases: 'bg-sky-100 text-sky-800' },
  { valor: 'RECLAMO', texto: 'Reclamo', clases: 'bg-violet-100 text-violet-800' },
];

export const TIPO_ATENCION_UI = Object.fromEntries(
  TIPOS_ATENCION.map((t) => [t.valor, t]),
) as Record<TipoAtencion, (typeof TIPOS_ATENCION)[number]>;

export const CANALES_ATENCION: { valor: CanalAtencion; texto: string }[] = [
  { valor: 'PRESENCIAL', texto: 'Presencial' },
  { valor: 'TELEFONICO', texto: 'Telefónico' },
  { valor: 'VIRTUAL', texto: 'Virtual' },
];

export const CANAL_TEXTO = Object.fromEntries(
  CANALES_ATENCION.map((c) => [c.valor, c.texto]),
) as Record<CanalAtencion, string>;

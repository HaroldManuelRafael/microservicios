import { AbstractControl, ValidationErrors } from '@angular/forms';
import {
  AccionPermiso,
  EstadoPermiso,
  EstadoRegistro,
  EstadoUsuario,
} from './administracion.model';

export const ESTADO_USUARIO_UI: Record<EstadoUsuario, { texto: string; clases: string }> = {
  ACTIVO: { texto: 'Activo', clases: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
  INACTIVO: { texto: 'Inactivo', clases: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200' },
};

export const ACCIONES: { valor: AccionPermiso; texto: string }[] = [
  { valor: 'LECTURA', texto: 'Lectura' },
  { valor: 'ESCRITURA', texto: 'Escritura' },
  { valor: 'MODIFICAR', texto: 'Modificar' },
  { valor: 'ELIMINAR', texto: 'Eliminar' },
];

export const ACCION_TEXTO: Record<AccionPermiso, string> = {
  LECTURA: 'Lectura',
  ESCRITURA: 'Escritura',
  MODIFICAR: 'Modificar',
  ELIMINAR: 'Eliminar',
};

export const ESTADO_PERMISO_UI: Record<EstadoPermiso, { texto: string; clases: string }> = {
  VIGENTE: { texto: 'Vigente', clases: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
  EXPIRADO: { texto: 'Expirado', clases: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200' },
  PROGRAMADO: { texto: 'Programado', clases: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200' },
};

export const ESTADO_REGISTRO_UI: Record<EstadoRegistro, { texto: string; clases: string; punto: string }> = {
  EXITO: { texto: 'Éxito', clases: 'bg-emerald-50 text-emerald-700', punto: 'bg-emerald-500' },
  PENDIENTE: { texto: 'Pendiente', clases: 'bg-amber-50 text-amber-700', punto: 'bg-amber-500' },
  FALLIDO: { texto: 'Fallido', clases: 'bg-rose-50 text-rose-600', punto: 'bg-rose-500' },
};

// Las dos contraseñas deben coincidir
export const contrasenasCoinciden = (g: AbstractControl): ValidationErrors | null => {
  const a = g.get('password')?.value as string;
  const b = g.get('confirmar')?.value as string;
  return a !== b ? { noCoinciden: true } : null;
};

// Hoy en formato YYYY-MM-DD (hora local, no UTC)
export const hoyISO = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
};

// Vigencia evaluada contra la fecha de hoy (las fechas ISO se comparan como texto)
export const estadoDePermiso = (inicio: string, fin: string, hoy = hoyISO()): EstadoPermiso =>
  hoy < inicio ? 'PROGRAMADO' : hoy > fin ? 'EXPIRADO' : 'VIGENTE';

// Validador de grupo: la fecha fin no puede ser anterior a la de inicio
export const rangoFechasValido = (g: AbstractControl): ValidationErrors | null => {
  const inicio = g.get('fechaInicio')?.value as string;
  const fin = g.get('fechaFin')?.value as string;
  return inicio && fin && fin < inicio ? { rangoInvalido: true } : null;
};

// "Hace 5 minutos", "Hace 2 horas", "Hace 3 días"
export const haceTiempo = (iso: string): string => {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (min < 1) return 'Hace un instante';
  if (min < 60) return `Hace ${min} ${min === 1 ? 'minuto' : 'minutos'}`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} ${h === 1 ? 'hora' : 'horas'}`;
  const d = Math.round(h / 24);
  return `Hace ${d} ${d === 1 ? 'día' : 'días'}`;
};

import { ColorRol } from './rol.model';

// Clases completas (para que Tailwind las detecte)
export const COLORES_ROL: { valor: ColorRol; texto: string; badge: string; punto: string }[] = [
  { valor: 'emerald', texto: 'Verde', badge: 'bg-emerald-100 text-emerald-800', punto: 'bg-emerald-500' },
  { valor: 'amber', texto: 'Ámbar', badge: 'bg-amber-100 text-amber-800', punto: 'bg-amber-500' },
  { valor: 'blue', texto: 'Azul', badge: 'bg-blue-100 text-blue-800', punto: 'bg-blue-500' },
  { valor: 'violet', texto: 'Violeta', badge: 'bg-violet-100 text-violet-800', punto: 'bg-violet-500' },
  { valor: 'rose', texto: 'Rojo', badge: 'bg-rose-100 text-rose-800', punto: 'bg-rose-500' },
  { valor: 'sky', texto: 'Celeste', badge: 'bg-sky-100 text-sky-800', punto: 'bg-sky-500' },
  { valor: 'teal', texto: 'Turquesa', badge: 'bg-teal-100 text-teal-800', punto: 'bg-teal-500' },
  { valor: 'slate', texto: 'Gris', badge: 'bg-slate-200 text-slate-700', punto: 'bg-slate-500' },
];

export const BADGE_ROL = Object.fromEntries(COLORES_ROL.map((c) => [c.valor, c.badge])) as Record<
  ColorRol,
  string
>;

// "Atención Especial" → "ATENCION_ESPECIAL" (sugerencia de código a partir del nombre)
export const codigoDesdeNombre = (nombre: string) =>
  nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 20);

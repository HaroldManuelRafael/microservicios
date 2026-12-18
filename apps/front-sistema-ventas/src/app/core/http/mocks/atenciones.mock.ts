import { Atencion, NuevaAtencion } from '../../../features/personas/atencion.model';
import { personasMockDb } from './personas.mock';

const haceMin = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

// "Base de datos" en memoria: se reinicia al recargar la página (F5)
const BD: Omit<Atencion, 'tipoDocumento' | 'documento' | 'nombre'>[] = [
  { id: 4, personaId: 2, tipo: 'NOTA_CREDITO', canal: 'VIRTUAL', referencia: 'FC01-000231', monto: 450, detalle: 'Devolución parcial de mercadería.', fecha: haceMin(40), atendidoPor: 'Kuking Ñahui' },
  { id: 3, personaId: 1, tipo: 'VENTA', canal: 'PRESENCIAL', referencia: 'F001-004582', monto: 1280.5, detalle: 'Venta al contado.', fecha: haceMin(180), atendidoPor: 'Kuking Ñahui' },
  { id: 2, personaId: 3, tipo: 'CONSULTA', canal: 'TELEFONICO', detalle: 'Consulta por estado de cuenta.', fecha: haceMin(1500), atendidoPor: 'Kuking Ñahui' },
  { id: 1, personaId: 4, tipo: 'NOTA_DEBITO', canal: 'PRESENCIAL', referencia: 'FD01-000012', monto: 85, detalle: 'Intereses por mora.', fecha: haceMin(2900), atendidoPor: 'Kuking Ñahui' },
];

// Cada atención se muestra con los datos actuales de la persona (Registro Central)
const completar = (a: (typeof BD)[number]): Atencion => {
  const p = personasMockDb.buscarPorId(a.personaId);
  return {
    ...a,
    tipoDocumento: p?.tipoDocumento ?? 'DNI',
    documento: p?.documento ?? '—',
    nombre: p?.nombre ?? '(persona eliminada)',
  };
};

export const atencionesMockDb = {
  listar: (): Atencion[] => BD.map(completar),

  // null si la persona no existe
  registrar: (datos: NuevaAtencion): Atencion | null => {
    if (!personasMockDb.buscarPorId(datos.personaId)) return null;
    const nueva = {
      ...datos,
      id: Math.max(0, ...BD.map((a) => a.id)) + 1,
      fecha: new Date().toISOString(),
      atendidoPor: 'Kuking Ñahui',
    };
    BD.unshift(nueva);
    return completar(nueva);
  },
};

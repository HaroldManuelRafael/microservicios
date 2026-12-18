import {
  ConsultaDocumento,
  NuevaPersona,
  Persona,
  RolPersona,
  TipoDocumento,
} from '../../../features/personas/persona.model';

// "Base de datos" en memoria: se reinicia al recargar la página (F5)
const BD: Persona[] = [
  {
    id: 1,
    tipoDocumento: 'DNI',
    documento: '45891234',
    nombre: 'Carlos Eduardo Mendoza Vía',
    tipo: 'NATURAL',
    email: 'carlos.mendoza@empresa.com',
    telefono: '987123456',
    roles: ['CLIENTE', 'USUARIO'],
    estado: 'ACTIVO',
  },
  {
    id: 2,
    tipoDocumento: 'RUC',
    documento: '20600123456',
    nombre: 'Inversiones & Logística Global S.A.C.',
    tipo: 'JURIDICA',
    email: 'contacto@global.com',
    telefono: '01-4567890',
    roles: ['CLIENTE', 'PROVEEDOR'],
    estado: 'ACTIVO',
  },
  {
    id: 3,
    tipoDocumento: 'DNI',
    documento: '71234567',
    nombre: 'Ana María Torres Ríos',
    tipo: 'NATURAL',
    email: 'ana.torres@gmail.com',
    telefono: '912345678',
    roles: ['CLIENTE'],
    estado: 'ACTIVO',
  },
  {
    id: 4,
    tipoDocumento: 'DNI',
    documento: '10987654',
    nombre: 'Roberto Gómez Bolaños',
    tipo: 'NATURAL',
    email: 'roberto.gomez@empresa.com',
    telefono: '955443322',
    roles: ['USUARIO'],
    estado: 'ACTIVO',
  },
];

export const personasMockDb = {
  listar: (): Persona[] => [...BD],

  existe: (tipoDocumento: TipoDocumento, documento: string): boolean =>
    BD.some((p) => p.tipoDocumento === tipoDocumento && p.documento === documento),

  buscarPorId: (id: number): Persona | null => BD.find((p) => p.id === id) ?? null,

  buscarPorDocumento: (documento: string): Persona | null =>
    BD.find((p) => p.documento === documento) ?? null,

  crear: (datos: NuevaPersona): Persona => {
    const nueva: Persona = {
      ...datos,
      id: Math.max(0, ...BD.map((p) => p.id)) + 1,
      estado: 'ACTIVO',
    };
    BD.unshift(nueva);
    return nueva;
  },

  actualizarRoles: (id: number, roles: RolPersona[]): Persona | null => {
    const i = BD.findIndex((p) => p.id === id);
    if (i < 0) return null;
    BD[i] = { ...BD[i], roles };
    return BD[i];
  },
};

// Simulación de RENIEC / SUNAT: documentos que "existen" en los padrones
const PADRON: Record<string, ConsultaDocumento> = {
  '46875253': { nombre: 'Luis Fernando Quispe Huamán', direccion: 'Jr. Los Cedros 120, Urb. Santa Rosa' },
  '40123456': { nombre: 'María Elena Rojas Salazar', direccion: 'Av. Los Olivos 455' },
  '45891234': { nombre: 'Carlos Eduardo Mendoza Vía' },
  '20512345678': { nombre: 'Comercial Andes del Perú S.A.C.', direccion: 'Av. Los Incas 450, Urb. Industrial' },
  '20600123456': { nombre: 'Inversiones & Logística Global S.A.C.', direccion: 'Calle Comercio 890, Of. 301' },
};

export function consultarPadronMock(tipo: TipoDocumento, numero: string): ConsultaDocumento | null {
  if (tipo === 'CE') return null; // el carné de extranjería no tiene consulta en línea
  return PADRON[numero] ?? null;
}

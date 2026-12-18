import { DatosRol, RolCatalogo } from '../../../features/personas/rol.model';
import { personasMockDb } from './personas.mock';

// "Base de datos" en memoria: se reinicia al recargar la página (F5)
const BD: RolCatalogo[] = [
  { id: 1, codigo: 'CLIENTE', nombre: 'Cliente', descripcion: 'Compradores y receptores de atención comercial (ventas, notas, consultas).', color: 'emerald', estado: 'ACTIVO', sistema: true },
  { id: 2, codigo: 'USUARIO', nombre: 'Usuario Sistema', descripcion: 'Personal con acceso interno al sistema. El acceso se habilita en el Módulo 1.', color: 'amber', estado: 'ACTIVO', sistema: true },
  { id: 3, codigo: 'PROVEEDOR', nombre: 'Proveedor', descripcion: 'Empresas o personas que abastecen bienes y servicios.', color: 'blue', estado: 'ACTIVO', sistema: true },
];

export type ResultadoEliminar = 'ok' | 'no-existe' | 'sistema' | 'en-uso';

export const rolesMockDb = {
  listar: (): RolCatalogo[] => BD.map((r) => ({ ...r })),

  codigoEnUso: (codigo: string, exceptoId?: number) =>
    BD.some((r) => r.codigo === codigo && r.id !== exceptoId),

  crear: (datos: DatosRol): RolCatalogo => {
    const nuevo: RolCatalogo = {
      ...datos,
      id: Math.max(0, ...BD.map((r) => r.id)) + 1,
      sistema: false,
    };
    BD.push(nuevo);
    return { ...nuevo };
  },

  actualizar: (id: number, datos: DatosRol): RolCatalogo | null => {
    const rol = BD.find((r) => r.id === id);
    if (!rol) return null;
    rol.nombre = datos.nombre;
    rol.descripcion = datos.descripcion;
    rol.color = datos.color;
    // Un rol de sistema conserva su código y siempre queda activo
    if (!rol.sistema) {
      rol.codigo = datos.codigo;
      rol.estado = datos.estado;
    }
    return { ...rol };
  },

  eliminar: (id: number): ResultadoEliminar => {
    const i = BD.findIndex((r) => r.id === id);
    if (i < 0) return 'no-existe';
    if (BD[i].sistema) return 'sistema';
    if (personasMockDb.listar().some((p) => p.roles.includes(BD[i].codigo))) return 'en-uso';
    BD.splice(i, 1);
    return 'ok';
  },
};

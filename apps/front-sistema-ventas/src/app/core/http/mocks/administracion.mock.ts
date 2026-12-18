import {
  DashboardAdministracion,
  DatosMenu,
  DatosModulo,
  DatosPermiso,
  DatosUsuarioEdicion,
  DatosUsuarioNuevo,
  EstadoRegistro,
  MenuModulo,
  Modulo,
  Permiso,
  RegistroBitacora,
  Usuario,
} from '../../../features/administracion/administracion.model';
import { estadoDePermiso, hoyISO } from '../../../features/administracion/administracion-reglas';
import { personasMockDb } from './personas.mock';

// ---------- "Base de datos" en memoria (se reinicia al recargar la página) ----------
// Cuentas de acceso: solo guardan lo propio del Módulo 1. El resto del usuario
// (nombre, correo, documento, roles) se lee del Registro Central de Personas (Módulo 6).
interface Cuenta {
  id: number;
  personaId: number;
  username: string;
  password: string; // solo en el mock; el backend real guarda un hash
  estado: 'ACTIVO' | 'INACTIVO';
  fechaRegistro: string;
}

const CUENTAS: Cuenta[] = [
  { id: 1, personaId: 1, username: 'cmendoza', password: '12345678', estado: 'ACTIVO', fechaRegistro: '2026-01-10' },
];

// Vista de usuario = cuenta + datos de la persona
const aUsuario = (c: Cuenta): Usuario => {
  const persona = personasMockDb.buscarPorId(c.personaId);
  return {
    id: c.id,
    personaId: c.personaId,
    tipoDocumento: persona?.tipoDocumento ?? 'DNI',
    documento: persona?.documento ?? '—',
    nombre: persona?.nombre ?? '(persona eliminada)',
    email: persona?.email ?? '',
    roles: persona?.roles ?? [],
    username: c.username,
    estado: c.estado,
    fechaRegistro: c.fechaRegistro,
  };
};

const MODULOS: Modulo[] = [
  {
    id: 1,
    nombre: 'Módulo 1 - Adm y Control de Acceso',
    icono: 'fa-user-lock',
    descripcion: 'Gestión central de usuarios, autenticación y vigencia temporal.',
    menus: [
      { id: 1, nombre: 'Login de Usuario', ruta: '/login' },
      { id: 2, nombre: 'Gestión de Usuarios', ruta: '/usuarios' },
      { id: 3, nombre: 'Catálogo Módulos y Menús', ruta: '/modulos' },
      { id: 4, nombre: 'Asignación de Permisos', ruta: '/permisos' },
    ],
  },
  {
    id: 2,
    nombre: 'Módulo 2 - Gestión Financiera',
    icono: 'fa-wallet',
    descripcion: 'Manejo de presupuesto, contabilidad e informes presupuestales.',
    menus: [
      { id: 5, nombre: 'Cuentas por Cobrar', ruta: '/finanzas/cobrables' },
      { id: 6, nombre: 'Reportes Financieros', ruta: '/finanzas/reportes' },
    ],
  },
];

const PERMISOS: Omit<Permiso, 'usuarioNombre' | 'menuNombre'>[] = [
  { id: 1, usuarioId: 1, menuId: 2, acciones: ['LECTURA', 'ESCRITURA', 'MODIFICAR', 'ELIMINAR'], fechaInicio: '2026-01-01', fechaFin: '2026-12-31' },
  { id: 2, usuarioId: 1, menuId: 4, acciones: ['LECTURA'], fechaInicio: '2026-02-01', fechaFin: '2026-04-30' },
  { id: 3, usuarioId: 1, menuId: 6, acciones: ['LECTURA', 'ESCRITURA'], fechaInicio: '2026-01-01', fechaFin: '2026-02-28' },
];

const haceMin = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

const BITACORA: RegistroBitacora[] = [
  { id: 1, usuario: 'Carlos Eduardo Mendoza Vía', accion: 'Login Exitoso', menu: 'Autenticación 2FA', fecha: haceMin(5), estado: 'EXITO' },
  { id: 2, usuario: 'Carlos Eduardo Mendoza Vía', accion: 'Consulta Módulos', menu: 'Acceso Catálogo', fecha: haceMin(25), estado: 'EXITO' },
  { id: 3, usuario: 'desconocido', accion: 'Intento Fallido', menu: 'Credencial inválida', fecha: haceMin(120), estado: 'FALLIDO' },
];

// ---------- Utilidades ----------
const siguienteId = (ids: number[]) => Math.max(0, ...ids) + 1;
const usuarioPorId = (id: number) => {
  const c = CUENTAS.find((x) => x.id === id);
  return c ? aUsuario(c) : null;
};
const todosLosMenus = () => MODULOS.flatMap((m) => m.menus);
const conNombres = (p: Omit<Permiso, 'usuarioNombre' | 'menuNombre'>): Permiso => ({
  ...p,
  usuarioNombre: usuarioPorId(p.usuarioId)?.nombre ?? '(usuario eliminado)',
  menuNombre: todosLosMenus().find((m) => m.id === p.menuId)?.nombre ?? '(menú eliminado)',
});

// Cada operación queda en la bitácora, como haría el backend real
const registrar = (accion: string, menu: string, estado: EstadoRegistro = 'EXITO') => {
  BITACORA.unshift({
    id: siguienteId(BITACORA.map((b) => b.id)),
    usuario: 'Admin Sistema',
    accion,
    menu,
    fecha: new Date().toISOString(),
    estado,
  });
};

const quitarPermisosDeMenus = (menuIds: number[]) => {
  for (let i = PERMISOS.length - 1; i >= 0; i--) {
    if (menuIds.includes(PERMISOS[i].menuId)) PERMISOS.splice(i, 1);
  }
};

// ---------- API simulada ----------
export const administracionMockDb = {
  // ----- Panel -----
  dashboard: (): DashboardAdministracion => ({
    totalUsuarios: CUENTAS.length,
    variacionMes: 12,
    modulosActivos: MODULOS.length,
    permisosAsignados: PERMISOS.length,
    accesosVigentes: PERMISOS.filter(
      (p) => estadoDePermiso(p.fechaInicio, p.fechaFin) === 'VIGENTE',
    ).length,
    bitacora: BITACORA.slice(0, 8),
  }),

  // ----- Usuarios -----
  listarUsuarios: (): Usuario[] => CUENTAS.map(aUsuario),

  usernameEnUso: (username: string, exceptoId?: number) =>
    CUENTAS.some((c) => c.username.toLowerCase() === username.toLowerCase() && c.id !== exceptoId),

  tieneCuenta: (personaId: number) => CUENTAS.some((c) => c.personaId === personaId),

  // Devuelve el motivo si la persona no puede recibir acceso
  validarHabilitacion: (personaId: number): { status: number; message: string } | null => {
    const persona = personasMockDb.buscarPorId(personaId);
    if (!persona) return { status: 404, message: 'La persona no existe en el Registro Central.' };
    if (!persona.roles.includes('USUARIO')) {
      return {
        status: 422,
        message: 'La persona no tiene el rol "Usuario Sistema". Asígnelo primero en el Módulo 6.',
      };
    }
    if (CUENTAS.some((c) => c.personaId === personaId)) {
      return { status: 409, message: 'Esta persona ya tiene un acceso habilitado.' };
    }
    return null;
  },

  crearUsuario: (datos: DatosUsuarioNuevo): Usuario => {
    const cuenta: Cuenta = {
      id: siguienteId(CUENTAS.map((c) => c.id)),
      personaId: datos.personaId,
      username: datos.username,
      password: datos.password,
      estado: datos.estado,
      fechaRegistro: hoyISO(),
    };
    CUENTAS.push(cuenta);
    registrar('Habilitó acceso de usuario', 'Gestión de Usuarios');
    return aUsuario(cuenta);
  },

  actualizarUsuario: (id: number, datos: DatosUsuarioEdicion): Usuario | null => {
    const cuenta = CUENTAS.find((c) => c.id === id);
    if (!cuenta) return null;
    cuenta.estado = datos.estado;
    if (datos.password) cuenta.password = datos.password;
    registrar('Editó acceso de usuario', 'Gestión de Usuarios');
    return aUsuario(cuenta);
  },

  eliminarUsuario: (id: number): boolean => {
    const i = CUENTAS.findIndex((c) => c.id === id);
    if (i < 0) return false;
    CUENTAS.splice(i, 1);
    for (let k = PERMISOS.length - 1; k >= 0; k--) {
      if (PERMISOS[k].usuarioId === id) PERMISOS.splice(k, 1);
    }
    registrar('Revocó acceso de usuario', 'Gestión de Usuarios');
    return true;
  },

  // ----- Módulos y menús -----
  listarModulos: (): Modulo[] => MODULOS.map((m) => ({ ...m, menus: [...m.menus] })),

  crearModulo: (datos: DatosModulo): Modulo => {
    const nuevo: Modulo = { ...datos, id: siguienteId(MODULOS.map((m) => m.id)), menus: [] };
    MODULOS.push(nuevo);
    registrar('Creó módulo', 'Catálogo de Módulos');
    return { ...nuevo };
  },

  actualizarModulo: (id: number, datos: DatosModulo): Modulo | null => {
    const m = MODULOS.find((x) => x.id === id);
    if (!m) return null;
    Object.assign(m, datos);
    registrar('Editó módulo', 'Catálogo de Módulos');
    return { ...m, menus: [...m.menus] };
  },

  eliminarModulo: (id: number): boolean => {
    const i = MODULOS.findIndex((m) => m.id === id);
    if (i < 0) return false;
    quitarPermisosDeMenus(MODULOS[i].menus.map((x) => x.id));
    MODULOS.splice(i, 1);
    registrar('Eliminó módulo', 'Catálogo de Módulos');
    return true;
  },

  agregarMenu: (moduloId: number, datos: DatosMenu): MenuModulo | null => {
    const m = MODULOS.find((x) => x.id === moduloId);
    if (!m) return null;
    const menu: MenuModulo = { ...datos, id: siguienteId(todosLosMenus().map((x) => x.id)) };
    m.menus.push(menu);
    registrar('Agregó menú', 'Catálogo de Módulos');
    return menu;
  },

  eliminarMenu: (moduloId: number, menuId: number): boolean => {
    const m = MODULOS.find((x) => x.id === moduloId);
    const i = m?.menus.findIndex((x) => x.id === menuId) ?? -1;
    if (!m || i < 0) return false;
    m.menus.splice(i, 1);
    quitarPermisosDeMenus([menuId]);
    registrar('Eliminó menú', 'Catálogo de Módulos');
    return true;
  },

  // ----- Permisos -----
  listarPermisos: (): Permiso[] => PERMISOS.map(conNombres),

  crearPermiso: (datos: DatosPermiso): Permiso | null => {
    if (
      !CUENTAS.some((c) => c.id === datos.usuarioId) ||
      !todosLosMenus().some((m) => m.id === datos.menuId)
    ) {
      return null;
    }
    const nuevo = { ...datos, id: siguienteId(PERMISOS.map((p) => p.id)) };
    PERMISOS.unshift(nuevo);
    registrar('Asignó permiso', 'Asignación de Permisos');
    return conNombres(nuevo);
  },

  eliminarPermiso: (id: number): boolean => {
    const i = PERMISOS.findIndex((p) => p.id === id);
    if (i < 0) return false;
    PERMISOS.splice(i, 1);
    registrar('Revocó permiso', 'Asignación de Permisos');
    return true;
  },
};

import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { map, mergeMap, throwError, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../auth/auth.models';
import { NuevaPersona, RolPersona, TipoDocumento } from '../../features/personas/persona.model';
import {
  DatosMenu,
  DatosModulo,
  DatosPermiso,
  DatosUsuarioEdicion,
  DatosUsuarioNuevo,
} from '../../features/administracion/administracion.model';
import { administracionMockDb } from './mocks/administracion.mock';
import { atencionesMockDb } from './mocks/atenciones.mock';
import { rolesMockDb } from './mocks/roles.mock';
import { DatosRol } from '../../features/personas/rol.model';
import { NuevaAtencion } from '../../features/personas/atencion.model';
import { consultarPadronMock, personasMockDb } from './mocks/personas.mock';

const LATENCIA_MS = 600;

const USUARIOS_MOCK = [
  {
    id: 1,
    nombre: 'Kuking Ñahui',
    usuario: 'admin',
    password: '123456',
    rol: 'ADMIN',
    cargo: 'Administrador General',
    modulos: ['01', '02', '03', '04', '05', '06'],
  },
  {
    id: 2,
    nombre: 'Vendedor Demo',
    usuario: 'vendedor',
    password: '123456',
    rol: 'VENDEDOR',
    cargo: 'Vendedor',
    modulos: ['03', '04'],
  },
];

// Respuesta exitosa con latencia simulada
const responder = <T>(body: T, status = 200) =>
  timer(LATENCIA_MS).pipe(map(() => new HttpResponse<T>({ status, body })));

// Respuesta de error con latencia simulada (el backend real devuelve { message })
const fallar = (req: HttpRequest<unknown>, status: number, message: string) =>
  timer(LATENCIA_MS).pipe(
    mergeMap(() =>
      throwError(
        () => new HttpErrorResponse({ status, url: req.url, error: { message } }),
      ),
    ),
  );


// Rutas del Módulo 01 (Administración y Control de Acceso)
const responderAdministracion = (req: HttpRequest<unknown>) => {
  const { method, url } = req;

  const db = administracionMockDb;
  const ruta = url.slice(url.indexOf('/administracion/') + '/administracion/'.length);
  const noExiste = (cosa: string) => fallar(req, 404, `${cosa} no existe.`);

  // Panel
  if (method === 'GET' && ruta === 'dashboard') return responder(db.dashboard());

  // Usuarios (personas del Módulo 6 con acceso habilitado)
  if (ruta === 'usuarios') {
    if (method === 'GET') return responder(db.listarUsuarios());
    if (method === 'POST') {
      const datos = req.body as DatosUsuarioNuevo;
      const motivo = db.validarHabilitacion(datos.personaId);
      if (motivo) return fallar(req, motivo.status, motivo.message);
      if (db.usernameEnUso(datos.username)) {
        return fallar(req, 409, 'Ese nombre de usuario ya está en uso.');
      }
      return responder(db.crearUsuario(datos), 201);
    }
  }
  const usuario = ruta.match(/^usuarios\/(\d+)$/);
  if (usuario) {
    const id = Number(usuario[1]);
    if (method === 'PUT') {
      const actualizado = db.actualizarUsuario(id, req.body as DatosUsuarioEdicion);
      return actualizado ? responder(actualizado) : noExiste('El usuario');
    }
    if (method === 'DELETE') {
      return db.eliminarUsuario(id) ? responder(null, 204) : noExiste('El usuario');
    }
  }

  // Módulos y menús
  if (ruta === 'modulos') {
    if (method === 'GET') return responder(db.listarModulos());
    if (method === 'POST') return responder(db.crearModulo(req.body as DatosModulo), 201);
  }
  const modulo = ruta.match(/^modulos\/(\d+)$/);
  if (modulo) {
    const id = Number(modulo[1]);
    if (method === 'PUT') {
      const actualizado = db.actualizarModulo(id, req.body as DatosModulo);
      return actualizado ? responder(actualizado) : noExiste('El módulo');
    }
    if (method === 'DELETE') {
      return db.eliminarModulo(id) ? responder(null, 204) : noExiste('El módulo');
    }
  }
  const menus = ruta.match(/^modulos\/(\d+)\/menus$/);
  if (menus && method === 'POST') {
    const creado = db.agregarMenu(Number(menus[1]), req.body as DatosMenu);
    return creado ? responder(creado, 201) : noExiste('El módulo');
  }
  const menu = ruta.match(/^modulos\/(\d+)\/menus\/(\d+)$/);
  if (menu && method === 'DELETE') {
    return db.eliminarMenu(Number(menu[1]), Number(menu[2]))
      ? responder(null, 204)
      : noExiste('El menú');
  }

  // Permisos
  if (ruta === 'permisos') {
    if (method === 'GET') return responder(db.listarPermisos());
    if (method === 'POST') {
      const creado = db.crearPermiso(req.body as DatosPermiso);
      return creado ? responder(creado, 201) : fallar(req, 400, 'Usuario o menú inválido.');
    }
  }
  const permiso = ruta.match(/^permisos\/(\d+)$/);
  if (permiso && method === 'DELETE') {
    return db.eliminarPermiso(Number(permiso[1])) ? responder(null, 204) : noExiste('El permiso');
  }

  return null;
};

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.useMock) return next(req);

  const { method, url } = req;

  // El login se valida contra Security API incluso si los demás módulos usan mocks.
  if (url.endsWith('/seguridad/auth/login')) return next(req);

  // People API está integrada: estas rutas siempre pasan al backend real.
  if (/^\/api\/(personas|roles|atenciones|consultas)(\/|$)/.test(url)) return next(req);

  // ---------- Autenticación ----------
  if (method === 'POST' && url.endsWith('/auth/login')) {
    const { usuario, password } = req.body as LoginRequest;
    const encontrado = USUARIOS_MOCK.find(
      (u) => u.usuario === usuario && u.password === password,
    );

    if (!encontrado) return fallar(req, 401, 'Credenciales incorrectas');

    const body: LoginResponse = {
      token: `mock-token-${encontrado.id}-${Date.now()}`,
      usuario: {
        id: encontrado.id,
        nombre: encontrado.nombre,
        usuario: encontrado.usuario,
        rol: encontrado.rol,
        cargo: encontrado.cargo,
        modulos: encontrado.modulos,
      },
    };
    return responder(body);
  }

  // ---------- Módulo 01: Administración ----------
  if (url.includes('/administracion/')) {
    const respuesta = responderAdministracion(req);
    if (respuesta) return respuesta;
  }

  // ---------- Módulo 06: Personas ----------
  if (method === 'GET' && url.endsWith('/personas')) {
    return responder(personasMockDb.listar());
  }

  if (method === 'POST' && url.endsWith('/personas')) {
    const datos = req.body as NuevaPersona;
    if (personasMockDb.existe(datos.tipoDocumento, datos.documento)) {
      return fallar(req, 409, 'Ya existe una persona registrada con ese documento.');
    }
    return responder(personasMockDb.crear(datos), 201);
  }

  const porDocumento = url.match(/\/personas\/documento\/([^/]+)$/);
  if (method === 'GET' && porDocumento) {
    const persona = personasMockDb.buscarPorDocumento(decodeURIComponent(porDocumento[1]));
    return persona
      ? responder(persona)
      : fallar(req, 404, 'La persona no existe en el Registro Central.');
  }

  const porRoles = url.match(/\/personas\/(\d+)\/roles$/);
  if (method === 'PATCH' && porRoles) {
    const { roles } = req.body as { roles: RolPersona[] };
    const actualizada = personasMockDb.actualizarRoles(Number(porRoles[1]), roles);
    return actualizada ? responder(actualizada) : fallar(req, 404, 'La persona no existe.');
  }

  // ---------- Módulo 06: Catálogo de roles ----------
  if (url.endsWith('/roles') && !url.includes('/personas/')) {
    if (method === 'GET') return responder(rolesMockDb.listar());
    if (method === 'POST') {
      const datos = req.body as DatosRol;
      if (rolesMockDb.codigoEnUso(datos.codigo)) {
        return fallar(req, 409, 'Ya existe un rol con ese código.');
      }
      return responder(rolesMockDb.crear(datos), 201);
    }
  }

  const rolPorId = url.match(/\/roles\/(\d+)$/);
  if (rolPorId) {
    const id = Number(rolPorId[1]);
    if (method === 'PUT') {
      const datos = req.body as DatosRol;
      if (rolesMockDb.codigoEnUso(datos.codigo, id)) {
        return fallar(req, 409, 'Ya existe un rol con ese código.');
      }
      const actualizado = rolesMockDb.actualizar(id, datos);
      return actualizado ? responder(actualizado) : fallar(req, 404, 'El rol no existe.');
    }
    if (method === 'DELETE') {
      const r = rolesMockDb.eliminar(id);
      if (r === 'ok') return responder(null, 204);
      if (r === 'no-existe') return fallar(req, 404, 'El rol no existe.');
      if (r === 'sistema') return fallar(req, 409, 'Los roles de sistema no se pueden eliminar.');
      return fallar(req, 409, 'Hay personas con este rol asignado. Quítelo primero de sus registros.');
    }
  }

  // ---------- Módulo 06: Atenciones ----------
  if (method === 'GET' && url.endsWith('/atenciones')) {
    return responder(atencionesMockDb.listar());
  }

  if (method === 'POST' && url.endsWith('/atenciones')) {
    const creada = atencionesMockDb.registrar(req.body as NuevaAtencion);
    return creada
      ? responder(creada, 201)
      : fallar(req, 404, 'La persona no existe en el Registro Central.');
  }

  const consulta = url.match(/\/consultas\/(DNI|CE|RUC)\/([^/]+)$/);
  if (method === 'GET' && consulta) {
    const datos = consultarPadronMock(
      consulta[1] as TipoDocumento,
      decodeURIComponent(consulta[2]),
    );
    return datos
      ? responder(datos)
      : fallar(req, 404, 'No se encontraron datos para el documento ingresado.');
  }

  return next(req);
};
